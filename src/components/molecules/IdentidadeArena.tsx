import type { ConfiguracoesArena } from '@/domain/tipos'
import { cn } from '@/lib/cn'

export function IdentidadeArena({
  config,
  compacta = false,
}: {
  config: ConfiguracoesArena
  compacta?: boolean
}) {
  const iniciais =
    config.nome
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((parte) => parte[0])
      .join('') || 'A'
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <span className="relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-m bg-brand text-[14px] font-extrabold text-on-brand">
        {iniciais}
        {config.aparencia.logo && (
          <img
            key={config.aparencia.logo}
            src={config.aparencia.logo}
            alt=""
            className="absolute inset-0 size-full bg-surface object-contain"
            onError={(e) => {
              e.currentTarget.style.display = 'none'
            }}
          />
        )}
      </span>
      <span className="min-w-0">
        <span
          className={cn(
            'block truncate text-[15px] font-bold tracking-[-0.025em] text-ink',
            compacta ? 'max-w-40' : 'max-w-60',
          )}
        >
          {config.nome}
        </span>
        {!compacta && (
          <span className="block truncate text-[11.5px] text-ink-3">
            {config.cidade}
          </span>
        )}
      </span>
    </span>
  )
}
