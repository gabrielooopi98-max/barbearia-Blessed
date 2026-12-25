import { expedienteDoDia, horarios, minutosParaHora } from '../../negocio/salao.js'

const DIAS_ABREVIADOS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']
export const rotuloHora = (hora) => hora.replace(/^0/, '').replace(':00', 'h').replace(/^(\d+):(\d+)$/, '$1h$2')

export function rotuloDuracao(minutos) {
  if (!minutos) return ''
  const horas = Math.floor(minutos / 60)
  const resto = minutos % 60
  if (!horas) return `${resto} min`
  return resto ? `${horas}h${String(resto).padStart(2, '0')}` : `${horas}h`
}

/** Agrupa dias seguidos com o mesmo horário: ["Seg a qui · 9h–19h", "Sex · 9h–20h", ...] */
export function resumoDosHorarios() {
  const ordem = [1, 2, 3, 4, 5, 6, 0]
  const grupos = []
  for (const dia of ordem) {
    const faixa = horarios[dia]
    const rotulo = faixa ? `${rotuloHora(faixa[0])}–${rotuloHora(faixa[1])}` : null
    const ultimo = grupos[grupos.length - 1]
    if (ultimo && ultimo.rotulo === rotulo) ultimo.dias.push(dia)
    else grupos.push({ rotulo, dias: [dia] })
  }
  return grupos
    .filter((grupo) => grupo.rotulo)
    .map((grupo) => {
      const primeiroDia = DIAS_ABREVIADOS[grupo.dias[0]]
      const ultimoDia = DIAS_ABREVIADOS[grupo.dias[grupo.dias.length - 1]].toLowerCase()
      const dias = grupo.dias.length === 1 ? primeiroDia : grupo.dias.length === 2 ? `${primeiroDia} e ${ultimoDia}` : `${primeiroDia} a ${ultimoDia}`
      return `${dias} · ${grupo.rotulo}`
    })
}

/** Aberto/fechado agora, com o próximo horário de abertura. */
export function situacaoDeFuncionamento(agora) {
  const hoje = expedienteDoDia(agora.data)
  if (hoje && agora.minutos >= hoje[0] && agora.minutos < hoje[1]) {
    return { aberto: true, rotulo: `Aberto agora · até ${rotuloHora(minutosParaHora(hoje[1]))}` }
  }
  if (hoje && agora.minutos < hoje[0]) {
    return { aberto: false, rotulo: `Fechado · abre hoje às ${rotuloHora(minutosParaHora(hoje[0]))}` }
  }
  const nomesDosDias = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado']
  for (let i = 1; i <= 7; i++) {
    const data = new Date(`${agora.data}T12:00:00Z`)
    data.setUTCDate(data.getUTCDate() + i)
    const dataTexto = data.toISOString().slice(0, 10)
    const expediente = expedienteDoDia(dataTexto)
    if (expediente) {
      const quando = i === 1 ? 'amanhã' : nomesDosDias[data.getUTCDay()]
      return { aberto: false, rotulo: `Fechado · abre ${quando} às ${rotuloHora(minutosParaHora(expediente[0]))}` }
    }
  }
  return { aberto: false, rotulo: 'Fechado' }
}
