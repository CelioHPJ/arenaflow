import { Lock, Plus } from 'lucide-react'
import { Avatar } from '@/components/atoms/Avatar'
import { cn } from '@/lib/cn'
import { hh } from '@/domain/datas'
import type { Quadra } from '@/domain/tipos'

export interface LinhaOcupacao {
  quadra: Quadra
  estado: 'ocupado' | 'mensalista' | 'bloqueado'
  quem?: string
  motivo?: string
}

export interface Hora {
  hora: number
  passou: boolean
  linhas: LinhaOcupacao[]
  livres: Quadra[]
}

export function CartaoHora({
  h,
  aoAlugar,
  aoBloquear,
  aoLiberar,
}: {
  h: Hora
  aoAlugar: (hora: number, quadraId: string) => void
  aoBloquear: (hora: number, quadraId: string) => void
  aoLiberar: (hora: number, quadra: Quadra, motivo: string) => void
}) {
  return (
    <li
      className={cn(
        'flex flex-col rounded-m border border-hair bg-bg p-3.5 transition-colors duration-200',
        h.passou && 'opacity-55',
        h.linhas.length > 0 && !h.passou && 'border-hair-2',
      )}
    >
      <div className="flex items-baseline gap-2.5">
        <span className="num text-[16px] font-bold tracking-[-0.03em] text-ink">
          {hh(h.hora)}
        </span>
        {h.passou ? (
          <span className="text-[11.5px] text-ink-3">já passou</span>
        ) : (
          h.linhas.length > 0 && (
            <span className="num text-[11.5px] text-ink-3">
              {h.linhas.length} de {h.linhas.length + h.livres.length} ocupadas
            </span>
          )
        )}
      </div>

      {h.linhas.length > 0 && (
        <ul className="mt-3 grid gap-2.5">
          {h.linhas.map((l) =>
            l.estado === 'bloqueado' ? (
              <li key={l.quadra.id}>
                <button
                  type="button"
                  disabled={h.passou}
                  onClick={() =>
                    aoLiberar(h.hora, l.quadra, l.motivo ?? 'Bloqueado')
                  }
                  className="flex w-full cursor-pointer items-center gap-2.5 rounded-s text-left transition-colors duration-200 hover:bg-white/5 disabled:pointer-events-none"
                >
                  <span
                    aria-hidden
                    className="grid size-9 shrink-0 place-items-center rounded-full border border-dashed border-hair-2 text-ink-3"
                  >
                    <Lock strokeWidth={1.8} className="size-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[13.5px] font-semibold text-ink-2">
                      {l.motivo}
                    </span>
                    <span className="block truncate text-[11.5px] text-ink-3">
                      {l.quadra.nome} · bloqueado
                    </span>
                  </span>
                </button>
              </li>
            ) : (
              <li key={l.quadra.id} className="flex items-center gap-2.5">
                <Avatar nome={l.quem ?? '—'} tamanho="sm" />
                <span className="min-w-0">
                  <span className="block truncate text-[13.5px] font-semibold text-ink">
                    {l.quem}
                  </span>
                  <span className="block truncate text-[11.5px] text-ink-3">
                    {l.quadra.nome}
                    {l.estado === 'mensalista' && (
                      <span className="font-semibold text-brand-ink"> · fixo</span>
                    )}
                  </span>
                </span>
              </li>
            ),
          )}
        </ul>
      )}

      {!h.passou && h.livres.length > 0 && (
        <div
          className={cn(
            'mt-auto flex items-center gap-2',
            h.linhas.length > 0 ? 'border-t border-hair pt-3' : 'pt-3',
          )}
        >
          <span className="num min-w-0 flex-1 truncate text-[13px] text-ink-3">
            {h.linhas.length === 0
              ? 'Livre'
              : `${h.livres.length} ${h.livres.length === 1 ? 'livre' : 'livres'}`}
          </span>
          <button
            type="button"
            aria-label={`Bloquear ${hh(h.hora)}`}
            title="Bloquear horário"
            onClick={() => aoBloquear(h.hora, h.livres[0].id)}
            className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-s text-ink-3 transition-colors duration-200 hover:bg-white/6 hover:text-ink"
          >
            <Lock aria-hidden strokeWidth={1.8} className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => aoAlugar(h.hora, h.livres[0].id)}
            className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1 rounded-s border border-hair px-3 text-[12.5px] font-semibold text-ink-2 transition-colors duration-200 hover:border-hair-2 hover:bg-white/6 hover:text-ink"
          >
            <Plus aria-hidden strokeWidth={2.2} className="size-3.5" />
            Alugar
          </button>
        </div>
      )}
    </li>
  )
}
