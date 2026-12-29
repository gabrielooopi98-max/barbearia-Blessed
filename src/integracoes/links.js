import { salao } from '../../negocio/salao.js'

/**
 * Caminho de um arquivo da pasta public/. No GitHub Pages o site fica numa pasta com o nome do
 * repositório, e não na raiz do endereço, então o caminho parte da base com que o Vite montou o site
 * ('/' no npm run dev; veja vite.config.js).
 */
export const arquivoPublico = (caminho) => `${import.meta.env.BASE_URL}${caminho.replace(/^\//, '')}`

/** Conversa no WhatsApp, com o texto já escrito. Sem número, vai para o da casa (o do agendamento). */
export const linkWhatsApp = (texto, numero = salao.whatsapp) => `https://wa.me/${numero}${texto ? `?text=${encodeURIComponent(texto)}` : ''}`
export const LINK_INSTAGRAM = `https://www.instagram.com/${salao.instagram}/`
export const linkMapa = (endereco) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(endereco.buscaMapa)}`
/** Abre o Google Maps já traçando a rota de onde a pessoa está até o endereço. */
export const linkRota = (endereco) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(endereco.buscaMapa)}`
