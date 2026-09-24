import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'

export function Secao({
  icone: Icone,
  titulo,
  descricao,
  children,
  rodape,
}: {
  icone: LucideIcon
  titulo: string
  descricao: string
  children: ReactNode
  rodape?: ReactNode
}) {
  return (
    <section className="rounded-l border border-hair bg-surface">
      <header className="flex items-start gap-3.5 border-b border-hair p-5 sm:p-6">
        <span
          aria-hidden
          className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-soft text-brand-ink"
        >
          <Icone strokeWidth={1.8} className="size-[18px]" />
        </span>
        <div className="min-w-0">
          <h2 className="text-[15px] font-bold tracking-[-0.02em] text-ink">
            {titulo}
          </h2>
          <p className="mt-1 max-w-[62ch] text-[13px] leading-relaxed text-ink-2">
            {descricao}
          </p>
        </div>
      </header>

      <div className="p-5 sm:p-6">{children}</div>

      {rodape && (
        <footer className="flex flex-wrap items-center justify-end gap-3 border-t border-hair px-5 py-4 sm:px-6">
          {rodape}
        </footer>
      )}
    </section>
  )
}
