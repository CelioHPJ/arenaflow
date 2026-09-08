import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

export type Tom = 'neutro' | 'marca' | 'ok' | 'aviso' | 'atraso'

const tons: Record<Tom, string> = {
  neutro: 'bg-surface-2 text-ink-2',
  marca: 'bg-brand-soft text-brand-ink',
  ok: 'bg-ok-soft text-ok-ink',
  aviso: 'bg-warn-soft text-warn-ink',
  atraso: 'bg-danger-soft text-danger-ink',
}

/**
 * Selo de estado. O ponto colorido garante que a informação não dependa só
 * da cor de fundo.
 */
export function Badge({
  tom = 'neutro',
  ponto = true,
  className,
  children,
}: {
  tom?: Tom
  ponto?: boolean
  className?: string
  children: ReactNode
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-semibold',
        tons[tom],
        className,
      )}
    >
      {ponto && (
        <span aria-hidden className="size-1.5 rounded-full bg-current" />
      )}
      {children}
    </span>
  )
}
