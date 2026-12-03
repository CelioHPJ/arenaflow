import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  CalendarRange,
  Contact,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Palette,
  Settings,
  Users,
  Volleyball,
  X,
} from 'lucide-react'
import { IdentidadeArena } from '@/components/molecules/IdentidadeArena'
import { estiloArena } from '@/lib/aparencia'
import { AvisoConexao } from '@/components/organisms/AvisoConexao'
import { Button } from '@/components/atoms/Button'
import { cn } from '@/lib/cn'
import { solicitacoesPendentes, useArena } from '@/store/arena'
import { toast } from '@/store/toast'

const secoes = [
  {
    para: '/app/admin',
    rotulo: 'Dashboard',
    icone: LayoutDashboard,
    exata: true,
  },
  { para: '/app/admin/agenda', rotulo: 'Agenda', icone: CalendarRange },
  {
    para: '/app/admin/solicitacoes',
    rotulo: 'Solicitações',
    icone: Inbox,
    contador: true,
  },
  { para: '/app/admin/mensalistas', rotulo: 'Mensalistas', icone: Users },
  { para: '/app/admin/quadras', rotulo: 'Quadras', icone: Volleyball },
  { para: '/app/admin/clientes', rotulo: 'Clientes', icone: Contact },
  { para: '/app/admin/meu-site', rotulo: 'Meu site', icone: Palette },
  {
    para: '/app/admin/configuracoes',
    rotulo: 'Configurações',
    icone: Settings,
  },
]

export function LayoutAdmin() {
  const estabelecimento = useArena((s) => s.configuracoes)
  const navegar = useNavigate()
  const local = useLocation()
  const usuario = useArena((s) => s.usuario)
  const estado = useArena((s) => s)
  const sair = useArena((s) => s.sair)
  const [menuAberto, setMenuAberto] = useState(false)

  const pendentes = solicitacoesPendentes(estado).length

  // Trocar de seção fecha o menu do celular.
  useEffect(() => setMenuAberto(false), [local.pathname])

  useEffect(() => {
    document.body.style.overflow = menuAberto ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [menuAberto])

  function encerrar() {
    sair()
    toast.info('Sessão encerrada', 'Painel fechado com segurança.')
    navegar('/app', { replace: true })
  }

  const navegacao = (
    <nav aria-label="Seções do painel" className="grid gap-1">
      {secoes.map((s) => (
        <NavLink
          key={s.para}
          to={s.para}
          end={s.exata}
          className={({ isActive }) =>
            cn(
              'flex items-center gap-3 rounded-m px-3 py-2.5 text-[14px] font-medium transition-colors duration-200',
              isActive
                ? 'bg-brand-soft text-brand-ink'
                : 'text-ink-2 hover:bg-white/6 hover:text-ink',
            )
          }
        >
          {({ isActive }) => (
            <>
              <s.icone
                aria-hidden
                strokeWidth={isActive ? 2.1 : 1.7}
                className="size-[18px] shrink-0"
              />
              {s.rotulo}
              {s.contador && pendentes > 0 && (
                <span className="num ml-auto rounded-full bg-brand px-2 py-0.5 text-[11px] font-bold text-white">
                  {pendentes}
                </span>
              )}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  )

  const rodapeConta = (
    <div className="border-t border-hair pt-4">
      <p className="px-3 text-[13px] font-semibold text-ink">
        {estabelecimento.responsavel || usuario?.nome}
      </p>
      <p className="px-3 text-[11.5px] text-ink-3">{estabelecimento.nome}</p>
      <Button
        variant="quiet"
        size="sm"
        className="mt-2 w-full justify-start"
        icon={<LogOut aria-hidden className="size-4" />}
        onClick={encerrar}
      >
        Sair do painel
      </Button>
    </div>
  )

  return (
    <div
      data-arena
      style={estiloArena(estabelecimento.aparencia)}
      className="min-h-dvh bg-bg lg:grid lg:grid-cols-[248px_minmax(0,1fr)]"
    >
      {/* ---- barra lateral (desktop) ---- */}
      <aside className="hidden border-r border-hair bg-void lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:p-4">
        <div className="px-2 py-2">
          <IdentidadeArena config={estabelecimento} compacta />
        </div>
        <div className="mt-6 flex-1">{navegacao}</div>
        {rodapeConta}
      </aside>

      {/* ---- topo (celular) ---- */}
      <header className="sticky top-0 z-[30] flex h-[60px] items-center gap-3 border-b border-hair bg-bg/90 px-4 backdrop-blur-xl lg:hidden">
        <IdentidadeArena config={estabelecimento} compacta />
        <button
          onClick={() => setMenuAberto(true)}
          aria-label="Abrir menu do painel"
          aria-expanded={menuAberto}
          className="relative ml-auto cursor-pointer rounded-s p-2 text-ink-2 transition-colors hover:bg-white/6 hover:text-ink"
        >
          <Menu aria-hidden className="size-5" />
          {pendentes > 0 && (
            <span className="absolute top-1 right-1 size-2 rounded-full bg-brand" />
          )}
        </button>
      </header>

      {/* ---- gaveta (celular) ---- */}
      {menuAberto && (
        <div className="fixed inset-0 z-[40] lg:hidden">
          <button
            aria-label="Fechar menu"
            onClick={() => setMenuAberto(false)}
            className="animate-fade absolute inset-0 cursor-default bg-void/75 backdrop-blur-sm"
          />
          <div className="animate-rise absolute inset-y-0 left-0 flex w-[268px] flex-col border-r border-hair bg-void p-4">
            <div className="flex items-center gap-2">
              <IdentidadeArena config={estabelecimento} compacta />
              <button
                onClick={() => setMenuAberto(false)}
                aria-label="Fechar menu"
                className="ml-auto cursor-pointer rounded-s p-2 text-ink-3 transition-colors hover:bg-white/6 hover:text-ink"
              >
                <X aria-hidden className="size-[18px]" />
              </button>
            </div>
            <div className="mt-6 flex-1">{navegacao}</div>
            {rodapeConta}
          </div>
        </div>
      )}

      <main className="min-w-0 px-4 py-6 sm:px-7 sm:py-8">
        <AvisoConexao />
        <Outlet />
      </main>
    </div>
  )
}
