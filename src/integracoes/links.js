import { salao } from '../../negocio/salao.js'

export const linkWhatsApp = (texto) => `https://wa.me/${salao.whatsapp}${texto ? `?text=${encodeURIComponent(texto)}` : ''}`
export const LINK_INSTAGRAM = `https://www.instagram.com/${salao.instagram}/`
export const LINK_MAPA = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(salao.endereco.buscaMapa)}`
/** Abre o Google Maps já traçando a rota de onde a pessoa está até o salão. */
export const LINK_ROTA = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(salao.endereco.buscaMapa)}`
