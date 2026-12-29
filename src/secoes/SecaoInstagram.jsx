import { quemAtende, galeria, salao, antesEDepois, destaquesInstagram } from '../../negocio/salao.js'
import { LINK_INSTAGRAM, arquivoPublico } from '../integracoes/links.js'
import { Icone } from '../componentes/Icone.jsx'
import { SeloDaMarca } from '../componentes/Marca.jsx'

/* O perfil da casa, organizado como o próprio Instagram: primeiro a ficha do perfil
   (quem é, quem atende, os destaques), depois o conteúdo (fotos e antes e depois).
   No celular a ficha vai para o fim, para as fotos aparecerem logo depois do @. */
export function SecaoInstagram() {
  const temFotos = galeria.length > 0

  return (
    <section className="secao secao--escura instagram" id="instagram">
      {/* só fundo: câmera do Instagram, corações e listras (public/fundos), nos espaços livres */}
      <div className="instagram__fundo" aria-hidden="true" />
      <div className="instagram__corpo">
        <div className="conteiner instagram__cabecalho" data-revelar>
          <div className="instagram__identificacao">
            <p className="chapeu">Instagram</p>
            <a className="instagram__perfil" href={LINK_INSTAGRAM} target="_blank" rel="noopener noreferrer">
              <SeloDaMarca className="instagram__avatar" />
              <span className="instagram__usuario">@{salao.instagram}</span>
            </a>
            <p className="instagram__texto">Os trabalhos, a resenha e as novidades da casa saem primeiro por lá.</p>
          </div>
          <a className="botao botao--contorno botao--grande" href={LINK_INSTAGRAM} target="_blank" rel="noopener noreferrer">
            <Icone nome="instagram" /> Seguir no Instagram
          </a>
        </div>

        {(quemAtende.length > 0 || temFotos) && (
          <dl className="conteiner perfil" data-revelar>
            {quemAtende.length > 0 && (
              <div className="perfil__linha">
                <dt className="perfil__rotulo">Quem atende</dt>
                <dd className="perfil__valor">
                  <ul className="quem-atende">
                    {quemAtende.map((pessoa) => (
                      <li key={pessoa.instagram}>
                        <a className="quem-atende__item" href={`https://www.instagram.com/${pessoa.instagram}/`} target="_blank" rel="noopener noreferrer">
                          <span className="quem-atende__nome">{pessoa.nome}</span>
                          <span className="quem-atende__funcao">{pessoa.funcao}</span>
                          {pessoa.observacao && <span className="quem-atende__observacao">{pessoa.observacao}</span>}
                          <span className="quem-atende__perfil">
                            @{pessoa.instagram} <Icone nome="seta" tamanho={14} />
                          </span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            )}
            {temFotos && destaquesInstagram.length > 0 && (
              <div className="perfil__linha">
                <dt className="perfil__rotulo">Destaques</dt>
                <dd className="perfil__valor instagram__destaques">
                  {destaquesInstagram.map((destaque) => (
                    <a key={destaque} href={LINK_INSTAGRAM} target="_blank" rel="noopener noreferrer">
                      {destaque}
                    </a>
                  ))}
                </dd>
              </div>
            )}
          </dl>
        )}

        {temFotos && (
          <div className="faixa-fotos" data-revelar>
            {galeria.map((foto) => (
              <a key={foto.src} className="faixa-fotos__item" href={LINK_INSTAGRAM} target="_blank" rel="noopener noreferrer" style={{ '--proporcao': foto.largura / foto.altura }}>
                <img src={arquivoPublico(foto.src)} alt={foto.alt} width={foto.largura} height={foto.altura} loading="lazy" />
                {foto.rotulo && <span className="faixa-fotos__etiqueta">{foto.rotulo}</span>}
                <span className="visualmente-oculto"> (abre o Instagram)</span>
              </a>
            ))}
          </div>
        )}

        {antesEDepois.length > 0 && (
          <div className="conteiner antes-depois">
            <div className="antes-depois__cabecalho" data-revelar>
              <h3 className="antes-depois__titulo">Antes e depois</h3>
            </div>
            <div className="antes-depois__lista">
              {antesEDepois.map((trabalho) => (
                <figure key={trabalho.titulo} className="antes-depois__item" data-revelar>
                  <div className="antes-depois__par">
                    {[
                      ['Antes', trabalho.antes],
                      ['Depois', trabalho.depois],
                    ].map(([rotulo, imagem]) => (
                      <div key={rotulo} className="antes-depois__foto">
                        <img src={arquivoPublico(imagem.src)} alt={imagem.alt} width={imagem.largura} height={imagem.altura} loading="lazy" />
                        <span className={`antes-depois__etiqueta${rotulo === 'Depois' ? ' antes-depois__etiqueta--depois' : ''}`} aria-hidden="true">
                          {rotulo}
                        </span>
                      </div>
                    ))}
                  </div>
                  {/* embaixo das fotos, só o botão do post, da largura delas (o nome do trabalho fica para o
                      leitor de tela) */}
                  <figcaption className="antes-depois__legenda">
                    <a className="botao botao--contorno botao--largura-total" href={trabalho.publicacao} target="_blank" rel="noopener noreferrer">
                      <Icone nome="instagram" /> Ver o post<span className="visualmente-oculto">: {trabalho.titulo}, no Instagram</span>
                    </a>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        )}

        {!temFotos && destaquesInstagram.length > 0 && (
          <div className="conteiner">
            <p className="destaques__titulo">Destaques do perfil</p>
            <ul className="destaques">
              {destaquesInstagram.map((destaque) => (
                <li key={destaque}>
                  {/* as capas dos destaques da casa são o próprio logo */}
                  <a href={LINK_INSTAGRAM} target="_blank" rel="noopener noreferrer" className="destaque">
                    <span className="destaque__anel">
                      <SeloDaMarca className="destaque__selo" />
                    </span>
                    <span className="destaque__nome">{destaque}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  )
}
