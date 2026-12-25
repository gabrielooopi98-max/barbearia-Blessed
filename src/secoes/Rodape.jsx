import { salao } from '../../negocio/salao.js'
import { LINK_ROTA, LINK_INSTAGRAM, linkWhatsApp } from '../integracoes/links.js'
import { useAgendamento } from '../agendamento/contextoAgendamento.js'
import { Icone } from '../componentes/Icone.jsx'
import { resumoDosHorarios } from '../formatacao/horarios.js'
import { SeloDaMarca } from '../componentes/Marca.jsx'
import { LINKS_NAVEGACAO } from './navegacao.js'

/* Rodapé: a assinatura da casa (logo + a frase do letreiro), tudo o que se procura no fim
   da página (endereço, contato, horários, atalhos) e a linha legal com "voltar ao topo".
   Sem botão de agendar: ele já está no cabeçalho, no banner, em cada serviço e na barra do celular. */
export function Rodape() {
  const { abrirMeusHorarios, totalMeusHorarios } = useAgendamento()
  const endereco = salao.endereco

  return (
    <footer className="rodape">
      <div className="conteiner">
        <div className="rodape__topo">
          <SeloDaMarca className="rodape__selo" />
          <div className="rodape__assinatura">
            {salao.lema && <p className="rodape__lema">{salao.lema}.</p>}
            <p className="rodape__nome">
              {salao.nomeCompleto}
              {salao.desde && <span> · desde {salao.desde}</span>}
            </p>
          </div>
        </div>

        <div className="rodape__colunas">
          <div className="rodape__coluna rodape__coluna--endereco">
            <h3>Endereço</h3>
            {/* cada pedaço inteiro: a linha só quebra entre a rua e a quadra/lote */}
            <address>
              <span className="rodape__inteiro">
                {endereco.rua}
                {endereco.complemento && ','}
              </span>{' '}
              {endereco.complemento && <span className="rodape__inteiro">{endereco.complemento}</span>}
              {endereco.bairro && (
                <>
                  <br />
                  <span className="rodape__inteiro">{endereco.bairro}</span>
                </>
              )}
              <br />
              <span className="rodape__inteiro">
                {endereco.cidade} – {endereco.estado}
              </span>
              {endereco.cep && (
                <>
                  <br />
                  <span className="rodape__inteiro">CEP {endereco.cep}</span>
                </>
              )}
            </address>
            <a className="rodape__mais" href={LINK_ROTA} target="_blank" rel="noopener noreferrer">
              Como chegar <Icone nome="seta" tamanho={14} />
            </a>
          </div>
          <div className="rodape__coluna rodape__coluna--contato">
            <h3>Contato</h3>
            <a href={linkWhatsApp()} target="_blank" rel="noopener noreferrer">
              WhatsApp {salao.telefoneExibicao}
            </a>
            <a href={LINK_INSTAGRAM} target="_blank" rel="noopener noreferrer">
              @{salao.instagram}
            </a>
          </div>
          <div className="rodape__coluna rodape__coluna--horarios">
            <h3>Horários</h3>
            {salao.horariosConfirmados ? (
              resumoDosHorarios().map((linha) => <span key={linha}>{linha}</span>)
            ) : (
              <a href={linkWhatsApp('Olá! Qual o horário de funcionamento de vocês?')} target="_blank" rel="noopener noreferrer">
                Confirme pelo WhatsApp
              </a>
            )}
          </div>
          <nav className="rodape__coluna rodape__coluna--navegacao" aria-label="Atalhos do rodapé">
            <h3>No site</h3>
            {LINKS_NAVEGACAO.map((link) => (
              <a key={link.href} href={link.href}>
                {link.rotulo}
              </a>
            ))}
            {totalMeusHorarios > 0 && (
              <button type="button" className="rodape__meus-horarios" onClick={abrirMeusHorarios}>
                Meus horários ({totalMeusHorarios})
              </button>
            )}
          </nav>
        </div>

        <div className="rodape__base">
          <span>
            © {new Date().getFullYear()} {salao.nomeCompleto}
          </span>
          <span className="rodape__links">
            <a href="/admin">Área da equipe</a>
            <a href="#inicio">
              Voltar ao topo <span aria-hidden="true">↑</span>
            </a>
          </span>
        </div>
      </div>
    </footer>
  )
}
