import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/cn'

/** Métrica curta com ícone — o vocabulário de dado dentro do cartão. */
export function Metrica({
  icone: Icone,
  rotulo,
  valor,
  tom = 'neutro',
}: {
  icone: LucideIcon
  rotulo: string
  valor: string
  tom?: 'neutro' | 'bom'
}) {
  return (
    <div className="min-w-0">
      <dt className="flex items-center gap-1.5 text-[11.5px] font-medium text-ink-3">
        <Icone aria-hidden strokeWidth={1.8} className="size-3.5 shrink-0" />
        <span className="truncate">{rotulo}</span>
      </dt>
      <dd
        className={cn(
          'num mt-1 truncate text-[14px] font-bold tracking-[-0.02em]',
          tom === 'bom' ? 'text-ok-ink' : 'text-ink',
        )}
      >
        {valor}
      </dd>
    </div>
  )
}
