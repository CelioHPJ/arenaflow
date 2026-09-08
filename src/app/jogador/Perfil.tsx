import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  CalendarSync,
  EllipsisVertical,
  LogOut,
  Mail,
  Phone,
  Receipt,
  TriangleAlert,
  User,
} from 'lucide-react'
import { Badge, type Tom } from '@/ui/Badge'
import { Button } from '@/ui/Button'
import { Modal } from '@/ui/Modal'
import { EstadoVazio } from '@/ui/EstadoVazio'
import { ModalPix } from '@/app/jogador/ModalPix'
import { cn } from '@/lib/cn'
import { money } from '@/lib/format'
import { DIAS_SEMANA, hh, mesPorExtensoRef, rotuloDia } from '@/domain/datas'
import type { Fatura, StatusFatura, StatusPlano } from '@/domain/tipos'
import {
  faturaDoMes,
  meuPlano,
  quadraPorId,
  useArena,
} from '@/store/arena'
import { toast } from '@/store/toast'

const selosFatura: Record<StatusFatura, { tom: Tom; rotulo: string }> = {
  pago: { tom: 'ok', rotulo: 'Pago' },
  pendente: { tom: 'aviso', rotulo: 'Em aberto' },
  atrasado: { tom: 'atraso', rotulo: 'Atrasado' },
}

const selosPlano: Record<StatusPlano, { tom: Tom; rotulo: string }> = {
  ativo: { tom: 'ok', rotulo: 'Plano ativo' },
  pendente: { tom: 'aviso', rotulo: 'Aguardando aprovação' },
  atrasado: { tom: 'atraso', rotulo: 'Mensalidade atrasada' },
  encerrado: { tom: 'neutro', rotulo: 'Encerrado' },
}

const LARGURA_MENU = 230

/**
 * Menu de três pontinhos: onde as ações de peso ficam guardadas.
 *
 * Posição fixa de propósito — o cartão do plano tem `overflow-hidden`, e um
 * menu absoluto seria cortado por ele.
 */
function MenuDiscreto({ aoCancelar }: { aoCancelar: () => void }) {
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

/** "hoje" / "ontem" dispensam a preposição; uma data qualquer, não. */
function quando(dataIso: string) {
  const rotulo = rotuloDia(dataIso).toLowerCase()
  return ['hoje', 'ontem', 'amanhã'].includes(rotulo) ? rotulo : `em ${rotulo}`
}

function LinhaFatura({ fatura }: { fatura: Fatura }) {
  const selo = selosFatura[fatura.status]
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-2 bg-surface px-4 py-3.5 sm:px-5">
      <div className="min-w-0 flex-1">
        <p className="text-[14px] font-semibold text-ink">
          {mesPorExtensoRef(fatura.mes)}
        </p>
        <p className="mt-0.5 text-[12px] text-ink-3">
          {fatura.pagoEm ? `Pago ${quando(fatura.pagoEm)}` : 'Ainda não pago'}
        </p>
      </div>
      <p className="num text-[14.5px] font-bold text-ink">{money(fatura.valor)}</p>
      <Badge tom={selo.tom}>{selo.rotulo}</Badge>
    </li>
  )
}

