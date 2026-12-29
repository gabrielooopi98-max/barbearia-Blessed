import { salao, servicoPorId } from '../../negocio/salao.js'
import { dataPorExtenso } from '../formatacao/datas.js'
import { linkWhatsApp } from '../integracoes/links.js'

/* A mensagem que o agendamento manda para o WhatsApp da casa. A mesma conta monta o texto enviado
   e a prévia que a pessoa vê enquanto escolhe, então o que aparece na tela é o que vai. */

export const ABERTURA_DA_MENSAGEM = `Olá, ${salao.nomeCompleto}! Quero agendar um horário:`
export const FECHAMENTO_DA_MENSAGEM = 'Esse horário está livre? (pedido feito pelo site)'

/** As linhas do pedido, na ordem da mensagem. valor null = ainda não escolhido. */
export function linhasDoPedido({ idsServicos, data, hora, nome, observacao }) {
  const nomes = idsServicos.map((id) => servicoPorId[id]?.nome).filter(Boolean)
  const linhas = [
    { chave: 'servico', rotulo: nomes.length > 1 ? 'Serviços' : 'Serviço', valor: nomes.length ? nomes.join(' + ') : null },
    { chave: 'dia', rotulo: 'Dia', valor: data ? dataPorExtenso(data) : null },
    { chave: 'horario', rotulo: 'Horário', valor: hora || null },
    { chave: 'nome', rotulo: 'Nome', valor: nome.trim() || null },
  ]
  if (observacao.trim()) linhas.push({ chave: 'observacao', rotulo: 'Observação', valor: observacao.trim() })
  return linhas
}

/** O texto da mensagem; os rótulos vão entre asteriscos, que o WhatsApp mostra em negrito. */
export function montarMensagem(pedido) {
  const linhas = linhasDoPedido(pedido)
    .filter((linha) => linha.valor)
    .map((linha) => `*${linha.rotulo}:* ${linha.valor}`)
  return [ABERTURA_DA_MENSAGEM, '', ...linhas, '', FECHAMENTO_DA_MENSAGEM].join('\n')
}

export const linkDoPedido = (pedido) => linkWhatsApp(montarMensagem(pedido))
