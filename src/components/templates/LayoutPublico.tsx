import { useState } from 'react'
import { Link, Outlet } from 'react-router-dom'
import { CalendarCheck, LogIn, User } from 'lucide-react'
import { Button } from '@/components/atoms/Button'
import { IdentidadeArena } from '@/components/molecules/IdentidadeArena'
import { estiloArena } from '@/lib/aparencia'
import { Skeleton } from '@/components/atoms/Skeleton'
import { ModalEntrar } from '@/components/organisms/ModalEntrar'
import { AvisoConexao } from '@/components/organisms/AvisoConexao'
import { useArena } from '@/store/arena'

/**
 * Casca de quem chega pelo link público (WhatsApp, Instagram) sem estar
 * logado. Bem mais enxuta que `LayoutJogador`: sem abas, sem "Sair" — só o
 * essencial para não confundir alguém que nunca criou conta.
 *
 * Quem já é cliente entra pelo botão "Entrar" só com o WhatsApp, sem precisar
 * começar uma reserva. Quem não é se identifica no meio do fluxo de reserva.
 * Nos dois casos a pessoa ganha uma sessão de verdade (ver `identificar` e
 * `entrarPorWhatsapp` em `store/arena.ts`) e os atalhos para "Minhas reservas"
 * e "Perfil" aparecem aqui — apontando direto para a área logada em `/app`,
 * sem precisar passar pelo login de novo.
 */
export function LayoutPublico() {
  const estabelecimento = useArena((s) => s.configuracoes)
  const usuario = useArena((s) => s.usuario)
  const carregando = useArena((s) => s.carregando)
  const [entrando, setEntrando] = useState(false)

  return (
    <div
      data-arena
      style={estiloArena(estabelecimento.aparencia)}
      className="min-h-dvh bg-bg text-ink"
    >
      <header className="sticky top-0 z-[30] border-b border-hair bg-bg/88 backdrop-blur-xl">
        <div className="mx-auto flex h-[60px] max-w-[1080px] items-center gap-3 px-4 sm:px-6">
          <Link
            to="/reservar"
            aria-label={`Página da ${estabelecimento.nome}`}
            className="min-w-0 flex-1"
          >
            <IdentidadeArena config={estabelecimento} />
          </Link>

          {!usuario && (
            <Button
              variant="line"
              size="sm"
              className="ml-auto"
              icon={<LogIn aria-hidden className="size-4" />}
              onClick={() => setEntrando(true)}
            >
              Entrar
            </Button>
          )}

          {usuario && (
            <nav
              aria-label="Sua conta"
              className="ml-auto flex items-center gap-1"
            >
              <Link
                to="/app/reservas"
                className="inline-flex items-center gap-1.5 rounded-s px-3 py-2 text-[13.5px] font-medium text-ink-2 transition-colors duration-200 hover:bg-white/6 hover:text-ink"
              >
                <CalendarCheck aria-hidden className="size-4" />
                <span className="hidden sm:inline">Minhas reservas</span>
              </Link>
              <Link
                to="/app/perfil"
                className="inline-flex items-center gap-1.5 rounded-s px-3 py-2 text-[13.5px] font-medium text-ink-2 transition-colors duration-200 hover:bg-white/6 hover:text-ink"
              >
                <User aria-hidden className="size-4" />
                <span className="hidden sm:inline">
                  {usuario.nome.split(' ')[0]}
                </span>
              </Link>
            </nav>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-[1080px] px-4 py-6 sm:px-6 sm:py-8">
        <AvisoConexao />
        {carregando ? (
          <div
            role="status"
            aria-label="Carregando horários"
            className="grid gap-5"
          >
            <span className="sr-only">Carregando quadras e horários…</span>
            <Skeleton className="h-9 w-64 max-w-full" />
            <Skeleton className="h-5 w-48" />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} className="h-72 rounded-l" />
              ))}
            </div>
          </div>
        ) : (
          <Outlet />
        )}
      </main>

      <footer className="mx-auto max-w-[1080px] border-t border-hair px-4 py-6 text-center text-[11px] text-ink-3">
        {estabelecimento.nome} · Reservas com{' '}
        <Link to="/" className="font-semibold hover:text-ink">
          ArenaFlow
        </Link>
      </footer>

      <ModalEntrar aberto={entrando} aoFechar={() => setEntrando(false)} />
    </div>
  )
}
