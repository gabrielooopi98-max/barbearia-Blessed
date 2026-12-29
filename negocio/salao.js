/**
 * ============================================================
 *  CONFIGURAÇÃO DA CASA — edite este arquivo.
 *  O site e o agendamento pelo WhatsApp leem tudo daqui.
 *
 *  Regra do site: nada de informação inventada.
 *  Tudo que está aqui foi tirado do Instagram oficial
 *  (@barbeariaviniciosiqueira: bio, flyer e legendas) e dos
 *  cartões das duas unidades no Google Maps (vistos em
 *  29/12/2026), EXCETO o que está marcado com  ⚠ PREENCHER:
 *  esses itens são só configuração interna da agenda e não
 *  aparecem como informação no site até serem confirmados.
 * ============================================================
 */

/**
 * As unidades da casa. A primeira é a principal: o endereço dela é o que aparece quando o site
 * precisa de um endereço só (cabeçalho, rota do agendamento).
 * Bio e flyer: "Matriz: Vila Redenção" e "Filial: Parque das Laranjeiras"; o resto, dos cartões do
 * Google Maps ("Barbearia Vinicio Siqueira" e "Barbearia Vinicio Siqueira - UND2").
 */
export const unidades = [
  {
    id: 'matriz',
    nome: 'Matriz',
    endereco: {
      rua: 'R. R-7',
      complemento: 'Qd. 40, Lt. 08',
      bairro: 'Vila Redenção',
      // Referência que a própria casa usa na legenda de um post.
      referencia: 'Praça do comércio, uns 3 km do Shopping Flamboyant',
      cep: '74845-730',
      cidade: 'Goiânia',
      estado: 'GO',
      buscaMapa: 'Barbearia Vinicio Siqueira, R. R-7, Qd 40, Lt 08, Vila Redenção, Goiânia - GO',
    },
    // O número do flyer e das legendas ("WhatsApp para agendamento"): é para ele que vai o agendamento.
    whatsapp: '5562992149453',
    telefoneExibicao: '(62) 99214-9453',
    // Nota no Google como aparecia em 29/12/2026. Muda com o tempo: confira de vez em quando, ou use null.
    avaliacoes: { nota: '4,9', total: 182 },
    // Foto do cartão da Matriz no Google Maps. Use null para esconder.
    foto: { src: '/fotos/fachada-matriz.jpg', largura: 750, altura: 422, alt: 'Entrada da Matriz: portas de vidro com moldura de madeira e a barbearia acesa por dentro' },
  },
  {
    id: 'filial',
    nome: 'Filial',
    endereco: {
      rua: 'Av. dos Flamboyants, 512',
      complemento: 'Qd. 20, Lt. 04, Sala 03',
      bairro: 'Parque das Laranjeiras',
      cep: '74855-340',
      cidade: 'Goiânia',
      estado: 'GO',
      buscaMapa: 'Barbearia Vinicio Siqueira - UND2, Av. dos Flamboyants, 512, Parque das Laranjeiras, Goiânia - GO',
    },
    // O telefone do cartão da UND2 no Google Maps.
    whatsapp: '5562993064825',
    telefoneExibicao: '(62) 99306-4825',
    avaliacoes: { nota: '5,0', total: 92 },
    foto: { src: '/fotos/fachada-unidade2.jpg', largura: 720, altura: 634, alt: 'Fachada da Filial: parede cinza com a placa redonda do logo, toldo azul e a porta de vidro com o letreiro ABERTO' },
  },
]

