/** (62) 99999-9999 enquanto digita. */
export function mascararTelefone(valor) {
  const digitos = valor.replace(/\D/g, '').slice(0, 11)
  if (digitos.length <= 2) return digitos.length ? `(${digitos}` : ''
  if (digitos.length <= 6) return `(${digitos.slice(0, 2)}) ${digitos.slice(2)}`
  if (digitos.length <= 10) return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 6)}-${digitos.slice(6)}`
  return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 7)}-${digitos.slice(7)}`
}

export const digitosTelefone = (valor) => valor.replace(/\D/g, '')
export const telefoneValido = (valor) => {
  const digitos = digitosTelefone(valor)
  return digitos.length === 10 || (digitos.length === 11 && digitos[2] === '9')
}
