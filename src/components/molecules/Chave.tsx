import { cn } from '@/lib/cn'

/** Interruptor com rótulo e explicação — o único toggle do painel. */
export function Chave({
  rotulo,
  descricao,
  ligado,
  aoTrocar,
}: {
  rotulo: string
  descricao: string
  ligado: boolean
  aoTrocar: (v: boolean) => void
}) {
  return (
    <label className="flex cursor-pointer items-start gap-4 py-4">
      <span className="min-w-0 flex-1">
        <span className="block text-[14px] font-semibold text-ink">{rotulo}</span>
        <span className="mt-1 block text-[12.5px] leading-relaxed text-ink-2">
          {descricao}
        </span>
      </span>
      <input
        type="checkbox"
        checked={ligado}
        onChange={(e) => aoTrocar(e.target.checked)}
        className="peer sr-only"
      />
      <span
        aria-hidden
        className={cn(
          'relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition-colors duration-200 ease-out-quint',
          'peer-focus-visible:ring-3 peer-focus-visible:ring-brand/40',
          ligado ? 'bg-brand' : 'bg-surface-2',
        )}
      >
        <span
          className={cn(
            'absolute top-1 size-4 rounded-full bg-ink transition-[left] duration-200 ease-out-quint',
            ligado ? 'left-6' : 'left-1',
          )}
        />
      </span>
    </label>
  )
}
