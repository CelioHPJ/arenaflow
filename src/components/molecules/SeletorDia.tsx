import { useEffect, useRef } from 'react'
import { cn } from '@/lib/cn'
import { deIso, DIAS_SEMANA_CURTO, MESES_CURTO } from '@/domain/datas'

/** Calendário horizontal: os próximos dias, com o selecionado sempre à vista. */
export function SeletorDia({
  dias,
  valor,
  aoEscolher,
}: {
  dias: string[]
  valor: string
  aoEscolher: (data: string) => void
}) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const ativo = ref.current?.querySelector('[data-ativo="true"]')
    ativo?.scrollIntoView({ block: 'nearest', inline: 'center' })
  }, [valor])

  return (
    <div
      ref={ref}
      role="radiogroup"
      aria-label="Escolha o dia"
      className="flex gap-2 overflow-x-auto pb-1"
    >
      {dias.map((data, i) => {
        const d = deIso(data)
        const ativo = data === valor
        return (
          <button
            key={data}
            role="radio"
            aria-checked={ativo}
            data-ativo={ativo}
            onClick={() => aoEscolher(data)}
            className={cn(
              'min-w-[62px] shrink-0 cursor-pointer rounded-m border px-3 py-2.5 text-center transition-all duration-200 ease-out-quint',
              ativo
                ? 'border-brand bg-brand'
                : 'border-hair hover:border-hair-2 hover:bg-white/4',
            )}
          >
            <span
              className={cn(
                'block text-[11px] font-semibold',
                ativo ? 'text-white/75' : 'text-ink-3',
              )}
            >
              {i === 0 ? 'hoje' : DIAS_SEMANA_CURTO[d.getDay()]}
            </span>
            <span
              className={cn(
                'num mt-0.5 block text-[17px] font-bold tracking-[-0.02em]',
                ativo ? 'text-white' : 'text-ink',
              )}
            >
              {d.getDate()}
            </span>
            <span
              className={cn(
                'block text-[10.5px] font-medium',
                ativo ? 'text-white/70' : 'text-ink-3',
              )}
            >
              {MESES_CURTO[d.getMonth()]}
            </span>
          </button>
        )
      })}
    </div>
  )
}
