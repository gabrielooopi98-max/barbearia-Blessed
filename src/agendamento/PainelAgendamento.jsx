import { useEffect, useRef, useState } from 'react'
import { areas, agoraNoSalao, diasDoAgendamento, horariosDoDia, servicoPorId, totalDosServicos, unidades } from '../../negocio/salao.js'
import { useTravarRolagem, usePrenderFoco } from '../hooks/modal.js'
import { diaRelativo } from '../formatacao/datas.js'
import { apagarNome, carregarNome, salvarNome } from '../integracoes/armazenamentoLocal.js'
import { linkMapa } from '../integracoes/links.js'
import { Icone } from '../componentes/Icone.jsx'
import { SeloDaMarca } from '../componentes/Marca.jsx'
import { EtapaServicos, EtapaHorario, EtapaEnvio } from './Etapas.jsx'
import { PreviaDaMensagem } from './PreviaDaMensagem.jsx'
import { linkDoPedido } from './mensagemDoPedido.js'

/* Agendamento pelo WhatsApp: a pessoa escolhe o serviço, o dia e o horário e diz o nome; o site
   monta a mensagem e abre o WhatsApp da casa com ela pronta. A equipe confirma na conversa. */

const ETAPAS = ['servicos', 'quando', 'envio']
const INFORMACOES_ETAPAS = {
  servicos: {
    rotulo: 'Serviço',
    curto: 'Serviço',
    titulo: ['Escolha o', 'serviço'],
    ajuda: `Pode marcar mais de um, como corte e barba (até 4 por pedido).`,
  },
  quando: {
    rotulo: 'Dia e horário',
    curto: 'Horário',
    titulo: ['Escolha o', 'horário'],
    ajuda: 'O dia e o horário que você prefere. A equipe confirma na conversa do WhatsApp.',
  },
  envio: {
    rotulo: 'Enviar',
    curto: 'Enviar',
    titulo: ['Confira e', 'envie'],
    ajuda: 'Seu nome vai na mensagem. Depois é só tocar em Enviar no WhatsApp.',
  },
}

