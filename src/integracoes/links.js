import { salao } from '../../negocio/salao.js'

/**
 * Caminho de um arquivo da pasta public/. No GitHub Pages o site fica em /barbearia-Blessed/,
 * e não na raiz do endereço, então o caminho parte da base com que o Vite montou o site
 * ('/' no npm run dev; veja vite.config.js).
 */
export const arquivoPublico = (caminho) => `${import.meta.env.BASE_URL}${caminho.replace(/^\//, '')}`

export const linkWhatsApp = (texto) => `https://wa.me/${salao.whatsapp}${texto ? `?text=${encodeURIComponent(texto)}` : ''}`
export const LINK_INSTAGRAM = `https://www.instagram.com/${salao.instagram}/`
export const LINK_MAPA = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(salao.endereco.buscaMapa)}`
/** Abre o Google Maps já traçando a rota de onde a pessoa está até o salão. */
export const LINK_ROTA = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(salao.endereco.buscaMapa)}`
