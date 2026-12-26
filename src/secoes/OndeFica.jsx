import { Fragment } from 'react'
import { fotoFachada, avaliacoesGoogle, horarios, salao, diaDaSemana } from '../../negocio/salao.js'
import { LINK_ROTA, LINK_MAPA, arquivoPublico, linkWhatsApp } from '../integracoes/links.js'
import { situacaoDeFuncionamento, rotuloHora } from '../formatacao/horarios.js'
import { useAgoraNoSalao } from '../hooks/useAgoraNoSalao.js'
import { Icone } from '../componentes/Icone.jsx'
import { Titulo } from '../componentes/Titulo.jsx'

const DIAS_DA_SEMANA = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado']

/* Para chegar: o endereço como título e a rota logo ao lado; a fachada (o que procurar)
   junto do mapa (onde fica); e as quatro coisas que ajudam na chegada. */
export function OndeFica() {
  const agora = useAgoraNoSalao()
  const situacao = situacaoDeFuncionamento(agora)
  const diaDeHoje = diaDaSemana(agora.data)
  const endereco = salao.endereco

  return (
    <section className="secao secao--clara secao--onde-fica" id="visite">
      <div className="conteiner onde-fica">
        <div className="onde-fica__cabecalho" data-revelar>
          <div>
            <p className="chapeu">Onde fica</p>
            <Titulo>{endereco.rua}</Titulo>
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
          </div>
          <div className="onde-fica__acoes">
            <a className="botao botao--escuro botao--grande" href={LINK_ROTA} target="_blank" rel="noopener noreferrer">
              <Icone nome="local" /> Como chegar
            </a>
            {avaliacoesGoogle && (
              <a className="onde-fica__avaliacao" href={LINK_MAPA} target="_blank" rel="noopener noreferrer">
                <span className="onde-fica__estrela" aria-hidden="true">
                  ★
                </span>
                <span className="visualmente-oculto">Nota </span>
                <strong>{avaliacoesGoogle.nota}</strong> no Google · {avaliacoesGoogle.total} avaliações
              </a>
            )}
          </div>
        </div>

        <div className="onde-fica__midia" data-revelar>
          {fotoFachada && (
            <figure className="fachada">
              <img src={arquivoPublico(fotoFachada.src)} alt={fotoFachada.alt} width={fotoFachada.largura} height={fotoFachada.altura} loading="lazy" />
              <figcaption className="fachada__etiqueta">É aqui</figcaption>
            </figure>
          )}
          <div className="mapa">
            <iframe
              title={`Mapa: ${salao.nomeCompleto}`}
              src={`https://maps.google.com/maps?q=${encodeURIComponent(endereco.buscaMapa)}&z=15&output=embed`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>

        <dl className="informacoes" data-revelar>
          {endereco.referencia && (
            <div>
              <dt>Referência</dt>
              <dd>{endereco.referencia}</dd>
            </div>
          )}
          {fotoFachada?.observacao && (
            <div>
              <dt>Fachada</dt>
              <dd>{fotoFachada.observacao}</dd>
            </div>
          )}
          <div>
            <dt>WhatsApp</dt>
            <dd>
              <a href={linkWhatsApp()} target="_blank" rel="noopener noreferrer">
                {salao.telefoneExibicao}
              </a>
            </dd>
          </div>
          <div>
            <dt>Horários</dt>
            <dd>
              {salao.horariosConfirmados ? (
                <>
                  <span className={`situacao${situacao.aberto ? ' situacao--aberta' : ''}`}>
                    <span className="situacao__ponto" aria-hidden="true" />
                    {situacao.rotulo}
                  </span>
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
