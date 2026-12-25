import { useEffect, useRef, useState } from 'react'
import {
  somarDias,
  regrasAgendamento,
  calcularHorariosLivres,
  listarProfissionaisAptos,
  agoraNoSalao,
  expedienteDoDia,
  profissionalPorId,
  servicoPorId,
  totalDosServicos,
} from '../../negocio/salao.js'
import { apiAgenda } from '../integracoes/apiAgenda.js'
import { useDadosRemotos } from '../hooks/useDadosRemotos.js'
import { useTravarRolagem, usePrenderFoco } from '../hooks/modal.js'
import { telefoneValido, digitosTelefone } from '../formatacao/telefone.js'
import { dataPorExtenso, diaRelativo } from '../formatacao/datas.js'
import { linkWhatsApp } from '../integracoes/links.js'
import { apagarPerfil, carregarPerfil, salvarMeuAgendamento, salvarPerfil } from '../integracoes/armazenamentoLocal.js'
import { Icone } from '../componentes/Icone.jsx'
import { EtapaServicos, EtapaProfissional, EtapaHorario, EtapaDados } from './Etapas.jsx'
import { Comanda, IndicadorDeEtapas } from './Comanda.jsx'
import { Confirmacao, ConfirmacaoWhatsApp } from './Confirmacao.jsx'
import { MeusHorarios } from './MeusHorarios.jsx'

const INFORMACOES_ETAPAS = {
  servicos: {
    rotulo: 'Serviço',
    curto: 'Serviço',
    titulo: 'Escolha o serviço',
    ajuda: 'Dá pra juntar serviços da mesma área no mesmo horário, como corte e barba.',
  },
  profissional: {
    rotulo: 'Atendimento',
    curto: 'Com quem',
    titulo: 'Com quem?',
    ajuda: 'Escolha a agenda ou deixe sem preferência para ver todos os horários livres.',
  },
  quando: {
    rotulo: 'Dia e horário',
    curto: 'Horário',
    titulo: 'Escolha o dia e o horário',
    ajuda: 'Só aparecem os horários que estão livres de verdade.',
  },
  dados: {
    rotulo: 'Seus dados',
    curto: 'Dados',
    titulo: 'Seus dados',
    ajuda: 'Só o necessário para a equipe confirmar o seu horário.',
  },
}

/* Sem servidor: calcula pelos horários de funcionamento e o pedido vai pelo WhatsApp. */
function diasLocais(idsServicos, idProfissional) {
  const agora = agoraNoSalao()
  const profissionais = idProfissional === 'qualquer' ? listarProfissionaisAptos(idsServicos) : [profissionalPorId[idProfissional]]
  return Array.from({ length: regrasAgendamento.diasAFrente + 1 }, (_, i) => {
    const data = somarDias(agora.data, i)
    const aberto = profissionais.some((profissional) => expedienteDoDia(data, profissional))
    return { data, aberto, livres: aberto ? calcularHorariosLivres({ data, idsServicos, idProfissional, agora }).length : 0 }
  })
}

