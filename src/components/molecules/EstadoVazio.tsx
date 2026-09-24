import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

/**
 * Estado vazio: nunca uma tela em branco. Ilustração simples, frase que
 * explica o porquê e, quando existe, o próximo passo.
 */
export function EstadoVazio({
  icone: Icone,
  titulo,
  texto,
  acao,
  className,
}: {
  icone: LucideIcon
  titulo: string
  texto: string
  acao?: ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center rounded-l border border-dashed border-hair-2 px-6 py-12 text-center',
        className,
      )}
    >
      <span
        aria-hidden
        className="grid size-14 place-items-center rounded-full border border-hair bg-surface"
      >
        <Icone strokeWidth={1.5} className="size-6 text-ink-3" />
      </span>
      <h3 className="mt-5 text-[17px] font-bold tracking-[-0.02em] text-ink">
        {titulo}
      </h3>
      <p className="mt-2 max-w-[38ch] text-[14px] leading-relaxed text-ink-2">
        {texto}
      </p>
      {acao && <div className="mt-6">{acao}</div>}
    </div>
  )
}
