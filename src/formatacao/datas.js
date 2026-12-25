// Datas AAAA-MM-DD são formatadas em UTC ao meio-dia: nunca "pulam" de dia por causa do fuso.
const comoData = (dataTexto) => new Date(`${dataTexto}T12:00:00Z`)
const formatoData = (opcoes) => new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC', ...opcoes })
const formatoDiaCurto = formatoData({ weekday: 'short' })
const formatoDiaLongo = formatoData({ weekday: 'long' })
const formatoDiaMes = formatoData({ day: 'numeric', month: 'long' })
const formatoMesCurto = formatoData({ month: 'short' })

const primeiraMaiuscula = (texto) => texto.charAt(0).toUpperCase() + texto.slice(1)

export const diaDaSemanaCurto = (dataTexto) => primeiraMaiuscula(formatoDiaCurto.format(comoData(dataTexto)).replace('.', ''))
export const diaDaSemanaPorExtenso = (dataTexto) => primeiraMaiuscula(formatoDiaLongo.format(comoData(dataTexto)))
export const numeroDoDia = (dataTexto) => Number(dataTexto.slice(8, 10))
export const mesAbreviado = (dataTexto) => formatoMesCurto.format(comoData(dataTexto)).replace('.', '')
export const dataPorExtenso = (dataTexto) => `${diaDaSemanaPorExtenso(dataTexto)}, ${formatoDiaMes.format(comoData(dataTexto))}`

/** "Hoje", "Amanhã" ou "Sáb, 27 dez". */
export function diaRelativo(dataTexto, hoje) {
  const diferenca = Math.round((comoData(dataTexto) - comoData(hoje)) / 86400000)
  if (diferenca === 0) return 'Hoje'
  if (diferenca === 1) return 'Amanhã'
  return `${diaDaSemanaCurto(dataTexto)}, ${numeroDoDia(dataTexto)} ${mesAbreviado(dataTexto)}`
}
