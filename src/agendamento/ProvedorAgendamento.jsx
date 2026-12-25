import { useEffect, useState } from 'react'
import { ContextoAgendamento } from './contextoAgendamento.js'
import { PainelAgendamento } from './PainelAgendamento.jsx'

export function ProvedorAgendamento({ children }) {
  const [painel, setPainel] = useState(null) // { idServico?, chave }

  /* O agendamento ocupa uma entrada no histórico: o "voltar" do celular fecha o agendamento em vez de sair do site. */
  useEffect(() => {
    if (window.history.state?.agendamento) window.history.replaceState(null, '')
    const aoVoltarHistorico = () => setPainel(null)
    window.addEventListener('popstate', aoVoltarHistorico)
    return () => window.removeEventListener('popstate', aoVoltarHistorico)
  }, [])

  const abrir = (opcoes = {}) => {
    if (!window.history.state?.agendamento) window.history.pushState({ agendamento: true }, '')
    setPainel({ ...opcoes, chave: Date.now() })
  }
  const fechar = () => {
    if (window.history.state?.agendamento) window.history.back() // o popstate fecha
    else setPainel(null)
  }

  const valor = { abrirAgendamento: abrir, estaAberto: painel != null }

  return (
    <ContextoAgendamento.Provider value={valor}>
      {children}
      {painel && <PainelAgendamento key={painel.chave} inicial={painel} aoFechar={fechar} />}
    </ContextoAgendamento.Provider>
  )
}
