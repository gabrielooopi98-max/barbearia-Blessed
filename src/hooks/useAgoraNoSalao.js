import { useEffect, useState } from 'react'
import { agoraNoSalao } from '../../negocio/salao.js'

/** "Agora" no fuso do salão, atualizado a cada minuto. */
export function useAgoraNoSalao() {
  const [agora, setAgora] = useState(() => agoraNoSalao())
  useEffect(() => {
    const id = setInterval(() => setAgora(agoraNoSalao()), 60_000)
    return () => clearInterval(id)
  }, [])
  return agora
}
