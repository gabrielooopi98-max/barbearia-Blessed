# Blessed Salão e Barbearia — site + agendamento

Site da Blessed (Av. das Nações, Aparecida de Goiânia) com agenda online própria e painel da equipe.

## Rodar

```bash
npm install
npm run dev          # site + agenda em http://localhost:5173  (painel: /admin)
```

Produção (precisa de um servidor Node 22.13+, por exemplo VPS, Render ou Railway):

```bash
npm run build
ADMIN_PASSWORD="uma-senha-forte" npm start      # porta 3001 (mude com PORT)
```

- `ADMIN_PASSWORD`: senha do painel `/admin`. Sem ela o servidor usa `blessed2026` e avisa no terminal.
- `DB_PATH`: onde fica o banco SQLite (padrão `data/agenda.db`). Faça backup desse arquivo.

Se o site for publicado só como estático (sem o servidor), o agendamento continua funcionando: o pedido vai pronto para o WhatsApp do salão.

## Antes de publicar: preencher `negocio/salao.js`

O site não mostra nenhuma informação inventada. O que não foi confirmado fica só como configuração interna:

| Item | Situação |
| --- | --- |
| Horário de funcionamento (`horarios`) | **Preencher.** Depois troque `horariosConfirmados` para `true`: aí o site mostra a tabela de horários, o "aberto agora" e a prévia de horários livres. |
| Duração de cada serviço (`duracao`) | **Preencher.** Só a agenda usa (não aparece no site). |
| Preços (`preco`) | Deixe `null` até ter os valores oficiais. Com valor, ele aparece no agendamento. |
| Equipe (`profissionais`) | Hoje há uma agenda por área (Barbearia, Salão, Unhas, Estética). Para dois barbeiros, crie uma agenda por pessoa com o nome real. |
| Número do endereço | Só "Av. das Nações" está confirmado. |
| Fotos (`galeria`) | Coloque fotos reais em `public/fotos/` e liste no arquivo. |
| Logo | `public/logo-blessed.png` tem 150 px. Troque por uma versão em alta resolução (PNG ou SVG). |

## Estrutura

Nomes de pastas, arquivos, componentes, funções e classes em português. Ficam em inglês só os nomes que pertencem a tecnologias externas (React, Vite, Node, DOM, `use…` dos hooks do React) e as colunas do banco SQLite, para não mexer em dados já gravados.

```
negocio/salao.js          configuração do salão e regra de horários livres (usada pelo site e pelo servidor)
servidor/                 API de agendamento (Node + SQLite nativo); impede dois clientes no mesmo horário
  index.js                servidor de produção (site + API)
  api.js                  rotas /api/... e regras de agendamento
  bancoDeDados.js         abre o SQLite e cria as tabelas
src/
  main.jsx                entrada do React
  Aplicativo.jsx          escolhe entre o site e o painel da equipe (/admin)
  PaginaInicial.jsx       monta a página: cabeçalho, seções, rodapé
  secoes/                 partes da página: Cabecalho, BannerPrincipal, Servicos, SecaoInstagram, OndeFica, Rodape, BarraCelular
  componentes/            peças reutilizáveis: Icone, Ilustracao, Marca, Titulo
  agendamento/            fluxo de agendamento: ProvedorAgendamento (estado global), PainelAgendamento, Etapas, Comanda, Confirmacao, MeusHorarios
  administracao/          PainelDaEquipe (agenda do dia, encaixes e bloqueios)
  integracoes/            apiAgenda (chamadas à API), armazenamentoLocal, arquivoAgenda (.ics), links (WhatsApp, Instagram, Maps)
  hooks/                  useDadosRemotos, useAgoraNoSalao, modal (trava a rolagem e prende o foco)
  formatacao/             datas, horarios, precos, telefone
  ilustracoes/desenhos.js ilustrações em SVG feitas para o site (adesivos dos serviços)
  estilos/                principal.css importa as partes na ordem da cascata (base, botões, cabeçalho, banner, seções, agendamento, responsivo, painel)
```

O agendamento é uma página própria: etapas com o que já foi escolhido, "primeiro horário livre", calendário com quantos horários sobram por dia e a comanda ao lado, que vai se preenchendo até virar o comprovante. O botão voltar do celular fecha o agendamento.

### API

| Rota | Uso |
| --- | --- |
| `GET /api/saude` | servidor no ar |
| `GET /api/dias`, `GET /api/horarios` | dias com vaga e horários livres (`servicos`, `profissional`, `data`) |
| `POST /api/agendamentos` | novo agendamento |
| `GET /api/agendamentos/:id`, `POST /api/agendamentos/:id/cancelar` | consultar e cancelar (com o token do cliente) |
| `/api/equipe/agenda`, `/api/equipe/agendamentos`, `/api/equipe/bloqueios` | painel da equipe (senha) |

A situação de um agendamento vai na API como `confirmado`, `atendido`, `faltou` ou `cancelado`; o servidor converte para os valores gravados no banco.

## Identidade visual

- Cores do logo: preto, vermelho e o branco rosado do "Blessed".
- Fontes: Archivo Black nos títulos, Archivo no texto e nas etiquetas, Kaushan Script só no topo, no quadro de serviços, no rodapé e na confirmação do agendamento.
- Cada seção traz um elemento da barbearia: a cadeira e o letreiro (topo), o quadro de letras (serviços), o ticket picotado (agenda), o toldo (onde fica) e o piso xadrez (rodapé).
