import { createContext, useContext } from 'react'

export const ContextoAgendamento = createContext({
  abrirAgendamento: () => {},
  estaAberto: false,
})

export const useAgendamento = () => useContext(ContextoAgendamento)
