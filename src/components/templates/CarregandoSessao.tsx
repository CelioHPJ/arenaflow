import { Logo } from '@/components/atoms/Logo'
import { Skeleton } from '@/components/atoms/Skeleton'

/** Esqueleto do sistema enquanto os dados da conta chegam. */
export function CarregandoSessao() {
  return (
    <div className="min-h-dvh bg-bg">
      <div className="flex h-[64px] items-center border-b border-hair px-5">
        <Logo markClassName="size-7" />
      </div>

      <div className="mx-auto max-w-[1100px] px-5 py-8">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="mt-3 h-7 w-64" />

        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="rounded-l border border-hair p-4">
              <Skeleton className="h-28 w-full rounded-m" />
              <Skeleton className="mt-4 h-4 w-2/3" />
              <Skeleton className="mt-2.5 h-3 w-1/2" />
            </div>
          ))}
        </div>
      </div>
      <span className="sr-only" role="status">
        Carregando seus dados…
      </span>
    </div>
  )
}
