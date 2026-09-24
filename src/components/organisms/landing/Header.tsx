import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { Logo } from '@/components/atoms/Logo'
import { Button } from '@/components/atoms/Button'
import { cn } from '@/lib/cn'

const links = [
  { href: '#funcionalidades', label: 'Funcionalidades' },
  { href: '#como-funciona', label: 'Como funciona' },
  { href: '#contato', label: 'Contato' },
]

export function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [aberto, setAberto] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Trava o scroll do corpo enquanto o menu mobile está aberto.
  useEffect(() => {
    document.body.style.overflow = aberto ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [aberto])

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-[30] transition-[background-color,border-color,backdrop-filter] duration-300 ease-out-quint',
        scrolled || aberto
          ? 'border-b border-hair bg-void/85 backdrop-blur-xl'
          : 'border-b border-transparent bg-transparent',
      )}
    >
      <div className="mx-auto flex h-[68px] max-w-[1180px] items-center gap-4 px-5 sm:px-8 xl:max-w-[1400px] 2xl:max-w-[1600px]">
        <a href="#topo" className="shrink-0" aria-label="ArenaFlow, início">
          <Logo />
        </a>

        <nav aria-label="Seções" className="ml-6 hidden items-center gap-7 lg:flex">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="text-[14px] font-medium text-ink-2 transition-colors duration-200 hover:text-ink"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="ml-auto hidden items-center gap-2 sm:flex">
          <Link to="/app">
            <Button variant="quiet" size="sm">
              Entrar
            </Button>
          </Link>
          <a href="#contato">
            <Button size="sm">Agendar demonstração</Button>
          </a>
        </div>

        <button
          onClick={() => setAberto((v) => !v)}
          aria-expanded={aberto}
          aria-label={aberto ? 'Fechar menu' : 'Abrir menu'}
          className="ml-auto cursor-pointer rounded-s p-2 text-ink-2 transition-colors hover:bg-white/6 hover:text-ink sm:hidden"
        >
          {aberto ? (
            <X aria-hidden className="size-5" />
          ) : (
            <Menu aria-hidden className="size-5" />
          )}
        </button>
      </div>

      {/* menu mobile */}
      {aberto && (
        <div className="animate-fade border-t border-hair bg-void/95 px-5 pb-6 backdrop-blur-xl sm:hidden">
          <nav aria-label="Seções" className="flex flex-col py-2">
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={() => setAberto(false)}
                className="border-b border-hair py-3.5 text-[15px] font-medium text-ink-2 transition-colors hover:text-ink"
              >
                {l.label}
              </a>
            ))}
          </nav>
          <div className="mt-4 flex flex-col gap-2">
            <a href="#contato" onClick={() => setAberto(false)}>
              <Button block>Agendar demonstração</Button>
            </a>
            <Link to="/app" onClick={() => setAberto(false)}>
              <Button variant="line" block>
                Entrar no sistema
              </Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}
