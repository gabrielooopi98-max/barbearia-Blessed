/**
 * ============================================================
 *  CONFIGURAÇÃO DO SALÃO — edite este arquivo.
 *  Site e servidor de agendamento leem tudo daqui.
 *
 *  Regra do site: nada de informação inventada.
 *  Tudo que está aqui foi tirado do Instagram oficial
 *  (@blessedsalaoebarbearia), EXCETO o que está marcado
 *  com  ⚠ PREENCHER  — esses itens são só configuração
 *  interna da agenda e não aparecem como informação no site
 *  até serem confirmados.
 * ============================================================
 */

export const salao = {
  nome: 'Blessed',
  nomeCompleto: 'Blessed Salão e Barbearia',
  instagram: 'blessedsalaoebarbearia',
  whatsapp: '5562991709163',
  telefoneExibicao: '(62) 99170-9163',
  endereco: {
    rua: 'Av. das Nações',
    // Qd./Lt./sala e bairro: iguais no cartaz da casa, no vídeo da fachada e na legenda do post da página de notícias do bairro.
    complemento: 'Qd. 04-B, Lt. 05, Sala 02',
    bairro: 'Parque das Nações',
    // Referência que a própria casa usa na legenda do Instagram.
    referencia: 'Em frente à feira de quinta',
    // CEP do cartão do salão no Google Maps (o mesmo endereço: Quadra 4-B, lote 5, sala 2).
    cep: '74957-020',
    cidade: 'Aparecida de Goiânia',
    estado: 'GO',
    buscaMapa: 'Blessed Salão e Barbearia, Av. das Nações, Aparecida de Goiânia - GO',
  },
  fusoHorario: 'America/Sao_Paulo', // Goiás segue o horário de Brasília

  /**
   * "Mais de 13 anos de experiência": está escrito no cartaz que a própria casa
   * postou no Instagram. Aparece no selo do banner. Use null para esconder o selo.
   */
  anosDeExperiencia: 13,

  /** Do letreiro da fachada: "DESDE 2013" e "UM ESPAÇO PARA SUA FAMÍLIA". Fecham o rodapé. */
  desde: 2013,
  lema: 'Um espaço para sua família',

  /**
   * Nomes do cartaz da casa ("Cristiano & Camilla"). Os dois também aparecem como
   * colaboradores nos posts do perfil. Assinam o recado de boas-vindas do banner.
   * Use [] para esconder a assinatura.
   */
  equipe: ['Cristiano', 'Camilla'],

  /**
   * ⚠ PREENCHER: quando o horário abaixo for o horário REAL do salão,
   * troque para true. Aí o site passa a mostrar a tabela de horários,
   * o selo "aberto agora" e a prévia de horários livres.
   */
  horariosConfirmados: false,
}

/**
 * Horário que a agenda online usa para oferecer horários.
 * 0 = domingo … 6 = sábado. null = fechado.
 * ⚠ PREENCHER com o horário real.
 */
export const horarios = {
  0: null,
  1: ['09:00', '19:00'],
  2: ['09:00', '19:00'],
  3: ['09:00', '19:00'],
  4: ['09:00', '19:00'],
  5: ['09:00', '19:00'],
  6: ['09:00', '17:00'],
}

/** Dias fechados (feriados, folgas). Formato AAAA-MM-DD. */
export const datasFechadas = ['2026-12-25', '2027-01-01']

export const regrasAgendamento = {
  intervaloHorarios: 30, // de quantos em quantos minutos os horários começam
  antecedenciaMinima: 60, // antecedência mínima para agendar online
  diasAFrente: 30, // até quantos dias à frente a agenda abre
  horasParaCancelar: 2, // cliente pode cancelar online até X horas antes
  maximoPorTelefone: 3, // agendamentos futuros por telefone
}

/**
 * Áreas da casa (destaques do Instagram: barbearia, cabelos, unhas, make, noivas, tranças, limpeza de pele, cone hindu).
 * blurb: o que o panfleto da própria casa (post do Instagram) lista em cada área. Aparece na seção de serviços.
 */
export const areas = [
  { id: 'barbearia', rotulo: 'Barbearia', resumo: 'Cortes masculinos, degradê/fade, freestyle/design, barba e barboterapia, selagem masculina.' },
  { id: 'salao', rotulo: 'Salão', resumo: 'Loiras e coloração, química em geral, cortes femininos, progressiva e escova.' },
  { id: 'unhas', rotulo: 'Unhas', resumo: 'Mão e pé, com a mesma calma do resto da casa.' },
  { id: 'estetica', rotulo: 'Estética', resumo: 'Cuidados de rosto e bem-estar.' },
]

