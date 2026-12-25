import { useEffect, useRef, useState } from 'react'

/**
 * Carrega dados assíncronos ligados a uma chave.
 * Quando a chave muda, a resposta antiga é descartada (sem corrida).
 * chave null = não carrega.
 */
export function useDadosRemotos(chave, carregador) {
  const [versao, setVersao] = useState(0)
  const [estado, setEstado] = useState({ chave: null, dados: undefined, erro: null })
  const refCarregador = useRef(carregador)
  useEffect(() => {
    refCarregador.current = carregador
  })

  const chaveCompleta = chave == null ? null : `${chave}#${versao}`

  useEffect(() => {
    if (chaveCompleta == null) return
    let ativo = true
    Promise.resolve()
      .then(() => refCarregador.current())
      .then(
        (dados) => ativo && setEstado({ chave: chaveCompleta, dados, erro: null }),
        (erro) => ativo && setEstado({ chave: chaveCompleta, dados: undefined, erro }),
      )
    return () => {
      ativo = false
    }
  }, [chaveCompleta])

  const resolvido = chaveCompleta != null && estado.chave === chaveCompleta
  return {
    dados: resolvido ? estado.dados : undefined,
    erro: resolvido ? estado.erro : null,
    carregando: chaveCompleta != null && !resolvido,
    /** Último resultado recebido (mesmo de outra chave) — útil para não piscar a tela ao atualizar. */
    ultimo: { chave: estado.chave, dados: estado.dados },
    recarregar: () => setVersao((atual) => atual + 1),
  }
}
