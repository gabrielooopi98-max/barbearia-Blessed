import { useEffect, useRef } from 'react'

/** Trava a rolagem do body enquanto ativo. */
export function useTravarRolagem(ativos) {
  useEffect(() => {
    if (!ativos) return
    document.body.classList.add('estado-travado')
    return () => document.body.classList.remove('estado-travado')
  }, [ativos])
}

/** Mantém o foco dentro do container (modal acessível) e devolve ao fechar. */
export function usePrenderFoco(ativos, aoEscapar) {
  const ref = useRef(null)
  const refEscape = useRef(aoEscapar)
  useEffect(() => {
    refEscape.current = aoEscapar
  })
  useEffect(() => {
    if (!ativos) return
    const focoAnterior = document.activeElement
    const elemento = ref.current
    const focaveis = 'a[href],button:not([disabled]),input:not([disabled]):not([tabindex="-1"]),select,textarea,[tabindex]:not([tabindex="-1"])'
    requestAnimationFrame(() => {
      const primeiro = elemento?.querySelector('[data-foco-inicial]') || elemento?.querySelector(focaveis)
      primeiro?.focus({ preventScroll: true })
    })
    const aoTeclar = (evento) => {
      if (evento.key === 'Escape') {
        evento.stopPropagation()
        refEscape.current?.()
        return
      }
      if (evento.key !== 'Tab' || !elemento) return
      const elementos = [...elemento.querySelectorAll(focaveis)].filter((candidato) => candidato.offsetParent !== null)
      if (!elementos.length) return
      const primeiro = elementos[0]
      const ultimo = elementos[elementos.length - 1]
      if (evento.shiftKey && document.activeElement === primeiro) {
        evento.preventDefault()
        ultimo.focus()
      } else if (!evento.shiftKey && document.activeElement === ultimo) {
        evento.preventDefault()
        primeiro.focus()
      }
    }
    document.addEventListener('keydown', aoTeclar)
    return () => {
      document.removeEventListener('keydown', aoTeclar)
      if (focoAnterior instanceof HTMLElement) focoAnterior.focus({ preventScroll: true })
    }
  }, [ativos])
  return ref
}
