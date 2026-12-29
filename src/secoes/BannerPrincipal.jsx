import { Fragment } from 'react'
import { salao, unidades, fotosBanner, gruposDoBanner, servicoPorId } from '../../negocio/salao.js'
import { arquivoPublico, linkWhatsApp } from '../integracoes/links.js'
import { useAgendamento } from '../agendamento/contextoAgendamento.js'
import { Icone } from '../componentes/Icone.jsx'
import { SeloDaMarca } from '../componentes/Marca.jsx'

/* o que a casa faz, na linha embaixo das placas, em grupos (no celular, um grupo embaixo de cada placa) */
const GRUPOS_DE_SERVICOS = gruposDoBanner
  .map((ids) => ids.map((id) => servicoPorId[id]).filter((servico) => servico && !servico.sobConsulta).map((servico) => servico.nomeNoBanner ?? servico.nome))
  .filter((nomes) => nomes.length > 0)
const ORDEM_DOS_GRUPOS = ['primeiro', 'segundo']

/* no alto, os bairros das unidades, cada um do lado da sua foto (com uma unidade só, a rua e a cidade) */
const CHAPEU = unidades.length > 1 ? unidades.slice(0, 2).map((unidade) => unidade.endereco.bairro) : [salao.endereco.rua, salao.endereco.cidade]

/* o ponto na cor da casa entre os serviços é desenho; o leitor de tela ouve uma vírgula (ou ponto e vírgula entre os grupos) */
function PontoDeServico({ entreGrupos = false }) {
  return (
    <span className={`banner__servicos-ponto${entreGrupos ? ' banner__servicos-ponto--entre-grupos' : ''}`}>
      <span className="visualmente-oculto">{entreGrupos ? '; ' : ', '}</span>
    </span>
  )
}

export function BannerPrincipal() {
  const { abrirAgendamento } = useAgendamento()
  const equipe = salao.equipe?.length ? salao.equipe.join(' e ') : null
  return (
    <section className="banner" id="inicio">
      {/* O banner é a placa da casa: as duas unidades no fundo (fotos em preto e branco), o selo no alto
          e o nome empilhado como no logo, BARBEARIA em cima e o nome embaixo, cada um na sua placa. */}
      <div className="banner__grade">
        {fotosBanner.map((foto, i) => (
          <figure key={foto.lado} className={`banner__midia banner__midia--${foto.lado}`}>
            <img className="banner__imagem" src={arquivoPublico(foto.src)} alt={foto.alt} width={foto.largura} height={foto.altura} fetchPriority={i === 0 ? 'high' : undefined} />
          </figure>
        ))}

        <div className="banner__corpo">
          {/* o leitor de tela ouve "Unidades: Vila Redenção e Parque das Laranjeiras" */}
          <p className="banner__chapeu">
            <span>
              {unidades.length > 1 && <span className="visualmente-oculto">Unidades: </span>}
              {CHAPEU[0]}
            </span>{' '}
            <span>
              {unidades.length > 1 && <span className="visualmente-oculto">e </span>}
              {CHAPEU[1]}
            </span>
          </p>
          {/* o selo da casa (fora do título: é a marca, não o texto) */}
          <div className="banner__selo" aria-hidden="true">
            <SeloDaMarca className="banner__logo" />
          </div>
          <h1 className="banner__titulo">
            <span className="banner__palavra banner__palavra--esquerda">{salao.tipo}</span>{' '}
            <span className="banner__palavra banner__palavra--direita">{salao.nome}</span>
          </h1>
          <p className="banner__servicos">
            {GRUPOS_DE_SERVICOS.map((nomes, i) => (
              <Fragment key={nomes.join()}>
                {i > 0 && <PontoDeServico entreGrupos />}
                <span className={`banner__servicos-grupo banner__servicos-grupo--${ORDEM_DOS_GRUPOS[i] ?? 'outro'}`}>
                  {nomes.map((nome, j) => (
                    <Fragment key={nome}>
                      {j > 0 && <PontoDeServico />}
                      {nome}
                    </Fragment>
                  ))}
                </span>
              </Fragment>
            ))}
          </p>
          {/* cada frase é um bloco: as linhas quebram onde a frase acaba, sem palavra sobrando */}
          <p className="banner__chamada">
            {salao.chamada.map((frase, i) => (
              <Fragment key={frase}>
                {i > 0 && ' '}
                <span>{frase}</span>
              </Fragment>
            ))}
          </p>
          <p className="banner__recado">
            {salao.anosDeExperiencia > 0 && <span>São mais de {salao.anosDeExperiencia} anos de experiência.</span>}
            {salao.recado.map((frase, i) => (
              <Fragment key={frase}>
                {(i > 0 || salao.anosDeExperiencia > 0) && ' '}
                <span>{frase}</span>
              </Fragment>
            ))}
          </p>
          {equipe && <p className="banner__assinatura">{equipe}</p>}

          <div className="banner__acoes">
            <button className="botao botao--destaque botao--grande" onClick={() => abrirAgendamento()}>
              <Icone nome="calendario" /> Agendar meu horário <Icone nome="seta" />
            </button>
            <a className="botao botao--contorno botao--grande" href={linkWhatsApp(`Olá! Gostaria de agendar um horário na ${salao.nomeCompleto}.`)} target="_blank" rel="noopener noreferrer">
              <Icone nome="whatsapp" /> Chamar no WhatsApp
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
