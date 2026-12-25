import { createHash, randomBytes, randomUUID, timingSafeEqual } from 'node:crypto'
import {
  somarDias,
  regrasAgendamento,
  calcularHorariosLivres,
  listarProfissionaisAptos,
  minutosParaHora,
  dataAgendavel,
  dataValida,
  agoraNoSalao,
  expedienteDoDia,
  profissionalPorId,
  servicoPorId,
  horaParaMinutos,
  totalDosServicos,
  validarServicos,
} from '../negocio/salao.js'

/** Situação do agendamento: nome usado na API e no site -> valor gravado no banco. */
const SITUACAO_NO_BANCO = { confirmado: 'confirmed', atendido: 'done', faltou: 'no_show', cancelado: 'cancelled' }
const SITUACAO_DA_API = Object.fromEntries(Object.entries(SITUACAO_NO_BANCO).map(([api, banco]) => [banco, api]))
const FORMATO_HORA = /^([01]\d|2[0-3]):[0-5]\d$/
const ALFABETO_CODIGO = 'ACDEFGHJKMNPQRTUVWXY34679' // sem 0/O, 1/I/L, 5/S, 8/B, 2/Z

class ErroHttp extends Error {
  constructor(status, mensagem, codigo) {
    super(mensagem)
    this.status = status
    this.codigo = codigo
  }
}

/* ---------- utilitários HTTP ---------- */

function responder(resposta, status, dados) {
  const corpo = JSON.stringify(dados)
  resposta.statusCode = status
  resposta.setHeader('Content-Type', 'application/json; charset=utf-8')
  resposta.setHeader('Cache-Control', 'no-store')
  resposta.end(corpo)
}

function lerJson(requisicao, limite = 16 * 1024) {
  return new Promise((concluir, rejeitar) => {
    let tamanho = 0
    const pedacos = []
    requisicao.on('data', (pedaco) => {
      tamanho += pedaco.length
      if (tamanho > limite) {
        rejeitar(new ErroHttp(413, 'Requisição muito grande.'))
        requisicao.destroy()
        return
      }
      pedacos.push(pedaco)
    })
    requisicao.on('end', () => {
      if (!pedacos.length) return concluir({})
      try {
        const convertido = JSON.parse(Buffer.concat(pedacos).toString('utf8'))
        concluir(convertido && typeof convertido === 'object' ? convertido : {})
      } catch {
        rejeitar(new ErroHttp(400, 'JSON inválido.'))
      }
    })
    requisicao.on('error', rejeitar)
  })
}

function ipDoCliente(requisicao) {
  const encaminhado = requisicao.headers['x-forwarded-for']
  return (typeof encaminhado === 'string' && encaminhado.split(',')[0].trim()) || requisicao.socket?.remoteAddress || 'unknown'
}

/** Limitador simples em memória: max eventos por janela. */
function limitadorDeTaxa(maximo, janelaMs) {
  const registros = new Map()
  return {
    registrar(chave) {
      const agora = Date.now()
      const lista = (registros.get(chave) || []).filter((instante) => agora - instante < janelaMs)
      lista.push(agora)
      registros.set(chave, lista)
      if (registros.size > 5000) for (const [chave, instantes] of registros) if (!instantes.some((instante) => agora - instante < janelaMs)) registros.delete(chave)
      return lista.length <= maximo
    },
    contar(chave) {
      const agora = Date.now()
      return (registros.get(chave) || []).filter((instante) => agora - instante < janelaMs).length
    },
  }
}

const resumoSha = (texto) => createHash('sha256').update(String(texto)).digest()
const comparacaoSegura = (primeiro, segundo) => timingSafeEqual(resumoSha(primeiro), resumoSha(segundo))

function gerarCodigo() {
  const bytes = randomBytes(6)
  return [...bytes].map((byte) => ALFABETO_CODIGO[byte % ALFABETO_CODIGO.length]).join('')
}

