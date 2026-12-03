import type { ReactNode } from 'react'
import { MapPin } from 'lucide-react'
import { Badge } from '@/components/atoms/Badge'
import { cn } from '@/lib/cn'
import { money } from '@/lib/format'
import { hh, jaPassou, rotuloDia } from '@/domain/datas'
import type { Reserva } from '@/domain/tipos'
import { quadraPorId, useArena } from '@/store/arena'
import { CompartilharResumoReserva } from '@/components/molecules/CompartilharResumoReserva'
import { ComoChegar } from '@/components/molecules/ComoChegar'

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
  const futura =
    reserva.status === 'confirmada' && !jaPassou(reserva.data, reserva.hora)

  return (
    <li
      /* Celular: grade em três faixas — hora e valor, quadra, ação — para nada
         disputar a largura. Do `sm` para cima, a linha única de sempre. */
      className={cn(
        'grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-3 bg-surface px-4 py-4 sm:flex sm:flex-wrap sm:px-5',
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

      <div className="order-3 col-span-2 min-w-0 flex-1 sm:order-none">
        <p className="flex flex-wrap items-center gap-1.5 text-[15px] font-bold tracking-[-0.02em] text-ink sm:flex-nowrap">
          {quadra?.nome}
          {cancelada && <Badge tom="neutro">Cancelada</Badge>}
        </p>
        <p className="mt-0.5 flex items-center gap-1.5 truncate text-[12.5px] text-ink-2">
          <MapPin aria-hidden className="size-3.5 shrink-0 text-ink-3" />
          <span className="min-w-0 truncate sm:contents">
            {quadra?.descricao}
          </span>
        </p>
      </div>

      <p
        className={cn(
          'num order-2 text-right text-[15px] font-bold tracking-[-0.02em] sm:order-none sm:text-left',
          cancelada ? 'text-ink-3 line-through' : 'text-ink',
        )}
      >
        {money(reserva.valor)}
      </p>

      {(acao || futura) && (
        <div className="order-4 col-span-2 flex flex-wrap items-center gap-2 sm:ml-auto">
          {futura && (
            <CompartilharResumoReserva
              reserva={reserva}
              quadra={quadra}
              config={estado.configuracoes}
            />
          )}
          {futura && <ComoChegar config={estado.configuracoes} />}
          {acao}
        </div>
      )}
    </li>
  )
}
