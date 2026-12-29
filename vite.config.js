import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Endereço onde o site fica publicado. No GitHub Pages é /nome-do-repositório/: a publicação
  // automática (.github/workflows/publicar-site.yml) passa o valor em CAMINHO_BASE.
  // Sem ele (npm run dev, ou hospedagem na raiz do domínio) fica '/'.
  base: process.env.CAMINHO_BASE || '/',
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [react(), babel({ presets: [reactCompilerPreset()] })],
})
