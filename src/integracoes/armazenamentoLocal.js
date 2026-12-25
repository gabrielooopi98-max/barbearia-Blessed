const CHAVE_PERFIL = 'blessed:cliente'
const CHAVE_AGENDAMENTOS = 'blessed:agendamentos'

const ler = (chave, padrao) => {
  try {
    const valor = JSON.parse(localStorage.getItem(chave))
    return valor ?? padrao
  } catch {
    return padrao
  }
}
const gravar = (chave, valor) => {
  try {
    localStorage.setItem(chave, JSON.stringify(valor))
  } catch {
    /* modo privado ou armazenamento cheio: segue sem salvar */
  }
}

export const carregarPerfil = () => ler(CHAVE_PERFIL, null)
export const salvarPerfil = (perfil) => gravar(CHAVE_PERFIL, perfil)
export const apagarPerfil = () => {
  try {
    localStorage.removeItem(CHAVE_PERFIL)
  } catch {
    /* ignora */
  }
}

/** Agendamentos feitos neste aparelho: [{ id, token, agendamento }] */
export const carregarMeusAgendamentos = () => {
  const lista = ler(CHAVE_AGENDAMENTOS, [])
  return Array.isArray(lista) ? lista.filter((item) => item && item.id && item.token && item.agendamento) : []
}
export const salvarMeuAgendamento = (registro) => gravar(CHAVE_AGENDAMENTOS, [registro, ...carregarMeusAgendamentos().filter((item) => item.id !== registro.id)].slice(0, 20))
export const atualizarMeuAgendamento = (id, agendamento) => gravar(CHAVE_AGENDAMENTOS, carregarMeusAgendamentos().map((item) => (item.id === id ? { ...item, agendamento } : item)))
export const removerMeuAgendamento = (id) => gravar(CHAVE_AGENDAMENTOS, carregarMeusAgendamentos().filter((item) => item.id !== id))
