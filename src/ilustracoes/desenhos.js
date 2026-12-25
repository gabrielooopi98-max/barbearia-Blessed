/**
 * Ilustrações da Blessed — estilo "old school" de barbearia:
 * contorno preto grosso, metal polido, vermelho do logo e creme.
 * Cada desenho usa viewBox 0 0 96 96 e os gradientes de DEFINICOES_DESENHOS
 * (renderizados uma única vez na página por <DefinicoesIlustracoes />).
 */

const CONTORNO = 'stroke="#0b0b0b" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"'

export const DEFINICOES_DESENHOS = `
<linearGradient id="ilu-aco" x1="0" y1="0" x2="1" y2="1">
  <stop offset="0" stop-color="#ffffff"/><stop offset=".42" stop-color="#d4d8dc"/>
  <stop offset=".5" stop-color="#8e959c"/><stop offset=".62" stop-color="#c3c8cd"/><stop offset="1" stop-color="#f4f5f6"/>
</linearGradient>
<linearGradient id="ilu-aco-vertical" x1="0" y1="0" x2="1" y2="0">
  <stop offset="0" stop-color="#7c838a"/><stop offset=".35" stop-color="#ffffff"/>
  <stop offset=".6" stop-color="#b9bec3"/><stop offset="1" stop-color="#6f767d"/>
</linearGradient>
<linearGradient id="ilu-vermelho" x1="0" y1="0" x2="1" y2="1">
  <stop offset="0" stop-color="#ff5a5e"/><stop offset=".55" stop-color="#e0262d"/><stop offset="1" stop-color="#9e1419"/>
</linearGradient>
<linearGradient id="ilu-preto" x1="0" y1="0" x2="1" y2="1">
  <stop offset="0" stop-color="#4a4545"/><stop offset=".5" stop-color="#1a1818"/><stop offset="1" stop-color="#050505"/>
</linearGradient>
<linearGradient id="ilu-creme" x1="0" y1="0" x2="1" y2="1">
  <stop offset="0" stop-color="#fffaf5"/><stop offset="1" stop-color="#e6d6c6"/>
</linearGradient>
<linearGradient id="ilu-chama" x1="0" y1="1" x2="0" y2="0">
  <stop offset="0" stop-color="#e0262d"/><stop offset=".6" stop-color="#ff6a3d"/><stop offset="1" stop-color="#ffb347"/>
</linearGradient>
<linearGradient id="ilu-pedra" x1="0" y1="0" x2="1" y2="1">
  <stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#e9f1f7"/><stop offset="1" stop-color="#b8c7d3"/>
</linearGradient>
<filter id="ilu-adesivo" x="-20%" y="-20%" width="140%" height="140%">
  <feMorphology in="SourceAlpha" operator="dilate" radius="3.2" result="d"/>
  <feFlood flood-color="#f6ede4"/><feComposite in2="d" operator="in" result="o"/>
  <feOffset in="d" dx="2.5" dy="3.5" result="s"/>
  <feFlood flood-color="#000" flood-opacity=".55"/><feComposite in2="s" operator="in" result="sh"/>
  <feMerge><feMergeNode in="sh"/><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge>
</filter>
`

/* ---------- peças reutilizadas ---------- */

const metadeTesoura = `
  <path d="M33 63 L45 47 L57 7 Q59 3 62 6 Q63.5 8.5 62 11.5 L54 49 L40 69 Z" fill="url(#ilu-aco)" ${CONTORNO}/>
  <path d="M50 42 L58 13" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".9"/>
  <path fill-rule="evenodd" d="M15 75a13 13 0 1 0 26 0a13 13 0 1 0 -26 0Z M21.5 75a6.5 6.5 0 1 0 13 0a6.5 6.5 0 1 0 -13 0Z" fill="url(#ilu-vermelho)" ${CONTORNO}/>
  <path d="M19 70 Q22 65 28 64" stroke="#ffb3b5" stroke-width="2" fill="none" stroke-linecap="round"/>
`