export function Perfil() {
  const navegar = useNavigate()
  const estado = useArena((s) => s)
  const usuario = estado.usuario
  const pagarFatura = useArena((s) => s.pagarFatura)
  const cancelarPlano = useArena((s) => s.cancelarPlano)
  const sair = useArena((s) => s.sair)

  const [pagando, setPagando] = useState(false)
  const [confirmandoCancelamento, setConfirmandoCancelamento] = useState(false)
  const [cancelando, setCancelando] = useState(false)

  useEffect(() => {
    document.title = 'Perfil · ArenaFlow'
  }, [])

  if (!usuario) return null

  const plano = meuPlano(estado, usuario.id)
  const quadraPlano = plano ? quadraPorId(estado, plano.quadraId) : undefined
  const fatura = plano ? faturaDoMes(plano) : undefined
  const emAberto = fatura && fatura.status !== 'pago'

  const situacao: StatusPlano = plano
    ? fatura?.status === 'atrasado'
      ? 'atrasado'
      : plano.status
    : 'encerrado'

  const dados = [
    { icone: User, rotulo: 'Nome', valor: usuario.nome },
    { icone: Phone, rotulo: 'WhatsApp', valor: usuario.telefone },
    { icone: Mail, rotulo: 'E-mail', valor: usuario.email },
  ]

  async function confirmarPagamento() {
    if (!plano || !fatura) return
    await pagarFatura(plano.id, fatura.id)
    setPagando(false)
    toast.ok(
      'Mensalidade paga',
      `${mesPorExtensoRef(fatura.mes)} quitado. Seu horário fixo segue garantido.`,
    )
  }

  async function confirmarCancelamentoPlano() {
    if (!plano) return
    setCancelando(true)
    await cancelarPlano(plano.id)
    setCancelando(false)
    setConfirmandoCancelamento(false)
    toast.info(
      'Plano encerrado',
      'Seus horários fixos futuros voltaram para a agenda.',
    )
  }

  return (
    <>
      <header>
        <h1 className="display-sm text-[26px] text-ink sm:text-[30px]">Perfil</h1>
        <p className="mt-2 text-[14.5px] text-ink-2">
          Seus dados e o seu plano na Arena Vila Nova.
        </p>
      </header>

      {/* ---------------- dados da conta ---------------- */}
      <section className="mt-7">
        <h2 className="text-[13px] font-semibold text-ink-3">Dados da conta</h2>
        <ul className="mt-3 grid gap-px overflow-hidden rounded-l border border-hair bg-hair">
          {dados.map((d) => (
            <li
              key={d.rotulo}
              className="flex items-center gap-3 bg-surface px-4 py-4 sm:px-5"
            >
              <d.icone
                aria-hidden
                strokeWidth={1.6}
                className="size-[18px] shrink-0 text-ink-3"
              />
              <span className="w-[92px] shrink-0 text-[13px] text-ink-3">
                {d.rotulo}
              </span>
              <span className="min-w-0 flex-1 truncate text-[14.5px] font-semibold text-ink">
                {d.valor}
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* ---------------- meu plano ---------------- */}
      <section className="mt-8">
        <h2 className="text-[13px] font-semibold text-ink-3">Meu plano</h2>

        {!plano ? (
          <EstadoVazio
            className="mt-3"
            icone={CalendarSync}
            titulo="Você ainda não tem horário fixo"
            texto="Quem joga toda semana pode pedir um horário fixo e parar de disputar a agenda. O pedido é feito na tela da quadra."
            acao={
              <Link to="/app/reservar">
                <Button variant="line">Escolher uma quadra</Button>
              </Link>
            }
          />
        ) : (
          <div className="mt-3 overflow-hidden rounded-l border border-hair bg-surface">
            <div className="flex flex-wrap items-start justify-between gap-4 p-5">
              <div className="flex items-start gap-3">
                <CalendarSync
                  aria-hidden
                  strokeWidth={1.6}
                  className="mt-0.5 size-5 shrink-0 text-brand-ink"
                />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-[17px] font-bold tracking-[-0.025em] text-ink">
                      {quadraPlano?.nome}
                    </h3>
                    <Badge tom={selosPlano[situacao].tom}>
                      {selosPlano[situacao].rotulo}
                    </Badge>
                  </div>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-2">
                    Toda {DIAS_SEMANA[plano.diaSemana]} às{' '}
                    <span className="num font-semibold text-ink">
                      {hh(plano.hora)}
                    </span>{' '}
                    · mensalista desde{' '}
                    {mesPorExtensoRef(plano.desde.slice(0, 7))}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-1">
                <p className="text-right">
                  <span className="num block text-[19px] font-extrabold tracking-[-0.035em] text-ink">
                    {money(plano.valorMensal)}
                  </span>
                  <span className="text-[12px] text-ink-3">por mês</span>
                </p>
                <MenuDiscreto
                  aoCancelar={() => setConfirmandoCancelamento(true)}
                />
              </div>
            </div>

            {emAberto && (
              <div
                className={cn(
                  'flex flex-wrap items-center justify-between gap-3 border-t px-5 py-4',
                  fatura.status === 'atrasado'
                    ? 'border-danger/25 bg-danger-soft/40'
                    : 'border-hair bg-surface-2',
                )}
              >
                <p className="flex items-start gap-2 text-[13.5px] leading-snug text-ink-2">
                  {fatura.status === 'atrasado' && (
                    <TriangleAlert
                      aria-hidden
                      className="mt-px size-4 shrink-0 text-danger-ink"
                    />
                  )}
                  <span>
                    {mesPorExtensoRef(fatura.mes)} ·{' '}
                    <span className="num font-semibold text-ink">
                      {money(fatura.valor)}
                    </span>{' '}
                    {fatura.status === 'atrasado'
                      ? 'em atraso'
                      : 'em aberto neste mês'}
                  </span>
                </p>
                <Button size="sm" onClick={() => setPagando(true)}>
                  Pagar mensalidade
                </Button>
              </div>
            )}
          </div>
        )}
      </section>

      {/* ---------------- faturas ---------------- */}
      {plano && (
        <section className="mt-8">
          <h2 className="flex items-center gap-2 text-[13px] font-semibold text-ink-3">
            <Receipt aria-hidden className="size-4" />
            Histórico de pagamentos
          </h2>
          <ul className="mt-3 grid gap-px overflow-hidden rounded-l border border-hair bg-hair">
            {[...plano.faturas]
              .sort((a, b) => b.mes.localeCompare(a.mes))
              .map((f) => (
                <LinhaFatura key={f.id} fatura={f} />
              ))}
          </ul>
        </section>
      )}

      {/* ---------------- sair ---------------- */}
      <section className="mt-10 border-t border-hair pt-6">
        <Button
          variant="quiet"
          icon={<LogOut aria-hidden className="size-4" />}
          onClick={() => {
            sair()
            toast.info('Sessão encerrada', 'Até a próxima partida.')
            navegar('/app', { replace: true })
          }}
        >
          Sair da conta
        </Button>
      </section>

      {/* ---------------- pagamento da mensalidade ---------------- */}
      {plano && fatura && (
        <ModalPix
          aberto={pagando}
          aoFechar={() => setPagando(false)}
          aoConfirmar={confirmarPagamento}
          titulo="Pagar mensalidade"
          resumo={`${quadraPlano?.nome} · ${mesPorExtensoRef(fatura.mes)}`}
          valor={fatura.valor}
          referencia={fatura.id}
          rotuloBotao="Já paguei"
          nota="Seu horário fixo continua garantido assim que o pagamento é confirmado."
        />
      )}

      {/* ---------------- cancelar plano ---------------- */}
      <Modal
        aberto={confirmandoCancelamento}
        aoFechar={() => setConfirmandoCancelamento(false)}
        travado={cancelando}
        titulo="Cancelar o plano mensal?"
        descricao="Você perde o horário fixo e ele volta para a agenda pública."
        rodape={
          <>
            <Button
              variant="quiet"
              onClick={() => setConfirmandoCancelamento(false)}
              disabled={cancelando}
            >
              Manter meu plano
            </Button>
            <Button
              variant="danger"
              loading={cancelando}
              onClick={confirmarCancelamentoPlano}
            >
              {cancelando ? 'Cancelando…' : 'Cancelar plano'}
            </Button>
          </>
        }
      >
        {plano && (
          <>
            <p className="text-[14.5px] leading-relaxed text-ink-2">
              Seu horário de{' '}
              <span className="font-semibold text-ink">
                {DIAS_SEMANA[plano.diaSemana]} às {hh(plano.hora)}
              </span>{' '}
              na {quadraPlano?.nome} deixa de ser reservado a partir da próxima
              semana, e qualquer pessoa poderá pegá-lo.
            </p>
            <p className="mt-4 text-[13px] leading-relaxed text-ink-3">
              As partidas já jogadas continuam no seu histórico. Para voltar a
              ser mensalista depois, será preciso um novo pedido e nova
              aprovação da arena.
            </p>
          </>
        )}
      </Modal>
    </>
  )
}
