import { quemAtende, galeria, salao, antesEDepois } from '../../negocio/salao.js'
import { LINK_INSTAGRAM, arquivoPublico } from '../integracoes/links.js'
import { Icone } from '../componentes/Icone.jsx'
import { Ilustracao } from '../componentes/Ilustracao.jsx'
import { SeloDaMarca } from '../componentes/Marca.jsx'

/* Destaques reais do Instagram da casa */
const DESTAQUES = [
  { rotulo: 'Barbearia', icone: 'navalha' },
  { rotulo: 'Cabelos', icone: 'secador' },
  { rotulo: 'Unhas', icone: 'esmalte' },
  { rotulo: 'Promoções salão', icone: 'tesoura' },
  { rotulo: 'Make', icone: 'batom' },
  { rotulo: 'Noivas', icone: 'alianca' },
  { rotulo: 'Tranças', icone: 'tranca' },
  { rotulo: 'Limpeza de pele', icone: 'pote' },
  { rotulo: 'Cone hindu', icone: 'cone' },
]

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
            <p className="instagram__texto">Os trabalhos da casa, as promoções do salão e as novidades saem primeiro por lá.</p>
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
            {temFotos && (
              <div className="perfil__linha">
                <dt className="perfil__rotulo">Destaques</dt>
                <dd className="perfil__valor instagram__destaques">
                  {DESTAQUES.map((destaque) => (
                    <a key={destaque.rotulo} href={LINK_INSTAGRAM} target="_blank" rel="noopener noreferrer">
                      {destaque.rotulo}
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
              <p className="antes-depois__introducao">Dois trabalhos de coloração da Camilla, como saíram no perfil.</p>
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
                  <figcaption className="antes-depois__legenda">
                    <span className="antes-depois__nome">{trabalho.titulo}</span>
                    <a className="antes-depois__link" href={trabalho.publicacao} target="_blank" rel="noopener noreferrer">
                      Ver o post<span className="visualmente-oculto">: {trabalho.titulo}, no Instagram</span> <Icone nome="seta" tamanho={14} />
                    </a>
                    <span className="antes-depois__observacao">{trabalho.observacao}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        )}

        {!temFotos && (
          <div className="conteiner">
            <p className="destaques__titulo">Destaques do perfil</p>
            <ul className="destaques">
              {DESTAQUES.map((destaque) => (
                <li key={destaque.rotulo}>
                  <a href={LINK_INSTAGRAM} target="_blank" rel="noopener noreferrer" className="destaque">
                    <span className="destaque__anel">
                      <Ilustracao nome={destaque.icone} tamanho={64} />
                    </span>
                    <span className="destaque__nome">{destaque.rotulo}</span>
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
