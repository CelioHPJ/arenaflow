import type { ReactNode } from 'react'

/** Cartão-painel: o único invólucro de conteúdo do admin. */
export function Painel({
  titulo,
  nota,
  acao,
  children,
}: {
  titulo: string
  nota?: string
  acao?: ReactNode
  children: ReactNode
}) {
  return (
    <section className="flex flex-col rounded-l border border-hair bg-surface p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="text-[15px] font-bold tracking-[-0.02em] text-ink">
          {titulo}
        </h2>
        {acao ?? (nota && <span className="text-[12.5px] text-ink-3">{nota}</span>)}
      </div>
      <div className="mt-6 flex flex-1 flex-col justify-center">{children}</div>
    </section>
  )
}