export const salao = {
  nome: 'Vinicio Siqueira',
  nomeCompleto: 'Barbearia Vinicio Siqueira',
  /** O que a casa é: vai embaixo do nome, no cabeçalho e no rodapé. */
  tipo: 'Barbearia',
  instagram: 'barbeariaviniciosiqueira',
  // O agendamento e os botões de WhatsApp do site vão para a Matriz, o número que a casa divulga para agendar.
  whatsapp: unidades[0].whatsapp,
  telefoneExibicao: unidades[0].telefoneExibicao,
  endereco: unidades[0].endereco,
  fusoHorario: 'America/Sao_Paulo', // Goiás segue o horário de Brasília

  /** Anos de experiência, para o recado do banner. A casa não diz quantos: null esconde a frase. */
  anosDeExperiencia: null,

  /** Ano de fundação, para a última linha do rodapé. A casa não diz: null esconde. */
  desde: null,

  /** Quem assina o recado do banner. Use [] para esconder a assinatura. */
  equipe: [],

  /**
   * O texto do banner, com as palavras da própria casa (legendas dos posts):
   * "A cadeira está pronta. Agora só falta você." e "Aqui a resenha é garantida, e o estilo também!".
   */
  chamada: ['A cadeira está pronta.', 'Agora só falta você.'],
  recado: ['Duas unidades em Goiânia, o mesmo cuidado em cada detalhe.', 'Aqui a resenha é garantida, e o estilo também.'],

  /**
   * Horários conferidos: a bio, o flyer e os cartões do Google Maps das duas unidades dizem o mesmo
   * (segunda a sexta das 9h às 20h, sábado das 9h às 19h, domingo fechado).
   */
  horariosConfirmados: true,
}

/**
 * Horário de funcionamento (o mesmo nas duas unidades): é dele que saem os horários que o agendamento oferece.
 * 0 = domingo … 6 = sábado. null = fechado.
 */
export const horarios = {
  0: null,
  1: ['09:00', '20:00'],
  2: ['09:00', '20:00'],
  3: ['09:00', '20:00'],
  4: ['09:00', '20:00'],
  5: ['09:00', '20:00'],
  6: ['09:00', '19:00'],
}

/** Dias fechados (feriados, folgas). Formato AAAA-MM-DD. ⚠ PREENCHER: a casa ainda não divulgou os feriados. */
export const datasFechadas = []

export const regrasAgendamento = {
  intervaloHorarios: 30, // de quantos em quantos minutos os horários começam
  antecedenciaMinima: 60, // hoje, só horários a partir de agora + este tempo (minutos)
  diasAFrente: 30, // até quantos dias à frente dá para pedir horário
  maximoServicos: 4, // serviços por pedido
}

/**
 * Áreas da casa, cada uma com seus serviços na seção de serviços.
 * resumo: o que a casa mostra no Instagram em cada área.
 */
export const areas = [
  { id: 'cabelo', rotulo: 'Cabelo', resumo: 'Corte masculino na régua, corte infantil e o platinado “nevou”.' },
  { id: 'barba', rotulo: 'Barba', resumo: 'Barba alinhada e sobrancelha na régua.' },
]

/**
 * Serviços — somente os que a casa divulga no Instagram.
 * duracao (minutos): usado SÓ para não oferecer horário que acabaria depois de fechar. Não aparece no site.  ⚠ PREENCHER
 * preco: deixe null enquanto não tiver o valor oficial (o site não mostra preço nenhum).
 * sobConsulta: true -> não entra no pedido, vira um link para combinar direto no WhatsApp.
 */
export const servicos = [
  { id: 'corte', area: 'cabelo', nome: 'Corte masculino', nomeNoBanner: 'Corte', descricao: 'Conte na observação o estilo que você quer.', duracao: 40, preco: null },
  { id: 'corte-infantil', area: 'cabelo', nome: 'Corte infantil', descricao: 'Os pequenos também merecem sair na régua.', duracao: 30, preco: null },
  { id: 'platinado', area: 'cabelo', nome: 'Platinado', descricao: 'Conte na observação se é a primeira vez.', duracao: 120, preco: null },
  { id: 'barba', area: 'barba', nome: 'Barba', descricao: 'Dá pra marcar junto com o corte.', duracao: 30, preco: null },
  { id: 'sobrancelha', area: 'barba', nome: 'Sobrancelha', descricao: 'Na régua, junto com o corte ou sozinha.', duracao: 15, preco: null },
]

/**
 * Fotos de trabalhos REAIS da casa (capas de posts do Instagram dela), em public/fotos/.
 * Enquanto estiver vazio, o site mostra o convite para o Instagram.
 */
