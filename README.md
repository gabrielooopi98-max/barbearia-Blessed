# Blessed Salão e Barbearia — site + agendamento pelo WhatsApp

Site da Blessed (Av. das Nações, Aparecida de Goiânia). O cliente escolhe o serviço, o dia e o horário no site, e o site monta a mensagem e abre o WhatsApp da casa com ela pronta. O cliente só toca em Enviar, e a equipe confirma o horário (ou sugere outro) na conversa.

É um site estático: não tem servidor nem banco de dados.

## Rodar

```bash
npm install
npm run dev        # http://localhost:5173
```

## Publicar

**GitHub Pages (automático).** A cada envio para a `main`, o GitHub monta o site e publica em https://gabrielooopi98-max.github.io/barbearia-Blessed/ (arquivo `.github/workflows/publicar-site.yml`). No repositório, **Settings → Pages → Source** precisa estar em **"GitHub Actions"**. O andamento aparece na aba **Actions**, onde também dá para publicar de novo à mão (**Publicar site → Run workflow**).

O site fica em `/barbearia-Blessed/`, e não na raiz do endereço. Por isso, nos arquivos JavaScript, imagens da pasta `public/` passam por `arquivoPublico()` (`src/integracoes/links.js`); no HTML e no CSS o Vite ajusta sozinho.

**Outra hospedagem.** Para conferir ou publicar em qualquer hospedagem de site estático (Netlify, Vercel, Cloudflare Pages, hospedagem comum):

```bash
npm run build      # gera a pasta dist/, para a raiz do domínio
npm run preview    # confere a versão final em http://localhost:4173
```

Para montar para um subcaminho, defina `CAMINHO_BASE` (por exemplo `/barbearia-Blessed/`) antes do `npm run build`.

## Como funciona o agendamento

1. **Serviço.** Separado por área (Barbearia, Salão, Unhas, Estética), até 4 por pedido. "Noivas" não entra no pedido: abre uma conversa no WhatsApp para combinar direto.
2. **Dia e horário.** Os horários saem do horário de funcionamento em `negocio/salao.js` (`horarios`), de 30 em 30 minutos, com 1 hora de antecedência para hoje e até 30 dias à frente (`regrasAgendamento`). O site não sabe quais horários já estão ocupados: o cliente escolhe o que prefere, e a equipe confirma no WhatsApp.
3. **Enviar.** O nome e uma observação opcional. O botão abre `wa.me/<número>` com a mensagem pronta, por exemplo:

```
Olá, Blessed! Quero agendar um horário:

*Serviços:* Corte + Barba
*Dia:* Sábado, 26 de dezembro
*Horário:* 10:30
*Nome:* João
*Observação:* Degradê baixo

Esse horário está livre? (pedido feito pelo site)
```

O número do WhatsApp fica em `salao.whatsapp`. O nome pode ficar lembrado no aparelho do cliente (localStorage, chave `blessed:cliente`); nada sai do aparelho além da mensagem que o próprio cliente envia. O botão voltar do celular e a tecla Esc fecham o agendamento.

## Antes de publicar: preencher `negocio/salao.js`

O site não mostra nenhuma informação inventada. O que ainda não foi confirmado fica só como configuração interna:

| Item | Situação |
| --- | --- |
| Horário de funcionamento (`horarios`) | **Preencher.** O agendamento já oferece horários a partir dele. Depois troque `horariosConfirmados` para `true`: aí o site mostra a tabela de horários e o "aberto agora". |
| Duração de cada serviço (`duracao`) | **Preencher.** Define até que horas um serviço pode começar no dia (não aparece no site). |
| Preços (`preco`) | Deixe `null` até ter os valores oficiais. Com valor, ele aparece no agendamento. |
| Fotos (`galeria`) | Coloque fotos reais em `public/fotos/` e liste no arquivo. |
| Logo | `public/logo-blessed.png` tem 150 px. Troque por uma versão em alta resolução (PNG ou SVG). |

## Estrutura

Nomes de pastas, arquivos, componentes, funções e classes em português. Ficam em inglês só os nomes que pertencem a tecnologias externas (React, Vite, DOM, `use…` dos hooks do React).

```
negocio/salao.js          dados do salão, serviços, horário de funcionamento e cálculo dos horários do agendamento
src/
  main.jsx                entrada do React
  Aplicativo.jsx          envolve a página com o agendamento
  PaginaInicial.jsx       monta a página: cabeçalho, seções, rodapé
  secoes/                 partes da página: Cabecalho, BannerPrincipal, Servicos, SecaoInstagram, OndeFica, Rodape, BarraCelular
  componentes/            peças reutilizáveis: Icone, Ilustracao, Marca, Titulo
  agendamento/            ProvedorAgendamento (abre e fecha), PainelAgendamento (passos e barra), Etapas (serviço, dia e horário, envio),
                          mensagemDoPedido (monta o texto e o link do WhatsApp), PreviaDaMensagem (balão com a mensagem)
  integracoes/            armazenamentoLocal (nome lembrado), links (WhatsApp, Instagram, Maps)
  hooks/                  useAgoraNoSalao, modal (trava a rolagem e prende o foco)
  formatacao/             datas, horarios, precos
  ilustracoes/desenhos.js ilustrações em SVG feitas para o site
  estilos/                principal.css importa as partes na ordem da cascata (base, botões, cabeçalho, banner, seções, agendamento, responsivo)
```

A versão anterior, com servidor próprio, banco SQLite, "Meus horários" e painel da equipe (`/admin`), está no primeiro commit do repositório, caso precise voltar a ela.

## Identidade visual

- Cores: preto, branco e vermelho (do logo).
- Fontes: Archivo Black e Archivo itálico 900 nos títulos e nas placas inclinadas, Archivo no texto e nas etiquetas.
- O agendamento segue o banner: fundo preto, placas vermelhas inclinadas nos títulos e nos números dos passos, linhas finas e o balão da mensagem como no WhatsApp.
