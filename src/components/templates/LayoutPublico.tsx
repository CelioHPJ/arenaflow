import { useState } from 'react'
import { Link, Outlet } from 'react-router-dom'
import { CalendarCheck, LogIn, User } from 'lucide-react'
import { Button } from '@/components/atoms/Button'
import { Logo } from '@/components/atoms/Logo'
import { ModalEntrar } from '@/components/organisms/ModalEntrar'
import { useArena } from '@/store/arena'
import { ESTABELECIMENTO } from '@/mock/seed'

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
  const usuario = useArena((s) => s.usuario)
  const [entrando, setEntrando] = useState(false)

  return (
    <div className="min-h-dvh bg-bg">
      <header className="sticky top-0 z-[30] border-b border-hair bg-bg/88 backdrop-blur-xl">
        <div className="mx-auto flex h-[60px] max-w-[1080px] items-center gap-3 px-4 sm:px-6">
          <Logo markClassName="size-7" />
          <span className="hidden truncate text-[13px] text-ink-3 sm:inline">
            {ESTABELECIMENTO.nome} · {ESTABELECIMENTO.cidade}
          </span>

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
        <Outlet />
      </main>

      <ModalEntrar aberto={entrando} aoFechar={() => setEntrando(false)} />
    </div>
  )
}
