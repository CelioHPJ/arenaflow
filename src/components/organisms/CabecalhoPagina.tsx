import type { ReactNode } from 'react'
import { Avatar } from '@/components/atoms/Avatar'
import { cn } from '@/lib/cn'
import { useArena } from '@/store/arena'

/**
 * Cabeçalho de todas as telas do painel: título à esquerda, ação da página e a
 * identidade do administrador à direita. Mesma altura e mesma hierarquia em
 * qualquer seção — é o que faz o painel parecer um só produto.
 */
export function CabecalhoPagina({
  titulo,
  subtitulo,
  acao,
  className,
}: {
  titulo: string
  subtitulo?: ReactNode
  acao?: ReactNode
  className?: string
}) {
  const usuario = useArena((s) => s.usuario)
  const responsavel = useArena((s) => s.configuracoes.responsavel)
  const nome = responsavel || usuario?.nome || 'Administrador'

  return (
    <header
      className={cn(
        'flex flex-wrap items-start justify-between gap-x-6 gap-y-4',
        className,
      )}
    >
      <div className="min-w-0">
        <h1 className="display-sm text-[26px] text-ink sm:text-[30px]">
          {titulo}
        </h1>
        {subtitulo && (
          <p className="mt-2 max-w-[62ch] text-[14.5px] leading-relaxed text-ink-2">
            {subtitulo}
          </p>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-3">
        {acao}
        <span className="flex items-center gap-2.5 rounded-full border border-hair bg-surface py-1.5 pr-4 pl-1.5">
          <Avatar nome={nome} tamanho="xs" />
          <span className="hidden sm:block">
            <span className="block text-[12.5px] leading-tight font-semibold text-ink">
              {nome}
            </span>
            <span className="block text-[11px] leading-tight text-ink-3">
              Administrador
            </span>
          </span>
        </span>
      </div>
    </header>
  )
}
