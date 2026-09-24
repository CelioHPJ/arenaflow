import { cn } from '@/lib/cn'

/**
 * Avatar circular com iniciais. A cor sai de um hash estável do nome, então a
 * mesma pessoa tem sempre o mesmo tom — vira sinal de reconhecimento, não
 * enfeite.
 *
 * Os matizes ficam todos na faixa fria do "Noturno" (ciano → azul → índigo) e
 * com croma baixo: nenhum deles compete com a cor de marca nem invade os
 * semânticos (ok/aviso/atraso), que continuam reservados a estado.
 */
const MATIZES = [252, 216, 196, 276, 236, 300]

const TAMANHOS = {
  xs: 'size-7 text-[11px]',
  sm: 'size-9 text-[12.5px]',
  md: 'size-10 text-[13.5px]',
  lg: 'size-12 text-[16px]',
} as const

function hash(texto: string) {
  let h = 2166136261
  for (let i = 0; i < texto.length; i++) {
    h ^= texto.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return Math.abs(h)
}

/** "João Silva" → "JO"; "Ana" → "AN". Sem acento, para não cortar torto. */
function iniciais(nome: string) {
  const partes = nome
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)

  if (partes.length === 0) return '??'
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase()
  return (partes[0][0] + partes[partes.length - 1][0]).toUpperCase()
}

export function Avatar({
  nome,
  tamanho = 'sm',
  className,
}: {
  nome: string
  tamanho?: keyof typeof TAMANHOS
  className?: string
}) {
  const matiz = MATIZES[hash(nome) % MATIZES.length]

  return (
    <span
      aria-hidden
      title={nome}
      style={{
        background: `oklch(0.305 0.055 ${matiz})`,
        color: `oklch(0.855 0.09 ${matiz})`,
        boxShadow: `inset 0 0 0 1px oklch(0.62 0.09 ${matiz} / 0.28)`,
      }}
      className={cn(
        'grid shrink-0 place-items-center rounded-full font-bold tracking-[-0.01em] select-none',
        TAMANHOS[tamanho],
        className,
      )}
    >
      {iniciais(nome)}
    </span>
  )
}
