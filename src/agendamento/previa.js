import { agoraNoSalao, servicos } from '../../negocio/salao.js'
import { apiAgenda } from '../integracoes/apiAgenda.js'

/** Serviço usado nas prévias de agenda do site (card do topo e faixa "próximos dias"). */
export const SERVICO_DA_PREVIA = servicos[0]

/**
 * Prévia de horários livres: o "próximo horário livre" do banner.
 * Só aparece quando o horário de funcionamento estiver confirmado na configuração
 * e o servidor da agenda estiver no ar — nunca mostra horário inventado.
 */
export async function carregarPrevia() {
  const hoje = agoraNoSalao().data
  const ids = [SERVICO_DA_PREVIA.id]
  const { dias } = await apiAgenda.dias(ids, 'qualquer')
  const primeiro = dias.find((dia) => dia.livres > 0)
  let proximo = null
  if (primeiro) {
    const { horarios } = await apiAgenda.disponibilidade(primeiro.data, ids, 'qualquer')
    if (horarios[0]) proximo = { data: primeiro.data, hora: horarios[0].hora }
  }
  return { hoje, dias, proximo }
}
