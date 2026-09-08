const brl = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  maximumFractionDigits: 2,
})

const brlCompact = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  maximumFractionDigits: 0,
})

export const money = (v: number) => brl.format(v)
export const moneyShort = (v: number) => brlCompact.format(v)

const dias = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado']
const diasCurtos = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb']
const meses = [
  'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
  'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
]

export const diaDaSemana = (d: Date) => dias[d.getDay()]
export const diaCurto = (d: Date) => diasCurtos[d.getDay()]
export const mesPorExtenso = (d: Date) => meses[d.getMonth()]

/** "sexta, 22 de agosto" */
export const dataLonga = (d: Date) =>
  `${diaDaSemana(d)}, ${d.getDate()} de ${mesPorExtenso(d)}`

/** Máscara progressiva de celular brasileiro: (11) 9 8888-7777 */
export function mascaraTelefone(valor: string) {
  const d = valor.replace(/\D/g, '').slice(0, 11)
  if (d.length <= 2) return d
  if (d.length <= 3) return `(${d.slice(0, 2)}) ${d.slice(2)}`
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2, 3)} ${d.slice(3)}`
  return `(${d.slice(0, 2)}) ${d.slice(2, 3)} ${d.slice(3, 7)}-${d.slice(7)}`
}

export const soDigitos = (v: string) => v.replace(/\D/g, '')
