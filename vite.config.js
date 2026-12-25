import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { defineConfig } from 'vite'

/**
 * Sobe a API de agendamento dentro do próprio Vite (dev e preview),
 * então `npm run dev` já entrega site + agenda funcionando.
 */
function apiDaAgenda() {
  let tratar
  const montar = async (servidor) => {
    const { abrirBanco } = await import('./servidor/bancoDeDados.js')
    const { criarApi } = await import('./servidor/api.js')
    tratar ??= criarApi({ banco: abrirBanco() })
    servidor.middlewares.use((requisicao, resposta, proximo) => {
      if (!requisicao.url?.startsWith('/api/')) return proximo()
      tratar(requisicao, resposta).catch(proximo)
    })
  }
  return { name: 'blessed-agenda-api', configureServer: montar, configurePreviewServer: montar }
}

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [react(), babel({ presets: [reactCompilerPreset()] }), apiDaAgenda()],
})
