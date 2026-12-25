/**
 * Servidor de produção: entrega o site (pasta dist) e a API de agendamento.
 *   npm run build && npm start
 * Variáveis: PORT (padrão 3001), ADMIN_PASSWORD, DB_PATH
 */
import { createServer } from 'node:http'
import { createReadStream, existsSync, statSync } from 'node:fs'
import { extname, join, normalize, resolve, sep, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { abrirBanco } from './bancoDeDados.js'
import { criarApi } from './api.js'

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const pastaDist = join(raiz, 'dist')
const porta = Number(process.env.PORT) || 3001

if (!existsSync(join(pastaDist, 'index.html'))) {
  console.error('Pasta dist não encontrada. Rode "npm run build" antes de "npm start".')
  process.exit(1)
}

const tiposDeConteudo = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.woff2': 'font/woff2',
  '.webmanifest': 'application/manifest+json',
}

const apiAgenda = criarApi({ banco: abrirBanco() })

function enviarArquivo(resposta, arquivo, politicaCache) {
  resposta.statusCode = 200
  resposta.setHeader('Content-Type', tiposDeConteudo[extname(arquivo).toLowerCase()] || 'application/octet-stream')
  resposta.setHeader('Cache-Control', politicaCache)
  resposta.setHeader('X-Content-Type-Options', 'nosniff')
  createReadStream(arquivo).pipe(resposta)
}

createServer(async (requisicao, resposta) => {
  if (await apiAgenda(requisicao, resposta)) return
  if (requisicao.method !== 'GET' && requisicao.method !== 'HEAD') {
    resposta.statusCode = 405
    return resposta.end()
  }
  let caminho
  try {
    caminho = decodeURIComponent(new URL(requisicao.url, 'http://local').pathname)
  } catch {
    resposta.statusCode = 400
    return resposta.end()
  }
  const arquivo = normalize(join(pastaDist, caminho))
  if (arquivo.startsWith(pastaDist + sep) && existsSync(arquivo) && statSync(arquivo).isFile()) {
    const imutavel = caminho.startsWith('/assets/')
    return enviarArquivo(resposta, arquivo, imutavel ? 'public, max-age=31536000, immutable' : 'public, max-age=3600')
  }
  // Rotas do app (/, /admin, /agendamento/...) caem no index.html
  enviarArquivo(resposta, join(pastaDist, 'index.html'), 'no-cache')
}).listen(porta, () => {
  console.log(`Blessed rodando em http://localhost:${porta}  (painel: /admin)`)
})
