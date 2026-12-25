import { useEffect, useState } from 'react'
import {
  somarDias,
  areas,
  listarProfissionaisAptos,
  minutosParaHora,
  horarios,
  agoraNoSalao,
  profissionalPorId,
  profissionais,
  salao,
  servicos,
  horaParaMinutos,
  totalDosServicos,
  diaDaSemana,
} from '../../negocio/salao.js'
import { apiPainel } from '../integracoes/apiAgenda.js'
import { useDadosRemotos } from '../hooks/useDadosRemotos.js'
import { useTravarRolagem, usePrenderFoco } from '../hooks/modal.js'
import { reais } from '../formatacao/precos.js'
import { rotuloDuracao } from '../formatacao/horarios.js'
import { dataPorExtenso } from '../formatacao/datas.js'
import { mascararTelefone, digitosTelefone } from '../formatacao/telefone.js'
import { Icone } from '../componentes/Icone.jsx'

const CHAVE_SENHA = 'blessed:admin'
const PIXELS_POR_MINUTO = 1.6 // pixels por minuto na grade
const ROTULOS_SITUACAO = {
  confirmado: 'Confirmado',
  atendido: 'Atendido',
  faltou: 'Faltou',
  cancelado: 'Cancelado',
}

const lerSenhaGuardada = () => {
  try {
    return sessionStorage.getItem(CHAVE_SENHA)
  } catch {
    return null
  }
}
const guardarSenha = (senha) => {
  try {
    if (senha) sessionStorage.setItem(CHAVE_SENHA, senha)
    else sessionStorage.removeItem(CHAVE_SENHA)
  } catch {
    /* ignora */
  }
}

export default function PainelDaEquipe() {
  const [senha, setSenha] = useState(lerSenhaGuardada)
  useEffect(() => {
    document.title = `Agenda · ${salao.nome}`
    document.body.classList.add('painel-pagina')
    return () => document.body.classList.remove('painel-pagina')
  }, [])

  if (!senha) return <TelaDeAcesso aoEntrar={(senha) => (guardarSenha(senha), setSenha(senha))} />
  return <Quadro senha={senha} aoSair={() => (guardarSenha(null), setSenha(null))} />
}

/* ================= login ================= */

function TelaDeAcesso({ aoEntrar }) {
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState(null)
  const [ocupado, setOcupado] = useState(false)

  async function enviar(evento) {
    evento.preventDefault()
    if (!senha || ocupado) return
    setOcupado(true)
    setErro(null)
    try {
      await apiPainel(senha).agenda(agoraNoSalao().data)
      aoEntrar(senha)
    } catch (erro) {
      setErro(erro.foraDoAr ? 'O servidor da agenda não está rodando.' : erro.message)
    } finally {
      setOcupado(false)
    }
  }

  return (
    <main className="painel-acesso">
      <form className="painel-acesso__cartao" onSubmit={enviar}>
        <a href="/" className="painel-topo__logo" style={{ marginBottom: 24 }}>
          <img src="/logo-blessed.png" alt="" width="64" height="64" />
          Área da equipe
        </a>
        <h1 className="gaveta__titulo" style={{ margin: '0 0 8px' }}>
          Agenda do salão
        </h1>
        <p className="secao__nota" style={{ marginBottom: 24 }}>
          Entre com a senha da equipe para ver e organizar os horários.
        </p>
        {erro && (
          <div className="aviso aviso--erro" role="alert">
            <Icone nome="alerta" />
            <span>{erro}</span>
          </div>
        )}
        <div className="campo">
          <label htmlFor="painel-senha">Senha</label>
          <input id="painel-senha" className="entrada" type="password" autoComplete="current-password" value={senha} onChange={(evento) => setSenha(evento.target.value)} autoFocus />
        </div>
        <button className="botao botao--grande botao--largura-total" style={{ marginTop: 18 }} disabled={!senha || ocupado}>
          {ocupado ? <span className="carregando" /> : <>Entrar</>} {!ocupado && <Icone nome="cadeado" />}
        </button>
        <a href="/" className="botao-texto" style={{ display: 'block', textAlign: 'center', marginTop: 12 }}>
          Voltar ao site
        </a>
      </form>
    </main>
  )
}

