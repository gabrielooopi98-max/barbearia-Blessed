import { createContext, useContext } from 'react'

export const ContextoAgendamento = createContext({
  abrirAgendamento: () => {},
  abrirMeusHorarios: () => {},
  estaAberto: false,
  totalMeusHorarios: 0,
  apiNoAr: null,
})

export const useAgendamento = () => useContext(ContextoAgendamento)
