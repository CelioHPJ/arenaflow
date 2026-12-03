import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  CalendarSync,
  LogOut,
  Mail,
  Phone,
  Receipt,
  TriangleAlert,
  User,
} from 'lucide-react'
import { Badge, type Tom } from '@/components/atoms/Badge'
import { Button } from '@/components/atoms/Button'
import { Modal } from '@/components/molecules/Modal'
import { EstadoVazio } from '@/components/molecules/EstadoVazio'
import { ModalPix } from '@/components/organisms/ModalPix'
import { cn } from '@/lib/cn'
import { money } from '@/lib/format'
import { DIAS_SEMANA, hh, mesPorExtensoRef } from '@/domain/datas'
import type { StatusPlano } from '@/domain/tipos'
import { faturaDoMes, meuPlano, quadraPorId, useArena } from '@/store/arena'
import { toast } from '@/store/toast'
import { MenuDiscreto } from '@/components/molecules/MenuDiscreto'
import { LinhaFatura } from '@/components/molecules/LinhaFatura'

const selosPlano: Record<StatusPlano, { tom: Tom; rotulo: string }> = {
  ativo: { tom: 'ok', rotulo: 'Plano ativo' },
  pendente: { tom: 'aviso', rotulo: 'Aguardando aprovação' },
  atrasado: { tom: 'atraso', rotulo: 'Mensalidade atrasada' },
  encerrado: { tom: 'neutro', rotulo: 'Encerrado' },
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
    try {
      if (!plano) return
      setCancelando(true)
      await cancelarPlano(plano.id)
      setCancelando(false)
      setConfirmandoCancelamento(false)
      toast.info(
        'Plano encerrado',
        'Seus horários fixos futuros voltaram para a agenda.',
      )
    } catch {
      toast.danger(
        'Não foi possível salvar',
        'Confira a conexão e tente novamente.',
      )
    } finally {
      setCancelando(false)
    }
  }

  return (
    <>
      <header>
        <h1 className="display-sm text-[26px] text-ink sm:text-[30px]">
          Perfil
        </h1>
        <p className="mt-2 text-[14.5px] text-ink-2">
          Seus dados e o seu plano na {estado.configuracoes.nome}.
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
              {/* Celular: rótulo em cima do valor, para o e-mail caber inteiro.
                  No desktop o `contents` volta às duas colunas. */}
              <div className="min-w-0 flex-1 sm:contents">
                <span className="block text-[12px] text-ink-3 sm:w-[92px] sm:shrink-0 sm:text-[13px]">
                  {d.rotulo}
                </span>
                <span className="block text-[14.5px] font-semibold [overflow-wrap:anywhere] text-ink sm:min-w-0 sm:flex-1 sm:truncate">
                  {d.valor}
                </span>
              </div>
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

              <div className="flex w-full items-center justify-between gap-1 pl-8 sm:w-auto sm:items-start sm:justify-start sm:pl-0">
                <p className="flex items-baseline gap-1.5 sm:block sm:text-right">
                  <span className="num text-[19px] font-extrabold tracking-[-0.035em] text-ink sm:block">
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
                <Button
                  size="sm"
                  className="w-full sm:w-auto"
                  onClick={() => setPagando(true)}
                >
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
              na {quadraPlano?.nome} deixa de ser reservado a partir de agora, e
              qualquer pessoa poderá pegá-lo.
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
