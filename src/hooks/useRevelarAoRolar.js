import { useEffect } from 'react'

/**
 * Faz os blocos marcados com data-revelar aparecerem quando entram na tela: sobem um pouco e surgem,
 * uma vez só. Quem esconde e anima é o CSS (estilos/animacoes.css), e só quando o main.jsx pôs a
 * classe revelar-ativo no <html>: sem JavaScript, sem IntersectionObserver ou para quem pediu menos
 * movimento no aparelho, tudo aparece normal, parado.
 * Blocos que entram na tela juntos aparecem um logo depois do outro.
 */
export function useRevelarAoRolar() {
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return undefined
    const observador = new IntersectionObserver(
      (entradas) => {
        let ordem = 0
        for (const entrada of entradas) {
          if (!entrada.isIntersecting) continue
          const bloco = entrada.target
          bloco.style.setProperty('--atraso-revelar', `${Math.min(ordem, 4) * 90}ms`)
          bloco.classList.add('revelado')
          observador.unobserve(bloco)
          ordem += 1
        }
      },
      // o bloco precisa entrar um pouco na tela (10% acima da borda de baixo) antes de aparecer
      { rootMargin: '0px 0px -10% 0px' },
    )
    for (const bloco of document.querySelectorAll('[data-revelar]:not(.revelado)')) observador.observe(bloco)
    return () => observador.disconnect()
  }, [])
}
