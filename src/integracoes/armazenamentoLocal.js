/* O que o site guarda no aparelho: só o nome de quem já pediu horário (quando a pessoa deixa),
   para não precisar digitar de novo. A chave é a mesma de antes, então quem já tinha salvo continua. */
const CHAVE_PERFIL = 'viniciosiqueira:cliente'

export function carregarNome() {
  try {
    const perfil = JSON.parse(localStorage.getItem(CHAVE_PERFIL))
    return typeof perfil?.nome === 'string' ? perfil.nome : ''
  } catch {
    return ''
  }
}

export function salvarNome(nome) {
  try {
    localStorage.setItem(CHAVE_PERFIL, JSON.stringify({ nome }))
  } catch {
    /* modo privado ou armazenamento cheio: segue sem salvar */
  }
}

export function apagarNome() {
  try {
    localStorage.removeItem(CHAVE_PERFIL)
  } catch {
    /* ignora */
  }
}
