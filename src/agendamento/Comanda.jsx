import { regrasAgendamento, salao, servicoPorId } from '../../negocio/salao.js'
import { dataPorExtenso } from '../formatacao/datas.js'
import { LINK_MAPA, linkWhatsApp } from '../integracoes/links.js'
import { Icone } from '../componentes/Icone.jsx'
import { Ilustracao } from '../componentes/Ilustracao.jsx'

/**
 * Etapas do agendamento com o que já foi escolhido em cada uma.
 * itens: [{ chave, rotulo, valor, estado: 'concluida'|'atual'|'pendente', alcancavel }]
 */
export function IndicadorDeEtapas({ itens, aoIrPara }) {
  return (
    <ol className="etapas">
      {itens.map((item, i) => (
        <li key={item.chave} className={`etapas__item estado-${item.estado}`}>
          <button
            type="button"
            className="etapas__botao"
            disabled={!item.alcancavel || item.estado === 'atual'}
            onClick={() => aoIrPara(item.chave)}
            aria-current={item.estado === 'atual' ? 'step' : undefined}
          >
            <span className="etapas__numero" aria-hidden="true">
              {item.estado === 'concluida' ? <Icone nome="confirmado" tamanho={14} traco={2.8} /> : i + 1}
            </span>
            <span className="etapas__texto">
              <span className="etapas__rotulo">
                <span className="etapas__longo">{item.rotulo}</span>
                <span className="etapas__curto" aria-hidden="true">
                  {item.curto}
                </span>
              </span>
              <span className="etapas__valor">{item.valor || (item.estado === 'atual' ? 'Agora' : 'A seguir')}</span>
            </span>
          </button>
        </li>
      ))}
    </ol>
  )
}

function LinhaComanda({ rotulo, children, vazia }) {
  return (
    <div className={`comanda__linha${vazia ? ' estado-vazio' : ''}`}>
      <dt>{rotulo}</dt>
      <dd>{children}</dd>
    </div>
  )
}

/** A "comanda": resumo do horário que vai se preenchendo a cada etapa. */
export function Comanda({ idsServicos, rotuloProfissional, data, hora, nome, foraDoAr }) {
  return (
    <div className="comanda">
      <div className="comanda__cabecalho">
        <img src="/logo-blessed.png" alt="" width="52" height="52" />
        <div>
          <span className="comanda__chapeu">{salao.nomeCompleto}</span>
          <strong className="comanda__titulo">Seu horário</strong>
        </div>
      </div>

      {idsServicos.length ? (
        <ul className="comanda__servicos">
          {idsServicos.map((id) => (
            <li key={id}>
              <Ilustracao nome={servicoPorId[id].icone} tamanho={34} />
              <span>{servicoPorId[id].nome}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="comanda__vazio">Os serviços que você escolher aparecem aqui.</p>
      )}

      <dl className="comanda__linhas">
        <LinhaComanda rotulo="Dia" vazia={!data}>
          {data ? dataPorExtenso(data) : 'a escolher'}
        </LinhaComanda>
        <LinhaComanda rotulo="Horário" vazia={!hora}>
          {hora ?? 'a escolher'}
        </LinhaComanda>
        <LinhaComanda rotulo="Atendimento" vazia={!rotuloProfissional}>
          {rotuloProfissional ?? 'a definir'}
        </LinhaComanda>
        <LinhaComanda rotulo="Nome" vazia={!nome}>
          {nome || 'a preencher'}
        </LinhaComanda>
      </dl>

      <div className="comanda__picote" aria-hidden="true" />

      <ul className="comanda__informacoes">
        <li>
          <Icone nome="local" tamanho={18} />
          <span>
            {salao.endereco.rua}, {salao.endereco.cidade}
            <a href={LINK_MAPA} target="_blank" rel="noopener noreferrer">
              Ver no mapa
            </a>
          </span>
        </li>
        <li>
          <Icone nome="whatsapp" tamanho={18} />
          <span>
            Ficou com dúvida?
            <a href={linkWhatsApp('Olá! Estou agendando pelo site e fiquei com uma dúvida.')} target="_blank" rel="noopener noreferrer">
              Chama no WhatsApp
            </a>
          </span>
        </li>
        <li>
          <Icone nome="calendario" tamanho={18} />
          <span>
            {foraDoAr
              ? 'Agenda online fora do ar: seu pedido vai pelo WhatsApp e a equipe confirma.'
              : `Precisa desmarcar? Dá pra cancelar por aqui até ${regrasAgendamento.horasParaCancelar}h antes.`}
          </span>
        </li>
      </ul>
    </div>
  )
}
