import type { Slot } from '@/domain/tipos'
import { cn } from '@/lib/cn'
import { hh } from '@/domain/datas'
import { money } from '@/lib/format'

/** Rótulo de cada estado. A cor nunca é a única pista: o texto sempre conta. */
function legendaDoSlot(slot: Slot, mostrarNomes: boolean) {
  switch (slot.estado) {
    case 'livre':
      return money(slot.valor)
    case 'passou':
      return 'já passou'
    case 'bloqueado':
      return slot.motivo ?? 'bloqueado'
    case 'meu_fixo':
      return 'seu fixo'
    case 'mensalista':
      return mostrarNomes ? `${slot.quem} · fixo` : 'mensalista'
    case 'ocupado':
      return mostrarNomes ? (slot.quem ?? 'ocupado') : 'ocupado'
  }
}

const estilos: Record<Slot['estado'], string> = {
  livre:
    'border-hair bg-transparent text-ink hover:-translate-y-0.5 hover:border-brand-hi hover:bg-white/5 hover:shadow-[0_10px_24px_-16px_oklch(0.52_0.152_252/.9)] cursor-pointer',
  passou: 'border-dashed border-hair text-ink-3 cursor-not-allowed',
  bloqueado:
    'border-hair text-ink-2 cursor-not-allowed [background:repeating-linear-gradient(-45deg,var(--color-surface-2)_0_7px,transparent_7px_14px)]',
  meu_fixo: 'border-brand/45 bg-brand-soft text-brand-ink cursor-default',
  mensalista: 'border-transparent bg-surface-2 text-ink-2 cursor-default',
  ocupado: 'border-transparent bg-surface-2 text-ink-2 cursor-default',
}

export function GradeHorarios({
  slots,
  aoEscolher,
  selecionada,
  mostrarNomes = false,
}: {
  slots: Slot[]
  aoEscolher: (slot: Slot) => void
  selecionada?: number | null
  mostrarNomes?: boolean
}) {
  return (
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(104px,1fr))] gap-2">
      {slots.map((slot) => {
        const livre = slot.estado === 'livre'
        const ativo = livre && selecionada === slot.hora
        return (
          <li key={slot.hora}>
            <button
              type="button"
              disabled={!livre}
              aria-pressed={livre ? ativo : undefined}
              onClick={() => livre && aoEscolher(slot)}
              className={cn(
                'w-full rounded-m border px-3 py-2.5 text-left transition-all duration-200 ease-out-quint disabled:pointer-events-none',
                ativo
                  ? 'border-brand bg-brand text-white'
                  : estilos[slot.estado],
              )}
            >
              <span
                className={cn(
                  'num block text-[15px] font-bold tracking-[-0.02em]',
                  slot.estado === 'passou' && 'font-medium',
                )}
              >
                {hh(slot.hora)}
              </span>
              <span
                className={cn(
                  'mt-0.5 block truncate text-[11.5px] font-medium',
                  ativo
                    ? 'text-white/78'
                    : slot.estado === 'meu_fixo'
                      ? 'text-brand-ink/85'
                      : 'text-ink-3',
                )}
                title={legendaDoSlot(slot, mostrarNomes)}
              >
                {legendaDoSlot(slot, mostrarNomes)}
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}

const legenda: { estado: Slot['estado']; rotulo: string }[] = [
  { estado: 'livre', rotulo: 'livre' },
  { estado: 'ocupado', rotulo: 'ocupado' },
  { estado: 'meu_fixo', rotulo: 'seu horário fixo' },
  { estado: 'bloqueado', rotulo: 'bloqueado' },
  { estado: 'passou', rotulo: 'já passou' },
]

export function LegendaGrade() {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-2 text-[12px] text-ink-2">
      {legenda.map((l) => (
        <li key={l.estado} className="flex items-center gap-2">
          <span
            aria-hidden
            className={cn(
              'inline-block size-3 rounded-[4px] border',
              l.estado === 'livre' && 'border-hair',
              l.estado === 'ocupado' && 'border-transparent bg-surface-2',
              l.estado === 'meu_fixo' && 'border-brand/45 bg-brand-soft',
              l.estado === 'passou' && 'border-dashed border-hair',
              l.estado === 'bloqueado' &&
                'border-hair [background:repeating-linear-gradient(-45deg,var(--color-surface-2)_0_3px,transparent_3px_6px)]',
            )}
          />
          {l.rotulo}
        </li>
      ))}
    </ul>
  )
}