/** Normaliza telefone brasileiro: só dígitos, com DDD, sem +55. */
export function normalizarTelefone(entrada) {
  let digitos = String(entrada ?? '').replace(/\D/g, '')
  if ((digitos.length === 12 || digitos.length === 13) && digitos.startsWith('55')) digitos = digitos.slice(2)
  if (digitos.length === 11 && digitos[2] !== '9') return null
  return digitos.length === 10 || digitos.length === 11 ? digitos : null
}

function limparTexto(valor, maximo) {
  return String(valor ?? '')
    // eslint-disable-next-line no-control-regex -- remove caracteres de controle de propósito
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maximo)
}

const minutosAte = (data, inicioEmMinutos, agora) =>
  Math.round((Date.parse(`${data}T00:00:00Z`) - Date.parse(`${agora.data}T00:00:00Z`)) / 60000) + inicioEmMinutos - agora.minutos

/* ---------- API ---------- */

export function criarApi({ banco, senhaAdmin = process.env.ADMIN_PASSWORD, registro = console } = {}) {
  if (!senhaAdmin) {
    senhaAdmin = 'blessed2026'
    registro.warn('[agenda] ADMIN_PASSWORD não definida: usando a senha padrão "blessed2026". Defina uma senha antes de publicar.')
  }

  const consultas = {
    ocupadosNoDia: banco.prepare(`SELECT pro_id AS idProfissional, start_min AS inicio, end_min AS fim FROM bookings WHERE date = ? AND status <> 'cancelled'`),
    ocupadosNoPeriodo: banco.prepare(`SELECT date AS data, pro_id AS idProfissional, start_min AS inicio, end_min AS fim FROM bookings WHERE date BETWEEN ? AND ? AND status <> 'cancelled'`),
    bloqueiosNoDia: banco.prepare(`SELECT id, pro_id AS idProfissional, start_min AS inicio, end_min AS fim, reason AS motivo FROM blocks WHERE date = ? ORDER BY start_min`),
    bloqueiosNoPeriodo: banco.prepare(`SELECT date AS data, pro_id AS idProfissional, start_min AS inicio, end_min AS fim FROM blocks WHERE date BETWEEN ? AND ?`),
    ativosPorTelefone: banco.prepare(
      `SELECT date AS data, start_min FROM bookings WHERE phone = ? AND status = 'confirmed' AND date >= ?`,
    ),
    inserir: banco.prepare(`INSERT INTO bookings (id, code, token, services, pro_id, date, start_min, end_min, price, name, phone, note, source)
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`),
    porId: banco.prepare(`SELECT * FROM bookings WHERE id = ?`),
    codigoExiste: banco.prepare(`SELECT 1 FROM bookings WHERE code = ?`),
    definirSituacao: banco.prepare(`UPDATE bookings SET status = ?, updated_at = datetime('now') WHERE id = ?`),
    agenda: banco.prepare(`SELECT * FROM bookings WHERE date = ? ORDER BY start_min, pro_id`),
    conflitos: banco.prepare(
      `SELECT 1 FROM bookings WHERE date = ? AND pro_id = ? AND status <> 'cancelled' AND id <> ? AND start_min < ? AND end_min > ? LIMIT 1`,
    ),
    inserirBloqueio: banco.prepare(`INSERT INTO blocks (pro_id, date, start_min, end_min, reason) VALUES (?, ?, ?, ?, ?)`),
    excluirBloqueio: banco.prepare(`DELETE FROM blocks WHERE id = ?`),
    contagemDoDia: banco.prepare(`SELECT pro_id AS idProfissional, COUNT(*) AS total FROM bookings WHERE date = ? AND status <> 'cancelled' GROUP BY pro_id`),
  }

  const limiteAgendamentos = limitadorDeTaxa(8, 60 * 60 * 1000)
  const limiteFalhasSenha = limitadorDeTaxa(10, 15 * 60 * 1000)

  function agendamentoPublico(linha, { comCliente = false } = {}) {
    const ids = JSON.parse(linha.services)
    const resultado = {
      id: linha.id,
      codigo: linha.code,
      servicos: ids,
      nomesServicos: ids.map((id) => servicoPorId[id]?.nome ?? id),
      idProfissional: linha.pro_id,
      nomeProfissional: profissionalPorId[linha.pro_id]?.nome ?? linha.pro_id,
      data: linha.date,
      hora: minutosParaHora(linha.start_min),
      horaFim: minutosParaHora(linha.end_min),
      inicio: linha.start_min,
      fim: linha.end_min,
      preco: linha.price,
      situacao: SITUACAO_DA_API[linha.status],
    }
    if (comCliente) Object.assign(resultado, { nome: linha.name, telefone: linha.phone, observacao: linha.note, origem: linha.source, criadoEm: linha.created_at })
    return resultado
  }

  function horariosLivres(data, idsServicos, idProfissional, opcoes = {}) {
    return calcularHorariosLivres({ data, idsServicos, idProfissional, ocupados: consultas.ocupadosNoDia.all(data), bloqueios: consultas.bloqueiosNoDia.all(data), ...opcoes })
  }

  /** Entre os profissionais livres, escolhe quem tem menos atendimentos no dia. */
  function escolherProfissional(data, candidatos) {
    const contagens = Object.fromEntries(consultas.contagemDoDia.all(data).map((linha) => [linha.idProfissional, linha.total]))
    return [...candidatos].sort((a, b) => (contagens[a] ?? 0) - (contagens[b] ?? 0))[0]
  }

  function lerServicos(bruto) {
    const ids = Array.isArray(bruto) ? bruto.map(String) : String(bruto ?? '').split(',').filter(Boolean)
    const erro = validarServicos(ids)
    if (erro) throw new ErroHttp(400, erro, 'servicos_invalidos')
    return ids
  }

  function lerProfissional(bruto, idsServicos) {
    const profissional = bruto ? String(bruto) : 'qualquer'
    if (profissional === 'qualquer') return profissional
    if (!profissionalPorId[profissional]) throw new ErroHttp(400, 'Profissional inválido.')
    if (!listarProfissionaisAptos(idsServicos).some((apto) => apto.id === profissional)) throw new ErroHttp(400, 'Esse profissional não faz esse serviço.')
    return profissional
  }

  function inserirAgendamento({ idsServicos, idProfissional, data, inicio, nome, telefone, observacao, origem }) {
    const { duracao, preco } = totalDosServicos(idsServicos)
    let codigo = gerarCodigo()
    while (consultas.codigoExiste.get(codigo)) codigo = gerarCodigo()
    const id = randomUUID()
    const token = randomBytes(18).toString('base64url')
    consultas.inserir.run(id, codigo, token, JSON.stringify(idsServicos), idProfissional, data, inicio, inicio + duracao, preco, nome, telefone, observacao, origem)
    return { linha: consultas.porId.get(id), token }
  }

  function exigirSenha(requisicao) {
    const ip = ipDoCliente(requisicao)
    if (limiteFalhasSenha.contar(ip) >= 10) throw new ErroHttp(429, 'Muitas tentativas. Aguarde alguns minutos.')
    const cabecalho = requisicao.headers.authorization || ''
    const informada = cabecalho.startsWith('Bearer ') ? cabecalho.slice(7) : ''
    if (!informada || !comparacaoSegura(informada, senhaAdmin)) {
      limiteFalhasSenha.registrar(ip)
      throw new ErroHttp(401, 'Senha incorreta.', 'nao_autorizado')
    }
  }

  /* ----- rotas ----- */

  const rotas = [
    ['GET', /^\/api\/saude$/, () => ({ ok: true, agora: agoraNoSalao() })],

    [
      'GET',
      /^\/api\/horarios$/,
      ({ consulta }) => {
        const idsServicos = lerServicos(consulta.get('servicos'))
        const idProfissional = lerProfissional(consulta.get('profissional'), idsServicos)
        const data = consulta.get('data')
        if (!dataValida(data)) throw new ErroHttp(400, 'Data inválida.')
        if (!dataAgendavel(data)) return { data, horarios: [] }
        return { data, horarios: horariosLivres(data, idsServicos, idProfissional).map(({ hora, profissionais }) => ({ hora, profissionais })) }
      },
    ],

    [
      'GET',
      /^\/api\/dias$/,
      ({ consulta }) => {
        const idsServicos = lerServicos(consulta.get('servicos'))
        const idProfissional = lerProfissional(consulta.get('profissional'), idsServicos)
        const agora = agoraNoSalao()
        const ultimo = somarDias(agora.data, regrasAgendamento.diasAFrente)
        const agrupar = (linhas) => linhas.reduce((mapa, linha) => ((mapa[linha.data] ||= []).push(linha), mapa), {})
        const ocupados = agrupar(consultas.ocupadosNoPeriodo.all(agora.data, ultimo))
        const bloqueios = agrupar(consultas.bloqueiosNoPeriodo.all(agora.data, ultimo))
        const profissionais = idProfissional === 'qualquer' ? listarProfissionaisAptos(idsServicos) : [profissionalPorId[idProfissional]]
        const dias = []
        for (let i = 0; i <= regrasAgendamento.diasAFrente; i++) {
          const data = somarDias(agora.data, i)
          const aberto = profissionais.some((profissional) => expedienteDoDia(data, profissional))
          const livres = aberto
            ? calcularHorariosLivres({ data, idsServicos, idProfissional, ocupados: ocupados[data] || [], bloqueios: bloqueios[data] || [], agora }).length
            : 0
          dias.push({ data, aberto, livres })
        }
        return { dias }
      },
    ],

    [
      'POST',
      /^\/api\/agendamentos$/,
      async ({ requisicao }) => {
        const corpo = await lerJson(requisicao)
        if (corpo.website) throw new ErroHttp(400, 'Não foi possível concluir o agendamento.')
        if (!limiteAgendamentos.registrar(ipDoCliente(requisicao)))
          throw new ErroHttp(429, 'Muitos agendamentos seguidos deste aparelho. Fale com a gente pelo WhatsApp.')

        const idsServicos = lerServicos(corpo.servicos)
        const idProfissional = lerProfissional(corpo.profissional, idsServicos)
        const data = String(corpo.data ?? '')
        const hora = String(corpo.hora ?? '')
        if (!dataAgendavel(data)) throw new ErroHttp(400, 'Data fora da agenda disponível.')
        if (!FORMATO_HORA.test(hora)) throw new ErroHttp(400, 'Horário inválido.')
        const nome = limparTexto(corpo.nome, 80)
        if (nome.length < 2) throw new ErroHttp(400, 'Informe seu nome.')
        const telefone = normalizarTelefone(corpo.telefone)
        if (!telefone) throw new ErroHttp(400, 'Informe um WhatsApp válido com DDD.')
        const observacao = limparTexto(corpo.observacao, 300)

        const agora = agoraNoSalao()
        const ativos = consultas.ativosPorTelefone.all(telefone, agora.data).filter((linha) => minutosAte(linha.data, linha.start_min, agora) > 0)
        if (ativos.length >= regrasAgendamento.maximoPorTelefone)
          throw new ErroHttp(409, `Você já tem ${ativos.length} horários marcados. Para marcar mais, fale com a gente no WhatsApp.`, 'limite_por_telefone')

        // Daqui até o INSERT tudo é síncrono: nenhum outro pedido roda no meio.
        const horario = horariosLivres(data, idsServicos, idProfissional, { agora }).find((livre) => livre.hora === hora)
        if (!horario) throw new ErroHttp(409, 'Esse horário acabou de ser ocupado. Escolha outro.', 'horario_ocupado')
        const escolhido = idProfissional === 'qualquer' ? escolherProfissional(data, horario.profissionais) : idProfissional

        const { linha, token } = inserirAgendamento({ idsServicos, idProfissional: escolhido, data, inicio: horario.inicio, nome, telefone, observacao, origem: 'online' })
        return { status: 201, corpo: { agendamento: agendamentoPublico(linha), token } }
      },
    ],

    [
      'GET',
      /^\/api\/agendamentos\/([\w-]+)$/,
      ({ correspondencia, consulta }) => {
        const linha = consultas.porId.get(correspondencia[1])
        if (!linha || !comparacaoSegura(consulta.get('token') ?? '', linha.token)) throw new ErroHttp(404, 'Agendamento não encontrado.')
        const agendamento = agendamentoPublico(linha)
        agendamento.podeCancelar = linha.status === 'confirmed' && minutosAte(linha.date, linha.start_min, agoraNoSalao()) >= regrasAgendamento.horasParaCancelar * 60
        return { agendamento: agendamento }
      },
    ],

    [
      'POST',
      /^\/api\/agendamentos\/([\w-]+)\/cancelar$/,
      async ({ requisicao, correspondencia }) => {
        const corpo = await lerJson(requisicao)
        const linha = consultas.porId.get(correspondencia[1])
        if (!linha || !comparacaoSegura(corpo.token ?? '', linha.token)) throw new ErroHttp(404, 'Agendamento não encontrado.')
        if (linha.status !== 'confirmed') throw new ErroHttp(409, 'Esse agendamento não pode mais ser cancelado.')
        if (minutosAte(linha.date, linha.start_min, agoraNoSalao()) < regrasAgendamento.horasParaCancelar * 60)
          throw new ErroHttp(409, `Faltam menos de ${regrasAgendamento.horasParaCancelar}h. Para cancelar, avise pelo WhatsApp.`, 'fora_do_prazo')
        consultas.definirSituacao.run('cancelled', linha.id)
        return { agendamento: agendamentoPublico(consultas.porId.get(linha.id)) }
      },
    ],

    /* ----- painel ----- */

    [
      'GET',
      /^\/api\/equipe\/agenda$/,
      ({ requisicao, consulta }) => {
        exigirSenha(requisicao)
        const data = consulta.get('data') || agoraNoSalao().data
        if (!dataValida(data)) throw new ErroHttp(400, 'Data inválida.')
        return {
          data,
          agendamentos: consultas.agenda.all(data).map((linha) => agendamentoPublico(linha, { comCliente: true })),
          bloqueios: consultas.bloqueiosNoDia.all(data),
        }
      },
    ],

    [
      'PATCH',
      /^\/api\/equipe\/agendamentos\/([\w-]+)$/,
      async ({ requisicao, correspondencia }) => {
        exigirSenha(requisicao)
        const corpo = await lerJson(requisicao)
        const linha = consultas.porId.get(correspondencia[1])
        if (!linha) throw new ErroHttp(404, 'Agendamento não encontrado.')
        if (!Object.hasOwn(SITUACAO_NO_BANCO, corpo.situacao)) throw new ErroHttp(400, 'Status inválido.')
        const situacao = SITUACAO_NO_BANCO[corpo.situacao]
        if (linha.status === 'cancelled' && situacao !== 'cancelled') {
          if (consultas.conflitos.get(linha.date, linha.pro_id, linha.id, linha.end_min, linha.start_min))
            throw new ErroHttp(409, 'Esse horário já foi ocupado por outro cliente.')
        }
        consultas.definirSituacao.run(situacao, linha.id)
        return { agendamento: agendamentoPublico(consultas.porId.get(linha.id), { comCliente: true }) }
      },
    ],

    [
      'POST',
      /^\/api\/equipe\/agendamentos$/,
      async ({ requisicao }) => {
        exigirSenha(requisicao)
        const corpo = await lerJson(requisicao)
        const idsServicos = lerServicos(corpo.servicos)
        const idProfissional = lerProfissional(corpo.profissional, idsServicos)
        const data = String(corpo.data ?? '')
        const hora = String(corpo.hora ?? '')
        if (!dataValida(data)) throw new ErroHttp(400, 'Data inválida.')
        if (!FORMATO_HORA.test(hora)) throw new ErroHttp(400, 'Horário inválido.')
        const nome = limparTexto(corpo.nome, 80)
        if (nome.length < 2) throw new ErroHttp(400, 'Informe o nome do cliente.')
        const telefone = corpo.telefone ? normalizarTelefone(corpo.telefone) : ''
        if (telefone === null) throw new ErroHttp(400, 'Telefone inválido.')
        const inicio = horaParaMinutos(hora)
        const fim = inicio + totalDosServicos(idsServicos).duracao
        if (fim > 24 * 60) throw new ErroHttp(400, 'O atendimento passaria da meia-noite.')
        const bloqueios = consultas.bloqueiosNoDia.all(data)
        const candidatos = (idProfissional === 'qualquer' ? listarProfissionaisAptos(idsServicos).map((profissional) => profissional.id) : [idProfissional]).filter(
          (id) =>
            !consultas.conflitos.get(data, id, '', fim, inicio) &&
            !bloqueios.some((bloqueio) => (bloqueio.idProfissional == null || bloqueio.idProfissional === id) && inicio < bloqueio.fim && bloqueio.inicio < fim),
        )
        if (!candidatos.length) throw new ErroHttp(409, 'Horário ocupado ou bloqueado para esse profissional.', 'horario_ocupado')
        const escolhido = candidatos.length > 1 ? escolherProfissional(data, candidatos) : candidatos[0]
        const { linha } = inserirAgendamento({ idsServicos, idProfissional: escolhido, data, inicio, nome, telefone, observacao: limparTexto(corpo.observacao, 300), origem: 'balcao' })
        return { status: 201, corpo: { agendamento: agendamentoPublico(linha, { comCliente: true }) } }
      },
    ],

    [
      'POST',
      /^\/api\/equipe\/bloqueios$/,
      async ({ requisicao }) => {
        exigirSenha(requisicao)
        const corpo = await lerJson(requisicao)
        const idProfissional = corpo.idProfissional ? String(corpo.idProfissional) : null
        if (idProfissional && !profissionalPorId[idProfissional]) throw new ErroHttp(400, 'Profissional inválido.')
        const data = String(corpo.data ?? '')
        if (!dataValida(data)) throw new ErroHttp(400, 'Data inválida.')
        if (!FORMATO_HORA.test(corpo.inicio ?? '') || !FORMATO_HORA.test(corpo.fim ?? '')) throw new ErroHttp(400, 'Horário inválido.')
        const inicio = horaParaMinutos(corpo.inicio)
        const fim = horaParaMinutos(corpo.fim)
        if (fim <= inicio) throw new ErroHttp(400, 'O fim precisa ser depois do início.')
        const informacao = consultas.inserirBloqueio.run(idProfissional, data, inicio, fim, limparTexto(corpo.motivo, 120))
        return { status: 201, corpo: { bloqueio: { id: Number(informacao.lastInsertRowid), idProfissional, inicio, fim, motivo: limparTexto(corpo.motivo, 120) } } }
      },
    ],

    [
      'DELETE',
      /^\/api\/equipe\/bloqueios\/(\d+)$/,
      ({ requisicao, correspondencia }) => {
        exigirSenha(requisicao)
        consultas.excluirBloqueio.run(Number(correspondencia[1]))
        return { ok: true }
      },
    ],
  ]

  /** Retorna true se tratou a requisição. */
  return async function tratar(requisicao, resposta) {
    const endereco = new URL(requisicao.url, 'http://local')
    if (!endereco.pathname.startsWith('/api/')) return false
    try {
      const rotasDoCaminho = rotas.filter(([, padrao]) => padrao.test(endereco.pathname))
      if (!rotasDoCaminho.length) throw new ErroHttp(404, 'Rota não encontrada.')
      const rota = rotasDoCaminho.find(([metodo]) => metodo === requisicao.method)
      if (!rota) {
        resposta.setHeader('Allow', rotasDoCaminho.map(([metodo]) => metodo).join(', '))
        throw new ErroHttp(405, 'Método não permitido.')
      }
      const resultado = await rota[2]({ requisicao, consulta: endereco.searchParams, correspondencia: endereco.pathname.match(rota[1]) })
      if (resultado && typeof resultado.status === 'number' && 'corpo' in resultado) responder(resposta, resultado.status, resultado.corpo)
      else responder(resposta, 200, resultado)
    } catch (erro) {
      if (erro instanceof ErroHttp) responder(resposta, erro.status, { erro: erro.message, codigo: erro.codigo })
      else {
        registro.error('[agenda] erro inesperado', erro)
        responder(resposta, 500, { erro: 'Erro no servidor. Tente de novo em instantes.' })
      }
    }
    return true
  }
}
