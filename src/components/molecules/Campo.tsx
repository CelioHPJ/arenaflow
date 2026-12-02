import { useId, type InputHTMLAttributes, type ReactNode } from 'react'
import { cn } from '@/lib/cn'

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  rotulo: string
  ajuda?: ReactNode
  erro?: string
}

/** Campo de texto padrão do sistema. Rótulo sempre visível, nunca placeholder. */
export function Campo({ rotulo, ajuda, erro, className, id: idExterno, ...rest }: Props) {
  const idGerado = useId()
  const id = idExterno ?? idGerado
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-[13px] font-semibold text-ink-2">
        {rotulo}
      </label>
      <input
        id={id}
        aria-invalid={!!erro}
        aria-describedby={erro ? `${id}-erro` : ajuda ? `${id}-ajuda` : undefined}
        {...rest}
        className={cn(
          'mt-2 w-full rounded-m border bg-bg px-3.5 py-2.5 text-[15px] text-ink',
          'placeholder:text-ink-2 transition-[border-color,box-shadow] duration-200',
          'focus:border-brand-hi focus:ring-3 focus:ring-brand/25 focus:outline-none',
          erro ? 'border-danger/70' : 'border-hair',
        )}
      />
      {erro ? (
        <p id={`${id}-erro`} className="mt-2 text-[12.5px] text-danger-ink">
          {erro}
        </p>
      ) : ajuda ? (
        <p id={`${id}-ajuda`} className="mt-2 text-[12.5px] leading-snug text-ink-3">
          {ajuda}
        </p>
      ) : null}
    </div>
  )
}
