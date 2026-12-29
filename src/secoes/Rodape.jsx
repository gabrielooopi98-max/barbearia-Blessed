import { salao, unidades } from '../../negocio/salao.js'
import { LINK_INSTAGRAM, linkRota, linkWhatsApp } from '../integracoes/links.js'
import { Icone } from '../componentes/Icone.jsx'
import { resumoDosHorarios } from '../formatacao/horarios.js'
import { SeloDaMarca, NomeDaMarca } from '../componentes/Marca.jsx'
import { LINKS_NAVEGACAO } from './navegacao.js'

/* Rodapé: a assinatura da casa (logo + o nome, como no cabeçalho, maior), tudo o que se procura no fim
   da página (endereço de cada unidade, contato, horários, atalhos) e a linha legal.
   Sem botão de agendar: ele já está no cabeçalho, no banner, em cada serviço e na barra do celular. */
export function Rodape() {
  const variasUnidades = unidades.length > 1

  return (
    <footer className="rodape">
      <div className="conteiner">
        <div className="rodape__topo">
          <SeloDaMarca className="rodape__selo" />
          {/* o nome igual ao do cabeçalho: o nome do logo e, embaixo, o que a casa é */}
          <p className="rodape__nome">
            <NomeDaMarca className="rodape__nome-marca" />
            <span className="visualmente-oculto">{salao.nome} </span>
            <span className="rodape__nome-tipo">
              {salao.tipo}<span className="rodape__nome-cidade"> · {salao.endereco.cidade}</span>
            </span>
          </p>
        </div>

        <div className="rodape__colunas">
          <div className="rodape__coluna rodape__coluna--endereco">
            <h3>{variasUnidades ? 'Unidades' : 'Endereço'}</h3>
            {unidades.map(({ id, nome, endereco }) => (
              <div key={id} className="rodape__unidade">
                {variasUnidades && <p className="rodape__unidade-nome">{nome}</p>}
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
                <a className="rodape__mais" href={linkRota(endereco)} target="_blank" rel="noopener noreferrer">
                  Como chegar<span className="visualmente-oculto">{variasUnidades ? ` à ${nome}` : ''}</span> <Icone nome="seta" tamanho={14} />
                </a>
              </div>
            ))}
          </div>
          <div className="rodape__coluna rodape__coluna--contato">
            <h3>Contato</h3>
            {unidades.map(({ id, nome, whatsapp, telefoneExibicao }) => (
              <a key={id} href={linkWhatsApp(undefined, whatsapp)} target="_blank" rel="noopener noreferrer">
                WhatsApp {telefoneExibicao}
                {variasUnidades && <span className="rodape__unidade-rotulo"> · {nome}</span>}
              </a>
            ))}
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
          </nav>
        </div>

        <div className="rodape__base">
          <span>
            © {new Date().getFullYear()} {salao.nomeCompleto}
            {salao.desde && ` · desde ${salao.desde}`}
          </span>
        </div>
      </div>
    </footer>
  )
}
