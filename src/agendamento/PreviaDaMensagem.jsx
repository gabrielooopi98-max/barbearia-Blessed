import { salao } from '../../negocio/salao.js'
import { Icone } from '../componentes/Icone.jsx'
import { ABERTURA_DA_MENSAGEM, FECHAMENTO_DA_MENSAGEM, linhasDoPedido } from './mensagemDoPedido.js'

/* o que falta escolher, no lugar de cada linha ainda vazia */
const FALTA = {
  servico: 'escolha no passo 1',
  dia: 'escolha no passo 2',
  horario: 'escolha no passo 2',
  nome: 'preencha no passo 3',
}

/** A mensagem do pedido como ela vai chegar no WhatsApp da casa, montada ao vivo. */
export function PreviaDaMensagem({ pedido, titulo = 'Sua mensagem', className = '' }) {
  const linhas = linhasDoPedido(pedido)
  return (
    <figure className={`previa-mensagem ${className}`}>
      <figcaption className="previa-mensagem__cabecalho">
        <span className="previa-mensagem__titulo">{titulo}</span>
        <span className="previa-mensagem__destino">
          <Icone nome="whatsapp" tamanho={15} /> Vai para o WhatsApp da {salao.nome} · {salao.telefoneExibicao}
        </span>
      </figcaption>
      <div className="previa-mensagem__balao">
        <p>{ABERTURA_DA_MENSAGEM}</p>
        <dl className="previa-mensagem__linhas">
          {linhas.map((linha) => (
            <div key={linha.chave} className="previa-mensagem__linha">
              <dt>{linha.rotulo}:</dt>
              <dd>{linha.valor ?? <span className="previa-mensagem__falta">{FALTA[linha.chave]}</span>}</dd>
            </div>
          ))}
        </dl>
        <p>{FECHAMENTO_DA_MENSAGEM}</p>
      </div>
    </figure>
  )
}
