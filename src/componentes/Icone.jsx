const DESENHOS_ICONES = {
  seta: <path d="M4 12h15m-5-6 6 6-6 6" />,
  voltar: <path d="M20 12H5m5-6-6 6 6 6" />,
  fechar: <path d="m6 6 12 12M18 6 6 18" />,
  confirmado: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  menu: <path d="M4 8h16M4 16h16" />,
  relogio: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  local: (
    <>
      <path d="M12 21s-6.5-6.2-6.5-11.2a6.5 6.5 0 1 1 13 0C18.5 14.8 12 21 12 21Z" />
      <circle cx="12" cy="9.8" r="2.3" />
    </>
  ),
  calendario: (
    <>
      <rect x="3.5" y="5" width="17" height="15.5" rx="1.5" />
      <path d="M3.5 10h17M8 3v4m8-4v4" />
    </>
  ),
  alerta: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5v5.5m0 3v.01" />
    </>
  ),
  informacao: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 11v5.5m0-9v.01" />
    </>
  ),
  pessoa: (
    <>
      <circle cx="12" cy="8.5" r="3.8" />
      <path d="M4.5 20c1.2-3.8 4-5.6 7.5-5.6s6.3 1.8 7.5 5.6" />
    </>
  ),
  tesoura: (
    <>
      <circle cx="6" cy="6.5" r="2.8" />
      <circle cx="6" cy="17.5" r="2.8" />
      <path d="M8.3 8.2 20 18M8.3 15.8 20 6" />
    </>
  ),
  anterior: <path d="m15 5-7 7 7 7" />,
  seguinte: <path d="m9 5 7 7-7 7" />,
  mais: <path d="M12 5v14M5 12h14" />,
  cadeado: (
    <>
      <rect x="5" y="10.5" width="14" height="10" rx="1.5" />
      <path d="M8 10.5V8a4 4 0 1 1 8 0v2.5" />
    </>
  ),
  atualizar: <path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3M19.5 4.5v4h-4" />,
}

export function Icone({ nome, tamanho = 18, traco = 1.6, className = '', ...resto }) {
  if (nome === 'whatsapp') return <IconeWhatsApp tamanho={tamanho} className={className} {...resto} />
  if (nome === 'instagram') return <SecaoInstagram tamanho={tamanho} className={className} {...resto} />
  return (
    <svg
      width={tamanho}
      height={tamanho}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={traco}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`icone-${nome} ${className}`}
      {...resto}
    >
      {DESENHOS_ICONES[nome]}
    </svg>
  )
}

function IconeWhatsApp({ tamanho, className, ...resto }) {
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className} {...resto}>
      <path d="M12.04 2.5a9.45 9.45 0 0 0-8.13 14.27L2.5 21.5l4.86-1.38A9.45 9.45 0 1 0 12.04 2.5Zm0 17.2c-1.47 0-2.9-.4-4.15-1.15l-.3-.18-2.88.82.84-2.8-.2-.31a7.76 7.76 0 1 1 6.7 3.62Zm4.26-5.8c-.23-.12-1.38-.68-1.6-.76-.21-.08-.37-.12-.53.12-.15.23-.6.76-.74.92-.14.15-.27.17-.5.06-.24-.12-1-.37-1.9-1.17-.7-.63-1.18-1.4-1.32-1.63-.14-.24-.01-.36.1-.48.11-.1.24-.27.35-.41.12-.14.16-.24.24-.4.08-.15.04-.29-.02-.4-.06-.12-.53-1.28-.73-1.75-.19-.46-.39-.4-.53-.4h-.45a.87.87 0 0 0-.63.29c-.22.23-.83.81-.83 1.98s.85 2.3.97 2.45c.12.16 1.67 2.55 4.05 3.58.57.24 1 .39 1.35.5.57.18 1.08.15 1.49.1.45-.07 1.38-.57 1.58-1.11.2-.55.2-1.02.14-1.12-.06-.1-.21-.16-.45-.27Z" />
    </svg>
  )
}

function SecaoInstagram({ tamanho, className, ...resto }) {
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true" className={className} {...resto}>
      <rect x="3.5" y="3.5" width="17" height="17" rx="4.5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="0.6" fill="currentColor" stroke="none" />
    </svg>
  )
}
