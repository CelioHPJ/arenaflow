import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/cn'

/**
 * Cartão de métrica. Rótulo pequeno em cinza no topo, valor grande e forte
 * embaixo, detalhe opcional em uma linha. Vale para todas as telas do painel —
 * é a mesma hierarquia no Dashboard, na Agenda, nos Mensalistas e nos Clientes.
 *
 * Renderiza `<li>`: os cartões vivem sempre dentro de uma lista com hairline
 * de 1px entre eles (`gap-px` sobre `bg-hair`).
 */
export function CardResumo({
  icone: Icone,
  rotulo,
  valor,
  detalhe,
  tomDetalhe = 'neutro',
  tomIcone = 'neutro',
  enfase = false,
}: {
  icone: LucideIcon
  rotulo: string
  valor: string
  detalhe?: string
  tomDetalhe?: 'neutro' | 'bom' | 'ruim' | 'aviso'
  tomIcone?: 'neutro' | 'bom' | 'ruim' | 'aviso' | 'marca'
  /** Métrica principal do bloco: número maior e ícone na cor de marca. */
  enfase?: boolean
}) {
  return (
    <li className="flex flex-col bg-bg p-5">
      <div className="flex items-center gap-3">
        <p className="min-w-0 flex-1 truncate text-[12.5px] font-semibold text-ink-3">
          {rotulo}
        </p>
        <Icone
          aria-hidden
          strokeWidth={1.7}
          className={cn(
            'size-4 shrink-0',
            tomIcone === 'neutro' && (enfase ? 'text-brand-ink' : 'text-ink-3'),
            tomIcone === 'marca' && 'text-brand-ink',
            tomIcone === 'bom' && 'text-ok-ink',
            tomIcone === 'ruim' && 'text-danger-ink',
            tomIcone === 'aviso' && 'text-warn-ink',
          )}
        />
      </div>

      <p
        className={cn(
          'num mt-3 font-extrabold tracking-[-0.042em] text-ink',
          enfase ? 'text-[32px] leading-none' : 'text-[27px] leading-none',
        )}
      >
        {valor}
      </p>

      {detalhe && (
        <p
          className={cn(
            'mt-2 text-[12.5px] leading-snug font-medium',
            tomDetalhe === 'bom' && 'text-ok-ink',
            tomDetalhe === 'ruim' && 'text-danger-ink',
            tomDetalhe === 'aviso' && 'text-warn-ink',
            tomDetalhe === 'neutro' && 'text-ink-3',
          )}
        >
          {detalhe}
        </p>
      )}
    </li>
  )
}
