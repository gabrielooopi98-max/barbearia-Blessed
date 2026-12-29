import { Icone } from './Icone.jsx'

/* Plaquinha inclinada de ação, como as placas do banner: fica no contorno e, quando a pessoa passa
   no link ou no botão que a contém (ou chega nele pelo teclado, ou toca), uma cópia na cor da casa com a
   letra branca é revelada por cima, da esquerda, com a mesma inclinação. A cópia é só desenho: quem
   usa leitor de tela ouve o rótulo do link ou do botão (dê um aria-label a ele).
   Usada no "Agendar" de cada serviço. Estilos: .placa-acao, em estilos/botoes.css. */
export function PlacaDaAcao({ rotulo, icone, className = '' }) {
  const conteudo = (
    <>
      {rotulo} <Icone nome={icone} tamanho={16} />
    </>
  )
  return (
    <span className={`placa-acao ${className}`.trim()}>
      {conteudo}
      <span className="placa-acao__cheia" aria-hidden="true">
        {conteudo}
      </span>
    </span>
  )
}