export function PainelAgendamento({ inicial, apiNoAr, aoFechar, aoAlterar }) {
  const servicoInicial = inicial.idServico && servicoPorId[inicial.idServico] && !servicoPorId[inicial.idServico].sobConsulta ? inicial.idServico : null

  const [tela, setTela] = useState(inicial.modo === 'meus' ? 'meus' : 'fluxo')
  const [idsServicos, setIdsServicos] = useState(servicoInicial ? [servicoInicial] : [])
  const [area, setArea] = useState(servicoInicial ? servicoPorId[servicoInicial].area : 'barbearia')
  const [idProfissional, setIdProfissional] = useState('qualquer')
  const [data, setData] = useState(inicial.data ?? null)
  const [hora, setHora] = useState(null)
  const [etapaEscolhida, setEtapaEscolhida] = useState(servicoInicial ? null : 'servicos') // null = primeiro passo depois de serviços
  const [formulario, setFormulario] = useState(() => {
    const perfil = carregarPerfil()
    return { nome: perfil?.nome ?? '', telefone: perfil?.telefone ?? '', observacao: '', lembrar: true, website: '' }
  })
  const [enviando, setEnviando] = useState(false)
  const [erroEnvio, setErroEnvio] = useState(null)
  const [tentouEnviar, setTentouEnviar] = useState(false)
  const [avisoHorario, setAvisoHorario] = useState(null)
  const [resultado, setResultado] = useState(null)
  // pedido do WhatsApp guardado no envio: na tela de confirmação o fluxo já saiu e não há mais data/hora calculadas
  const [mensagemWhatsApp, setMensagemWhatsApp] = useState(null)

  useTravarRolagem(true)
  const refFoco = usePrenderFoco(true, () => aoFechar())
  const refRolagem = useRef(null)
  const refTitulo = useRef(null)
  const montado = useRef(false)

  /* ---------- derivados ---------- */
  const profissionais = listarProfissionaisAptos(idsServicos)
  const profissionalEfetivo = profissionais.some((profissional) => profissional.id === idProfissional) ? idProfissional : 'qualquer'
  const etapas = ['servicos', ...(idsServicos.length && profissionais.length > 1 ? ['profissional'] : []), 'quando', 'dados']
  const etapaAtual = etapaEscolhida && etapas.includes(etapaEscolhida) ? etapaEscolhida : etapas[1]
  const indiceEtapa = etapas.indexOf(etapaAtual)
  const totais = totalDosServicos(idsServicos)
  const chaveServicos = idsServicos.join(',')
  const emFluxo = tela === 'fluxo'

  const diasRemotos = useDadosRemotos(
    emFluxo && idsServicos.length && (etapaAtual === 'quando' || etapaAtual === 'dados') ? `dias:${chaveServicos}:${profissionalEfetivo}:${apiNoAr}` : null,
    async () => {
      if (!apiNoAr) return { dias: diasLocais(idsServicos, profissionalEfetivo), foraDoAr: true }
      try {
        return await apiAgenda.dias(idsServicos, profissionalEfetivo)
      } catch (erro) {
        if (erro.foraDoAr) return { dias: diasLocais(idsServicos, profissionalEfetivo), foraDoAr: true }
        throw erro
      }
    },
  )
  const foraDoAr = !apiNoAr || Boolean(diasRemotos.dados?.foraDoAr)
  const dias = diasRemotos.dados?.dias
  const primeiroDiaLivre = dias?.find((dia) => dia.livres > 0)?.data ?? null
  const dataEscolhida = dias ? (dias.some((dia) => dia.data === data && dia.aberto) ? data : primeiroDiaLivre) : data

  const carregarHorarios = (dia) => (foraDoAr ? { horarios: calcularHorariosLivres({ data: dia, idsServicos, idProfissional: profissionalEfetivo }) } : apiAgenda.disponibilidade(dia, idsServicos, profissionalEfetivo))

  const horariosRemotos = useDadosRemotos(
    dias && dataEscolhida && (etapaAtual === 'quando' || etapaAtual === 'dados') ? `horarios:${chaveServicos}:${profissionalEfetivo}:${dataEscolhida}:${foraDoAr}` : null,
    () => carregarHorarios(dataEscolhida),
  )
  const horarios = horariosRemotos.dados?.horarios
  const horaEscolhida = horarios?.some((horario) => horario.hora === hora) ? hora : null

  // "Primeiro horário livre": vem dos horários do dia já aberto, ou de uma consulta própria se outro dia estiver aberto.
  const primeiroRemoto = useDadosRemotos(
    etapaAtual === 'quando' && primeiroDiaLivre && dataEscolhida !== primeiroDiaLivre ? `primeiro:${chaveServicos}:${profissionalEfetivo}:${primeiroDiaLivre}:${foraDoAr}` : null,
    () => carregarHorarios(primeiroDiaLivre),
  )
  const primeiraHora = dataEscolhida === primeiroDiaLivre ? horarios?.[0]?.hora : primeiroRemoto.dados?.horarios?.[0]?.hora
  const primeiroHorario = primeiroDiaLivre && primeiraHora ? { data: primeiroDiaLivre, hora: primeiraHora } : null

  /* ---------- ao trocar de etapa: volta ao topo e leva o foco para o título ---------- */
  useEffect(() => {
    if (!montado.current) {
      montado.current = true
      return
    }
    refRolagem.current?.scrollTo({ top: 0 })
    const alvo = refRolagem.current?.querySelector('[data-foco-inicial]') ?? refTitulo.current
    alvo?.focus({ preventScroll: true })
  }, [etapaAtual, tela])

  /* ---------- ações ---------- */
  const irPara = (chave) => {
    setErroEnvio(null)
    setEtapaEscolhida(chave)
  }
  const proximo = () => irPara(etapas[Math.min(indiceEtapa + 1, etapas.length - 1)])
  const voltar = () => irPara(etapas[Math.max(indiceEtapa - 1, 0)])

  const recomecar = () => {
    setIdsServicos([])
    setIdProfissional('qualquer')
    setData(null)
    setHora(null)
    setResultado(null)
    setMensagemWhatsApp(null)
    setTentouEnviar(false)
    setErroEnvio(null)
    setAvisoHorario(null)
    setFormulario((anterior) => ({ ...anterior, observacao: '' }))
    setEtapaEscolhida('servicos')
    setTela('fluxo')
  }

  const alternarServico = (id) => {
    setHora(null)
    setIdsServicos((ids) => (ids.includes(id) ? ids.filter((existente) => existente !== id) : [...ids, id]))
  }
  const escolherProfissional = (id) => {
    setHora(null)
    setIdProfissional(id)
  }
  const escolherData = (novaData) => {
    setHora(null)
    setAvisoHorario(null)
    setData(novaData)
  }
  const escolherAtalho = (horario) => {
    setAvisoHorario(null)
    setData(horario.data)
    setHora(horario.hora)
  }

  const errosFormulario = {
    nome: formulario.nome.trim().length < 2 ? 'Como podemos te chamar?' : null,
    telefone: !telefoneValido(formulario.telefone) ? 'WhatsApp com DDD, ex.: (62) 99999-9999' : null,
  }
  const formularioValido = !errosFormulario.nome && !errosFormulario.telefone

  const rotuloProfissional = idsServicos.length ? (profissionalEfetivo === 'qualquer' ? (profissionais.length === 1 ? profissionais[0].nome : 'Sem preferência') : profissionalPorId[profissionalEfetivo]?.nome) : null
  const nomesServicos = idsServicos.map((id) => servicoPorId[id].nome).join(' + ')
  const textoWhatsApp = () =>
    [
      'Olá! Quero agendar na Blessed:',
      `• ${nomesServicos}`,
      `• ${dataPorExtenso(dataEscolhida)} às ${horaEscolhida}`,
      `• Atendimento: ${rotuloProfissional}`,
      `• Nome: ${formulario.nome.trim()}`,
      formulario.observacao.trim() ? `• Obs.: ${formulario.observacao.trim()}` : null,
      '(pedido feito pelo site)',
    ]
      .filter(Boolean)
      .join('\n')

  const guardarPerfil = () => {
    if (formulario.lembrar) salvarPerfil({ nome: formulario.nome.trim(), telefone: formulario.telefone })
    else apagarPerfil()
  }

  async function enviar(evento) {
    evento?.preventDefault()
    if (!formularioValido) {
      setTentouEnviar(true)
      document.getElementById(errosFormulario.nome ? 'agendamento-nome' : 'agendamento-telefone')?.focus()
      return
    }
    if (!dataEscolhida || !horaEscolhida) {
      irPara('quando')
      return
    }
    if (enviando) return
    guardarPerfil()
    if (foraDoAr) {
      setMensagemWhatsApp(textoWhatsApp())
      setTela('concluido-whatsapp')
      return
    }
    setEnviando(true)
    setErroEnvio(null)
    try {
      const resposta = await apiAgenda.agendar({
        servicos: idsServicos,
        profissional: profissionalEfetivo,
        data: dataEscolhida,
        hora: horaEscolhida,
        nome: formulario.nome.trim(),
        telefone: digitosTelefone(formulario.telefone),
        observacao: formulario.observacao.trim(),
        website: formulario.website,
      })
      salvarMeuAgendamento({ id: resposta.agendamento.id, token: resposta.token, agendamento: resposta.agendamento })
      aoAlterar?.()
      setResultado(resposta)
      setTela('concluido')
    } catch (erro) {
      if (erro.codigo === 'horario_ocupado') {
        setHora(null)
        setAvisoHorario(erro.message)
        horariosRemotos.recarregar()
        diasRemotos.recarregar()
        setEtapaEscolhida('quando')
      } else {
        setErroEnvio(erro)
        // o aviso fica no topo do formulário; quem clicou em Confirmar está lá embaixo
        refRolagem.current?.scrollTo({ top: 0, behavior: 'smooth' })
      }
    } finally {
      setEnviando(false)
    }
  }

  /* ---------- etapas: o que já foi escolhido e o que falta ---------- */
  // fora da etapa de horário os horários não são recarregados: mostra a escolha guardada
  // (trocar serviço ou atendimento já limpa o horário escolhido)
  const horaExibida = horarios ? horaEscolhida : hora
  const dataExibida = etapaAtual === 'quando' || etapaAtual === 'dados' ? dataEscolhida : horaExibida ? data : null
  const completas = {
    servicos: idsServicos.length > 0 && profissionais.length > 0,
    profissional: true,
    quando: Boolean(dataExibida && horaExibida),
    dados: formularioValido,
  }
  const rotuloHorario = dataExibida && horaExibida ? `${diaRelativo(dataExibida, agoraNoSalao().data)} · ${horaExibida}` : ''
  const valores = {
    servicos: nomesServicos,
    profissional: idsServicos.length ? rotuloProfissional : '',
    quando: rotuloHorario,
    dados: formulario.nome.trim(),
  }
  const itensEtapas = etapas.map((etapa, i) => ({
    chave: etapa,
    rotulo: INFORMACOES_ETAPAS[etapa].rotulo,
    curto: INFORMACOES_ETAPAS[etapa].curto,
    valor: i <= indiceEtapa || completas[etapas[i - 1]] ? valores[etapa] : '',
    estado: i < indiceEtapa ? 'concluida' : i === indiceEtapa ? 'atual' : 'pendente',
    alcancavel: etapas.slice(0, i).every((etapa) => completas[etapa]),
  }))

  const podeAvancar = completas[etapaAtual]
  const falhou = etapaAtual === 'dados' && Boolean(erroEnvio)
  const dica = {
    servicos: idsServicos.length ? `${idsServicos.length} ${idsServicos.length === 1 ? 'serviço escolhido' : 'serviços escolhidos'}` : 'Escolha um serviço',
    profissional: rotuloProfissional,
    quando: podeAvancar ? rotuloHorario : !dias ? 'Carregando a agenda…' : 'Escolha dia e horário',
    dados: falhou ? 'Não confirmou: veja o aviso acima' : formularioValido ? 'Tudo certo' : 'Preencha nome e WhatsApp',
  }[etapaAtual]

  const informacao = INFORMACOES_ETAPAS[etapaAtual]

  return (
    <div className="agendamento" role="dialog" aria-modal="true" aria-labelledby="agendamento-titulo" ref={refFoco}>
      <header className="agendamento__topo">
        <div className="agendamento__topo-interno">
          <div className="agendamento__marca">
            <img src="/logo-blessed.png" alt="" width="42" height="42" />
            <span>{tela === 'meus' ? 'Meus horários' : 'Agendar horário'}</span>
          </div>
          <button type="button" className="agendamento__fechar" onClick={aoFechar} aria-label="Fechar agendamento">
            <span>Fechar</span>
            <Icone nome="fechar" tamanho={20} />
          </button>
        </div>
      </header>

      {emFluxo && (
        <nav className="agendamento__etapas" aria-label="Etapas do agendamento">
          <div className="agendamento__etapas-interno">
            <IndicadorDeEtapas itens={itensEtapas} aoIrPara={irPara} />
          </div>
        </nav>
      )}

      <div className="agendamento__rolagem" ref={refRolagem}>
        <div className={`agendamento__colunas${emFluxo ? '' : ' agendamento__colunas--unica'}`}>
          <main className="agendamento__principal">
            {emFluxo ? (
              <div className="agendamento-cabecalho">
                <p className="agendamento-cabecalho__passo">
                  Passo {indiceEtapa + 1} de {etapas.length}
                </p>
                <h2 className="agendamento-cabecalho__titulo" id="agendamento-titulo" ref={refTitulo} tabIndex={-1} data-foco-inicial>
                  {informacao.titulo}
                </h2>
                <p className="agendamento-cabecalho__ajuda">{informacao.ajuda}</p>
              </div>
            ) : (
              <h2 className="visualmente-oculto" id="agendamento-titulo" ref={refTitulo} tabIndex={-1} data-foco-inicial={tela === 'meus' || undefined}>
                {tela === 'meus' ? 'Meus horários' : 'Agendamento'}
              </h2>
            )}

            {emFluxo && etapaAtual === 'servicos' && <EtapaServicos key="servicos" area={area} setArea={setArea} escolhidos={idsServicos} alternar={alternarServico} />}
            {emFluxo && etapaAtual === 'profissional' && <EtapaProfissional key="profissional" profissionais={profissionais} valor={profissionalEfetivo} aoAlterar={escolherProfissional} />}
            {emFluxo && etapaAtual === 'quando' && (
              <EtapaHorario
                key="quando"
                dias={dias}
                diasRemotos={diasRemotos}
                dataEscolhida={dataEscolhida}
                aoEscolherData={escolherData}
                horarios={horarios}
                horariosRemotos={horariosRemotos}
                horaEscolhida={horaEscolhida}
                aoEscolherHora={setHora}
                aviso={avisoHorario}
                foraDoAr={foraDoAr}
                duracao={totais.duracao}
                primeiroHorario={primeiroHorario}
                aoEscolherAtalho={escolherAtalho}
              />
            )}
            {emFluxo && etapaAtual === 'dados' && (
              <EtapaDados
                key="dados"
                formulario={formulario}
                setFormulario={setFormulario}
                erros={tentouEnviar ? errosFormulario : {}}
                aoEnviar={enviar}
                quando={dataEscolhida && horaEscolhida ? { data: dataEscolhida, hora: horaEscolhida } : null}
                servicos={idsServicos}
                rotuloProfissional={rotuloProfissional}
                totais={totais}
                aoTrocarHorario={() => irPara('quando')}
                aoTrocarServico={() => irPara('servicos')}
                erro={erroEnvio}
                linkWhatsAppPedido={dataEscolhida && horaEscolhida ? linkWhatsApp(textoWhatsApp()) : linkWhatsApp('Olá! Quero agendar um horário na Blessed.')}
                foraDoAr={foraDoAr}
              />
            )}
            {tela === 'concluido' && resultado && <Confirmacao resultado={resultado} aoVerMeus={() => setTela('meus')} aoFechar={aoFechar} />}
            {tela === 'concluido-whatsapp' && mensagemWhatsApp && <ConfirmacaoWhatsApp link={linkWhatsApp(mensagemWhatsApp)} aoFechar={aoFechar} />}
            {tela === 'meus' && <MeusHorarios aoNovo={recomecar} aoAlterar={aoAlterar} />}
          </main>

          {emFluxo && (
            <aside className="agendamento__lateral" aria-label="Resumo do agendamento">
              <Comanda
                idsServicos={idsServicos}
                rotuloProfissional={rotuloProfissional}
                data={dataExibida}
                hora={horaExibida}
                nome={formulario.nome.trim()}
                foraDoAr={foraDoAr}
              />
            </aside>
          )}
        </div>
      </div>

      {emFluxo && (
        <footer className="agendamento__rodape">
          <div className="agendamento__rodape-interno">
            <div className="agendamento__barra">
              {indiceEtapa > 0 ? (
                <button type="button" className="botao botao--discreto agendamento__voltar" onClick={voltar} aria-label="Voltar para a etapa anterior">
                  <Icone nome="voltar" /> <span>Voltar</span>
                </button>
              ) : null}
              <p className={`agendamento__dica${podeAvancar && !falhou ? ' estado-ok' : ''}`} aria-live="polite">
                {podeAvancar && !falhou && <Icone nome="confirmado" tamanho={16} traco={2.6} />}
                <span>{dica}</span>
              </p>
              {etapaAtual === 'dados' ? (
                foraDoAr ? (
                  <a
                    className={`botao botao--vermelho agendamento__avancar${formularioValido && horaEscolhida ? '' : ' estado-desativado'}`}
                    href={formularioValido && horaEscolhida ? linkWhatsApp(textoWhatsApp()) : undefined}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-disabled={!formularioValido || !horaEscolhida}
                    onClick={(evento) => {
                      // válido: o link abre o WhatsApp e a página mostra a confirmação
                      if (!formularioValido || !horaEscolhida) evento.preventDefault()
                      enviar()
                    }}
                  >
                    <Icone nome="whatsapp" /> Enviar pedido
                  </a>
                ) : (
                  <button className="botao botao--vermelho agendamento__avancar" type="submit" form="formulario-agendamento" disabled={enviando}>
                    {enviando ? (
                      <span className="carregando" aria-label="Enviando" />
                    ) : (
                      <>
                        Confirmar<span className="agendamento__avancar-extra"> horário</span> <Icone nome="confirmado" />
                      </>
                    )}
                  </button>
                )
              ) : (
                <button type="button" className="botao botao--vermelho agendamento__avancar" onClick={proximo} disabled={!podeAvancar}>
                  Continuar <Icone nome="seta" />
                </button>
              )}
            </div>
          </div>
        </footer>
      )}
    </div>
  )
}
