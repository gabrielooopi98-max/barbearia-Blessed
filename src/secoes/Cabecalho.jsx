import { useEffect, useState } from 'react'
import { salao } from '../../negocio/salao.js'
import { LINK_INSTAGRAM, LINK_MAPA, linkWhatsApp } from '../integracoes/links.js'
import { situacaoDeFuncionamento } from '../formatacao/horarios.js'
import { useTravarRolagem, usePrenderFoco } from '../hooks/modal.js'
import { useAgoraNoSalao } from '../hooks/useAgoraNoSalao.js'
import { useAgendamento } from '../agendamento/contextoAgendamento.js'
import { Icone } from '../componentes/Icone.jsx'
import { NomeDaMarca } from '../componentes/Marca.jsx'
import { LINKS_NAVEGACAO } from './navegacao.js'

/** Aberto/fechado agora (só quando os horários estão confirmados) ou a cidade, com link pro mapa. */
function SituacaoOuEndereco({ className = '' }) {
  const agora = useAgoraNoSalao()
  const situacao = situacaoDeFuncionamento(agora)
  if (salao.horariosConfirmados) {
    return (
      <span className={`situacao${situacao.aberto ? ' situacao--aberta' : ''} ${className}`.trim()}>
        <span className="situacao__ponto" aria-hidden="true" />
        {situacao.rotulo}
      </span>
    )
  }
  return (
    <a className={className || undefined} href={LINK_MAPA} target="_blank" rel="noopener noreferrer">
      <Icone nome="local" tamanho={14} /> {salao.endereco.rua} · {salao.endereco.cidade} – {salao.endereco.estado}
    </a>
  )
}

export function Cabecalho() {
  const { abrirAgendamento, abrirMeusHorarios, totalMeusHorarios } = useAgendamento()
  const [rolou, setRolou] = useState(false)
  const [menuAberto, setMenuAberto] = useState(false)

  useEffect(() => {
    const aoRolar = () => setRolou(window.scrollY > 8)
    aoRolar()
    window.addEventListener('scroll', aoRolar, { passive: true })
    return () => window.removeEventListener('scroll', aoRolar)
  }, [])

  return (
    <header className={`cabecalho${rolou ? ' estado-rolado' : ''}`}>
      <div className="conteiner cabecalho__interno">
        <a className="marca" href="#inicio" aria-label={`${salao.nomeCompleto}, início`}>
          <img className="marca__logo" src="/logo-blessed.png" alt="" width="54" height="54" />
          <span className="marca__nome" aria-hidden="true">
            <NomeDaMarca className="marca__palavra" />
            <span className="marca__subtitulo">
              Salão e Barbearia<span className="marca__cidade"> · {salao.endereco.cidade}</span>
            </span>
          </span>
        </a>
        <nav className="navegacao" aria-label="Principal">
          {LINKS_NAVEGACAO.map((link) => (
            <a key={link.href} href={link.href}>
              {link.rotulo}
            </a>
          ))}
        </nav>
        <div className="cabecalho__acoes">
          {totalMeusHorarios > 0 && (
            <button className="link-meus-horarios" onClick={abrirMeusHorarios}>
              Meus horários <span className="link-meus-horarios__contagem">{totalMeusHorarios}</span>
            </button>
          )}
          {salao.horariosConfirmados && <SituacaoOuEndereco className="cabecalho__situacao" />}
          <a className="cabecalho__instagram" href={LINK_INSTAGRAM} target="_blank" rel="noopener noreferrer" aria-label={`Instagram @${salao.instagram}`}>
            <span className="cabecalho__icone">
              <Icone nome="instagram" tamanho={18} />
            </span>
          </a>
          <a className="cabecalho__whatsapp" href={linkWhatsApp()} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp ${salao.telefoneExibicao}`}>
            <span className="cabecalho__icone">
              <Icone nome="whatsapp" tamanho={18} />
            </span>
            <span className="cabecalho__numero">{salao.telefoneExibicao}</span>
          </a>
          <button className="botao botao--vermelho" onClick={() => abrirAgendamento()}>
            Agendar <Icone nome="seta" />
          </button>
          <button className="botao-menu" onClick={() => setMenuAberto(true)} aria-label="Abrir menu" aria-expanded={menuAberto}>
            <Icone nome="menu" tamanho={26} />
          </button>
        </div>
      </div>
      {menuAberto && <MenuCelular aoFechar={() => setMenuAberto(false)} />}
    </header>
  )
}

function MenuCelular({ aoFechar }) {
  const { abrirAgendamento, abrirMeusHorarios, totalMeusHorarios } = useAgendamento()
  useTravarRolagem(true)
  const ref = usePrenderFoco(true, aoFechar)
  return (
    <div className="menu-celular" role="dialog" aria-modal="true" aria-label="Menu" ref={ref}>
      <div className="menu-celular__topo">
        <img src="/logo-blessed.png" alt={salao.nomeCompleto} width="56" height="56" className="menu-celular__logo" />
        <button className="botao-icone botao-icone--escuro" onClick={aoFechar} aria-label="Fechar menu">
          <Icone nome="fechar" tamanho={26} />
        </button>
      </div>
      <nav aria-label="Menu">
        {LINKS_NAVEGACAO.map((link) => (
          <a key={link.href} href={link.href} onClick={aoFechar}>
            {link.rotulo} <Icone nome="seta" tamanho={22} />
          </a>
        ))}
      </nav>
      <div className="menu-celular__contato">
        <SituacaoOuEndereco />
        <a href={linkWhatsApp()} target="_blank" rel="noopener noreferrer">
          <Icone nome="whatsapp" tamanho={14} /> {salao.telefoneExibicao}
        </a>
        <a href={LINK_INSTAGRAM} target="_blank" rel="noopener noreferrer">
          <Icone nome="instagram" tamanho={14} /> @{salao.instagram}
        </a>
      </div>
      <div className="menu-celular__rodape">
        {totalMeusHorarios > 0 && (
          <button
            className="botao botao--contorno botao--grande"
            onClick={() => {
              aoFechar()
              abrirMeusHorarios()
            }}
          >
            Meus horários ({totalMeusHorarios})
          </button>
        )}
        <button
          className="botao botao--vermelho botao--grande"
          onClick={() => {
            aoFechar()
            abrirAgendamento()
          }}
        >
          Agendar horário <Icone nome="seta" />
        </button>
      </div>
    </div>
  )
}
