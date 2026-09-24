import { CheckCircle2, Info, TriangleAlert, X, CircleAlert } from 'lucide-react'
import { useToast, type ToastTone } from '@/store/toast'
import { cn } from '@/lib/cn'

const tones: Record<ToastTone, { wrap: string; icon: typeof Info }> = {
  ok: { wrap: 'text-ok-ink', icon: CheckCircle2 },
  info: { wrap: 'text-brand-ink', icon: Info },
  warn: { wrap: 'text-warn-ink', icon: TriangleAlert },
  danger: { wrap: 'text-danger-ink', icon: CircleAlert },
}

export function Toaster() {
  const toasts = useToast((s) => s.toasts)
  const dismiss = useToast((s) => s.dismiss)

  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      /* --toast-offset sobe os avisos acima da barra de abas do celular.
         Quem tem barra fixa define a variável; o resto usa o padrão. */
      style={{ bottom: 'var(--toast-offset, 12px)' }}
      className="pointer-events-none fixed inset-x-3 z-[60] flex flex-col-reverse items-center gap-2 sm:inset-x-auto sm:right-5 sm:bottom-5! sm:items-end"
    >
      {toasts.map((t) => {
        const { wrap, icon: Icon } = tones[t.tone]
        return (
          <div
            key={t.id}
            role="status"
            className="animate-rise pointer-events-auto flex w-full max-w-[380px] items-start gap-3 rounded-m border border-hair bg-surface/95 p-3.5 pr-2.5 shadow-[0_1px_2px_rgba(0,0,0,.4),0_18px_40px_-20px_rgba(0,0,0,.9)] backdrop-blur-sm"
          >
            <Icon aria-hidden className={cn('mt-px size-[18px] shrink-0', wrap)} />
            <div className="min-w-0 flex-1">
              <p className="text-[14px] leading-snug font-semibold text-ink">
                {t.title}
              </p>
              {t.description && (
                <p className="mt-1 text-[13px] leading-snug text-ink-2">
                  {t.description}
                </p>
              )}
            </div>
            <button
              onClick={() => dismiss(t.id)}
              aria-label="Fechar aviso"
              className="-m-0.5 cursor-pointer rounded-xs p-1.5 text-ink-3 transition-colors hover:bg-white/6 hover:text-ink"
            >
              <X aria-hidden className="size-4" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
