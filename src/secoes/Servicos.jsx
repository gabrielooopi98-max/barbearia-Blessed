import { salao, areas, servicos } from '../../negocio/salao.js'
import { LINK_INSTAGRAM, linkWhatsApp } from '../integracoes/links.js'
import { useAgendamento } from '../agendamento/contextoAgendamento.js'
import { Icone } from '../componentes/Icone.jsx'
import { Titulo } from '../componentes/Titulo.jsx'
import { PlacaDaAcao } from '../componentes/PlacaDaAcao.jsx'

/* Uma linha por serviço; a linha inteira leva ao agendamento dele (ou ao WhatsApp, quando é sob consulta).
   A ação é uma plaquinha inclinada (PlacaDaAcao); o ::after do botão cobre a linha toda, então passar
   em qualquer ponto da linha já enche a placa. */
function LinhaServico({ servico }) {
  const { abrirAgendamento } = useAgendamento()
  return (
    <li className="catalogo__item">
      <span className="catalogo__nome">{servico.nome}</span>
      <span className="catalogo__descricao">{servico.descricao}</span>
      {servico.sobConsulta ? (
        <a
          className="catalogo__acao"
          href={linkWhatsApp(`Olá! Quero saber sobre ${servico.nome.toLowerCase()} na ${salao.nomeCompleto}.`)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Falar sobre ${servico.nome} no WhatsApp`}
        >
          <PlacaDaAcao rotulo="Conversar" icone="whatsapp" />
        </a>
      ) : (
        <button className="catalogo__acao" onClick={() => abrirAgendamento({ idServico: servico.id })} aria-label={`Agendar ${servico.nome}`}>
          <PlacaDaAcao rotulo="Agendar" icone="seta" />
        </button>
      )}
    </li>
  )
}

/* Como a tabela de serviços de uma barbearia: o título e os valores ficam à esquerda
   (parados enquanto a lista rola, no computador) e cada área vem à direita, com seus serviços. */
export function Servicos() {
  return (
    <section className="secao secao--clara servicos" id="servicos">
      {/* só fundo: poste, tesoura e máquina (public/fundos). No computador é uma moldura
          parada na tela enquanto a lista rola; no celular abre a seção. */}
      <div className="servicos__fundo" aria-hidden="true" />
      <div className="conteiner servicos__grade">
        <div className="servicos__lateral">
          <div className="servicos__cabecalho" data-revelar>
            <p className="chapeu">Serviços</p>
            <Titulo>Cada detalhe do seu visual importa.</Titulo>
            <p className="servicos__nota">
              Toque no serviço para ir direto ao agendamento. As novidades saem primeiro no{' '}
              <a href={LINK_INSTAGRAM} target="_blank" rel="noopener noreferrer">
                Instagram
              </a>
              .
            </p>
          </div>
          <div className="valores" data-revelar>
            <h3 className="valores__titulo">Valores</h3>
            <p className="valores__texto">Os valores e os detalhes de cada serviço a gente passa pelo WhatsApp, sem compromisso.</p>
            <a className="botao" href={linkWhatsApp('Olá! Gostaria de saber os valores dos serviços.')} target="_blank" rel="noopener noreferrer">
              <Icone nome="whatsapp" /> Consultar valores
            </a>
          </div>
        </div>

        <div className="catalogo">
          {areas.map((area) => (
            <div className="catalogo__grupo" key={area.id} data-revelar>
              <div className="catalogo__cabecalho">
                <h3 className="catalogo__titulo">{area.rotulo}</h3>
                {area.resumo && <p className="catalogo__resumo">{area.resumo}</p>}
              </div>
              <ul className="catalogo__lista">
                {servicos
                  .filter((servico) => servico.area === area.id)
                  .map((servico) => (
                    <LinhaServico servico={servico} key={servico.id} />
                  ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
