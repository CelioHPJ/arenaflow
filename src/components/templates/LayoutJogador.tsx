import { useEffect } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { CalendarCheck, LogOut, Search, User } from 'lucide-react'
import { IdentidadeArena } from '@/components/molecules/IdentidadeArena'
import { estiloArena } from '@/lib/aparencia'
import { AvisoConexao } from '@/components/organisms/AvisoConexao'
import { Button } from '@/components/atoms/Button'
import { cn } from '@/lib/cn'
import { useArena, minhasReservas } from '@/store/arena'
import { toast } from '@/store/toast'

const abas = [
  { para: '/app/reservar', rotulo: 'Reservar', icone: Search },
  { para: '/app/reservas', rotulo: 'Minhas reservas', icone: CalendarCheck },
  { para: '/app/perfil', rotulo: 'Perfil', icone: User },
]

export function LayoutJogador() {
  const navegar = useNavigate()
  const usuario = useArena((s) => s.usuario)
  const estado = useArena((s) => s)
  const sair = useArena((s) => s.sair)

  const proximas = usuario
    ? minhasReservas(estado, usuario.id).proximas.length
    : 0

  // A barra de abas ocupa o rodapé no celular: os avisos sobem para não sumir.
  useEffect(() => {
    const raiz = document.documentElement
    raiz.style.setProperty('--toast-offset', '86px')
    return () => {
      raiz.style.removeProperty('--toast-offset')
    }
  }, [])

  return (
    <div
      data-arena
      style={estiloArena(estado.configuracoes.aparencia)}
      className="min-h-dvh bg-bg pb-[76px] text-ink md:pb-0"
    >
      <header className="sticky top-0 z-[30] border-b border-hair bg-bg/88 backdrop-blur-xl">
        <div className="mx-auto flex h-[60px] max-w-[1080px] items-center gap-3 px-4 sm:px-6">
          <IdentidadeArena config={estado.configuracoes} compacta />

          {/* No desktop as abas moram no topo; no celular, embaixo. */}
          <nav
            aria-label="Seções"
            className="ml-6 hidden items-center gap-1 md:flex"
          >
            {abas.map((a) => (
              <NavLink
                key={a.para}
                to={a.para}
                className={({ isActive }) =>
                  cn(
                    'rounded-s px-3 py-2 text-[14px] font-medium transition-colors duration-200',
                    isActive
                      ? 'bg-brand-soft text-brand-ink'
                      : 'text-ink-2 hover:bg-white/6 hover:text-ink',
                  )
                }
              >
                {a.rotulo}
                {a.para === '/app/reservas' && proximas > 0 && (
                  <span className="num ml-1.5 text-[12px] opacity-70">
                    {proximas}
                  </span>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <span className="hidden text-right md:block">
              <span className="block text-[13px] leading-tight font-semibold text-ink">
                {usuario?.nome}
              </span>
              <span className="block text-[11.5px] leading-tight text-ink-3">
                {usuario?.telefone}
              </span>
            </span>
            <Button
              variant="quiet"
              size="sm"
              aria-label="Sair da conta"
              icon={<LogOut aria-hidden className="size-4" />}
              onClick={() => {
                sair()
                toast.info('Sessão encerrada', 'Até a próxima partida.')
                navegar('/app', { replace: true })
              }}
            >
              <span className="hidden md:inline">Sair</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1080px] px-4 py-6 sm:px-6 sm:py-8">
        <AvisoConexao />
        <Outlet />
      </main>

      {/* Abas fixas do celular */}
      <nav
        aria-label="Seções"
        className="fixed inset-x-0 bottom-0 z-[30] border-t border-hair bg-bg/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden"
      >
        <ul className="flex">
          {abas.map((a) => (
            <li key={a.para} className="flex-1">
              <NavLink
                to={a.para}
                className={({ isActive }) =>
                  cn(
                    'flex min-h-[68px] flex-col items-center justify-center gap-1 px-1 py-2 transition-colors duration-200',
                    isActive ? 'text-brand-ink' : 'text-ink-3',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <span className="relative">
                      <a.icone
                        aria-hidden
                        strokeWidth={isActive ? 2.2 : 1.7}
                        className="size-[22px]"
                      />
                      {a.para === '/app/reservas' && proximas > 0 && (
                        <span className="num absolute -top-1 -right-2 rounded-full bg-brand px-1.5 text-[10px] font-bold text-white">
                          {proximas}
                        </span>
                      )}
                    </span>
                    <span className="text-[11px] font-semibold">
                      {a.rotulo}
                    </span>
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}
