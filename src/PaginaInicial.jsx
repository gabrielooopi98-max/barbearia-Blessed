import { Cabecalho } from './secoes/Cabecalho.jsx'
import { Rodape } from './secoes/Rodape.jsx'
import { BarraCelular } from './secoes/BarraCelular.jsx'
import { BannerPrincipal } from './secoes/BannerPrincipal.jsx'
import { Servicos } from './secoes/Servicos.jsx'
import { SecaoInstagram } from './secoes/SecaoInstagram.jsx'
import { OndeFica } from './secoes/OndeFica.jsx'
import { DefinicoesIlustracoes } from './componentes/Ilustracao.jsx'

export default function PaginaInicial() {
  return (
    <>
      <DefinicoesIlustracoes />
      <a className="pular-para-conteudo" href="#servicos">
        Pular para os serviços
      </a>
      <Cabecalho />
      <main>
        <BannerPrincipal />
        <Servicos />
        <SecaoInstagram />
        <OndeFica />
      </main>
      <Rodape />
      <BarraCelular />
    </>
  )
}