export const galeria = [
  { src: '/fotos/degrade.jpg', alt: 'Cliente de perfil com degradê, risca lateral e barba desenhada', rotulo: 'Degradê', largura: 640, altura: 640 },
  { src: '/fotos/platinado.jpg', alt: 'Cliente sorrindo na cadeira com o cabelo platinado, quase branco', rotulo: 'Platinado', largura: 640, altura: 640 },
  { src: '/fotos/cliente-da-casa.jpg', alt: 'Barbeiro com as mãos nos ombros de um cliente de óculos e barba, os dois sorrindo', rotulo: 'Cliente da casa', largura: 540, altura: 960 },
  { src: '/fotos/na-cadeira.jpg', alt: 'Barbeiro de camisa preta com o logo da casa cortando o cabelo de um cliente, com a parede de tijolo e quadros ao fundo', rotulo: 'Na cadeira', largura: 540, altura: 960 },
]

/**
 * As duas fotos do fundo do banner (em preto e branco no site), uma de cada lado: as duas unidades
 * por dentro, das fotos dos cartões delas no Google Maps. A da Matriz foi recortada sem o barbeiro e
 * o cliente; a da Filial não tem ninguém.
 */
export const fotosBanner = [
  { lado: 'esquerda', src: '/fotos/matriz-interior.jpg', alt: 'A Matriz por dentro: cadeira de barbeiro preta, espelhos com moldura de madeira e a parede de tijolo', largura: 896, altura: 900 },
  { lado: 'direita', src: '/fotos/unidade2-interior.jpg', alt: 'A Filial por dentro: tijolo aparente, gaveteiros de madeira, luminárias e a cadeira de barbeiro', largura: 900, altura: 1200 },
]

/**
 * A linha de serviços embaixo das placas do banner, em dois grupos (no celular, um embaixo de cada
 * placa). nomeNoBanner, quando o serviço tem, é o nome curto usado aqui.
 */
export const gruposDoBanner = [
  ['corte', 'barba', 'sobrancelha'],
  ['corte-infantil', 'platinado'],
]

/** Destaques do perfil no Instagram, na ordem em que aparecem lá. */
export const destaquesInstagram = ['Clientes', 'Trabalhos', 'Corte + barba', 'Sorteio do kit', 'Realização']

/** Antes e depois de posts da casa. Use [] para esconder o bloco. */
export const antesEDepois = []

/**
 * Quem atende, com o perfil de cada um no Instagram. ⚠ CONFIRMAR com a casa: as legendas citam o
 * barbeiro Adones, mas sem perfil marcado. Use [] para esconder.
 */
export const quemAtende = []

/* ============================================================
 *  Daqui para baixo é lógica — não precisa editar.
 * ============================================================ */

export const servicoPorId = Object.fromEntries(servicos.map((servico) => [servico.id, servico]))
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

/** [abre, fecha] em minutos para a data, ou null se fechado. */
export function expedienteDoDia(dataTexto) {
  if (datasFechadas.includes(dataTexto)) return null
  const faixa = horarios[diaDaSemana(dataTexto)]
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

/**
 * Horários que o agendamento oferece num dia ('HH:MM'): de intervaloHorarios em intervaloHorarios,
 * da abertura até o último que ainda cabe o serviço antes de fechar; hoje, só a partir de agora mais
 * a antecedência mínima. O site não sabe quem já marcou: é o horário que a pessoa pede, e a equipe
 * confirma na conversa do WhatsApp.
 */
export function horariosDoDia(data, duracao, agora = agoraNoSalao()) {
  if (!dataValida(data) || data < agora.data) return []
  const aberto = expedienteDoDia(data)
  if (!aberto) return []
  const [abertura, fechamento] = aberto
  const tempo = Math.max(duracao, regrasAgendamento.intervaloHorarios)
  const inicioMinimo = data === agora.data ? agora.minutos + regrasAgendamento.antecedenciaMinima : -1
  const lista = []
  for (let inicio = abertura; inicio + tempo <= fechamento; inicio += regrasAgendamento.intervaloHorarios) {
    if (inicio >= inicioMinimo) lista.push(minutosParaHora(inicio))
  }
  return lista
}

/** Os dias que dá para pedir, de hoje até diasAFrente: [{ data, aberto, horarios: quantos horários sobram }] */
export function diasDoAgendamento(duracao, agora = agoraNoSalao()) {
  return Array.from({ length: regrasAgendamento.diasAFrente + 1 }, (_, i) => {
    const data = somarDias(agora.data, i)
    const aberto = Boolean(expedienteDoDia(data))
    return { data, aberto, horarios: aberto ? horariosDoDia(data, duracao, agora).length : 0 }
  })
}
