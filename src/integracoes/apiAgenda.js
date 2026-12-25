export class ErroApi extends Error {
  constructor(mensagem, { status = 0, codigo } = {}) {
    super(mensagem)
    this.status = status
    this.codigo = codigo
  }
  /** Sem servidor por trás (site estático, offline, etc.). */
  get foraDoAr() {
    return this.status === 0 || this.codigo === 'sem_api'
  }
}

async function requisitar(metodo, endereco, { corpo, cabecalhos, tempoLimite = 10000 } = {}) {
  const controlador = new AbortController()
  const temporizador = setTimeout(() => controlador.abort(), tempoLimite)
  let resposta
  try {
    resposta = await fetch(endereco, {
      method: metodo,
      signal: controlador.signal,
      headers: { Accept: 'application/json', ...(corpo ? { 'Content-Type': 'application/json' } : {}), ...cabecalhos },
      body: corpo ? JSON.stringify(corpo) : undefined,
    })
  } catch {
    throw new ErroApi('Sem conexão com a agenda. Verifique sua internet.', { status: 0 })
  } finally {
    clearTimeout(temporizador)
  }
  const respostaJson = resposta.headers.get('content-type')?.includes('application/json')
  if (!respostaJson) throw new ErroApi('Agenda online indisponível.', { status: resposta.status, codigo: 'sem_api' })
  const dados = await resposta.json()
  if (!resposta.ok) throw new ErroApi(dados.erro || 'Algo deu errado.', { status: resposta.status, codigo: dados.codigo })
  return dados
}

const montarConsulta = (parametros) => new URLSearchParams(Object.entries(parametros).filter(([, valor]) => valor != null && valor !== '')).toString()

export const apiAgenda = {
  saude: () => requisitar('GET', '/api/saude', { tempoLimite: 4000 }),
  dias: (servicos, profissional) => requisitar('GET', `/api/dias?${montarConsulta({ servicos: servicos.join(','), profissional })}`),
  disponibilidade: (data, servicos, profissional) => requisitar('GET', `/api/horarios?${montarConsulta({ data, servicos: servicos.join(','), profissional })}`),
  agendar: (pedido) => requisitar('POST', '/api/agendamentos', { corpo: pedido }),
  consultarAgendamento: (id, token) => requisitar('GET', `/api/agendamentos/${encodeURIComponent(id)}?${montarConsulta({ token })}`),
  cancelar: (id, token) => requisitar('POST', `/api/agendamentos/${encodeURIComponent(id)}/cancelar`, { corpo: { token } }),
}

export function apiPainel(senha) {
  const cabecalhos = { Authorization: `Bearer ${senha}` }
  return {
    agenda: (data) => requisitar('GET', `/api/equipe/agenda?${montarConsulta({ data })}`, { cabecalhos }),
    definirSituacao: (id, situacao) => requisitar('PATCH', `/api/equipe/agendamentos/${encodeURIComponent(id)}`, { cabecalhos, corpo: { situacao } }),
    agendar: (pedido) => requisitar('POST', '/api/equipe/agendamentos', { cabecalhos, corpo: pedido }),
    bloquear: (pedido) => requisitar('POST', '/api/equipe/bloqueios', { cabecalhos, corpo: pedido }),
    desbloquear: (id) => requisitar('DELETE', `/api/equipe/bloqueios/${id}`, { cabecalhos }),
  }
}
