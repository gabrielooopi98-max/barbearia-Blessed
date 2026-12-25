import { salao } from '../../negocio/salao.js'

const escaparTexto = (texto) => String(texto).replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1')
// Horário de Brasília é UTC−3 fixo (sem horário de verão desde 2019): convertemos para UTC.
const carimboUtc = (data, horaTexto) => {
  const [ano, mes, dia] = data.split('-').map(Number)
  const [horas, minutos] = horaTexto.split(':').map(Number)
  return new Date(Date.UTC(ano, mes - 1, dia, horas + 3, minutos)).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
}

/** Gera e baixa um .ics (funciona em Google Agenda, Apple e Outlook). */
export function baixarArquivoAgenda(agendamento) {
  const agora = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
  const local = `${salao.endereco.rua}, ${salao.endereco.cidade} - ${salao.endereco.estado}`
  const linhas = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Blessed//Agenda//PT-BR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${agendamento.id || agendamento.codigo}@blessed`,
    `DTSTAMP:${agora}`,
    `DTSTART:${carimboUtc(agendamento.data, agendamento.hora)}`,
    `DTEND:${carimboUtc(agendamento.data, agendamento.horaFim)}`,
    `SUMMARY:${escaparTexto(`${agendamento.nomesServicos.join(' + ')} · ${salao.nomeCompleto}`)}`,
    `LOCATION:${escaparTexto(local)}`,
    `DESCRIPTION:${escaparTexto(`Código ${agendamento.codigo}. Precisa remarcar? WhatsApp ${salao.telefoneExibicao}`)}`,
    'BEGIN:VALARM',
    'TRIGGER:-PT2H',
    'ACTION:DISPLAY',
    'DESCRIPTION:Seu horário na Blessed é daqui a 2 horas',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ]
  const arquivo = new Blob([linhas.join('\r\n')], { type: 'text/calendar;charset=utf-8' })
  const endereco = URL.createObjectURL(arquivo)
  const link = document.createElement('a')
  link.href = endereco
  link.download = `blessed-${agendamento.data}-${agendamento.hora.replace(':', 'h')}.ics`
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(endereco), 1000)
}
