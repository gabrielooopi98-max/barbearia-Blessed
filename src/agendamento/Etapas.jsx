import { useRef } from 'react'
import { salao, areas, regrasAgendamento, servicos, servicoPorId, diaDaSemana } from '../../negocio/salao.js'
import { numeroDoDia, dataPorExtenso, mesAbreviado } from '../formatacao/datas.js'
import { rotuloPreco } from '../formatacao/precos.js'
import { linkWhatsApp } from '../integracoes/links.js'
import { Icone } from '../componentes/Icone.jsx'
import { PreviaDaMensagem } from './PreviaDaMensagem.jsx'

/* ============ 1. Serviço ============ */

export function EtapaServicos({ area, setArea, escolhidos, alternar }) {
  const lista = servicos.filter((servico) => servico.area === area)
  const contagemPorArea = {}
  for (const id of escolhidos) contagemPorArea[servicoPorId[id].area] = (contagemPorArea[servicoPorId[id].area] ?? 0) + 1
  const cheio = escolhidos.length >= regrasAgendamento.maximoServicos

  return (
    <div>
      <div className="agendamento-areas" role="tablist" aria-label="Áreas da casa">
        {areas.map((itemArea) => (
          <button
            key={itemArea.id}
            type="button"
            role="tab"
            id={`agendamento-area-${itemArea.id}`}
            aria-selected={area === itemArea.id}
            aria-controls="agendamento-servicos"
            className="agendamento-area"
            onClick={() => setArea(itemArea.id)}
          >
            {itemArea.rotulo}
            {contagemPorArea[itemArea.id] ? (
              <span className="agendamento-area__contagem">
                {contagemPorArea[itemArea.id]}
                <span className="visualmente-oculto"> {contagemPorArea[itemArea.id] === 1 ? 'escolhido' : 'escolhidos'}</span>
              </span>
            ) : null}
          </button>
        ))}
      </div>

      <ul className="agendamento-servicos" id="agendamento-servicos" role="tabpanel" aria-labelledby={`agendamento-area-${area}`}>
        {lista.map((servico) => {
          if (servico.sobConsulta) {
            return (
              <li key={servico.id}>
                <a className="agendamento-servico agendamento-servico--consulta" href={linkWhatsApp(`Olá! Quero saber sobre ${servico.nome.toLowerCase()} na ${salao.nomeCompleto}.`)} target="_blank" rel="noopener noreferrer">
                  <span className="agendamento-servico__marca agendamento-servico__marca--whatsapp" aria-hidden="true">
                    <Icone nome="whatsapp" tamanho={16} />
                  </span>
                  <span className="agendamento-servico__texto">
                    <span className="agendamento-servico__nome">{servico.nome}</span>
                    <span className="agendamento-servico__descricao">{servico.descricao}</span>
                  </span>
                  <span className="agendamento-servico__acao">Combinar no WhatsApp</span>
                </a>
              </li>
            )
          }
          const marcado = escolhidos.includes(servico.id)
          const bloqueado = !marcado && cheio
          return (
            <li key={servico.id}>
              <button type="button" className="agendamento-servico" role="checkbox" aria-checked={marcado} disabled={bloqueado} onClick={() => alternar(servico.id)}>
                <span className="agendamento-servico__marca" aria-hidden="true">
                  <Icone nome="confirmado" tamanho={14} traco={3} />
                </span>
                <span className="agendamento-servico__texto">
                  <span className="agendamento-servico__nome">{servico.nome}</span>
                  <span className="agendamento-servico__descricao">{bloqueado ? `Máximo de ${regrasAgendamento.maximoServicos} serviços por pedido.` : servico.descricao}</span>
                </span>
                {servico.preco != null && <span className="agendamento-servico__preco">{rotuloPreco(servico)}</span>}
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

/* ============ 2. Dia e horário ============ */

const PERIODOS = [
  { id: 'manha', rotulo: 'Manhã', pertence: (minutos) => minutos < 12 * 60 },
  { id: 'tarde', rotulo: 'Tarde', pertence: (minutos) => minutos >= 12 * 60 && minutos < 18 * 60 },
  { id: 'noite', rotulo: 'Noite', pertence: (minutos) => minutos >= 18 * 60 },
]
const emMinutos = (hora) => Number(hora.slice(0, 2)) * 60 + Number(hora.slice(3, 5))
const INICIAIS_SEMANA = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S']

function Calendario({ dias, dataEscolhida, aoEscolherData, hoje }) {
  const vazios = diaDaSemana(dias[0].data)
  return (
    <div className="agendamento-calendario">
      <div className="agendamento-calendario__semana" aria-hidden="true">
        {INICIAIS_SEMANA.map((inicial, i) => (
          <span key={i}>{inicial}</span>
        ))}
      </div>
      <div className="agendamento-calendario__grade" role="group" aria-label="Dia">
        {Array.from({ length: vazios }, (_, i) => (
          <span key={`vazio${i}`} />
        ))}
        {dias.map((dia, i) => {
          const desativado = dia.horarios === 0
          const aviso = !dia.aberto ? 'fechado' : 'encerrado'
          const topo = dia.data === hoje ? 'hoje' : i === 0 || numeroDoDia(dia.data) === 1 ? mesAbreviado(dia.data) : ''
          return (
            <button
              key={dia.data}
              type="button"
              className="agendamento-dia"
              aria-pressed={dataEscolhida === dia.data}
              disabled={desativado}
              onClick={() => aoEscolherData(dia.data)}
              aria-label={`${dataPorExtenso(dia.data)}${desativado ? `: ${aviso}` : ''}`}
            >
              <span className="agendamento-dia__topo">{topo}</span>
              <span className="agendamento-dia__numero">{numeroDoDia(dia.data)}</span>
              <span className="agendamento-dia__aviso">{desativado ? aviso : ''}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

export function EtapaHorario({ dias, hoje, dataEscolhida, aoEscolherData, horarios, horaEscolhida, aoEscolherHora }) {
  const refHorarios = useRef(null)
  const escolherData = (data) => {
    aoEscolherData(data)
    requestAnimationFrame(() => {
      const titulo = refHorarios.current
      if (titulo && titulo.getBoundingClientRect().top > window.innerHeight * 0.55) titulo.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }
  return (
    <div className="agendamento-quando">
      <div className="agendamento-quando__dia">
        <h3 className="agendamento-subtitulo">Dia</h3>
        <Calendario dias={dias} dataEscolhida={dataEscolhida} aoEscolherData={escolherData} hoje={hoje} />
      </div>

      {dataEscolhida ? (
        <div className="agendamento-quando__horario">
          <h3 className="agendamento-subtitulo" ref={refHorarios}>
            Horário <span className="agendamento-subtitulo__dia">{dataPorExtenso(dataEscolhida)}</span>
          </h3>
          {PERIODOS.map((periodo) => {
            const lista = horarios.filter((hora) => periodo.pertence(emMinutos(hora)))
            if (!lista.length) return null
            return (
              <div className="agendamento-periodo" key={periodo.id}>
                <p className="agendamento-periodo__rotulo">{periodo.rotulo}</p>
                <div className="agendamento-horarios" role="group" aria-label={`Horários da ${periodo.rotulo.toLowerCase()}`}>
                  {lista.map((hora) => (
                    <button key={hora} type="button" className="agendamento-horario" aria-pressed={horaEscolhida === hora} onClick={() => aoEscolherHora(hora)}>
                      {hora}
                    </button>
                  ))}
                </div>
              </div>
            )
          })}
          <p className="agendamento-nota">
            <Icone nome="informacao" tamanho={18} />
            <span>É o horário que você prefere: a equipe confirma, ou sugere outro, na conversa do WhatsApp.</span>
          </p>
        </div>
      ) : (
        <div className="agendamento-vazio">
          <p>Não sobrou horário para esse serviço nos próximos dias.</p>
          <a className="botao botao--contorno" href={linkWhatsApp('Olá! Não achei horário no site, consegue me encaixar?')} target="_blank" rel="noopener noreferrer">
            <Icone nome="whatsapp" /> Falar no WhatsApp
          </a>
        </div>
      )}
    </div>
  )
}

/* ============ 3. Enviar ============ */

export function EtapaEnvio({ formulario, setFormulario, erroNome, pedido, aoEnviar }) {
  const alterar = (campo) => (evento) => {
    const valor = evento.target.type === 'checkbox' ? evento.target.checked : evento.target.value
    setFormulario((anterior) => ({ ...anterior, [campo]: valor }))
  }
  // dicas que o próprio serviço dá para a observação (ex.: "Conte na observação o estilo que você quer.")
  const dicas = pedido.idsServicos.map((id) => servicoPorId[id]).filter((servico) => /observa/i.test(servico.descricao))

  return (
    <form id="formulario-agendamento" className="agendamento-formulario" onSubmit={aoEnviar} noValidate>
      <div className="agendamento-campo">
        <label htmlFor="agendamento-nome">Seu nome</label>
        <input
          id="agendamento-nome"
          className="agendamento-entrada"
          autoComplete="name"
          enterKeyHint="send"
          value={formulario.nome}
          onChange={alterar('nome')}
          aria-invalid={Boolean(erroNome)}
          aria-describedby={erroNome ? 'agendamento-nome-erro' : undefined}
          maxLength={80}
          placeholder="Como a equipe vai te chamar"
          data-foco-inicial={!formulario.nome || undefined}
        />
        {erroNome && (
          <p className="agendamento-campo__erro" id="agendamento-nome-erro">
            {erroNome}
          </p>
        )}
      </div>

      <div className="agendamento-campo">
        <label htmlFor="agendamento-observacao">
          Observação <small>opcional</small>
        </label>
        <textarea
          id="agendamento-observacao"
          className="agendamento-entrada"
          rows={3}
          maxLength={300}
          placeholder="Alguma preferência ou recado para a equipe"
          value={formulario.observacao}
          onChange={alterar('observacao')}
          aria-describedby={dicas.length ? 'agendamento-observacao-dicas' : undefined}
        />
        {dicas.length > 0 && (
          <ul className="agendamento-dicas" id="agendamento-observacao-dicas">
            {dicas.map((servico) => (
              <li key={servico.id}>
                <strong>{servico.nome}:</strong> {servico.descricao}
              </li>
            ))}
          </ul>
        )}
      </div>

      <label className="agendamento-lembrar">
        <input type="checkbox" checked={formulario.lembrar} onChange={alterar('lembrar')} />
        <span>Lembrar meu nome neste aparelho</span>
      </label>

      {/* no celular a mensagem aparece aqui, antes do botão; no computador ela fica na coluna do lado */}
      <PreviaDaMensagem pedido={pedido} className="agendamento-formulario__previa" />

      <ol className="agendamento-passos">
        <li>O WhatsApp abre com a mensagem pronta.</li>
        <li>Você toca em Enviar.</li>
        <li>A equipe responde confirmando o horário.</li>
      </ol>
    </form>
  )
}
