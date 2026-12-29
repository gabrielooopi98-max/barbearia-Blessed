import { salao } from '../../negocio/salao.js'
import { linkWhatsApp } from '../integracoes/links.js'
import { useAgendamento } from '../agendamento/contextoAgendamento.js'
import { Icone } from '../componentes/Icone.jsx'

export function BarraCelular() {
  const { abrirAgendamento, estaAberto } = useAgendamento()
  return (
    <div className={`barra-celular${estaAberto ? ' estado-oculto' : ''}`}>
      <a className="botao botao--contorno" href={linkWhatsApp(`Olá! Vim pelo site da ${salao.nomeCompleto}.`)} target="_blank" rel="noopener noreferrer" aria-label="Falar no WhatsApp">
        <Icone nome="whatsapp" tamanho={22} />
      </a>
      <button className="botao botao--destaque" onClick={() => abrirAgendamento()}>
        Agendar horário <Icone nome="seta" />
      </button>
    </div>
  )
}