/**
 * Serviços — somente os que o salão divulga no Instagram.
 * duracao (minutos): usado SÓ pela agenda para reservar o tempo. Não aparece no site.  ⚠ PREENCHER
 * preco: deixe null enquanto não tiver o valor oficial (o site não mostra preço nenhum).
 * sobConsulta: true -> não agenda online, leva para o WhatsApp.
 * icone: desenho usado no site (tesoura, navalha, secador, tranca, batom, alianca, esmalte, folha, chama).
 */
export const servicos = [
  { id: 'corte', area: 'barbearia', nome: 'Corte', icone: 'tesoura', descricao: 'Conte na observação o estilo que você quer.', duracao: 40, preco: null },
  { id: 'barba', area: 'barbearia', nome: 'Barba', icone: 'navalha', descricao: 'Dá pra marcar junto com o corte.', duracao: 30, preco: null },
  { id: 'cabelo', area: 'salao', nome: 'Cabelo', icone: 'secador', descricao: 'Diga na observação o que deseja fazer.', duracao: 60, preco: null },
  { id: 'trancas', area: 'salao', nome: 'Tranças', icone: 'tranca', descricao: 'Mande sua referência pelo WhatsApp.', duracao: 120, preco: null },
  { id: 'make', area: 'salao', nome: 'Make', icone: 'batom', descricao: 'Para evento, festa ou ensaio.', duracao: 60, preco: null },
  { id: 'noivas', area: 'salao', nome: 'Noivas', icone: 'alianca', descricao: 'Atendimento combinado direto com a equipe.', duracao: 0, preco: null, sobConsulta: true },
  { id: 'unhas', area: 'unhas', nome: 'Unhas', icone: 'esmalte', descricao: 'Mão, pé ou os dois: especifique na observação.', duracao: 60, preco: null },
  { id: 'limpeza-pele', area: 'estetica', nome: 'Limpeza de pele', icone: 'folha', descricao: 'Cuidado facial feito no salão.', duracao: 60, preco: null },
  { id: 'cone-hindu', area: 'estetica', nome: 'Cone hindu', icone: 'chama', descricao: 'Terapia com cone de cera nos ouvidos.', duracao: 40, preco: null },
]

/**
 * Agendas. Cada agenda atende uma área e recebe um cliente por vez.
 * Para ter mais de uma pessoa na mesma área (ex.: dois barbeiros),
 * crie uma agenda por pessoa com o nome real, por exemplo:
 *   { id: 'joao', nome: 'João', funcao: 'Barbeiro', areas: ['barbearia'] }
 * Com mais de uma agenda na área, o site pergunta "Com quem?" no agendamento.
 * dias (opcional): dias da semana em que a agenda funciona (0–6).
 */
export const profissionais = [
  { id: 'barbearia', nome: 'Barbearia', funcao: 'Corte e barba', areas: ['barbearia'] },
  { id: 'salao', nome: 'Salão', funcao: 'Cabelo, tranças e make', areas: ['salao'] },
  { id: 'unhas', nome: 'Unhas', funcao: 'Manicure e pedicure', areas: ['unhas'] },
  { id: 'estetica', nome: 'Estética', funcao: 'Limpeza de pele e cone hindu', areas: ['estetica'] },
]

/**
 * Fotos de trabalhos REAIS do salão. Coloque os arquivos em public/fotos/
 * e liste aqui. Enquanto estiver vazio, o site mostra o convite para o Instagram.
 * Ex.: { src: '/fotos/degrade.jpg', alt: 'Degradê navalhado', rotulo: 'Barbearia' }
 */
export const galeria = [
  // barbeiro.jpg e lavatorio.jpg: quadros do vídeo que a página de notícias do bairro fez da casa.
  { src: '/fotos/barbeiro.jpg', alt: 'Barbeiro de camisa vermelha cortando o cabelo de um cliente na cadeira', rotulo: 'Barbearia', largura: 720, altura: 1280 },
  { src: '/fotos/mechas.jpg', alt: 'Mechas douradas em cabelo na altura dos ombros', rotulo: 'Mechas douradas', largura: 960, altura: 960 },
  { src: '/fotos/lavatorio.jpg', alt: 'Cliente de olhos fechados no lavatório enquanto lavam o cabelo dela', rotulo: 'Salão', largura: 720, altura: 1280 },
  { src: '/fotos/espaco.jpg', alt: 'O salão por dentro: cadeira de barbeiro, bancada branca e a parede de ripado com quadros', rotulo: 'O espaço', largura: 480, altura: 854 },
]

/**
 * Antes e depois REAIS: carrosséis que a Camilla postou em colaboração com o perfil
 * da casa. O texto resume a legenda do próprio post. Use [] para esconder o bloco.
 */
