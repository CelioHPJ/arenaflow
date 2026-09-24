import { useEffect, useRef, useState, type ReactNode } from 'react'
import { cn } from '@/lib/cn'

/**
 * Revelação ao entrar na viewport.
 *
 * O conteúdo é visível por padrão: a animação só é aplicada depois que o JS
 * confirma que o elemento está fora de vista. Assim a seção nunca "some" em
 * navegador sem JS, aba em segundo plano ou renderizador headless.
 */
export function Reveal({
  children,
  delay = 0,
  className,
  as: Tag = 'div',
}: {
  children: ReactNode
  delay?: number
  className?: string
  as?: 'div' | 'section' | 'li' | 'article'
}) {
  const ref = useRef<HTMLElement>(null)
  const [state, setState] = useState<'idle' | 'armed' | 'in'>('idle')

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const rect = el.getBoundingClientRect()
    // Já visível no carregamento: deixa quieto, não vale piscar na cara do usuário.
    if (rect.top < window.innerHeight * 0.92) return

    setState('armed')
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setState('in')
          io.disconnect()
        }
      },
      { rootMargin: '0px 0px -12% 0px', threshold: 0.12 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <Tag
      ref={ref as never}
      style={state === 'in' ? { animationDelay: `${delay}ms` } : undefined}
      className={cn(
        className,
        state === 'armed' && 'opacity-0',
        state === 'in' && 'animate-rise',
      )}
    >
      {children}
    </Tag>
  )
}
