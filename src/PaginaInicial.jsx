import { salao } from '../negocio/salao.js'
import { useDadosRemotos } from './hooks/useDadosRemotos.js'
import { useAgendamento } from './agendamento/contextoAgendamento.js'
import { Cabecalho } from './secoes/Cabecalho.jsx'
import { Rodape } from './secoes/Rodape.jsx'
import { BarraCelular } from './secoes/BarraCelular.jsx'
import { BannerPrincipal } from './secoes/BannerPrincipal.jsx'
import { Servicos } from './secoes/Servicos.jsx'
import { SecaoInstagram } from './secoes/SecaoInstagram.jsx'
import { OndeFica } from './secoes/OndeFica.jsx'
import { carregarPrevia } from './agendamento/previa.js'
import { DefinicoesIlustracoes } from './componentes/Ilustracao.jsx'

export default function PaginaInicial() {
  const { apiNoAr, totalMeusHorarios } = useAgendamento()
  const ativa = salao.horariosConfirmados && apiNoAr === true
  const previa = useDadosRemotos(ativa ? `previa:${totalMeusHorarios}` : null, carregarPrevia)

  return (
    <>
      <DefinicoesIlustracoes />
      <a className="pular-para-conteudo" href="#servicos">
        Pular para os serviços
      </a>
      <Cabecalho />
      <main>
        <BannerPrincipal previa={previa.dados} />
        <Servicos />
        <SecaoInstagram />
        <OndeFica />
      </main>
      <Rodape />
      <BarraCelular />
    </>
  )
}