export const antesEDepois = [
  {
    titulo: 'Loiro perolado',
    observacao: 'Cabelo fino e delicado, com pouco contraste para ficar bem loiro.',
    publicacao: 'https://www.instagram.com/p/DfuySObn4fU/',
    antes: { src: '/fotos/loiro-antes.jpg', alt: 'Antes: cabelo castanho com as pontas loiras desbotadas', largura: 720, altura: 904 },
    depois: { src: '/fotos/loiro-depois.jpg', alt: 'Depois: loiro perolado com ondas', largura: 720, altura: 904 },
  },
  {
    titulo: 'Cacheado descolorido',
    observacao: 'Descoloração com a técnica certa, sem perder a curvatura dos cachos.',
    publicacao: 'https://www.instagram.com/p/DgVdn_2o5tq/',
    antes: { src: '/fotos/cachos-antes.jpg', alt: 'Antes: cabelo cacheado escuro, sem definição', largura: 720, altura: 900 },
    depois: { src: '/fotos/cachos-depois.jpg', alt: 'Depois: cachos definidos com mechas claras', largura: 720, altura: 900 },
  },
]

/**
 * Quem atende. Os dois perfis aparecem como colaboradores nos posts da casa.
 * A frase do Cristiano está no cartaz que ele postou com o perfil da casa.
 * ⚠ CONFIRMAR com o salão a função de cada um. Use [] para esconder.
 */
export const quemAtende = [
  { nome: 'Cristiano Rezende', funcao: 'Barbeiro', observacao: 'Embaixador e palestrante na Barber Week 2023', instagram: 'barbeirocristianorezende' },
  { nome: 'Camilla Clarinda', funcao: 'Cabeleireira', observacao: 'Autora dos antes e depois', instagram: 'camillaclarinda' },
]

/**
 * Foto da fachada: recorte do letreiro no vídeo que a página de notícias do bairro fez da casa.
 * Aparece em "Onde fica", ao lado do mapa. Use null para esconder.
 */
export const fotoFachada = {
  src: '/fotos/fachada.jpg',
  largura: 720,
  altura: 666,
  alt: 'Fachada da Blessed: letreiro azul com o logo, “Barbearia + Salão Feminino”, os serviços e o WhatsApp',
  observacao: 'Letreiro azul com o logo e “Barbearia + Salão Feminino”',
}

/**
 * Nota no Google, como aparecia no cartão do salão no Google Maps em 24/12/2026.
 * Muda com o tempo: confira de vez em quando, ou use null para esconder.
 */
export const avaliacoesGoogle = { nota: '5,0', total: 148 }

/* ============================================================
 *  Daqui para baixo é lógica — não precisa editar.
 * ============================================================ */

export const servicoPorId = Object.fromEntries(servicos.map((servico) => [servico.id, servico]))
export const profissionalPorId = Object.fromEntries(profissionais.map((profissional) => [profissional.id, profissional]))
export const areaPorId = Object.fromEntries(areas.map((area) => [area.id, area]))

export const horaParaMinutos = (horaTexto) => {
  const [horas, minutos] = horaTexto.split(':').map(Number)
  return horas * 60 + minutos
}
export const minutosParaHora = (minutos) => `${String(Math.floor(minutos / 60)).padStart(2, '0')}:${String(minutos % 60).padStart(2, '0')}`

const FORMATO_DATA = /^\d{4}-\d{2}-\d{2}$/
export const dataValida = (texto) => typeof texto === 'string' && FORMATO_DATA.test(texto) && !Number.isNaN(Date.parse(`${texto}T00:00:00Z`))

/** Dia da semana de uma data AAAA-MM-DD, sem depender do fuso do computador. */
export const diaDaSemana = (dataTexto) => new Date(`${dataTexto}T12:00:00Z`).getUTCDay()

export const somarDias = (dataTexto, quantidade) => {
  const data = new Date(`${dataTexto}T12:00:00Z`)
  data.setUTCDate(data.getUTCDate() + quantidade)
  return data.toISOString().slice(0, 10)
}

/** Data e minuto atuais no fuso do salão, independente de onde o código roda. */
export function agoraNoSalao(data = new Date()) {
  const partes = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone: salao.fusoHorario,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    })
      .formatToParts(data)
      .map((parte) => [parte.type, parte.value]),
  )
  return { data: `${partes.year}-${partes.month}-${partes.day}`, minutos: Number(partes.hour) * 60 + Number(partes.minute) }
}

/** [abre, fecha] em minutos para a data (e agenda), ou null se fechado. */
export function expedienteDoDia(dataTexto, profissional) {
  if (datasFechadas.includes(dataTexto)) return null
  const diaSemana = diaDaSemana(dataTexto)
  if (profissional?.dias && !profissional.dias.includes(diaSemana)) return null
  const faixa = horarios[diaSemana]
  if (!faixa) return null
  return [horaParaMinutos(faixa[0]), horaParaMinutos(faixa[1])]
}

