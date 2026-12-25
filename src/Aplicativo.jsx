import { lazy, Suspense } from 'react'
import { ProvedorAgendamento } from './agendamento/ProvedorAgendamento.jsx'
import PaginaInicial from './PaginaInicial.jsx'

const PainelDaEquipe = lazy(() => import('./administracao/PainelDaEquipe.jsx'))

export default function Aplicativo() {
  const caminho = window.location.pathname.replace(/\/+$/, '')
  if (caminho === '/admin') {
    return (
      <Suspense fallback={null}>
        <PainelDaEquipe />
      </Suspense>
    )
  }
  return (
    <ProvedorAgendamento>
      <PaginaInicial />
    </ProvedorAgendamento>
  )
}
