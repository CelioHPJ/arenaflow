import { MapPin } from 'lucide-react'
import type { ConfiguracoesArena } from '@/domain/tipos'
import { linkComoChegar } from '@/lib/compartilharReserva'

export function ComoChegar({
  config,
  previa = false,
}: {
  config: ConfiguracoesArena
  previa?: boolean
}) {
  const link = linkComoChegar(config)
  if (!link) return null
  return (
    <a
      href={previa ? undefined : link}
      target="_blank"
      rel="noopener noreferrer"
      aria-disabled={previa || undefined}
      tabIndex={previa ? -1 : undefined}
      className="inline-flex min-h-11 items-center gap-2 rounded-s border border-hair-2 px-3 py-2 text-[13px] font-semibold text-ink transition-colors hover:border-brand hover:bg-brand-soft"
    >
      <MapPin aria-hidden className="size-4 shrink-0" />
      Como chegar
    </a>
  )
}
