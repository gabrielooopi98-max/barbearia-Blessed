import { horarios } from '../../negocio/salao.js'

const DIAS_ABREVIADOS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']
export const rotuloHora = (hora) => hora.replace(/^0/, '').replace(':00', 'h').replace(/^(\d+):(\d+)$/, '$1h$2')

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
