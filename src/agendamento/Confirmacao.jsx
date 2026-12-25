import { salao } from '../../negocio/salao.js'
import { reais } from '../formatacao/precos.js'
import { dataPorExtenso } from '../formatacao/datas.js'
import { LINK_MAPA, linkWhatsApp } from '../integracoes/links.js'
import { baixarArquivoAgenda } from '../integracoes/arquivoAgenda.js'
import { Icone } from '../componentes/Icone.jsx'
import { Ilustracao } from '../componentes/Ilustracao.jsx'

export function Confirmacao({ resultado, aoVerMeus, aoFechar }) {
  const agendamento = resultado.agendamento
  const [diaSemana, resto] = dataPorExtenso(agendamento.data).split(', ')
  const mensagem = `Olá! Acabei de agendar pelo site: ${agendamento.nomesServicos.join(' + ')}, ${dataPorExtenso(agendamento.data).toLowerCase()} às ${agendamento.hora}. Código ${agendamento.codigo}.`

  return (
    <div className="agendamento-concluido">
      <div className="agendamento-concluido__cabecalho">
        <Ilustracao nome="comanda" tamanho={88} />
        <h3 className="agendamento-concluido__titulo" data-foco-inicial tabIndex={-1}>
          Horário marcado!
        </h3>
        <p>Guarde o código abaixo. Se precisar mudar algo, é só chamar no WhatsApp.</p>
      </div>

      <div className="comanda comanda--concluida">
        <div className="comanda__cabecalho">
          <img src="/logo-blessed.png" alt="" width="52" height="52" />
          <div>
            <span className="comanda__chapeu">{salao.nomeCompleto}</span>
            <strong className="comanda__titulo">Seu horário</strong>
          </div>
        </div>
        <div className="comanda__quando">
          <p className="comanda__data">
            {diaSemana}, {resto}
          </p>
          <p className="comanda__hora">
            <small>às</small> {agendamento.hora}
          </p>
          <span className="carimbo">Confirmado</span>
        </div>
        <dl className="comanda__linhas">
          <div className="comanda__linha">
            <dt>Serviço</dt>
            <dd>{agendamento.nomesServicos.join(' + ')}</dd>
          </div>
          <div className="comanda__linha">
            <dt>Atendimento</dt>
            <dd>{agendamento.nomeProfissional}</dd>
          </div>
          {agendamento.preco != null && (
            <div className="comanda__linha">
              <dt>Valor</dt>
              <dd className="numeros-tabulares">{reais(agendamento.preco)}</dd>
            </div>
          )}
          <div className="comanda__linha">
            <dt>Onde</dt>
            <dd>
              {salao.endereco.rua}, {salao.endereco.cidade}
            </dd>
          </div>
        </dl>
        <div className="comanda__picote" aria-hidden="true" />
        <div className="comanda__codigo">
          <span>Código</span>
          <strong>{agendamento.codigo}</strong>
        </div>
      </div>

      <div className="agendamento-concluido__acoes">
        <button type="button" className="botao botao--vermelho botao--grande botao--largura-total" onClick={() => baixarArquivoAgenda(agendamento)}>
          <Icone nome="calendario" /> Salvar na agenda do celular
        </button>
        <div className="agendamento-concluido__par">
          <a className="botao botao--discreto botao--largura-total" href={linkWhatsApp(mensagem)} target="_blank" rel="noopener noreferrer">
            <Icone nome="whatsapp" /> Mandar comprovante
          </a>
          <a className="botao botao--discreto botao--largura-total" href={LINK_MAPA} target="_blank" rel="noopener noreferrer">
            <Icone nome="local" /> Como chegar
          </a>
        </div>
        <div className="agendamento-concluido__links">
          <button type="button" className="botao-texto" onClick={aoVerMeus}>
            Ver meus horários
          </button>
          <button type="button" className="botao-texto" onClick={aoFechar}>
            Voltar para o site
          </button>
        </div>
      </div>
    </div>
  )
}

export function ConfirmacaoWhatsApp({ link, aoFechar }) {
  return (
    <div className="agendamento-concluido">
      <div className="agendamento-concluido__cabecalho">
        <span className="agendamento-concluido__whatsapp" aria-hidden="true">
          <Icone nome="whatsapp" tamanho={34} />
        </span>
        <h3 className="agendamento-concluido__titulo" data-foco-inicial tabIndex={-1}>
          Falta só enviar.
        </h3>
        <p>Abrimos o WhatsApp com seu pedido pronto. Envie a mensagem e a equipe confirma o horário. Se a janela não abriu, use o botão abaixo.</p>
      </div>
      <div className="agendamento-concluido__acoes">
        <a className="botao botao--vermelho botao--grande botao--largura-total" href={link} target="_blank" rel="noopener noreferrer">
          <Icone nome="whatsapp" /> Abrir WhatsApp
        </a>
        <div className="agendamento-concluido__links">
          <button type="button" className="botao-texto" onClick={aoFechar}>
            Voltar para o site
          </button>
        </div>
      </div>
    </div>
  )
}
