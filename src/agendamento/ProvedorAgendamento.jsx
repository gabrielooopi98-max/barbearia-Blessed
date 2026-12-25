import { useEffect, useState } from 'react'
import { ContextoAgendamento } from './contextoAgendamento.js'
import { PainelAgendamento } from './PainelAgendamento.jsx'
import { apiAgenda } from '../integracoes/apiAgenda.js'
import { carregarMeusAgendamentos } from '../integracoes/armazenamentoLocal.js'
import { agoraNoSalao } from '../../negocio/salao.js'

const contarProximos = () => {
  const hoje = agoraNoSalao().data
  return carregarMeusAgendamentos().filter((registro) => registro.agendamento.situacao === 'confirmado' && registro.agendamento.data >= hoje).length
}

export function ProvedorAgendamento({ children }) {
  const [painel, setPainel] = useState(null) // { modo: 'agendar'|'meus', idServico?, data?, chave }
  const [totalMeusHorarios, setTotalMeusHorarios] = useState(contarProximos)
  const [apiNoAr, setApiNoAr] = useState(null)

  useEffect(() => {
    let ativo = true
    apiAgenda.saude().then(
      () => ativo && setApiNoAr(true),
      () => ativo && setApiNoAr(false),
    )
    return () => {
      ativo = false
    }
  }, [])

  /* O agendamento ocupa uma entrada no histórico: o "voltar" do celular fecha o agendamento em vez de sair do site. */
  useEffect(() => {
    if (window.history.state?.agendamento) window.history.replaceState(null, '')
    const aoVoltarHistorico = () => {
      setPainel(null)
      setTotalMeusHorarios(contarProximos())
    }
    window.addEventListener('popstate', aoVoltarHistorico)
    return () => window.removeEventListener('popstate', aoVoltarHistorico)
  }, [])

  const mostrar = (proximo) => {
    if (!window.history.state?.agendamento) window.history.pushState({ agendamento: true }, '')
    setPainel({ ...proximo, chave: Date.now() })
  }
  const fechar = () => {
    if (window.history.state?.agendamento) window.history.back() // o popstate fecha
    else {
      setPainel(null)
      setTotalMeusHorarios(contarProximos())
    }
  }

  const valor = {
    abrirAgendamento: (opcoes = {}) => mostrar({ modo: 'agendar', ...opcoes }),
    abrirMeusHorarios: () => mostrar({ modo: 'meus' }),
    estaAberto: painel != null,
    totalMeusHorarios,
    apiNoAr,
  }

  return (
    <ContextoAgendamento.Provider value={valor}>
      {children}
      {painel && (
        <PainelAgendamento
          key={painel.chave}
          inicial={painel}
          apiNoAr={apiNoAr !== false}
          aoFechar={fechar}
          aoAlterar={() => setTotalMeusHorarios(contarProximos())}
        />
      )}
    </ContextoAgendamento.Provider>
  )
}
