import { cn } from '@/lib/cn'

export interface Opcao<T extends string> {
  valor: T
  rotulo: string
  /** Contador opcional ao lado do rótulo — some quando zero. */
  contador?: number
}

/**
 * Filtro em abas horizontais. É o único vocabulário de filtro do painel:
 * mesma pílula na agenda, nas solicitações, nos mensalistas e nos clientes.
 */
export function Pills<T extends string>({
  rotulo,
  valor,
  opcoes,
  aoEscolher,
  className,
}: {
  rotulo: string
  valor: T
  opcoes: Opcao<T>[]
  aoEscolher: (v: T) => void
  className?: string
}) {
  return (
    <div
      role="tablist"
      aria-label={rotulo}
      className={cn(
        'inline-flex flex-wrap gap-1 rounded-full border border-hair bg-surface p-1',
        className,
      )}
    >
      {opcoes.map((o) => {
        const ativo = o.valor === valor
        return (
          <button
            key={o.valor}
            type="button"
            role="tab"
            aria-selected={ativo}
            onClick={() => aoEscolher(o.valor)}
            className={cn(
              'inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5',
              'text-[12.5px] font-semibold whitespace-nowrap',
              'transition-colors duration-200 ease-out-quint',
              ativo
                ? 'bg-brand text-white'
                : 'text-ink-2 hover:bg-white/6 hover:text-ink',
            )}
          >
            {o.rotulo}
            {o.contador !== undefined && o.contador > 0 && (
              <span
                className={cn(
                  'num rounded-full px-1.5 text-[11px] font-bold tabular-nums',
                  ativo ? 'bg-white/20 text-white' : 'bg-surface-2 text-ink-2',
                )}
              >
                {o.contador}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
