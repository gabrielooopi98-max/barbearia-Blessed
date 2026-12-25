const formatoReais = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 0, maximumFractionDigits: 2 })

export const reais = (valor) => formatoReais.format(valor).replace(/\u00a0/g, ' ')

export function rotuloPreco({ preco, aPartirDe, sobConsulta }) {
  if (sobConsulta || preco == null) return 'Sob consulta'
  return aPartirDe ? `a partir de ${reais(preco)}` : reais(preco)
}
