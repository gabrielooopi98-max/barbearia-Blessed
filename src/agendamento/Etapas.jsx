import { regrasAgendamento, areas, listarProfissionaisAptos, expedienteEncerrado, agoraNoSalao, servicos, servicoPorId, diaDaSemana } from '../../negocio/salao.js'
import { numeroDoDia, dataPorExtenso, mesAbreviado, diaRelativo } from '../formatacao/datas.js'
import { mascararTelefone } from '../formatacao/telefone.js'
import { rotuloPreco } from '../formatacao/precos.js'
import { linkWhatsApp } from '../integracoes/links.js'
import { Icone } from '../componentes/Icone.jsx'
import { Ilustracao } from '../componentes/Ilustracao.jsx'

const MAXIMO_SERVICOS = 4
const ILUSTRACAO_POR_AREA = { barbearia: 'tesoura', salao: 'secador', unhas: 'esmalte', estetica: 'pote' }

/* ============ 1. Serviços ============ */

export function EtapaServicos({ area, setArea, escolhidos, alternar }) {
  const lista = servicos.filter((servico) => servico.area === area)
  const contagemPorArea = {}
  for (const id of escolhidos) contagemPorArea[servicoPorId[id].area] = (contagemPorArea[servicoPorId[id].area] ?? 0) + 1

  return (
    <div>
      <div className="areas" role="tablist" aria-label="Áreas do salão">
        {areas.map((itemArea) => (
          <button key={itemArea.id} type="button" role="tab" className="area" aria-selected={area === itemArea.id} onClick={() => setArea(itemArea.id)}>
            <Ilustracao nome={ILUSTRACAO_POR_AREA[itemArea.id]} tamanho={34} />
            <span className="area__nome">{itemArea.rotulo}</span>
            {contagemPorArea[itemArea.id] ? (
              <span className="area__contagem" aria-label={`(${contagemPorArea[itemArea.id]} escolhido)`}>
                {contagemPorArea[itemArea.id]}
              </span>
            ) : null}
          </button>
        ))}
      </div>

      <ul className="lista-opcoes" role="tabpanel">
        {lista.map((servico) => {
          if (servico.sobConsulta) {
            return (
              <li key={servico.id}>
                <a className="opcao opcao--consulta" href={linkWhatsApp(`Olá! Quero saber sobre ${servico.nome} na Blessed.`)} target="_blank" rel="noopener noreferrer">
                  <Ilustracao nome={servico.icone} tamanho={58} className="opcao__ilustracao" />
                  <span className="opcao__texto">
                    <span className="opcao__nome">{servico.nome}</span>
                    <span className="opcao__descricao">{servico.descricao}</span>
                    <span className="opcao__whatsapp">
                      <Icone nome="whatsapp" tamanho={16} /> Combinar no WhatsApp
                    </span>
                  </span>
                </a>
              </li>
            )
          }
          const marcado = escolhidos.includes(servico.id)
          const incompativel = !marcado && escolhidos.length > 0 && listarProfissionaisAptos([...escolhidos, servico.id]).length === 0
          const cheio = !marcado && escolhidos.length >= MAXIMO_SERVICOS
          return (
            <li key={servico.id}>
              <button type="button" className="opcao" role="checkbox" aria-checked={marcado} disabled={incompativel || cheio} onClick={() => alternar(servico.id)}>
                <Ilustracao nome={servico.icone} tamanho={58} className="opcao__ilustracao" />
                <span className="opcao__texto">
                  <span className="opcao__nome">{servico.nome}</span>
                  <span className="opcao__descricao">
                    {incompativel ? 'É de outra área: faça um agendamento separado.' : cheio ? `Máximo de ${MAXIMO_SERVICOS} serviços por vez.` : servico.descricao}
                  </span>
                  {servico.preco != null && <span className="opcao__preco">{rotuloPreco(servico)}</span>}
                </span>
                <span className="opcao__visto" aria-hidden="true">
                  <Icone nome="confirmado" tamanho={15} traco={2.8} />
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

/* ============ 2. Profissional (só quando a área tem mais de uma agenda) ============ */

const iniciais = (nome) =>
  nome
    .split(/\s+/)
    .slice(0, 2)
    .map((palavra) => palavra[0])
    .join('')
    .toUpperCase()

export function EtapaProfissional({ profissionais, valor, aoAlterar }) {
  const opcoes = [{ id: 'qualquer', nome: 'Sem preferência', funcao: 'Mostra todos os horários livres da equipe' }, ...profissionais]
  return (
    <ul className="lista-opcoes lista-opcoes--uma-coluna" role="radiogroup" aria-label="Atendimento">
      {opcoes.map((opcao) => (
        <li key={opcao.id}>
          <button type="button" className="opcao opcao--profissional" role="radio" aria-checked={valor === opcao.id} onClick={() => aoAlterar(opcao.id)}>
            <span className={`avatar${opcao.id === 'qualquer' ? ' avatar--qualquer' : ''}`}>
              {opcao.id === 'qualquer' ? <Icone nome="tesoura" tamanho={20} /> : opcao.foto ? <img src={opcao.foto} alt="" /> : iniciais(opcao.nome)}
            </span>
            <span className="opcao__texto">
              <span className="opcao__nome">{opcao.nome}</span>
              <span className="opcao__descricao">{opcao.funcao}</span>
            </span>
            <span className="opcao__visto opcao__visto--radio" aria-hidden="true">
              <Icone nome="confirmado" tamanho={14} traco={2.8} />
            </span>
          </button>
        </li>
      ))}
    </ul>
  )
}

/* ============ 3. Dia e horário ============ */

const PERIODOS = [
  { id: 'manha', rotulo: 'Manhã', pertence: (minutos) => minutos < 12 * 60 },
  { id: 'tarde', rotulo: 'Tarde', pertence: (minutos) => minutos >= 12 * 60 && minutos < 18 * 60 },
  { id: 'noite', rotulo: 'Noite', pertence: (minutos) => minutos >= 18 * 60 },
]
const emMinutos = (hora) => Number(hora.slice(0, 2)) * 60 + Number(hora.slice(3, 5))
const INICIAIS_SEMANA = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S']

function avisoDoDia(dia, hoje, duracao) {
  if (!dia.aberto) return 'fechado'
  if (dia.livres === 0) return expedienteEncerrado(dia.data, duracao) ? 'encerrado' : 'lotado'
  return dia.data === hoje ? 'hoje' : ''
}

function Calendario({ dias, dataEscolhida, aoEscolherData, hoje, duracao }) {
  if (!dias) {
    return (
      <div className="calendario" aria-busy="true">
        <div className="calendario__grade">
          {Array.from({ length: 35 }, (_, i) => (
            <span key={i} className="calendario__dia esqueleto" />
          ))}
        </div>
      </div>
    )
  }
  const vazios = diaDaSemana(dias[0].data)
  return (
    <div className="calendario">
      <div className="calendario__semana" aria-hidden="true">
        {INICIAIS_SEMANA.map((inicial, i) => (
          <span key={i}>{inicial}</span>
        ))}
      </div>
      <div className="calendario__grade" role="group" aria-label="Dia">
        {Array.from({ length: vazios }, (_, i) => (
          <span key={`pad${i}`} className="calendario__vazio" />
        ))}
        {dias.map((dia, i) => {
          const desativado = !dia.aberto || dia.livres === 0
          const aviso = avisoDoDia(dia, hoje, duracao)
          const topo = dia.data === hoje ? 'hoje' : i === 0 || numeroDoDia(dia.data) === 1 ? mesAbreviado(dia.data) : ''
          return (
            <button
              key={dia.data}
              type="button"
              className={`calendario__dia${dia.data === hoje ? ' estado-hoje' : ''}`}
              aria-pressed={dataEscolhida === dia.data}
              disabled={desativado}
              onClick={() => aoEscolherData(dia.data)}
              aria-label={`${dataPorExtenso(dia.data)}: ${desativado ? aviso : `${dia.livres} ${dia.livres === 1 ? 'horário livre' : 'horários livres'}`}`}
            >
              <span className="calendario__topo">{topo}</span>
              <span className="calendario__numero">{numeroDoDia(dia.data)}</span>
              <span className="calendario__livres">
                {desativado ? (
                  <span className="calendario__aviso">{aviso}</span>
                ) : (
                  <>
                    <b>{dia.livres}</b>
                    <span className="calendario__unidade"> {dia.livres === 1 ? 'livre' : 'livres'}</span>
                  </>
                )}
              </span>
            </button>
          )
        })}
      </div>
      <p className="calendario__legenda">O número embaixo de cada dia é quantos horários ainda estão livres.</p>
    </div>
  )
}

export function EtapaHorario({ dias, diasRemotos, dataEscolhida, aoEscolherData, horarios, horariosRemotos, horaEscolhida, aoEscolherHora, aviso, foraDoAr, duracao, primeiroHorario, aoEscolherAtalho }) {
  const hoje = agoraNoSalao().data

  if (diasRemotos.erro) return <CaixaDeErro erro={diasRemotos.erro} aoTentarDeNovo={diasRemotos.recarregar} />

  const proximoLivre = dias?.find((dia) => dia.data > (dataEscolhida ?? '') && dia.livres > 0)
  const atalhoEscolhido = primeiroHorario && dataEscolhida === primeiroHorario.data && horaEscolhida === primeiroHorario.hora

  return (
    <div>
      {aviso && (
        <div className="aviso aviso--erro" role="alert">
          <Icone nome="alerta" />
          <span>{aviso}</span>
        </div>
      )}
      {foraDoAr && (
        <div className="aviso">
          <Icone nome="informacao" />
          <span>Agenda online fora do ar agora. Escolha o horário e seu pedido vai pelo WhatsApp: a equipe confirma em seguida.</span>
        </div>
      )}

      {primeiroHorario && (
        <button type="button" className="primeiro-horario" aria-pressed={Boolean(atalhoEscolhido)} onClick={() => aoEscolherAtalho(primeiroHorario)}>
          <Ilustracao nome="relogio" tamanho={52} className="primeiro-horario__ilustracao" />
          <span className="primeiro-horario__texto">
            <span className="primeiro-horario__rotulo">Primeiro horário livre</span>
            <strong className="primeiro-horario__quando">
              {diaRelativo(primeiroHorario.data, hoje)} às {primeiroHorario.hora}
            </strong>
          </span>
          <span className="primeiro-horario__acao">
            <span className={atalhoEscolhido ? undefined : 'estado-desligado'}>
              <Icone nome="confirmado" tamanho={16} traco={2.6} /> <span className="primeiro-horario__palavra">Escolhido</span>
            </span>
            <span className={atalhoEscolhido ? 'estado-desligado' : undefined}>
              <span className="primeiro-horario__palavra">Escolher</span> <Icone nome="seta" tamanho={16} />
            </span>
          </span>
        </button>
      )}

      <h3 className="agendamento-subtitulo">Escolha o dia</h3>
      <Calendario dias={dias} dataEscolhida={dataEscolhida} aoEscolherData={aoEscolherData} hoje={hoje} duracao={duracao} />

      {dias && !dataEscolhida && (
        <div className="vazio">
          <strong>Agenda cheia</strong>
          <p>Não sobrou horário online para esse serviço nos próximos dias. Chama a gente que a gente tenta encaixar.</p>
          <a className="botao botao--discreto" href={linkWhatsApp('Olá! Não achei horário no site, consegue me encaixar?')} target="_blank" rel="noopener noreferrer">
            <Icone nome="whatsapp" /> Falar no WhatsApp
          </a>
        </div>
      )}

      {dataEscolhida && (
        <>
          <h3 className="agendamento-subtitulo">
            Horários de <span>{dataPorExtenso(dataEscolhida).toLowerCase()}</span>
          </h3>
          {horariosRemotos.erro ? (
            <CaixaDeErro erro={horariosRemotos.erro} aoTentarDeNovo={horariosRemotos.recarregar} />
          ) : !horarios ? (
            <div className="agendamento-horarios" aria-busy="true">
              {Array.from({ length: 8 }, (_, i) => (
                <span key={i} className="agendamento-horario esqueleto" />
              ))}
            </div>
          ) : horarios.length === 0 ? (
            <div className="vazio">
              <strong>Esse dia lotou</strong>
              <p>Os horários de {dataPorExtenso(dataEscolhida).toLowerCase()} acabaram.</p>
              {proximoLivre && (
                <button type="button" className="botao botao--discreto" onClick={() => aoEscolherData(proximoLivre.data)}>
                  Ver {dataPorExtenso(proximoLivre.data).split(',')[0].toLowerCase()} <Icone nome="seta" />
                </button>
              )}
            </div>
          ) : (
            PERIODOS.map((periodo) => {
              const lista = horarios.filter((horario) => periodo.pertence(emMinutos(horario.hora)))
              if (!lista.length) return null
              return (
                <div className="agendamento-periodo" key={periodo.id}>
                  <p className="agendamento-periodo__cabecalho">
                    <span>{periodo.rotulo}</span>
                    <span>
                      {lista.length} {lista.length === 1 ? 'horário' : 'horários'}
                    </span>
                  </p>
                  <div className="agendamento-horarios" role="group" aria-label={`Horários da ${periodo.rotulo.toLowerCase()}`}>
                    {lista.map((horario) => (
                      <button key={horario.hora} type="button" className="agendamento-horario" aria-pressed={horaEscolhida === horario.hora} onClick={() => aoEscolherHora(horario.hora)}>
                        {horario.hora}
                      </button>
                    ))}
                  </div>
                </div>
              )
            })
          )}
        </>
      )}
    </div>
  )
}

function CaixaDeErro({ erro, aoTentarDeNovo }) {
  return (
    <div className="aviso aviso--erro" role="alert">
      <Icone nome="alerta" />
      <span>
        {erro.message}{' '}
        <button type="button" className="botao-texto" style={{ padding: 0 }} onClick={aoTentarDeNovo}>
          Tentar de novo
        </button>{' '}
        ou{' '}
        <a href={linkWhatsApp('Olá! Quero agendar um horário na Blessed.')} target="_blank" rel="noopener noreferrer">
          chame no WhatsApp
        </a>
        .
      </span>
    </div>
  )
}

/* ============ 4. Dados ============ */

export function EtapaDados({ formulario, setFormulario, erros, aoEnviar, quando, servicos: ids, rotuloProfissional, totais, aoTrocarHorario, aoTrocarServico, erro, linkWhatsAppPedido, foraDoAr }) {
  const alterar = (campo) => (evento) => {
    const valor = evento.target.type === 'checkbox' ? evento.target.checked : evento.target.value
    setFormulario((anterior) => ({ ...anterior, [campo]: campo === 'telefone' ? mascararTelefone(valor) : valor }))
  }
  // dicas que o próprio serviço dá para a observação (ex.: "Conte na observação o estilo que você quer.")
  const dicas = ids.map((id) => servicoPorId[id]).filter((servico) => /observa/i.test(servico.descricao))

  return (
    <form id="formulario-agendamento" className="formulario agendamento-formulario" onSubmit={aoEnviar} noValidate>
      {quando && (
        <div className="agendamento-revisao">
          <p className="agendamento-revisao__quando">
            {dataPorExtenso(quando.data)}
            <br />
            às <em>{quando.hora}</em>
          </p>
          <p className="agendamento-revisao__servico">
            {ids.map((id) => servicoPorId[id].nome).join(' + ')} · {rotuloProfissional}
            {totais.preco != null && <> · {rotuloPreco(totais)}</>}
          </p>
          <div className="agendamento-revisao__links">
            <button type="button" className="botao-texto" onClick={aoTrocarServico}>
              Trocar serviço
            </button>
            <button type="button" className="botao-texto" onClick={aoTrocarHorario}>
              Trocar dia ou horário
            </button>
          </div>
        </div>
      )}

      {erro && (
        <div className="aviso aviso--erro" role="alert">
          <Icone nome="alerta" />
          <span>
            {erro.message}{' '}
            {erro.foraDoAr || erro.status >= 429 ? (
              <a href={linkWhatsAppPedido} target="_blank" rel="noopener noreferrer">
                Mandar o pedido pelo WhatsApp
              </a>
            ) : null}
          </span>
        </div>
      )}

      <div className="campo">
        <label htmlFor="agendamento-nome">Seu nome</label>
        <input
          id="agendamento-nome"
          className="entrada"
          autoComplete="name"
          value={formulario.nome}
          onChange={alterar('nome')}
          aria-invalid={Boolean(erros.nome)}
          aria-describedby={erros.nome ? 'agendamento-nome-erro' : undefined}
          maxLength={80}
          placeholder="Como a equipe vai te chamar"
          data-foco-inicial={!formulario.nome || undefined}
        />
        {erros.nome && (
          <p className="campo__erro" id="agendamento-nome-erro">
            {erros.nome}
          </p>
        )}
      </div>

      <div className="campo">
        <label htmlFor="agendamento-telefone">WhatsApp</label>
        <input
          id="agendamento-telefone"
          className="entrada numeros-tabulares"
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          placeholder="(62) 99999-9999"
          value={formulario.telefone}
          onChange={alterar('telefone')}
          aria-invalid={Boolean(erros.telefone)}
          aria-describedby={erros.telefone ? 'agendamento-telefone-erro' : 'agendamento-telefone-dica'}
        />
        {erros.telefone ? (
          <p className="campo__erro" id="agendamento-telefone-erro">
            {erros.telefone}
          </p>
        ) : (
          <p className="campo__dica" id="agendamento-telefone-dica">
            É por esse número que a equipe fala com você sobre o horário.
          </p>
        )}
      </div>

      <div className="campo">
        <label htmlFor="agendamento-observacao">
          Observação <small>opcional</small>
        </label>
        <textarea
          id="agendamento-observacao"
          className="entrada"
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

      <label className="selecao">
        <input type="checkbox" checked={formulario.lembrar} onChange={alterar('lembrar')} />
        Lembrar meus dados neste aparelho
      </label>

      <input className="isca" tabIndex={-1} autoComplete="off" name="website" value={formulario.website} onChange={alterar('website')} aria-hidden="true" />

      <div className="agendamento-depois">
        <p className="agendamento-depois__titulo">Depois de confirmar</p>
        <ul>
          {foraDoAr ? (
            <>
              <li>
                <Icone nome="whatsapp" tamanho={18} /> Abrimos o WhatsApp com o seu pedido pronto para enviar.
              </li>
              <li>
                <Icone nome="confirmado" tamanho={18} /> O horário fica garantido quando a equipe responder.
              </li>
            </>
          ) : (
            <>
              <li>
                <Icone nome="confirmado" tamanho={18} /> Você recebe um código de confirmação na hora.
              </li>
              <li>
                <Icone nome="calendario" tamanho={18} /> Dá pra salvar o lembrete na agenda do celular.
              </li>
              <li>
                <Icone nome="atualizar" tamanho={18} /> Precisa desmarcar? Cancele por aqui até {regrasAgendamento.horasParaCancelar}h antes.
              </li>
            </>
          )}
        </ul>
      </div>
    </form>
  )
}
