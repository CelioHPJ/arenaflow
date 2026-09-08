/** Utilidades de data no fuso local, sempre com dia em ISO curto (2026-08-22). */

export const hoje = () => {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d
}

export function iso(d: Date) {
  const m = `${d.getMonth() + 1}`.padStart(2, '0')
  const dia = `${d.getDate()}`.padStart(2, '0')
  return `${d.getFullYear()}-${m}-${dia}`
}

export function deIso(s: string) {
  const [a, m, d] = s.split('-').map(Number)
  return new Date(a, m - 1, d)
}

export function somaDias(d: Date, n: number) {
  const r = new Date(d)
  r.setDate(r.getDate() + n)
  return r
}

/** Mês de referência de uma fatura: 2026-08 */
export function mesRef(d: Date) {
  return `${d.getFullYear()}-${`${d.getMonth() + 1}`.padStart(2, '0')}`
}

export function somaMeses(d: Date, n: number) {
  const r = new Date(d)
  r.setMonth(r.getMonth() + n)
  return r
}

/** Próxima ocorrência (hoje inclusive) de um dia da semana. */
export function proximoDiaSemana(a: Date, diaSemana: number) {
  const delta = (diaSemana - a.getDay() + 7) % 7
  return somaDias(a, delta)
}

/** Quantos dias faltam de `a` até `data` (negativo se já passou). */
export function diasAte(dataIso: string) {
  const alvo = deIso(dataIso).getTime()
  return Math.round((alvo - hoje().getTime()) / 86_400_000)
}

/** Data + hora cheia viram um Date completo. */
export function momento(dataIso: string, hora: number) {
  const d = deIso(dataIso)
  d.setHours(hora, 0, 0, 0)
  return d
}

export const jaPassou = (dataIso: string, hora: number) =>
  momento(dataIso, hora).getTime() <= Date.now()

/** Horas até o início do jogo. Usado na regra de cancelamento. */
export const horasAte = (dataIso: string, hora: number) =>
  (momento(dataIso, hora).getTime() - Date.now()) / 3_600_000

export const hh = (hora: number) => `${`${hora}`.padStart(2, '0')}:00`

/** "Hoje", "Amanhã" ou "sexta, 22/08" — o rótulo que a pessoa espera ler. */
export function rotuloDia(dataIso: string) {
  const d = diasAte(dataIso)
  if (d === 0) return 'Hoje'
  if (d === 1) return 'Amanhã'
  if (d === -1) return 'Ontem'
  const data = deIso(dataIso)
  const semana = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'][data.getDay()]
  return `${semana}, ${`${data.getDate()}`.padStart(2, '0')}/${`${data.getMonth() + 1}`.padStart(2, '0')}`
}

export const DIAS_SEMANA = [
  'domingo',
  'segunda-feira',
  'terça-feira',
  'quarta-feira',
  'quinta-feira',
  'sexta-feira',
  'sábado',
]

export const DIAS_SEMANA_CURTO = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb']

export const MESES_CURTO = [
  'jan', 'fev', 'mar', 'abr', 'mai', 'jun',
  'jul', 'ago', 'set', 'out', 'nov', 'dez',
]

/** "agosto de 2026" a partir de "2026-08" */
export function mesPorExtensoRef(ref: string) {
  const [ano, mes] = ref.split('-').map(Number)
  const nomes = [
    'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
    'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
  ]
  return `${nomes[mes - 1]} de ${ano}`
}
