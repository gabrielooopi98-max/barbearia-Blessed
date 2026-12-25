import { Fragment } from 'react'
import { salao, servicos } from '../../negocio/salao.js'
import { diaRelativo } from '../formatacao/datas.js'
import { linkWhatsApp } from '../integracoes/links.js'
import { useAgendamento } from '../agendamento/contextoAgendamento.js'
import { Icone } from '../componentes/Icone.jsx'
import { SeloDaMarca } from '../componentes/Marca.jsx'
import { SERVICO_DA_PREVIA } from '../agendamento/previa.js'

/* fotos de trabalhos reais, tiradas do Instagram da casa: barbearia de um lado, salão do outro */
const FOTOS_BANNER = [
  { lado: 'esquerda', src: '/fotos/degrade.jpg', alt: 'Corte degradê feito na barbearia', largura: 640, altura: 640 },
  { lado: 'direita', src: '/fotos/loiro.jpg', alt: 'Cabelo loiro com ondas feito no salão', largura: 637, altura: 640 },
]

/* o que cada lado da casa faz, na linha embaixo das placas (sai da lista de serviços): primeiro a
   barbearia, depois o salão. No celular cada lado vai numa linha. */
const GRUPOS_DE_SERVICOS = [
  servicos.filter((servico) => servico.area === 'barbearia' && !servico.sobConsulta).map((servico) => servico.nome),
  servicos.filter((servico) => (servico.area === 'salao' || servico.area === 'unhas') && !servico.sobConsulta).map((servico) => servico.nome),
].filter((grupo) => grupo.length > 0)

/* o ponto vermelho entre os serviços é desenho; o leitor de tela ouve uma vírgula (ou ponto e vírgula entre os lados) */
function PontoDeServico({ entreGrupos = false }) {
  return (
    <span className={`banner__servicos-ponto${entreGrupos ? ' banner__servicos-ponto--entre-grupos' : ''}`}>
      <span className="visualmente-oculto">{entreGrupos ? '; ' : ', '}</span>
    </span>
  )
}

export function BannerPrincipal({ previa }) {
  const { abrirAgendamento } = useAgendamento()
  const equipe = salao.equipe?.length ? salao.equipe.join(' e ') : null
  return (
    <section className="banner" id="inicio">
      {/* A fachada da Blessed tem uma placa: "BARBEARIA + SALÃO FEMININO". O banner é essa placa:
          a barbearia de um lado, o salão do outro (fotos em preto e branco), o selo da casa no alto e
          cada nome na sua placa inclinada. */}
      <div className="banner__grade">
        {FOTOS_BANNER.map((foto, i) => (
          <figure key={foto.lado} className={`banner__midia banner__midia--${foto.lado}`}>
            <img className="banner__imagem" src={foto.src} alt={foto.alt} width={foto.largura} height={foto.altura} fetchPriority={i === 0 ? 'high' : undefined} />
          </figure>
        ))}

        <div className="banner__corpo">
          <p className="banner__chapeu">
            <span>{salao.endereco.rua}</span> <span>{salao.endereco.cidade}</span>
          </p>
          {/* o selo da casa (fora do título: é a marca, não o texto) */}
          <div className="banner__selo" aria-hidden="true">
            <SeloDaMarca className="banner__logo" />
          </div>
          <h1 className="banner__titulo">
            <span className="visualmente-oculto">Blessed: </span>
            <span className="banner__palavra banner__palavra--esquerda">Barbearia</span>
            <span className="banner__mais">+</span>
            <span className="banner__palavra banner__palavra--direita">
              Salão<span className="visualmente-oculto"> feminino</span>
            </span>
          </h1>
          <p className="banner__servicos">
            {GRUPOS_DE_SERVICOS.map((grupo, i) => (
              <Fragment key={grupo[0]}>
                {i > 0 && <PontoDeServico entreGrupos />}
                <span className="banner__servicos-grupo">
                  {grupo.map((nome, j) => (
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
            <span>Senta, respira.</span> <span>A gente cuida do resto.</span>
          </p>
          <p className="banner__recado">
            {salao.anosDeExperiencia > 0 && <span>São mais de {salao.anosDeExperiencia} anos de experiência cuidando de cabelo, barba e autoestima.</span>}{' '}
            <span>Aqui é sem correria: você chega, fica à vontade e sai se sentindo melhor do que entrou.</span>
          </p>
          {equipe && <p className="banner__assinatura">{equipe}</p>}

          <div className="banner__acoes">
            <button className="botao botao--vermelho botao--grande" onClick={() => abrirAgendamento()}>
              <Icone nome="calendario" /> Agendar meu horário <Icone nome="seta" />
            </button>
            <a className="botao botao--contorno botao--grande" href={linkWhatsApp('Olá! Gostaria de agendar um horário na Blessed Salão e Barbearia.')} target="_blank" rel="noopener noreferrer">
              <Icone nome="whatsapp" /> Chamar no WhatsApp
            </a>
          </div>

          {previa?.proximo && (
            <button className="proximo-horario" onClick={() => abrirAgendamento({ idServico: SERVICO_DA_PREVIA.id, data: previa.proximo.data })}>
              <span className="proximo-horario__ponto" aria-hidden="true" />
              Próximo horário livre para {SERVICO_DA_PREVIA.nome.toLowerCase()}:{' '}
              <strong>
                {diaRelativo(previa.proximo.data, previa.hoje).toLowerCase()}, {previa.proximo.hora}
              </strong>
              <Icone nome="seta" tamanho={16} />
            </button>
          )}
        </div>
      </div>
    </section>
  )
}
