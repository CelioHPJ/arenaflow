import type { ReactNode } from 'react'
import { MapPin } from 'lucide-react'
import { Badge } from '@/components/atoms/Badge'
import { cn } from '@/lib/cn'
import { money } from '@/lib/format'
import { hh, rotuloDia } from '@/domain/datas'
import type { Reserva } from '@/domain/tipos'
import { quadraPorId, useArena } from '@/store/arena'

export function LinhaReserva({
  reserva,
  acao,
  esmaecida,
}: {
  reserva: Reserva
  acao?: ReactNode
  esmaecida?: boolean
}) {
  const estado = useArena((s) => s)
  const quadra = quadraPorId(estado, reserva.quadraId)
  const cancelada = reserva.status === 'cancelada'

  return (
    <li
      className={cn(
        'flex flex-wrap items-center gap-x-4 gap-y-3 bg-surface px-4 py-4 sm:px-5',
        esmaecida && 'opacity-75',
      )}
    >
      <div className="min-w-[86px]">
        <p className="num text-[17px] font-extrabold tracking-[-0.03em] text-ink">
          {hh(reserva.hora)}
          {reserva.duracao > 1 && (
            <span className="text-[13px] font-semibold text-ink-3">
              {' '}
              – {hh(reserva.hora + reserva.duracao)}
            </span>
          )}
        </p>
        <p className="text-[12px] font-medium text-ink-3">
          {rotuloDia(reserva.data)}
        </p>
      </div>

      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-1.5 text-[15px] font-bold tracking-[-0.02em] text-ink">
          {quadra?.nome}
          {cancelada && <Badge tom="neutro">Cancelada</Badge>}
        </p>
        <p className="mt-0.5 flex items-center gap-1.5 truncate text-[12.5px] text-ink-2">
          <MapPin aria-hidden className="size-3.5 shrink-0 text-ink-3" />
          {quadra?.descricao}
        </p>
      </div>

      <p
        className={cn(
          'num text-[15px] font-bold tracking-[-0.02em]',
          cancelada ? 'text-ink-3 line-through' : 'text-ink',
        )}
      >
        {money(reserva.valor)}
      </p>

      {acao}
    </li>
  )
}