export function PainelAgendamento({ inicial, aoFechar }) {
  const servicoInicial = inicial.idServico && servicoPorId[inicial.idServico] && !servicoPorId[inicial.idServico].sobConsulta ? inicial.idServico : null

  const [tela, setTela] = useState('fluxo') // 'fluxo' | 'enviado'
  const [etapa, setEtapa] = useState(servicoInicial ? 'quando' : 'servicos')
  const [idsServicos, setIdsServicos] = useState(servicoInicial ? [servicoInicial] : [])
  const [area, setArea] = useState(servicoInicial ? servicoPorId[servicoInicial].area : areas[0].id)
  const [data, setData] = useState(null)
  const [hora, setHora] = useState(null)
  const [formulario, setFormulario] = useState(() => ({ nome: carregarNome(), observacao: '', lembrar: true }))
  const [tentouEnviar, setTentouEnviar] = useState(false)
  // o pedido como foi enviado: a tela final mostra a mensagem e reabre o WhatsApp com ela
  const [pedidoEnviado, setPedidoEnviado] = useState(null)

  useTravarRolagem(true)
  const refFoco = usePrenderFoco(true, () => aoFechar())
  const refRolagem = useRef(null)
  const refTitulo = useRef(null)
  const montado = useRef(false)

  /* ---------- derivados ---------- */
  const hoje = agoraNoSalao().data
  const { duracao } = totalDosServicos(idsServicos)
  const dias = idsServicos.length ? diasDoAgendamento(duracao) : []
  const primeiroDiaLivre = dias.find((dia) => dia.horarios > 0)?.data ?? null
  // sem dia escolhido (ou se o escolhido não serve mais para os serviços), já abre no primeiro dia com horário
  const dataEscolhida = dias.some((dia) => dia.data === data && dia.horarios > 0) ? data : primeiroDiaLivre
  const horarios = dataEscolhida ? horariosDoDia(dataEscolhida, duracao) : []
  const horaEscolhida = horarios.includes(hora) ? hora : null

  const pedido = { idsServicos, data: horaEscolhida ? dataEscolhida : null, hora: horaEscolhida, nome: formulario.nome, observacao: formulario.observacao }
  const erroNome = formulario.nome.trim().length < 2 ? 'Escreva seu nome: ele vai na mensagem.' : null
  const completas = {
    servicos: idsServicos.length > 0,
    quando: Boolean(horaEscolhida),
    envio: !erroNome,
  }
  const indiceEtapa = ETAPAS.indexOf(etapa)
  const podeAvancar = completas[etapa]
  const pedidoPronto = completas.servicos && completas.quando && completas.envio

  /* ---------- ao trocar de etapa: volta ao topo e leva o foco para o título ---------- */
  useEffect(() => {
    if (!montado.current) {
      montado.current = true
      return
    }
    refRolagem.current?.scrollTo({ top: 0 })
    const alvo = refRolagem.current?.querySelector('[data-foco-inicial]') ?? refTitulo.current
    alvo?.focus({ preventScroll: true })
  }, [etapa, tela])

  /* ---------- ações ---------- */
  const irPara = (chave) => setEtapa(chave)
  const proximo = () => irPara(ETAPAS[Math.min(indiceEtapa + 1, ETAPAS.length - 1)])
  const voltar = () => irPara(ETAPAS[Math.max(indiceEtapa - 1, 0)])

  const alternarServico = (id) => setIdsServicos((ids) => (ids.includes(id) ? ids.filter((existente) => existente !== id) : [...ids, id]))
  const escolherData = (novaData) => {
    setHora(null)
    setData(novaData)
  }

  /* o botão de enviar é um link para o WhatsApp: válido, ele abre a conversa e a página mostra o fim */
  const aoClicarEnviar = (evento) => {
    if (!pedidoPronto) {
      evento.preventDefault()
      setTentouEnviar(true)
      if (!completas.quando) irPara('quando')
      else document.getElementById('agendamento-nome')?.focus()
      return
    }
    if (formulario.lembrar) salvarNome(formulario.nome.trim())
    else apagarNome()
    setPedidoEnviado(pedido)
    setTela('enviado')
  }
  /* Enter no campo do nome envia, como o botão */
  const aoEnviarFormulario = (evento) => {
    evento.preventDefault()
    document.getElementById('agendamento-enviar')?.click()
  }

  const recomecar = () => {
    setIdsServicos([])
    setData(null)
    setHora(null)
    setFormulario((anterior) => ({ ...anterior, observacao: '' }))
    setTentouEnviar(false)
    setPedidoEnviado(null)
    setEtapa('servicos')
    setTela('fluxo')
  }

  /* ---------- o indicador de etapas e a dica do rodapé ---------- */
  const nomesServicos = idsServicos.map((id) => servicoPorId[id].nome).join(' + ')
  const rotuloQuando = horaEscolhida ? `${diaRelativo(dataEscolhida, hoje)} · ${horaEscolhida}` : ''
  const valores = { servicos: nomesServicos, quando: rotuloQuando, envio: '' }
  const itensEtapas = ETAPAS.map((chave, i) => ({
    chave,
    rotulo: INFORMACOES_ETAPAS[chave].rotulo,
    curto: INFORMACOES_ETAPAS[chave].curto,
    valor: valores[chave],
    estado: i < indiceEtapa ? 'concluida' : i === indiceEtapa ? 'atual' : 'pendente',
    alcancavel: ETAPAS.slice(0, i).every((anterior) => completas[anterior]),
  }))
  const dica = {
    servicos: idsServicos.length ? nomesServicos : 'Escolha um serviço',
    quando: horaEscolhida ? rotuloQuando : dataEscolhida ? `Escolha um horário · ${diaRelativo(dataEscolhida, hoje).toLowerCase()}` : 'Escolha o dia',
    envio: erroNome ? 'Falta o seu nome' : 'Mensagem pronta',
  }[etapa]

  const informacao = INFORMACOES_ETAPAS[etapa]
  const emFluxo = tela === 'fluxo'

  return (
    <div className={`agendamento${emFluxo ? '' : ' agendamento--enviado'}`} role="dialog" aria-modal="true" aria-labelledby="agendamento-titulo" ref={refFoco}>
      <header className="agendamento__topo">
        <div className="agendamento__topo-interno">
          <div className="agendamento__marca">
            <SeloDaMarca className="agendamento__selo" />
            <span>Agendar horário</span>
          </div>
          <button type="button" className="agendamento__fechar" onClick={aoFechar} aria-label="Fechar agendamento">
            <span>Fechar</span>
            <Icone nome="fechar" tamanho={20} />
          </button>
        </div>
      </header>

      {emFluxo && (
        <nav className="agendamento__etapas" aria-label="Etapas do agendamento">
          <ol className="agendamento-etapas">
            {itensEtapas.map((item, i) => (
              <li key={item.chave} className={`agendamento-etapa agendamento-etapa--${item.estado}`}>
                <button type="button" disabled={!item.alcancavel || item.estado === 'atual'} aria-current={item.estado === 'atual' ? 'step' : undefined} onClick={() => irPara(item.chave)}>
                  <span className="agendamento-etapa__numero" aria-hidden="true">
                    {item.estado === 'concluida' ? <Icone nome="confirmado" tamanho={14} traco={3} /> : String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="agendamento-etapa__texto">
                    <span className="agendamento-etapa__rotulo">
                      <span className="agendamento-etapa__rotulo-inteiro">{item.rotulo}</span>
                      <span className="agendamento-etapa__rotulo-curto" aria-hidden="true">
                        {item.curto}
                      </span>
                    </span>
                    <span className="agendamento-etapa__valor">{item.valor || (item.estado === 'atual' ? 'Agora' : 'A seguir')}</span>
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </nav>
      )}

      <div className="agendamento__rolagem" ref={refRolagem}>
        <div className="agendamento__colunas">
          <main className="agendamento__principal">
            {emFluxo ? (
              <>
                <div className="agendamento-cabecalho">
                  <p className="agendamento-cabecalho__passo">
                    Passo {indiceEtapa + 1} de {ETAPAS.length}
                  </p>
                  <h2 className="agendamento-cabecalho__titulo" id="agendamento-titulo" ref={refTitulo} tabIndex={-1} data-foco-inicial>
                    {informacao.titulo[0]} <span className="agendamento-cabecalho__placa">{informacao.titulo[1]}</span>
                  </h2>
                  <p className="agendamento-cabecalho__ajuda">{informacao.ajuda}</p>
                </div>

                {etapa === 'servicos' && <EtapaServicos area={area} setArea={setArea} escolhidos={idsServicos} alternar={alternarServico} />}
                {etapa === 'quando' && (
                  <EtapaHorario dias={dias} hoje={hoje} dataEscolhida={dataEscolhida} aoEscolherData={escolherData} horarios={horarios} horaEscolhida={horaEscolhida} aoEscolherHora={setHora} />
                )}
                {etapa === 'envio' && (
                  <EtapaEnvio formulario={formulario} setFormulario={setFormulario} erroNome={tentouEnviar ? erroNome : null} pedido={pedido} aoEnviar={aoEnviarFormulario} />
                )}
              </>
            ) : (
              <div className="agendamento-enviado">
                <div className="agendamento-cabecalho">
                  <p className="agendamento-cabecalho__passo">Pedido pronto</p>
                  <h2 className="agendamento-cabecalho__titulo" id="agendamento-titulo" ref={refTitulo} tabIndex={-1} data-foco-inicial>
                    Agora é só <span className="agendamento-cabecalho__placa">enviar</span>
                  </h2>
                  <p className="agendamento-cabecalho__ajuda">
                    O WhatsApp abriu com a sua mensagem. Toque em Enviar lá e a equipe responde confirmando o horário. Se ele não abriu, use o botão abaixo.
                  </p>
                </div>
                <div className="agendamento-enviado__acoes">
                  <a className="botao botao--destaque botao--grande" href={linkDoPedido(pedidoEnviado)} target="_blank" rel="noopener noreferrer">
                    <Icone nome="whatsapp" /> Abrir o WhatsApp de novo
                  </a>
                  <button type="button" className="botao botao--contorno botao--grande" onClick={recomecar}>
                    Fazer outro pedido
                  </button>
                </div>
                <PreviaDaMensagem pedido={pedidoEnviado} titulo="A mensagem" />
                <button type="button" className="agendamento-enviado__voltar" onClick={aoFechar}>
                  <Icone nome="voltar" tamanho={18} /> Voltar para o site
                </button>
              </div>
            )}
          </main>

          {emFluxo && (
            <aside className="agendamento__lateral" aria-label="Mensagem do pedido">
              <PreviaDaMensagem pedido={pedido} />
              {unidades.map((unidade) => (
                <p key={unidade.id} className="agendamento__endereco">
                  <Icone nome="local" tamanho={18} />
                  <span>
                    {unidades.length > 1 && <strong>{unidade.nome}: </strong>}
                    {unidade.endereco.rua}, {unidade.endereco.complemento} · {unidade.endereco.bairro}.{' '}
                    <a href={linkMapa(unidade.endereco)} target="_blank" rel="noopener noreferrer">
                      Ver no mapa
                    </a>
                  </span>
                </p>
              ))}
            </aside>
          )}
        </div>
      </div>

      {emFluxo && (
        <footer className="agendamento__rodape">
          <div className="agendamento__barra">
            {indiceEtapa > 0 && (
              <button type="button" className="botao botao--contorno agendamento__voltar" onClick={voltar} aria-label="Voltar para a etapa anterior">
                <Icone nome="voltar" /> <span>Voltar</span>
              </button>
            )}
            <p className={`agendamento__dica${podeAvancar ? ' estado-ok' : ''}`} aria-live="polite">
              {podeAvancar && <Icone nome="confirmado" tamanho={16} traco={2.6} />}
              <span>{dica}</span>
            </p>
            {etapa === 'envio' ? (
              <a
                id="agendamento-enviar"
                className={`botao botao--destaque agendamento__avancar${pedidoPronto ? '' : ' estado-desativado'}`}
                href={linkDoPedido(pedido)}
                target="_blank"
                rel="noopener noreferrer"
                aria-disabled={!pedidoPronto}
                onClick={aoClicarEnviar}
              >
                <Icone nome="whatsapp" /> Enviar no WhatsApp
              </a>
            ) : (
              <button type="button" className="botao botao--destaque agendamento__avancar" onClick={proximo} disabled={!podeAvancar}>
                Continuar <Icone nome="seta" />
              </button>
            )}
          </div>
        </footer>
      )}
    </div>
  )
}
