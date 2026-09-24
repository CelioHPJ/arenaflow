import { useEffect, useRef, useState } from 'react'
import { EllipsisVertical } from 'lucide-react'

const LARGURA_MENU = 230

/**
 * Menu de três pontinhos: onde as ações de peso ficam guardadas.
 *
 * Posição fixa de propósito — o cartão do plano tem `overflow-hidden`, e um
 * menu absoluto seria cortado por ele.
 */
export function MenuDiscreto({ aoCancelar }: { aoCancelar: () => void }) {
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null)
  const botao = useRef<HTMLButtonElement>(null)
  const menu = useRef<HTMLDivElement>(null)
  const aberto = pos !== null

  function alternar() {
    if (aberto) return setPos(null)
    const r = botao.current?.getBoundingClientRect()
    if (!r) return
    setPos({
      top: r.bottom + 6,
      left: Math.max(12, Math.min(r.right - LARGURA_MENU, window.innerWidth - LARGURA_MENU - 12)),
    })
  }

  useEffect(() => {
    if (!aberto) return
    const fechar = () => setPos(null)
    const fora = (e: MouseEvent) => {
      const alvo = e.target as Node
      if (!menu.current?.contains(alvo) && !botao.current?.contains(alvo)) {
        setPos(null)
      }
    }
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setPos(null)
    document.addEventListener('mousedown', fora)
    document.addEventListener('keydown', esc)
    window.addEventListener('scroll', fechar, true)
    window.addEventListener('resize', fechar)
    return () => {
      document.removeEventListener('mousedown', fora)
      document.removeEventListener('keydown', esc)
      window.removeEventListener('scroll', fechar, true)
      window.removeEventListener('resize', fechar)
    }
  }, [aberto])

  return (
    <>
      <button
        ref={botao}
        type="button"
        aria-haspopup="menu"
        aria-expanded={aberto}
        aria-label="Mais opções do plano"
        onClick={alternar}
        className="cursor-pointer rounded-s p-2 text-ink-3 transition-colors hover:bg-white/6 hover:text-ink"
      >
        <EllipsisVertical aria-hidden className="size-[18px]" />
      </button>

      {pos && (
        <div
          ref={menu}
          role="menu"
          style={{ top: pos.top, left: pos.left, width: LARGURA_MENU }}
          className="animate-fade fixed z-[40] overflow-hidden rounded-m border border-hair bg-surface-2 py-1 shadow-[0_1px_2px_rgba(0,0,0,.5),0_20px_40px_-22px_rgba(0,0,0,.95)]"
        >
          <button
            role="menuitem"
            onClick={() => {
              setPos(null)
              aoCancelar()
            }}
            className="w-full cursor-pointer px-4 py-2.5 text-left text-[13.5px] font-medium text-ink-2 transition-colors hover:bg-white/6 hover:text-danger-ink"
          >
            Cancelar plano mensal
          </button>
        </div>
      )}
    </>
  )
}
