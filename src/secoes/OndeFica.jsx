import { Fragment } from 'react'
import { unidades, horarios, salao, diaDaSemana } from '../../negocio/salao.js'
import { arquivoPublico, linkMapa, linkRota, linkWhatsApp } from '../integracoes/links.js'
import { rotuloHora } from '../formatacao/horarios.js'
import { useAgoraNoSalao } from '../hooks/useAgoraNoSalao.js'
import { Icone } from '../componentes/Icone.jsx'
import { Titulo } from '../componentes/Titulo.jsx'

const DIAS_DA_SEMANA = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado']
const QUANTAS = { 2: 'Duas', 3: 'Três', 4: 'Quatro' }

/* Uma unidade: o endereço como título e a rota logo ao lado; a fachada (o que procurar)
   junto do mapa (onde fica). */
function Unidade({ unidade, chapeu, nivelDoTitulo }) {
  const { endereco, foto, avaliacoes } = unidade
  return (
    <article className="unidade" aria-label={chapeu}>
      <div className="onde-fica__cabecalho" data-revelar>
        <div>
          <p className="chapeu">{chapeu}</p>
          <Titulo como={nivelDoTitulo}>{endereco.rua}</Titulo>
          {endereco.complemento && <p className="onde-fica__complemento">{endereco.complemento}</p>}
          <p className="onde-fica__cidade">
            {[endereco.bairro, `${endereco.cidade} – ${endereco.estado}`, endereco.cep && `CEP ${endereco.cep}`].filter(Boolean).map((parte, i, partes) => (
              <Fragment key={parte}>
                <span>
                  {parte}
                  {i < partes.length - 1 && ' ·'}
                </span>
                {i < partes.length - 1 && ' '}
              </Fragment>
            ))}
          </p>
          {endereco.referencia && <p className="onde-fica__referencia">{endereco.referencia}</p>}
        </div>
        <div className="onde-fica__acoes">
          <a className="botao botao--escuro botao--grande" href={linkRota(endereco)} target="_blank" rel="noopener noreferrer">
            <Icone nome="local" /> Como chegar
          </a>
          {avaliacoes && (
            <a className="onde-fica__avaliacao" href={linkMapa(endereco)} target="_blank" rel="noopener noreferrer">
              <span className="onde-fica__estrela" aria-hidden="true">
                ★
              </span>
              <span className="visualmente-oculto">Nota </span>
              <strong>{avaliacoes.nota}</strong> no Google · {avaliacoes.total} avaliações
            </a>
          )}
        </div>
      </div>

      <div className="onde-fica__midia" data-revelar>
        {foto && (
          <figure className="fachada" style={{ aspectRatio: `${foto.largura} / ${foto.altura}` }}>
            <img src={arquivoPublico(foto.src)} alt={foto.alt} width={foto.largura} height={foto.altura} loading="lazy" />
            <figcaption className="fachada__etiqueta">É aqui</figcaption>
          </figure>
        )}
        <div className="mapa">
          <iframe
            title={`Mapa: ${salao.nomeCompleto}${unidades.length > 1 ? `, ${unidade.nome}` : ''}`}
            src={`https://maps.google.com/maps?q=${encodeURIComponent(endereco.buscaMapa)}&z=15&output=embed`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>
    </article>
  )
}

/* Para chegar: cada unidade com o seu endereço, a sua fachada e o seu mapa; embaixo, o que vale
   para todas (WhatsApp e horários). Com uma unidade só, o endereço dela é o título da seção. */
export function OndeFica() {
  const agora = useAgoraNoSalao()
  const diaDeHoje = diaDaSemana(agora.data)
  const variasUnidades = unidades.length > 1
  const cidades = [...new Set(unidades.map((unidade) => unidade.endereco.cidade))]

  return (
    <section className="secao secao--clara secao--onde-fica" id="visite">
      <div className="conteiner onde-fica">
        {variasUnidades && (
          <div className="onde-fica__topo" data-revelar>
            <p className="chapeu">Onde fica</p>
            <Titulo>
              {QUANTAS[unidades.length] ?? unidades.length} unidades{cidades.length === 1 ? ` em ${cidades[0]}` : ''}
            </Titulo>
          </div>
        )}

        {unidades.map((unidade) => (
          <Unidade
            key={unidade.id}
            unidade={unidade}
            chapeu={variasUnidades ? `${unidade.nome} · ${unidade.endereco.bairro}` : 'Onde fica'}
            nivelDoTitulo={variasUnidades ? 'h3' : 'h2'}
          />
        ))}

        <dl className="informacoes" data-revelar>
          <div>
            <dt>WhatsApp</dt>
            {unidades.map((unidade) => (
              <dd key={unidade.id}>
                <a href={linkWhatsApp(undefined, unidade.whatsapp)} target="_blank" rel="noopener noreferrer">
                  {unidade.telefoneExibicao}
                </a>
                {variasUnidades && <span className="informacoes__unidade"> · {unidade.nome}</span>}
              </dd>
            ))}
          </div>
          <div>
            <dt>Horários</dt>
            <dd>
              {salao.horariosConfirmados ? (
                <>
                  <table className="horarios">
                    <tbody>
                      {[1, 2, 3, 4, 5, 6, 0].map((dia) => (
                        <tr key={dia} className={dia === diaDeHoje ? 'estado-hoje' : ''}>
                          <td>{DIAS_DA_SEMANA[dia]}</td>
                          <td>{horarios[dia] ? `${rotuloHora(horarios[dia][0])} – ${rotuloHora(horarios[dia][1])}` : 'Fechado'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {variasUnidades && <span className="informacoes__unidade">Nas {unidades.length === 2 ? 'duas' : 'todas as'} unidades</span>}
                </>
              ) : (
                <a href={linkWhatsApp('Olá! Qual o horário de funcionamento de vocês?')} target="_blank" rel="noopener noreferrer">
                  Confirme pelo WhatsApp
                </a>
              )}
            </dd>
          </div>
        </dl>
      </div>
    </section>
  )
}
