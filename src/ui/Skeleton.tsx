import { cn } from '@/lib/cn'

/**
 * Bloco de carregamento. Usado no lugar de spinner sempre que já se sabe o
 * formato do conteúdo que vai chegar.
 */
export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        'animate-shimmer rounded-s bg-surface-2',
        'bg-[linear-gradient(100deg,transparent_20%,var(--color-hair)_40%,transparent_60%)]',
        '[background-size:220%_100%]',
        className,
      )}
    />
  )
}

export function SkeletonTexto({
  linhas = 3,
  className,
}: {
  linhas?: number
  className?: string
}) {
  return (
    <div className={cn('grid gap-2', className)}>
      {Array.from({ length: linhas }).map((_, i) => (
        <Skeleton
          key={i}
          className={cn('h-3', i === linhas - 1 ? 'w-[60%]' : 'w-full')}
        />
      ))}
    </div>
  )
}
