import { Link } from 'react-router-dom'
import { ArrowRight, PauseCircle } from 'lucide-react'
import { Badge } from '@/components/atoms/Badge'
import { cn } from '@/lib/cn'
import { money } from '@/lib/format'
import type { Quadra } from '@/domain/tipos'

export function CardQuadra({
  quadra,
  livres,
  base,
}: {
  quadra: Quadra
  livres: number
  base: string
}) {
  const pausada = !quadra.ativa

  const conteudo = (
    <article
      className={cn(
        'group flex h-full flex-col overflow-hidden rounded-l border border-hair bg-surface transition-all duration-200 ease-out-quint',
        pausada
          ? 'opacity-70'
          : 'hover:-translate-y-0.5 hover:border-hair-2 hover:shadow-[0_1px_2px_rgba(0,0,0,.4),0_20px_40px_-24px_rgba(0,0,0,.9)]',
      )}
    >
      <div className="relative aspect-16/10 overflow-hidden bg-surface-2">
        <img
          src={quadra.foto}
          alt=""
          loading="lazy"
          className={cn(
            'size-full object-cover transition-transform duration-500 ease-out-quint',
            pausada ? 'grayscale' : 'group-hover:scale-[1.04]',
          )}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/25 to-transparent" />
        <div className="absolute top-3 left-3">
          {pausada ? (
            <Badge tom="neutro">Pausada</Badge>
          ) : livres > 0 ? (
            <Badge tom="ok">
              {livres} {livres === 1 ? 'horário hoje' : 'horários hoje'}
            </Badge>
          ) : (
            <Badge tom="aviso">Lotada hoje</Badge>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-[17px] font-bold tracking-[-0.025em] text-ink">
          {quadra.nome}
        </h3>
        <p className="mt-1 text-[13px] leading-snug text-ink-2">
          {quadra.descricao}
        </p>

        {pausada && quadra.motivoPausa && (
          <p className="mt-3 flex items-start gap-2 rounded-s bg-surface-2 p-2.5 text-[12.5px] leading-snug text-ink-2">
            <PauseCircle aria-hidden className="mt-px size-4 shrink-0 text-ink-3" />
            {quadra.motivoPausa}
          </p>
        )}

        <div className="mt-4 flex items-end justify-between gap-3 border-t border-hair pt-4">
          <p>
            <span className="num text-[20px] font-extrabold tracking-[-0.035em] text-ink">
              {money(quadra.precoHora)}
            </span>
            <span className="ml-1 text-[13px] text-ink-3">a hora</span>
          </p>
          {!pausada && (
            <span className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-brand-ink transition-colors group-hover:text-accent">
              Ver horários
              <ArrowRight
                aria-hidden
                className="size-4 transition-transform duration-200 ease-out-quint group-hover:translate-x-0.5"
              />
            </span>
          )}
        </div>
      </div>
    </article>
  )

  if (pausada) {
    return (
      <li aria-disabled className="contents">
        {conteudo}
      </li>
    )
  }

  return (
    <li className="contents">
      <Link
        to={`${base}/reservar/${quadra.id}`}
        aria-label={`Ver horários da quadra ${quadra.nome}`}
        className="rounded-l"
      >
        {conteudo}
      </Link>
    </li>
  )
}
