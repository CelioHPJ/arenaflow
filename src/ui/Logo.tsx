import { cn } from '@/lib/cn'

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden
      className={cn('size-8 shrink-0', className)}
    >
      <rect width="32" height="32" rx="10" className="fill-brand" />
      {/* a rede */}
      <path d="M16 4v24" stroke="white" strokeOpacity=".35" strokeWidth="1.6" />
      {/* a trajetória da bola */}
      <path
        d="M6 23c5.5 0 8-3.2 10-8.2C18 9.8 21 6.5 26 6.5"
        stroke="white"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <circle cx="26" cy="6.5" r="3.1" className="fill-accent" />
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
      <span className="display-sm text-[19px] text-ink">
        Arena<span className="font-medium text-ink-3">Flow</span>
      </span>
    </span>
  )
}