export function totalDosServicos(idsServicos) {
  let duracao = 0
  let preco = 0
  let temPreco = idsServicos.length > 0
  let aPartirDe = false
  for (const id of idsServicos) {
    const servico = servicoPorId[id]
    if (!servico) continue
    duracao += servico.duracao
    if (servico.preco == null) temPreco = false
    else preco += servico.preco
    aPartirDe ||= Boolean(servico.aPartirDe)
  }
  // preco null = algum serviço sem valor oficial -> o site não mostra preço
  return { duracao, preco: temPreco ? preco : null, aPartirDe }
}

/** Agendas que atendem TODOS os serviços escolhidos. */
export function listarProfissionaisAptos(idsServicos) {
  const areasEscolhidas = [...new Set(idsServicos.map((id) => servicoPorId[id]?.area).filter(Boolean))]
  return profissionais.filter((profissional) => areasEscolhidas.every((area) => profissional.areas.includes(area)))
}

/** Valida a lista de serviços. Retorna mensagem de erro ou null. */
export function validarServicos(idsServicos) {
  if (!Array.isArray(idsServicos) || idsServicos.length === 0) return 'Escolha pelo menos um serviço.'
  if (idsServicos.length > 4) return 'Máximo de 4 serviços por agendamento.'
  if (new Set(idsServicos).size !== idsServicos.length) return 'Serviço repetido.'
  for (const id of idsServicos) {
    const servico = servicoPorId[id]
    if (!servico) return 'Serviço inválido.'
    if (servico.sobConsulta) return `${servico.nome}: combine direto pelo WhatsApp.`
  }
  if (listarProfissionaisAptos(idsServicos).length === 0) return 'Esses serviços são de áreas diferentes. Faça um agendamento para cada.'
  return null
}

/** A data está dentro da janela de agendamento? */
export function dataAgendavel(dataTexto, agora = agoraNoSalao()) {
  if (!dataValida(dataTexto)) return false
  return dataTexto >= agora.data && dataTexto <= somarDias(agora.data, regrasAgendamento.diasAFrente)
}

/** O expediente do dia já acabou para um serviço dessa duração? (distingue "encerrado" de "lotado") */
export function expedienteEncerrado(data, duracao = 0, agora = agoraNoSalao()) {
  if (data !== agora.data) return data < agora.data
  const aberto = expedienteDoDia(data)
  return !aberto || agora.minutos + regrasAgendamento.antecedenciaMinima + duracao > aberto[1]
}

const seSobrepoem = (inicioA, fimA, inicioB, fimB) => inicioA < fimB && inicioB < fimA

/**
 * Calcula horários livres.
 * ocupados: [{ idProfissional, inicio, fim }] (agendamentos ativos)
 * bloqueios: [{ idProfissional|null, inicio, fim }] (idProfissional null = salão inteiro)
 * Retorna [{ hora:'HH:MM', inicio, profissionais:[ids livres] }]
 */
export function calcularHorariosLivres({ data, idsServicos, idProfissional = 'qualquer', ocupados = [], bloqueios = [], agora = agoraNoSalao(), ignorarAntecedencia = false }) {
  if (!dataValida(data) || data < agora.data) return []
  const { duracao } = totalDosServicos(idsServicos)
  if (duracao <= 0) return []
  let profissionais = listarProfissionaisAptos(idsServicos)
  if (idProfissional !== 'qualquer') profissionais = profissionais.filter((profissional) => profissional.id === idProfissional)

  const inicioMinimo = data === agora.data ? agora.minutos + (ignorarAntecedencia ? 0 : regrasAgendamento.antecedenciaMinima) : -1
  const porInicio = new Map()

  for (const profissional of profissionais) {
    const aberto = expedienteDoDia(data, profissional)
    if (!aberto) continue
    const [abertura, fechamento] = aberto
    const ocupadosDoProfissional = ocupados.filter((ocupado) => ocupado.idProfissional === profissional.id)
    const bloqueiosDoProfissional = bloqueios.filter((bloqueio) => bloqueio.idProfissional == null || bloqueio.idProfissional === profissional.id)
    for (let inicio = abertura; inicio + duracao <= fechamento; inicio += regrasAgendamento.intervaloHorarios) {
      if (inicio < inicioMinimo) continue
      const fim = inicio + duracao
      if (ocupadosDoProfissional.some((ocupado) => seSobrepoem(inicio, fim, ocupado.inicio, ocupado.fim))) continue
      if (bloqueiosDoProfissional.some((bloqueio) => seSobrepoem(inicio, fim, bloqueio.inicio, bloqueio.fim))) continue
      if (!porInicio.has(inicio)) porInicio.set(inicio, [])
      porInicio.get(inicio).push(profissional.id)
    }
  }

  return [...porInicio.entries()].sort((a, b) => a[0] - b[0]).map(([inicio, ids]) => ({ hora: minutosParaHora(inicio), inicio, profissionais: ids }))
}
