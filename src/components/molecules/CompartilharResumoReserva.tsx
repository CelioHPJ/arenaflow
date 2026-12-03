import { Share2 } from 'lucide-react'
import type { ConfiguracoesArena, Quadra, Reserva } from '@/domain/tipos'
import { linkCompartilharReserva } from '@/lib/compartilharReserva'

export function CompartilharResumoReserva({
  reserva,
  quadra,
  config,
}: {
  reserva: Reserva
  quadra?: Quadra
  config: ConfiguracoesArena
}) {
  if (!quadra) return null
  const link = linkCompartilharReserva(reserva, quadra, config)
  if (!link) return null
  return (
    <a
      href={link}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex min-h-11 items-center gap-2 rounded-s border border-hair-2 px-3 py-2 text-[13px] font-semibold text-ink transition-colors hover:border-brand hover:bg-brand-soft"
    >
      <Share2 aria-hidden className="size-4 shrink-0" />
      Compartilhar reserva
    </a>
  )
}
