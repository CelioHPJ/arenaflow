import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  Check,
  ChevronUp,
  RotateCcw,
  ShieldCheck,
  Volleyball,
  Wrench,
} from 'lucide-react'
import type { Papel } from '@/domain/tipos'
import { cn } from '@/lib/cn'
import { useArena } from '@/store/arena'
import { toast } from '@/store/toast'
import { ADMIN_DEMO, JOGADOR_DEMO } from '@/mock/seed'
import { Modal } from '@/components/molecules/Modal'
import { Button } from '@/components/atoms/Button'

/**
 * Atalho de demonstração: troca o perfil logado sem passar pelo login.
 * Andaime de protótipo — instruções de remoção em `src/dev/flag.ts`.
 */

const perfis = [
  {
    papel: 'jogador' as Papel,
    rotulo: 'Ver como Jogador',
    usuario: JOGADOR_DEMO,
    destino: '/app/reservar',
    icone: Volleyball,
  },
  {
    papel: 'admin' as Papel,
    rotulo: 'Ver como Dono da quadra',
    usuario: ADMIN_DEMO,
    destino: '/app/admin',
    icone: ShieldCheck,
  },
]

export function DevModeSwitcher() {
  const navegar = useNavigate()
  const usuario = useArena((s) => s.usuario)
  const responsavel = useArena((s) => s.configuracoes.responsavel)
  const trocarPerfilDemo = useArena((s) => s.trocarPerfilDemo)
  const restaurarDemo = useArena((s) => s.restaurarDemo)
  const [aberto, setAberto] = useState(false)
  const [pendente, setPendente] = useState<(typeof perfis)[number] | null>(null)
  const [confirmandoRestaurar, setConfirmandoRestaurar] = useState(false)
  const [restaurando, setRestaurando] = useState(false)
  const caixa = useRef<HTMLDivElement>(null)
  const local = useLocation()

  /**
   * Ao SAIR do admin, o papel só troca depois que a rota já mudou de fato.
   * Trocar antes faria o guarda `ExigeAdmin` renderizar uma vez com alguém
   * que não é admin, disparando o aviso de "área restrita" — que numa
   * demonstração parece erro. Inverter a ordem das chamadas não resolve: a
   * navegação do React Router é uma transição, enquanto a store do zustand
   * renderiza na hora e sempre chega primeiro.
   */
  useEffect(() => {
    if (!pendente || local.pathname !== pendente.destino) return
    trocarPerfilDemo(pendente.papel)
    setPendente(null)
  }, [pendente, local.pathname, trocarPerfilDemo])

  // Esc fecha, e clique fora também: o painel não pode ficar preso na tela.
  useEffect(() => {
    if (!aberto) return

    function naTecla(e: KeyboardEvent) {
      if (e.key === 'Escape') setAberto(false)
    }
    function noClique(e: MouseEvent) {
      if (!caixa.current?.contains(e.target as Node)) setAberto(false)
    }

    document.addEventListener('keydown', naTecla)
    document.addEventListener('mousedown', noClique)
    return () => {
      document.removeEventListener('keydown', naTecla)
      document.removeEventListener('mousedown', noClique)
    }
  }, [aberto])

  function trocar(perfil: (typeof perfis)[number]) {
    setAberto(false)

    // Indo PARA o admin dá para trocar na hora: o guarda deixa passar.
    // Saindo do admin, quem aplica a troca é o efeito acima, já na rota nova.
    if (perfil.papel === 'admin' || usuario?.papel !== 'admin') {
      trocarPerfilDemo(perfil.papel)
      navegar(perfil.destino, { replace: true })
    } else {
      navegar(perfil.destino, { replace: true })
      setPendente(perfil)
    }
    toast.info(
      `Agora você é ${perfil.papel === 'admin' ? responsavel : perfil.usuario.nome}`,
      perfil.papel === 'admin'
        ? 'Visão do dono da quadra.'
        : 'Visão de quem reserva horário.',
    )
  }

  return (
    <div
      ref={caixa}
      /* Mesmo respiro do Toaster: no celular a barra de abas do jogador
         empurra o rodapé, e a variável já carrega essa altura.
         No desktop desloca 264px (barra lateral do admin, 248px, + respiro)
         para não cobrir o "Sair do painel" que fica no pé da barra. */
      style={{ bottom: 'var(--toast-offset, 12px)' }}
      className="fixed left-3 z-[35] flex flex-col items-start gap-2 sm:left-5 sm:bottom-5! lg:left-[264px]"
    >
      {/* ---------- menu de perfis ---------- */}
      {aberto && (
        <div
          role="menu"
          aria-label="Trocar de perfil"
          className="animate-rise w-[232px] overflow-hidden rounded-m border border-hair bg-surface/97 shadow-[0_1px_2px_rgba(0,0,0,.4),0_18px_40px_-20px_rgba(0,0,0,.9)] backdrop-blur-sm"
        >
          <p className="border-b border-hair px-3.5 py-2.5 text-[11px] font-semibold tracking-[0.08em] text-ink-3 uppercase">
            Entrar como
          </p>
          <div className="grid gap-px bg-hair">
            {perfis.map((p) => {
              const ativo = usuario?.papel === p.papel
              return (
                <button
                  key={p.papel}
                  role="menuitemradio"
                  aria-checked={ativo}
                  onClick={() => trocar(p)}
                  className={cn(
                    'flex w-full cursor-pointer items-center gap-3 px-3.5 py-3 text-left transition-colors duration-200',
                    ativo
                      ? 'bg-brand-soft text-brand-ink'
                      : 'bg-surface text-ink-2 hover:bg-surface-2 hover:text-ink',
                  )}
                >
                  <p.icone
                    aria-hidden
                    strokeWidth={ativo ? 2.1 : 1.7}
                    className="size-[18px] shrink-0"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13.5px] font-semibold">
                      {p.rotulo}
                    </span>
                    <span
                      className={cn(
                        'block truncate text-[11.5px]',
                        ativo ? 'text-brand-ink/70' : 'text-ink-3',
                      )}
                    >
                      {p.papel === 'admin' ? responsavel : p.usuario.nome}
                    </span>
                  </span>
                  {ativo && <Check aria-hidden className="size-4 shrink-0" />}
                </button>
              )
            })}
          </div>
          <button
            role="menuitem"
            onClick={() => {
              setAberto(false)
              setConfirmandoRestaurar(true)
            }}
            className="flex w-full cursor-pointer items-center gap-3 border-t border-hair bg-surface px-3.5 py-3 text-left text-[13px] font-medium text-ink-2 transition-colors duration-200 hover:bg-surface-2 hover:text-ink"
          >
            <RotateCcw
              aria-hidden
              strokeWidth={1.8}
              className="size-4 shrink-0"
            />
            Restaurar dados de exemplo
          </button>
        </div>
      )}

      {/* ---------- selo sempre visível ---------- */}
      <button
        onClick={() => setAberto((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={aberto}
        aria-label="Demonstração"
        className={cn(
          // No celular, só o ícone: o selo inteiro cobria botões e listas.
          'flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-2 rounded-full border border-dashed p-2.5 sm:py-2 sm:pr-2.5 sm:pl-3',
          'bg-surface/95 backdrop-blur-sm transition-colors duration-200 ease-out-quint',
          aberto
            ? 'border-ink-3 text-ink'
            : 'border-hair-2 text-ink-2 hover:border-ink-3 hover:text-ink',
        )}
      >
        <Wrench
          aria-hidden
          strokeWidth={1.8}
          className="size-[15px] shrink-0"
        />
        <span className="hidden text-[11px] font-bold tracking-[0.09em] uppercase sm:inline">
          Demonstração
        </span>
        <ChevronUp
          aria-hidden
          className={cn(
            'hidden size-3.5 shrink-0 text-ink-3 transition-transform duration-200 ease-out-quint sm:block',
            aberto && 'rotate-180',
          )}
        />
      </button>

      {/* Os dados agora são compartilhados: restaurar apaga para todo mundo. */}
      <Modal
        aberto={confirmandoRestaurar}
        aoFechar={() => setConfirmandoRestaurar(false)}
        travado={restaurando}
        titulo="Restaurar os dados de exemplo?"
        descricao="Apaga as reservas, planos e clientes criados na demonstração e restaura a identidade da arena em todos os aparelhos."
        rodape={
          <>
            <Button
              variant="quiet"
              disabled={restaurando}
              onClick={() => setConfirmandoRestaurar(false)}
            >
              Manter os dados
            </Button>
            <Button
              variant="danger"
              loading={restaurando}
              onClick={async () => {
                setRestaurando(true)
                try {
                  await restaurarDemo()
                  setConfirmandoRestaurar(false)
                  navegar(
                    usuario?.papel === 'admin' ? '/app/admin' : '/app/reservar',
                    { replace: true },
                  )
                  toast.info(
                    'Dados de exemplo restaurados',
                    'Reservas, planos, clientes e identidade voltaram ao início.',
                  )
                } catch {
                  toast.danger(
                    'Não foi possível restaurar',
                    'Confira a conexão com o banco e tente novamente.',
                  )
                } finally {
                  setRestaurando(false)
                }
              }}
            >
              Restaurar
            </Button>
          </>
        }
      />
    </div>
  )
}