/* ================= quadro ================= */

function Quadro({ senha, aoSair }) {
  const [data, setData] = useState(() => agoraNoSalao().data)
  const [pulso, setPulso] = useState(0)
  const [idEscolhido, setIdEscolhido] = useState(null)
  const [gaveta, setGaveta] = useState(null) // 'encaixe' | 'bloqueio'
  const [notificacao, setNotificacao] = useState(null)
  const cliente = apiPainel(senha)

  useEffect(() => {
    const id = setInterval(() => setPulso((atual) => atual + 1), 30_000)
    return () => clearInterval(id)
  }, [])
  useEffect(() => {
    if (!notificacao) return
    const id = setTimeout(() => setNotificacao(null), 3500)
    return () => clearTimeout(id)
  }, [notificacao])

  const remoto = useDadosRemotos(`agenda:${data}:${pulso}`, () => cliente.agenda(data))
  const naoAutorizado = remoto.erro?.status === 401
  useEffect(() => {
    if (naoAutorizado) aoSair()
  }, [naoAutorizado, aoSair])
  const dados = remoto.dados ?? (remoto.ultimo.chave?.startsWith(`agenda:${data}:`) ? remoto.ultimo.dados : undefined)
  const atualizar = () => setPulso((atual) => atual + 1)

  const agendamentos = dados?.agendamentos ?? []
  const bloqueios = dados?.bloqueios ?? []
  const ativos = agendamentos.filter((agendamento) => agendamento.situacao !== 'cancelado')
  const cancelados = agendamentos.filter((agendamento) => agendamento.situacao === 'cancelado')
  const escolhidos = agendamentos.find((agendamento) => agendamento.id === idEscolhido) ?? null
  const agora = agoraNoSalao()

  async function definirSituacao(agendamento, situacao) {
    try {
      await cliente.definirSituacao(agendamento.id, situacao)
      setNotificacao(`${agendamento.nome}: ${ROTULOS_SITUACAO[situacao].toLowerCase()}`)
      atualizar()
    } catch (erro) {
      setNotificacao(erro.message)
    }
  }
  async function desbloquear(bloqueio) {
    if (!window.confirm(`Liberar o bloqueio das ${minutosParaHora(bloqueio.inicio)} às ${minutosParaHora(bloqueio.fim)}?`)) return
    try {
      await cliente.desbloquear(bloqueio.id)
      setNotificacao('Horário liberado')
      atualizar()
    } catch (erro) {
      setNotificacao(erro.message)
    }
  }

  return (
    <div className="painel">
      <header className="painel-topo">
        <a href="/" className="painel-topo__logo">
          <img src="/logo-blessed.png" alt="" width="44" height="44" />
          <span className="painel-topo__nome">Agenda da equipe</span>
        </a>
        <div className="painel-topo__acoes">
          <button className="botao botao--discreto botao--pequeno" onClick={() => setGaveta('bloqueio')}>
            <Icone nome="cadeado" tamanho={15} /> Bloquear
          </button>
          <button className="botao botao--pequeno" onClick={() => setGaveta('encaixe')}>
            <Icone nome="mais" tamanho={15} /> Encaixe
          </button>
          <button className="botao-icone" onClick={aoSair} aria-label="Sair" title="Sair">
            <Icone nome="fechar" />
          </button>
        </div>
      </header>

      <div className="painel-barra">
        <div className="painel-data">
          <button className="botao-icone" onClick={() => setData((dia) => somarDias(dia, -1))} aria-label="Dia anterior">
            <Icone nome="anterior" />
          </button>
          <div>
            <h1 className="painel-data__titulo">{data === agora.data ? 'Hoje' : dataPorExtenso(data)}</h1>
            <span className="painel-data__subtitulo">{data === agora.data ? dataPorExtenso(data) : <button className="botao-texto" style={{ padding: 0 }} onClick={() => setData(agora.data)}>voltar para hoje</button>}</span>
          </div>
          <button className="botao-icone" onClick={() => setData((dia) => somarDias(dia, 1))} aria-label="Próximo dia">
            <Icone nome="seguinte" />
          </button>
          <input className="entrada painel-data__seletor" type="date" value={data} onChange={(evento) => evento.target.value && setData(evento.target.value)} aria-label="Escolher data" />
        </div>
        <dl className="painel-numeros">
          <div>
            <dt>Agendados</dt>
            <dd>{ativos.length}</dd>
          </div>
          <div>
            <dt>Atendidos</dt>
            <dd>{agendamentos.filter((agendamento) => agendamento.situacao === 'atendido').length}</dd>
          </div>
          {ativos.some((agendamento) => agendamento.preco != null) && (
            <div>
              <dt>Previsto</dt>
              <dd>{reais(ativos.filter((agendamento) => agendamento.situacao !== 'faltou').reduce((soma, agendamento) => soma + (agendamento.preco ?? 0), 0))}</dd>
            </div>
          )}
          <div>
            <dt>Faltas</dt>
            <dd>{agendamentos.filter((agendamento) => agendamento.situacao === 'faltou').length}</dd>
          </div>
          <div>
            <dt>Cancelados</dt>
            <dd>{cancelados.length}</dd>
          </div>
        </dl>
        <button className="botao-icone" onClick={atualizar} aria-label="Atualizar" title="Atualizar">
          {remoto.carregando ? <span className="carregando" /> : <Icone nome="atualizar" />}
        </button>
      </div>

      {remoto.erro && remoto.erro.status !== 401 && (
        <div className="aviso aviso--erro" style={{ margin: '0 24px 16px' }}>
          <Icone nome="alerta" />
          <span>{remoto.erro.message}</span>
        </div>
      )}

      {!dados ? (
        <div style={{ padding: 24 }}>
          <div className="esqueleto" style={{ height: 420 }} />
        </div>
      ) : (
        <>
          <GradeDoDia data={data} agendamentos={ativos} bloqueios={bloqueios} agora={agora} aoEscolher={(agendamento) => setIdEscolhido(agendamento.id)} aoLiberar={desbloquear} />
          <ListaDoDia agendamentos={ativos} bloqueios={bloqueios} aoEscolher={(agendamento) => setIdEscolhido(agendamento.id)} aoLiberar={desbloquear} />
          {cancelados.length > 0 && (
            <section className="painel-cancelados">
              <h2>Cancelados</h2>
              <ul>
                {cancelados.map((agendamento) => (
                  <li key={agendamento.id}>
                    <button onClick={() => setIdEscolhido(agendamento.id)}>
                      <span className="numeros-tabulares">{agendamento.hora}</span> {agendamento.nome} · {agendamento.nomesServicos.join(' + ')}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}

      {escolhidos && <DetalheAgendamento agendamento={escolhidos} aoFechar={() => setIdEscolhido(null)} aoDefinirSituacao={definirSituacao} />}
      {gaveta === 'encaixe' && (
        <NovoEncaixe
          cliente={cliente}
          data={data}
          aoFechar={() => setGaveta(null)}
          aoConcluir={(agendamento) => {
            setGaveta(null)
            setData(agendamento.data)
            setNotificacao(`Encaixe salvo: ${agendamento.nome} às ${agendamento.hora}`)
            atualizar()
          }}
        />
      )}
      {gaveta === 'bloqueio' && (
        <FormularioBloqueio
          cliente={cliente}
          data={data}
          aoFechar={() => setGaveta(null)}
          aoConcluir={(data) => {
            setGaveta(null)
            setData(data)
            setNotificacao('Horário bloqueado')
            atualizar()
          }}
        />
      )}
      {notificacao && (
        <div className="painel-notificacao" role="status">
          {notificacao}
        </div>
      )}
    </div>
  )
}

/* ================= grade por profissional ================= */

function GradeDoDia({ data, agendamentos, bloqueios, agora, aoEscolher, aoLiberar }) {
  const expediente = horarios[diaDaSemana(data)]
  let inicio = expediente ? horaParaMinutos(expediente[0]) : 8 * 60
  let fim = expediente ? horaParaMinutos(expediente[1]) : 20 * 60
  for (const item of [...agendamentos, ...bloqueios]) {
    inicio = Math.min(inicio, item.inicio)
    fim = Math.max(fim, item.fim)
  }
  inicio = Math.floor(inicio / 60) * 60
  fim = Math.ceil(fim / 60) * 60
  const altura = (fim - inicio) * PIXELS_POR_MINUTO
  const marcas = []
  for (let minuto = inicio; minuto <= fim; minuto += 60) marcas.push(minuto)
  const mostrarAgora = data === agora.data && agora.minutos >= inicio && agora.minutos <= fim

  return (
    <div className="painel-grade-rolagem">
      <div className="painel-grade" style={{ '--colunas': profissionais.length }}>
        <div className="painel-grade__canto">{expediente ? null : <span className="etiqueta etiqueta--alerta">Fechado</span>}</div>
        {profissionais.map((profissional) => (
          <div key={profissional.id} className="painel-grade__cabecalho">
            <strong>{profissional.nome}</strong>
            <span>
              {agendamentos.filter((agendamento) => agendamento.idProfissional === profissional.id).length} · {profissional.funcao}
            </span>
          </div>
        ))}

        <div className="painel-grade__horas" style={{ height: altura }}>
          {marcas.map((minuto) => (
            <span key={minuto} style={{ top: (minuto - inicio) * PIXELS_POR_MINUTO }}>
              {minutosParaHora(minuto)}
            </span>
          ))}
        </div>
        {profissionais.map((profissional) => (
          <div key={profissional.id} className="painel-grade__coluna" style={{ height: altura }}>
            {marcas.map((minuto) => (
              <span key={minuto} className="painel-grade__linha" style={{ top: (minuto - inicio) * PIXELS_POR_MINUTO }} />
            ))}
            {expediente && horaParaMinutos(expediente[0]) > inicio && <span className="painel-grade__fechado" style={{ top: 0, height: (horaParaMinutos(expediente[0]) - inicio) * PIXELS_POR_MINUTO }} />}
            {expediente && horaParaMinutos(expediente[1]) < fim && <span className="painel-grade__fechado" style={{ top: (horaParaMinutos(expediente[1]) - inicio) * PIXELS_POR_MINUTO, bottom: 0 }} />}
            {bloqueios
              .filter((bloqueio) => bloqueio.idProfissional == null || bloqueio.idProfissional === profissional.id)
              .map((bloqueio) => (
                <button
                  key={bloqueio.id}
                  className="painel-bloqueio"
                  style={{ top: (bloqueio.inicio - inicio) * PIXELS_POR_MINUTO, height: (bloqueio.fim - bloqueio.inicio) * PIXELS_POR_MINUTO }}
                  onClick={() => aoLiberar(bloqueio)}
                  title="Clique para liberar"
                >
                  <span>
                    {minutosParaHora(bloqueio.inicio)}–{minutosParaHora(bloqueio.fim)} · {bloqueio.motivo || 'Bloqueado'}
                  </span>
                </button>
              ))}
            {agendamentos
              .filter((agendamento) => agendamento.idProfissional === profissional.id)
              .map((agendamento) => (
                <button
                  key={agendamento.id}
                  className={`painel-agendamento painel-agendamento--${agendamento.situacao}`}
                  style={{ top: (agendamento.inicio - inicio) * PIXELS_POR_MINUTO, height: Math.max((agendamento.fim - agendamento.inicio) * PIXELS_POR_MINUTO, 22) }}
                  onClick={() => aoEscolher(agendamento)}
                >
                  <span className="painel-agendamento__horario numeros-tabulares">
                    {agendamento.hora}–{agendamento.horaFim}
                    {agendamento.origem === 'balcao' && ' · balcão'}
                  </span>
                  <strong>{agendamento.nome}</strong>
                  <span className="painel-agendamento__servico">{agendamento.nomesServicos.join(' + ')}</span>
                </button>
              ))}
            {mostrarAgora && <span className="painel-grade__agora" style={{ top: (agora.minutos - inicio) * PIXELS_POR_MINUTO }} />}
          </div>
        ))}
      </div>
    </div>
  )
}

/* ================= lista (celular) ================= */

function ListaDoDia({ agendamentos, bloqueios, aoEscolher, aoLiberar }) {
  const itens = [...agendamentos.map((agendamento) => ({ tipo: 'agendamento', inicio: agendamento.inicio, agendamento })), ...bloqueios.map((bloqueio) => ({ tipo: 'bloqueio', inicio: bloqueio.inicio, bloqueio }))].sort(
    (a, b) => a.inicio - b.inicio,
  )
  if (!itens.length) {
    return (
      <div className="painel-lista">
        <div className="vazio" style={{ margin: 0 }}>
          <strong>Dia livre</strong>
          <p>Nenhum agendamento ainda.</p>
        </div>
      </div>
    )
  }
  return (
    <ul className="painel-lista">
      {itens.map((item) =>
        item.tipo === 'agendamento' ? (
          <li key={item.agendamento.id}>
            <button className={`painel-linha painel-agendamento--${item.agendamento.situacao}`} onClick={() => aoEscolher(item.agendamento)}>
              <span className="painel-linha__horario numeros-tabulares">{item.agendamento.hora}</span>
              <span>
                <strong>{item.agendamento.nome}</strong>
                <span>
                  {item.agendamento.nomesServicos.join(' + ')} · {profissionalPorId[item.agendamento.idProfissional]?.nome ?? item.agendamento.idProfissional}
                </span>
              </span>
              <span className={`etiqueta${item.agendamento.situacao === 'confirmado' ? '' : ' etiqueta--apagada'}`}>{ROTULOS_SITUACAO[item.agendamento.situacao]}</span>
            </button>
          </li>
        ) : (
          <li key={`x${item.bloqueio.id}`}>
            <button className="painel-linha painel-linha--bloqueio" onClick={() => aoLiberar(item.bloqueio)}>
              <span className="painel-linha__horario numeros-tabulares">{minutosParaHora(item.bloqueio.inicio)}</span>
              <span>
                <strong>{item.bloqueio.motivo || 'Bloqueado'}</strong>
                <span>
                  até {minutosParaHora(item.bloqueio.fim)} · {item.bloqueio.idProfissional ? profissionalPorId[item.bloqueio.idProfissional]?.nome : 'Salão inteiro'}
                </span>
              </span>
              <span className="etiqueta etiqueta--apagada">Bloqueio</span>
            </button>
          </li>
        ),
      )}
    </ul>
  )
}

/* ================= painéis ================= */

function Gaveta({ titulo, aoFechar, children, rodape }) {
  useTravarRolagem(true)
  const ref = usePrenderFoco(true, aoFechar)
  return (
    <>
      <div className="gaveta-fundo" onClick={aoFechar} aria-hidden="true" />
      <div className="gaveta" role="dialog" aria-modal="true" aria-label={titulo} ref={ref}>
        <div className="gaveta__cabecalho">
          <div className="gaveta__barra">
            <span className="gaveta__etapa">Agenda</span>
            <button className="botao-icone" onClick={aoFechar} aria-label="Fechar">
              <Icone nome="fechar" tamanho={20} />
            </button>
          </div>
          <h2 className="gaveta__titulo">{titulo}</h2>
        </div>
        <div className="gaveta__corpo">{children}</div>
        {rodape && <div className="gaveta__rodape">{rodape}</div>}
      </div>
    </>
  )
}

function DetalheAgendamento({ agendamento, aoFechar, aoDefinirSituacao }) {
  const [confirmarCancelamento, setConfirmarCancelamento] = useState(false)
  const telefone = agendamento.telefone ? `55${agendamento.telefone}` : null
  const mensagem = `Olá, ${agendamento.nome.split(' ')[0]}! Aqui é da ${salao.nomeCompleto}, sobre seu horário de ${dataPorExtenso(agendamento.data).toLowerCase()} às ${agendamento.hora}.`
  return (
    <Gaveta
      titulo={agendamento.nome}
      aoFechar={aoFechar}
      rodape={
        agendamento.situacao === 'cancelado' ? (
          <button className="botao botao--largura-total" onClick={() => aoDefinirSituacao(agendamento, 'confirmado')}>
            Reativar agendamento
          </button>
        ) : confirmarCancelamento ? (
          <>
            <span className="gaveta__resumo">
              <strong>Cancelar este horário?</strong>
              <span>O horário volta a ficar livre no site.</span>
            </span>
            <button className="botao botao--discreto botao--pequeno" onClick={() => setConfirmarCancelamento(false)}>
              Não
            </button>
            <button className="botao botao--destaque botao--pequeno" onClick={() => aoDefinirSituacao(agendamento, 'cancelado')}>
              Cancelar
            </button>
          </>
        ) : (
          <div className="painel-acoes">
            <button className="botao botao--pequeno" onClick={() => aoDefinirSituacao(agendamento, 'atendido')} disabled={agendamento.situacao === 'atendido'}>
              <Icone nome="confirmado" tamanho={15} /> Atendido
            </button>
            <button className="botao botao--discreto botao--pequeno" onClick={() => aoDefinirSituacao(agendamento, 'faltou')} disabled={agendamento.situacao === 'faltou'}>
              Faltou
            </button>
            {agendamento.situacao !== 'confirmado' && (
              <button className="botao botao--discreto botao--pequeno" onClick={() => aoDefinirSituacao(agendamento, 'confirmado')}>
                Desfazer
              </button>
            )}
            <button className="botao-texto" onClick={() => setConfirmarCancelamento(true)}>
              Cancelar
            </button>
          </div>
        )
      }
    >
      <div className="revisao">
        <div className="revisao__quando">
          {dataPorExtenso(agendamento.data)}
          <br />
          <em>{agendamento.hora}</em> – {agendamento.horaFim}
        </div>
        <LinhaDetalhe rotulo="Status" valor={ROTULOS_SITUACAO[agendamento.situacao]} />
        <LinhaDetalhe rotulo="Serviço" valor={agendamento.nomesServicos.join(' + ')} />
        <LinhaDetalhe rotulo="Agenda" valor={profissionalPorId[agendamento.idProfissional]?.nome ?? agendamento.idProfissional} />
        {agendamento.preco != null && <LinhaDetalhe rotulo="Valor" valor={reais(agendamento.preco)} />}
        <LinhaDetalhe rotulo="Telefone" valor={agendamento.telefone ? mascararTelefone(agendamento.telefone) : '—'} />
        <LinhaDetalhe rotulo="Código" valor={agendamento.codigo} />
        <LinhaDetalhe rotulo="Origem" valor={agendamento.origem === 'balcao' ? 'Encaixe (balcão)' : 'Site'} />
        {agendamento.observacao && <LinhaDetalhe rotulo="Observação" valor={agendamento.observacao} />}
      </div>
      {telefone && (
        <a className="botao botao--discreto botao--largura-total" href={`https://wa.me/${telefone}?text=${encodeURIComponent(mensagem)}`} target="_blank" rel="noopener noreferrer">
          <Icone nome="whatsapp" /> Chamar no WhatsApp
        </a>
      )}
    </Gaveta>
  )
}

const LinhaDetalhe = ({ rotulo, valor }) => (
  <div className="revisao__linha">
    <span>{rotulo}</span>
    <span>{valor}</span>
  </div>
)

function proximoQuarto() {
  const minutos = agoraNoSalao().minutos
  return minutosParaHora(Math.min(Math.ceil(minutos / 15) * 15, 23 * 60 + 45))
}

function NovoEncaixe({ cliente, data, aoFechar, aoConcluir }) {
  const [formulario, setFormulario] = useState({ servicos: [], profissional: 'qualquer', data, hora: proximoQuarto(), nome: '', telefone: '', observacao: '' })
  const [erro, setErro] = useState(null)
  const [ocupado, setOcupado] = useState(false)
  const profissionais = listarProfissionaisAptos(formulario.servicos)
  const total = totalDosServicos(formulario.servicos)
  const alterar = (campo) => (evento) => setFormulario((anterior) => ({ ...anterior, [campo]: campo === 'telefone' ? mascararTelefone(evento.target.value) : evento.target.value }))
  const alternar = (id) =>
    setFormulario((anterior) => {
      const servicos = anterior.servicos.includes(id) ? anterior.servicos.filter((idServico) => idServico !== id) : [...anterior.servicos, id]
      const apto = listarProfissionaisAptos(servicos).some((profissional) => profissional.id === anterior.profissional)
      return { ...anterior, servicos, profissional: apto ? anterior.profissional : 'qualquer' }
    })

  async function enviar(evento) {
    evento.preventDefault()
    setOcupado(true)
    setErro(null)
    try {
      const { agendamento } = await cliente.agendar({ ...formulario, telefone: digitosTelefone(formulario.telefone) })
      aoConcluir(agendamento)
    } catch (erro) {
      setErro(erro.message)
    } finally {
      setOcupado(false)
    }
  }

  return (
    <Gaveta
      titulo="Encaixar cliente"
      aoFechar={aoFechar}
      rodape={
        <>
          <span className="gaveta__resumo">
            <strong>
              {formulario.servicos.length ? [rotuloDuracao(total.duracao), total.preco != null ? reais(total.preco) : null].filter(Boolean).join(' · ') : 'Escolha os serviços'}
            </strong>
            <span>{formulario.hora && `${formulario.hora} – ${formulario.servicos.length ? minutosParaHora(horaParaMinutos(formulario.hora) + total.duracao) : '…'}`}</span>
          </span>
          <button className="botao" form="formulario-encaixe" disabled={ocupado || !formulario.servicos.length || formulario.nome.trim().length < 2 || !profissionais.length}>
            {ocupado ? <span className="carregando" /> : 'Salvar'}
          </button>
        </>
      }
    >
      <form id="formulario-encaixe" className="formulario" onSubmit={enviar}>
        {erro && (
          <div className="aviso aviso--erro" role="alert">
            <Icone nome="alerta" />
            <span>{erro}</span>
          </div>
        )}
        <div className="campo">
          <span className="campo__rotulo">Serviços</span>
          <div className="painel-servicos">
            {areas.map((area) => (
              <fieldset key={area.id}>
                <legend>{area.rotulo}</legend>
                {servicos
                  .filter((servico) => servico.area === area.id && !servico.sobConsulta)
                  .map((servico) => {
                    const marcado = formulario.servicos.includes(servico.id)
                    const bloqueado = !marcado && formulario.servicos.length > 0 && listarProfissionaisAptos([...formulario.servicos, servico.id]).length === 0
                    return (
                      <label key={servico.id} className={`selecao${bloqueado ? ' estado-desligado' : ''}`}>
                        <input type="checkbox" checked={marcado} disabled={bloqueado} onChange={() => alternar(servico.id)} />
                        {servico.nome} <small>{rotuloDuracao(servico.duracao)}</small>
                      </label>
                    )
                  })}
              </fieldset>
            ))}
          </div>
        </div>
        <div className="painel-duas-colunas">
          <div className="campo">
            <label htmlFor="encaixe-dia">Dia</label>
            <input id="encaixe-dia" className="entrada" type="date" value={formulario.data} onChange={alterar('data')} required />
          </div>
          <div className="campo">
            <label htmlFor="encaixe-inicio">Início</label>
            <input id="encaixe-inicio" className="entrada" type="time" step="300" value={formulario.hora} onChange={alterar('hora')} required />
          </div>
        </div>
        <div className="campo">
          <label htmlFor="encaixe-profissional">Profissional</label>
          <select id="encaixe-profissional" className="entrada" value={formulario.profissional} onChange={alterar('profissional')}>
            <option value="qualquer">Quem estiver livre</option>
            {profissionais.map((profissional) => (
              <option key={profissional.id} value={profissional.id}>
                {profissional.nome}
              </option>
            ))}
          </select>
        </div>
        <div className="campo">
          <label htmlFor="encaixe-nome">Nome do cliente</label>
          <input id="encaixe-nome" className="entrada" value={formulario.nome} onChange={alterar('nome')} maxLength={80} required />
        </div>
        <div className="campo">
          <label htmlFor="encaixe-telefone">
            WhatsApp <small>opcional</small>
          </label>
          <input id="encaixe-telefone" className="entrada" type="tel" inputMode="tel" value={formulario.telefone} onChange={alterar('telefone')} placeholder="(62) 99999-9999" />
        </div>
        <div className="campo">
          <label htmlFor="encaixe-observacao">
            Observação <small>opcional</small>
          </label>
          <input id="encaixe-observacao" className="entrada" value={formulario.observacao} onChange={alterar('observacao')} maxLength={300} />
        </div>
      </form>
    </Gaveta>
  )
}

function FormularioBloqueio({ cliente, data, aoFechar, aoConcluir }) {
  const expediente = horarios[diaDaSemana(data)]
  const [formulario, setFormulario] = useState({ idProfissional: '', data, inicio: expediente ? '12:00' : '09:00', fim: expediente ? '13:00' : '18:00', motivo: 'Almoço' })
  const [erro, setErro] = useState(null)
  const [ocupado, setOcupado] = useState(false)
  const alterar = (campo) => (evento) => setFormulario((anterior) => ({ ...anterior, [campo]: evento.target.value }))

  async function enviar(evento) {
    evento.preventDefault()
    setOcupado(true)
    setErro(null)
    try {
      await cliente.bloquear({ ...formulario, idProfissional: formulario.idProfissional || null })
      aoConcluir(formulario.data)
    } catch (erro) {
      setErro(erro.message)
    } finally {
      setOcupado(false)
    }
  }

  return (
    <Gaveta
      titulo="Bloquear horário"
      aoFechar={aoFechar}
      rodape={
        <>
          <span className="gaveta__resumo">
            <strong>Some do site na hora</strong>
            <span>Agendamentos já feitos não são afetados.</span>
          </span>
          <button className="botao" form="formulario-bloqueio" disabled={ocupado}>
            {ocupado ? <span className="carregando" /> : 'Bloquear'}
          </button>
        </>
      }
    >
      <form id="formulario-bloqueio" className="formulario" onSubmit={enviar}>
        {erro && (
          <div className="aviso aviso--erro" role="alert">
            <Icone nome="alerta" />
            <span>{erro}</span>
          </div>
        )}
        <div className="campo">
          <label htmlFor="bloqueio-profissional">Quem</label>
          <select id="bloqueio-profissional" className="entrada" value={formulario.idProfissional} onChange={alterar('idProfissional')}>
            <option value="">Salão inteiro</option>
            {profissionais.map((profissional) => (
              <option key={profissional.id} value={profissional.id}>
                {profissional.nome}
              </option>
            ))}
          </select>
        </div>
        <div className="campo">
          <label htmlFor="bloqueio-dia">Dia</label>
          <input id="bloqueio-dia" className="entrada" type="date" value={formulario.data} onChange={alterar('data')} required />
        </div>
        <div className="painel-duas-colunas">
          <div className="campo">
            <label htmlFor="bloqueio-inicio">Das</label>
            <input id="bloqueio-inicio" className="entrada" type="time" step="300" value={formulario.inicio} onChange={alterar('inicio')} required />
          </div>
          <div className="campo">
            <label htmlFor="bloqueio-fim">Até</label>
            <input id="bloqueio-fim" className="entrada" type="time" step="300" value={formulario.fim} onChange={alterar('fim')} required />
          </div>
        </div>
        <div className="campo">
          <label htmlFor="bloqueio-motivo">Motivo</label>
          <input id="bloqueio-motivo" className="entrada" list="bloqueio-motivos" value={formulario.motivo} onChange={alterar('motivo')} maxLength={120} />
          <datalist id="bloqueio-motivos">
            <option value="Almoço" />
            <option value="Folga" />
            <option value="Curso" />
            <option value="Consulta médica" />
            <option value="Dia inteiro fechado" />
          </datalist>
        </div>
        <div className="painel-atalhos">
          <button type="button" className="atalho" onClick={() => setFormulario((anterior) => ({ ...anterior, inicio: expediente?.[0] ?? '08:00', fim: expediente?.[1] ?? '20:00', motivo: 'Folga' }))}>
            Dia inteiro
          </button>
          <button type="button" className="atalho" onClick={() => setFormulario((anterior) => ({ ...anterior, inicio: '12:00', fim: '13:00', motivo: 'Almoço' }))}>
            Almoço 12h–13h
          </button>
        </div>
      </form>
    </Gaveta>
  )
}