export const DESENHOS = {
  tesoura: `
    <g transform="matrix(-1 0 0 1 96 0)">${metadeTesoura}</g>
    ${metadeTesoura}
    <circle cx="48" cy="47.5" r="5" fill="url(#ilu-aco-vertical)" ${CONTORNO}/>
    <path d="M45.5 47.5 L50.5 47.5" stroke="#0b0b0b" stroke-width="1.6"/>
  `,

  navalha: `
    <path d="M50 52 Q55 54 54 59 L30 88 Q26 92 21 89 Q17 86 20 81 L44 52 Q47 50 50 52 Z" fill="url(#ilu-vermelho)" ${CONTORNO}/>
    <path d="M47 56 L26 82" stroke="#ffb3b5" stroke-width="2" stroke-linecap="round"/>
    <path d="M48 46 L52 39 L86 24 Q91.5 22 92.5 27.5 L93.5 36 Q94 41.5 88.5 43.5 L58 57 Q52.5 59 49.5 55 Z" fill="url(#ilu-aco)" ${CONTORNO}/>
    <path d="M54 41.5 L86 27.5" stroke="#fff" stroke-width="2" stroke-linecap="round"/>
    <path d="M57 53 L89 39" stroke="#7c838a" stroke-width="1.4" stroke-linecap="round"/>
    <circle cx="50" cy="51" r="3.6" fill="url(#ilu-aco-vertical)" ${CONTORNO}/>
    <circle cx="23.5" cy="85" r="2.4" fill="url(#ilu-aco-vertical)" stroke="#0b0b0b" stroke-width="1.8"/>
  `,

  maquina: `
    <path d="M30 30 Q30 22 38 22 L58 22 Q66 22 66 30 L64 84 Q64 92 56 92 L40 92 Q32 92 32 84 Z" fill="url(#ilu-preto)" ${CONTORNO}/>
    <path d="M36 32 L35 84" stroke="#6a6464" stroke-width="2" stroke-linecap="round"/>
    <rect x="40" y="46" width="16" height="22" rx="3" fill="url(#ilu-vermelho)" ${CONTORNO}/>
    <path d="M44 51 L52 51 M44 57 L52 57 M44 63 L52 63" stroke="#0b0b0b" stroke-width="1.6"/>
    <path d="M28 10 L68 10 L66 22 L30 22 Z" fill="url(#ilu-aco)" ${CONTORNO}/>
    <path d="M30 10 L30 4 M36 10 L36 4 M42 10 L42 4 M48 10 L48 4 M54 10 L54 4 M60 10 L60 4 M66 10 L66 4" stroke="#0b0b0b" stroke-width="2.4" stroke-linecap="round"/>
    <circle cx="48" cy="80" r="4" fill="url(#ilu-aco-vertical)" stroke="#0b0b0b" stroke-width="1.8"/>
  `,

  secador: `
    <path d="M27 56 L23 84 Q22.5 91 29.5 91 L37.5 91 Q43 91 43 85.5 L44.5 58 Z" fill="url(#ilu-preto)" ${CONTORNO}/>
    <rect x="31" y="64" width="7" height="10" rx="2" fill="url(#ilu-vermelho)" stroke="#0b0b0b" stroke-width="1.8"/>
    <path d="M52 28 L80 23 Q85 22.5 85 27.5 L85 45.5 Q85 50.5 80 50 L52 45.5 Z" fill="url(#ilu-preto)" ${CONTORNO}/>
    <path d="M62 29 L62 44 M70 27.5 L70 46" stroke="#555" stroke-width="1.6"/>
    <circle cx="36" cy="38" r="22" fill="url(#ilu-vermelho)" ${CONTORNO}/>
    <path d="M21 30 Q25 20 36 18" stroke="#ffb3b5" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <circle cx="36" cy="38" r="11.5" fill="url(#ilu-creme)" ${CONTORNO}/>
    <circle cx="36" cy="38" r="6" fill="none" stroke="#0b0b0b" stroke-width="1.8"/>
    <circle cx="36" cy="38" r="1.8" fill="#0b0b0b"/>
    <path d="M89 30 q3 3 0 6 q-3 3 0 6" stroke="#e0262d" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  `,

  tranca: `
    <path d="M36 4 Q48 -1 60 4 Q58 12 48 14 Q38 12 36 4Z" fill="url(#ilu-preto)" ${CONTORNO}/>
    ${[0, 1, 2, 3, 4, 5]
      .map((i) => {
        const esquerda = i % 2 === 0
        const lado = esquerda ? -1 : 1
        const centroY = 17 + i * 9.6
        // gomo da trança: gota inclinada que entra por baixo do gomo anterior
        return `<path d="M${48 - 12 * lado} ${centroY - 5} Q${48 - 2 * lado} ${centroY - 8} ${48 + 9 * lado} ${centroY + 1} Q${48 + 5 * lado} ${centroY + 8} ${48 - 3 * lado} ${centroY + 6} Q${48 - 12 * lado} ${centroY + 2} ${48 - 12 * lado} ${centroY - 5}Z" fill="url(#ilu-preto)" ${CONTORNO}/>
          <path d="M${48 - 8 * lado} ${centroY - 3} Q${48 - 1 * lado} ${centroY - 5} ${48 + 5 * lado} ${centroY + 1}" stroke="#8b8282" stroke-width="1.8" fill="none" stroke-linecap="round"/>`
      })
      .join('')}
    <rect x="38" y="72" width="20" height="9" rx="3.5" fill="url(#ilu-vermelho)" ${CONTORNO}/>
    <path d="M41 81 Q32 88 30 94 L66 94 Q64 88 55 81 Z" fill="url(#ilu-preto)" ${CONTORNO}/>
    <path d="M44 84 Q40 89 38 93 M48 84 L48 93 M52 84 Q56 89 58 93" stroke="#8b8282" stroke-width="1.6" fill="none" stroke-linecap="round"/>
  `,

  batom: `
    <rect x="33" y="58" width="30" height="32" rx="3.5" fill="url(#ilu-preto)" ${CONTORNO}/>
    <path d="M38 63 L38 85" stroke="#6a6464" stroke-width="2.2" stroke-linecap="round"/>
    <rect x="35.5" y="45" width="25" height="15" rx="2.5" fill="url(#ilu-aco-vertical)" ${CONTORNO}/>
    <path d="M39 45 L39 22 Q39 15 46 11 L57.5 4.5 L57.5 45 Z" fill="url(#ilu-vermelho)" ${CONTORNO}/>
    <path d="M43.5 42 L43.5 22 Q43.5 18 47 16" stroke="#ffb3b5" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  `,

  alianca: `
    <path fill-rule="evenodd" d="M24 62a24 24 0 1 0 48 0a24 24 0 1 0 -48 0Z M31.5 62a16.5 16.5 0 1 0 33 0a16.5 16.5 0 1 0 -33 0Z" fill="url(#ilu-aco)" ${CONTORNO}/>
    <path d="M30 52 Q35 42 46 40" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <path d="M41 40 L44 34 L52 34 L55 40 Z" fill="url(#ilu-aco-vertical)" ${CONTORNO}/>
    <path d="M34 22 L41 13 L55 13 L62 22 L48 37 Z" fill="url(#ilu-pedra)" ${CONTORNO}/>
    <path d="M34 22 L62 22 M41 13 L45 22 L48 37 M55 13 L51 22 L48 37" stroke="#0b0b0b" stroke-width="1.6" fill="none" stroke-linejoin="round"/>
    <path d="M77 12 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2Z" fill="#e0262d" stroke="#0b0b0b" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M20 26 l1.4 3.6 3.6 1.4 -3.6 1.4 -1.4 3.6 -1.4 -3.6 -3.6 -1.4 3.6 -1.4Z" fill="#fff" stroke="#0b0b0b" stroke-width="1.4" stroke-linejoin="round"/>
  `,

  esmalte: `
    <path d="M25 54 Q25 45 34 45 L62 45 Q71 45 71 54 L71 82 Q71 91 62 91 L34 91 Q25 91 25 82 Z" fill="url(#ilu-vermelho)" ${CONTORNO}/>
    <path d="M31.5 54 L31.5 80" stroke="#ffb3b5" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M37 53 L37 60" stroke="#ffb3b5" stroke-width="2.2" stroke-linecap="round"/>
    <rect x="39" y="38" width="18" height="8" fill="url(#ilu-aco-vertical)" ${CONTORNO}/>
    <rect x="37" y="6" width="22" height="33" rx="4.5" fill="url(#ilu-preto)" ${CONTORNO}/>
    <path d="M43 12 L43 33 M48 12 L48 33 M53 12 L53 33" stroke="#4d4848" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M77 60 l1.6 4 4 1.6 -4 1.6 -1.6 4 -1.6 -4 -4 -1.6 4 -1.6Z" fill="#fff" stroke="#0b0b0b" stroke-width="1.4" stroke-linejoin="round"/>
  `,

  pote: `
    <path d="M25 46 L71 46 L69 81 Q68.5 90 60 90 L36 90 Q27.5 90 27 81 Z" fill="url(#ilu-creme)" ${CONTORNO}/>
    <rect x="29" y="58" width="38" height="16" rx="2" fill="url(#ilu-vermelho)" stroke="#0b0b0b" stroke-width="2"/>
    <path d="M40 66 Q48 58 56 66 Q48 74 40 66Z" fill="#f6ede4" stroke="#0b0b0b" stroke-width="1.6"/>
    <path d="M33 50 L33 84" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".9"/>
    <rect x="21" y="32" width="54" height="15" rx="4" fill="url(#ilu-preto)" ${CONTORNO}/>
    <path d="M28 36 L28 43 M36 36 L36 43 M44 36 L44 43 M52 36 L52 43 M60 36 L60 43 M68 36 L68 43" stroke="#4d4848" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M74 6 Q83 17 83 22.5 A9 9 0 0 1 65 22.5 Q65 17 74 6Z" fill="url(#ilu-pedra)" ${CONTORNO}/>
    <path d="M70 21 Q70 17 73 14" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>
  `,

  cone: `
    <path d="M37 91 L59 91 L51.5 30 L44.5 30 Z" fill="url(#ilu-creme)" ${CONTORNO}/>
    <path d="M39.5 80 L57.5 73 M41 67 L56 61 M42.5 54 L54.5 49 M43.8 42 L53 38.5" stroke="#e0262d" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M42 86 L45 40" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M48 28 C37 23 37.5 12 46.5 3.5 C46 10 50 12.5 52.5 8 C59.5 14.5 59 23 48 28Z" fill="url(#ilu-chama)" ${CONTORNO}/>
    <path d="M48 25 C44.5 22 44.5 17 48 13 C50.5 17 52 19.5 48 25Z" fill="#fff4dc"/>
  `,

  pente: `
    <path d="M10 34 Q10 28 16 28 L80 28 Q86 28 86 34 L86 44 L10 44 Z" fill="url(#ilu-preto)" ${CONTORNO}/>
    <path d="M16 33 L80 33" stroke="#6a6464" stroke-width="2" stroke-linecap="round"/>
    ${Array.from({ length: 11 }, (_, i) => `<rect x="${13 + i * 7}" y="44" width="3.6" height="${i < 5 ? 22 : 16}" rx="1.6" fill="url(#ilu-preto)" stroke="#0b0b0b" stroke-width="1.8"/>`).join('')}
  `,

  bigode: `
    <path d="M48 44 C42 34 30 32 22 38 C16 42 14 50 6 50 C12 60 26 62 36 56 C42 53 46 49 48 44Z" fill="url(#ilu-preto)" ${CONTORNO}/>
    <path d="M48 44 C54 34 66 32 74 38 C80 42 82 50 90 50 C84 60 70 62 60 56 C54 53 50 49 48 44Z" fill="url(#ilu-preto)" ${CONTORNO}/>
    <path d="M24 42 Q32 37 40 41 M72 42 Q64 37 56 41" stroke="#6a6464" stroke-width="2" fill="none" stroke-linecap="round"/>
  `,
  relogio: `
    <path d="M30 14 L22 22 M66 14 L74 22" stroke="#0b0b0b" stroke-width="5" stroke-linecap="round"/>
    <circle cx="26" cy="18" r="8" fill="url(#ilu-vermelho)" ${CONTORNO}/>
    <circle cx="70" cy="18" r="8" fill="url(#ilu-vermelho)" ${CONTORNO}/>
    <circle cx="48" cy="52" r="37" fill="url(#ilu-preto)" ${CONTORNO}/>
    <circle cx="48" cy="52" r="30" fill="url(#ilu-creme)" stroke="#0b0b0b" stroke-width="2.4"/>
    <path d="M48 32 L48 26" stroke="#0b0b0b" stroke-width="3" stroke-linecap="round"/><path d="M59.5 32.1 L61 29.5" stroke="#0b0b0b" stroke-width="1.8" stroke-linecap="round"/><path d="M67.9 40.5 L70.5 39" stroke="#0b0b0b" stroke-width="1.8" stroke-linecap="round"/><path d="M68 52 L74 52" stroke="#0b0b0b" stroke-width="3" stroke-linecap="round"/><path d="M67.9 63.5 L70.5 65" stroke="#0b0b0b" stroke-width="1.8" stroke-linecap="round"/><path d="M59.5 71.9 L61 74.5" stroke="#0b0b0b" stroke-width="1.8" stroke-linecap="round"/><path d="M48 72 L48 78" stroke="#0b0b0b" stroke-width="3" stroke-linecap="round"/><path d="M36.5 71.9 L35 74.5" stroke="#0b0b0b" stroke-width="1.8" stroke-linecap="round"/><path d="M28.1 63.5 L25.5 65" stroke="#0b0b0b" stroke-width="1.8" stroke-linecap="round"/><path d="M28 52 L22 52" stroke="#0b0b0b" stroke-width="3" stroke-linecap="round"/><path d="M28.1 40.5 L25.5 39" stroke="#0b0b0b" stroke-width="1.8" stroke-linecap="round"/><path d="M36.5 32.1 L35 29.5" stroke="#0b0b0b" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M48 52 L37.6 46" stroke="#0b0b0b" stroke-width="4.4" stroke-linecap="round"/>
    <path d="M48 52 L66.2 41.5" stroke="#0b0b0b" stroke-width="3" stroke-linecap="round"/>
    <circle cx="48" cy="52" r="4" fill="url(#ilu-vermelho)" stroke="#0b0b0b" stroke-width="2"/>
    <path d="M30 88 L36 80 M66 88 L60 80" stroke="#0b0b0b" stroke-width="5" stroke-linecap="round"/>
  `,
  comanda: `
    <g transform="rotate(-10 48 48)">
      <path d="M10 26 H86 V39 A9 9 0 0 0 86 57 V70 H10 V57 A9 9 0 0 0 10 39 Z" fill="url(#ilu-creme)" ${CONTORNO}/>
      <path d="M30 31 V65" stroke="#0b0b0b" stroke-width="2.2" stroke-dasharray="3.5 4" stroke-linecap="round"/>
      <path d="M17 36 V60" stroke="#e0262d" stroke-width="3.4" stroke-linecap="round"/>
      <path d="M38 37 H58 M38 46 H52" stroke="#b9a48f" stroke-width="3" stroke-linecap="round"/>
      <circle cx="68" cy="52" r="12" fill="url(#ilu-vermelho)" ${CONTORNO}/>
      <path d="M62 52 L66.5 56.5 L74.5 48" stroke="#fff" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
  `,
}

/** Desenho de cada serviço do salão (por id de ícone em negocio/salao.js). */
export const DESENHO_POR_ICONE = {
  tesoura: 'tesoura',
  navalha: 'navalha',
  secador: 'secador',
  tranca: 'tranca',
  batom: 'batom',
  alianca: 'alianca',
  esmalte: 'esmalte',
  folha: 'pote',
  chama: 'cone',
}
