import { cn } from '@/lib/cn'
import { money } from '@/lib/format'
import { hh, rotuloDia } from '@/domain/datas'
import type { Quadra } from '@/domain/tipos'

export function EscolhaSlot({
  quadras,
  dia,
  quadraId,
  hora,
  aoTrocarQuadra,
  aoTrocarHora,
  horasDe,
}: {
  quadras: Quadra[]
  dia: string
  quadraId: string
  hora: number | undefined
  aoTrocarQuadra: (id: string) => void
  aoTrocarHora: (h: number) => void
  horasDe: (id: string) => number[]
}) {
  const horas = horasDe(quadraId)

  return (
    <>
      <p className="text-[13px] font-semibold text-ink-2">Quadra</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {quadras.map((q) => (
          <button
            key={q.id}
            type="button"
            aria-pressed={q.id === quadraId}
            onClick={() => aoTrocarQuadra(q.id)}
            className={cn(
              'cursor-pointer rounded-s border px-3 py-2 text-left transition-colors duration-200',
              q.id === quadraId
                ? 'border-brand bg-brand-soft'
                : 'border-hair hover:border-hair-2 hover:bg-white/4',
            )}
          >
            <span
              className={cn(
                'block text-[13px] font-semibold',
                q.id === quadraId ? 'text-brand-ink' : 'text-ink',
              )}
            >
              {q.nome}
            </span>
            <span className="num block text-[11.5px] text-ink-3">
              {money(q.precoHora)}/h
            </span>
          </button>
        ))}
      </div>

      <p className="mt-5 text-[13px] font-semibold text-ink-2">
        Horário livre em {rotuloDia(dia).toLowerCase()}
      </p>
      {horas.length === 0 ? (
        <p className="mt-2 rounded-s bg-warn-soft/50 p-3 text-[12.5px] leading-relaxed text-warn-ink">
          Esta quadra não tem mais horário livre neste dia. Escolha outra quadra
          ou outro dia.
        </p>
      ) : (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {horas.map((x) => (
            <button
              key={x}
              type="button"
              aria-pressed={x === hora}
              onClick={() => aoTrocarHora(x)}
              className={cn(
                'num h-9 cursor-pointer rounded-s border px-3 text-[13px] font-semibold transition-colors duration-200',
                x === hora
                  ? 'border-brand bg-brand text-white'
                  : 'border-hair text-ink-2 hover:border-hair-2 hover:bg-white/6 hover:text-ink',
              )}
            >
              {hh(x)}
            </button>
          ))}
        </div>
      )}
    </>
  )
}
