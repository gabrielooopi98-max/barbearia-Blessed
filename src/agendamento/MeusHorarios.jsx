import { useState } from 'react'
import { regrasAgendamento, agoraNoSalao } from '../../negocio/salao.js'
import { apiAgenda } from '../integracoes/apiAgenda.js'
import { useDadosRemotos } from '../hooks/useDadosRemotos.js'
import { reais } from '../formatacao/precos.js'
import { dataPorExtenso } from '../formatacao/datas.js'
import { linkWhatsApp } from '../integracoes/links.js'
import { baixarArquivoAgenda } from '../integracoes/arquivoAgenda.js'
import { carregarMeusAgendamentos, removerMeuAgendamento, atualizarMeuAgendamento } from '../integracoes/armazenamentoLocal.js'
import { Icone } from '../componentes/Icone.jsx'

/** Atualiza cada agendamento salvo neste aparelho com o status do servidor. */
async function atualizarTodos() {
  const hoje = agoraNoSalao().data
  const registros = carregarMeusAgendamentos()
  const resultado = await Promise.all(
    registros.map(async (registro) => {
      try {
        const { agendamento } = await apiAgenda.consultarAgendamento(registro.id, registro.token)
        atualizarMeuAgendamento(registro.id, agendamento)
        return { ...registro, agendamento }
      } catch (erro) {
        if (erro.status === 404) {
          removerMeuAgendamento(registro.id)
          return null
        }
        return { ...registro, desatualizado: true } // sem conexão: mostra o que temos salvo
      }
    }),
  )
  return resultado
    .filter(Boolean)
    .filter((registro) => registro.agendamento.data >= hoje)
    .sort((a, b) => (a.agendamento.data + a.agendamento.hora).localeCompare(b.agendamento.data + b.agendamento.hora))
}

export function MeusHorarios({ aoNovo, aoAlterar }) {
  const [versao, setVersao] = useState(0)
  const remoto = useDadosRemotos(`meus:${versao}`, atualizarTodos)
  const [confirmando, setConfirmando] = useState(null)
  const [ocupado, setOcupado] = useState(null)
  const [erro, setErro] = useState(null)

  async function cancelar(registro) {
    setOcupado(registro.id)
    setErro(null)
    try {
      const { agendamento } = await apiAgenda.cancelar(registro.id, registro.token)
      atualizarMeuAgendamento(registro.id, agendamento)
      aoAlterar?.()
      setConfirmando(null)
      setVersao((atual) => atual + 1)
    } catch (erro) {
      setErro({ id: registro.id, message: erro.message })
    } finally {
      setOcupado(null)
    }
  }

  if (remoto.carregando && !remoto.dados) {
    return (
      <div className="meus-horarios">
        {[0, 1].map((i) => (
          <div key={i} className="esqueleto" style={{ height: 120 }} />
        ))}
      </div>
    )
  }

  const lista = remoto.dados ?? []

  if (!lista.length) {
    return (
      <div className="vazio" style={{ marginTop: 0 }}>
        <strong>Nenhum horário por aqui</strong>
        <p>Os agendamentos feitos neste aparelho aparecem nesta tela.</p>
        <button className="botao botao--vermelho" onClick={aoNovo}>
          Agendar agora <Icone nome="seta" />
        </button>
      </div>
    )
  }

  return (
    <div className="meus-horarios">
      {lista.map((registro) => {
        const agendamento = registro.agendamento
        const cancelado = agendamento.situacao === 'cancelado'
        return (
          <article key={registro.id} className={`meus-horarios__item${cancelado ? ' estado-cancelado' : ''}`}>
            <div className="meus-horarios__topo">
              <p className="meus-horarios__quando">
                {dataPorExtenso(agendamento.data)}
                <br />
                às <em>{agendamento.hora}</em>
              </p>
              {cancelado ? <span className="etiqueta etiqueta--apagada">Cancelado</span> : agendamento.situacao === 'confirmado' ? <span className="etiqueta">Confirmado</span> : null}
            </div>
            <p className="meus-horarios__detalhes">{[agendamento.nomesServicos.join(' + '), agendamento.nomeProfissional, agendamento.preco != null ? reais(agendamento.preco) : null].filter(Boolean).join(' · ')}</p>
            <p className="meus-horarios__codigo">
              Código <strong>{agendamento.codigo}</strong>
            </p>
            {erro?.id === registro.id && (
              <div className="aviso aviso--erro" style={{ margin: '10px 0 0' }} role="alert">
                <Icone nome="alerta" />
                <span>{erro.message}</span>
              </div>
            )}
            {!cancelado && (
              <div className="meus-horarios__acoes">
                {confirmando === registro.id ? (
                  <>
                    <span style={{ fontSize: 14 }}>Cancelar esse horário?</span>
                    <button className="botao botao--pequeno botao--destaque" onClick={() => cancelar(registro)} disabled={ocupado === registro.id}>
                      {ocupado === registro.id ? <span className="carregando" /> : 'Sim, cancelar'}
                    </button>
                    <button className="botao-texto" onClick={() => setConfirmando(null)}>
                      Manter
                    </button>
                  </>
                ) : (
                  <>
                    <button className="botao-texto" style={{ paddingLeft: 0 }} onClick={() => baixarArquivoAgenda(agendamento)}>
                      Salvar na agenda
                    </button>
                    {agendamento.podeCancelar ? (
                      <button className="botao-texto" onClick={() => setConfirmando(registro.id)}>
                        Cancelar
                      </button>
                    ) : (
                      <a
                        className="botao-texto"
                        href={linkWhatsApp(`Olá! Preciso falar sobre meu horário ${agendamento.codigo} (${dataPorExtenso(agendamento.data).toLowerCase()} às ${agendamento.hora}).`)}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {registro.desatualizado ? 'Falar no WhatsApp' : `Remarcar pelo WhatsApp`}
                      </a>
                    )}
                  </>
                )}
              </div>
            )}
          </article>
        )
      })}
      <p className="meus-horarios__regra">Cancelamento online até {regrasAgendamento.horasParaCancelar}h antes do horário. Depois disso, é pelo WhatsApp.</p>
      <button className="botao botao--vermelho botao--grande" onClick={aoNovo}>
        <Icone nome="mais" /> Novo agendamento
      </button>
    </div>
  )
}
