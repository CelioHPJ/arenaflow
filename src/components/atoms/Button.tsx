import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/cn'

type Variant = 'primary' | 'brand' | 'line' | 'quiet' | 'danger'
type Size = 'sm' | 'md' | 'lg'

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  loading?: boolean
  icon?: ReactNode
  iconRight?: ReactNode
  block?: boolean
}

const base =
  'relative inline-flex items-center justify-center gap-2 font-semibold tracking-[-0.008em] ' +
  'border border-transparent cursor-pointer select-none ' +
  'transition-[background-color,border-color,color,transform,box-shadow] duration-200 ease-out-quint ' +
  'active:translate-y-px disabled:cursor-not-allowed disabled:opacity-45 disabled:active:translate-y-0'

const variants: Record<Variant, string> = {
  // O botão principal é branco sólido: é o que faz a tela escura parecer cara.
  primary: 'bg-ink text-bg hover:bg-ink/88',
  brand: 'bg-brand text-white hover:bg-brand-hi',
  line: 'bg-transparent text-ink border-hair-2 hover:border-ink-3 hover:bg-white/5',
  quiet: 'bg-transparent text-ink-2 hover:text-ink hover:bg-white/6',
  // Ação destrutiva nunca ganha peso: só se colore no hover.
  danger:
    'bg-transparent text-danger-ink border-hair hover:bg-danger-soft hover:border-danger/60',
}

const sizes: Record<Size, string> = {
  sm: 'text-[13.5px] px-4 py-2.5 rounded-s min-h-9',
  md: 'text-[14.5px] px-5 py-3 rounded-m min-h-11',
  lg: 'text-[15.5px] px-6 py-3.5 rounded-m min-h-12',
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  iconRight,
  block,
  className,
  children,
  disabled,
  ...rest
}: Props) {
  return (
    <button
      {...rest}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(base, variants[variant], sizes[size], block && 'w-full', className)}
    >
      {loading ? (
        <Loader2 aria-hidden className="size-4 animate-spin-slow" />
      ) : (
        icon
      )}
      {children}
      {!loading && iconRight}
    </button>
  )
}
