import { DESENHOS, DEFINICOES_DESENHOS, DESENHO_POR_ICONE } from '../ilustracoes/desenhos.js'

/** Gradientes e filtro das ilustrações. Renderizar uma vez por página. */
export function DefinicoesIlustracoes() {
  return (
    <svg className="ilustracao-definicoes" width="0" height="0" aria-hidden="true" focusable="false">
      <defs dangerouslySetInnerHTML={{ __html: DEFINICOES_DESENHOS }} />
    </svg>
  )
}

/** Ilustração de um serviço. `nome` aceita o ícone da configuração (negocio/salao.js) ou a chave do desenho. */
export function Ilustracao({ nome, tamanho = 56, className = '' }) {
  const chave = DESENHO_POR_ICONE[nome] ?? nome
  const marcacao = DESENHOS[chave]
  if (!marcacao) return null
  return (
    <svg className={`ilustracao ${className}`} viewBox="-6 -6 108 108" width={tamanho} height={tamanho} aria-hidden="true" focusable="false">
      <g filter="url(#ilu-adesivo)" dangerouslySetInnerHTML={{ __html: marcacao }} />
    </svg>
  )
}
