import { cn } from '@/lib/cn'

function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden
      className={cn('size-8 shrink-0', className)}
    >
      {/* Quadra vista de cima e bola em movimento: esporte antes da inicial. */}
      <rect x="2" y="7" width="27" height="22" rx="6" className="fill-brand" />
      <rect
        x="4.5"
        y="9.5"
        width="22"
        height="17"
        rx="4"
        stroke="white"
        strokeWidth="1.6"
      />
      <path d="M15.5 10v16" stroke="white" strokeWidth="1.4" />
      <circle cx="15.5" cy="18" r="3.1" stroke="white" strokeWidth="1.4" />
      <path
        d="m20 7 3-3M24 11l4-4"
        stroke="white"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle
        cx="25.5"
        cy="6.5"
        r="5.1"
        className="fill-accent"
        stroke="var(--color-void)"
        strokeWidth="1.5"
      />
      <path
        d="M22.5 6.5c2 0 3-1 3-3m0 6c0-2 1-3 3-3"
        className="stroke-brand"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function Logo({
  className,
  markClassName,
}: {
  className?: string
  markClassName?: string
}) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <LogoMark className={markClassName} />
      <span className="display-sm text-[19px] text-ink">ArenaFlow</span>
    </span>
  )
}
