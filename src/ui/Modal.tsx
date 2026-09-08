import { useEffect, useId, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { cn } from '@/lib/cn'

interface Props {
  aberto: boolean
  aoFechar: () => void
  titulo: string
  descricao?: string
  children?: ReactNode
  rodape?: ReactNode
  /** Impede fechar por Esc ou clique fora — só durante operação em andamento. */
  travado?: boolean
  className?: string
}

export function Modal({
  aberto,
  aoFechar,
  titulo,
  descricao,
  children,
  rodape,
  travado,
  className,
}: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (aberto && !dialog.open) dialog.showModal()
    if (!aberto && dialog.open) dialog.close()
  }, [aberto])

  // O <dialog> nativo já bloqueia o fundo, mas o iOS ainda rola o body.
  useEffect(() => {
    if (!aberto) return
    const anterior = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = anterior
    }
  }, [aberto])

  return (
    <dialog
      ref={ref}
      aria-labelledby={`${id}-titulo`}
      aria-describedby={descricao ? `${id}-desc` : undefined}
      className={cn('modal', className)}
      onCancel={(e) => {
        e.preventDefault()
        if (!travado) aoFechar()
      }}
      onClick={(e) => {
        if (!travado && e.target === ref.current) aoFechar()
      }}
    >
      <div className="flex max-h-[inherit] flex-col">
        <header className="flex items-start gap-4 border-b border-hair px-5 py-4 sm:px-6">
          <div className="min-w-0 flex-1">
            <h2
              id={`${id}-titulo`}
              className="text-[17px] font-bold tracking-[-0.025em] text-ink"
            >
              {titulo}
            </h2>
            {descricao && (
              <p
                id={`${id}-desc`}
                className="mt-1 text-[13.5px] leading-snug text-ink-2"
              >
                {descricao}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={aoFechar}
            disabled={travado}
            aria-label="Fechar"
            className="-m-1.5 cursor-pointer rounded-s p-2 text-ink-3 transition-colors hover:bg-white/6 hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
          >
            <X aria-hidden className="size-[18px]" />
          </button>
        </header>

        {children && (
          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">
            {children}
          </div>
        )}

        {rodape && (
          <footer className="flex flex-col-reverse gap-2 border-t border-hair px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
            {rodape}
          </footer>
        )}
      </div>
    </dialog>
  )
}
