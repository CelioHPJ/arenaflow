import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarPlus, CalendarSync, History, Info, Ticket } from 'lucide-react'
import { Badge, type Tom } from '@/components/atoms/Badge'
import { Button } from '@/components/atoms/Button'
import { Modal } from '@/components/molecules/Modal'
import { EstadoVazio } from '@/components/molecules/EstadoVazio'
import { cn } from '@/lib/cn'
import { money } from '@/lib/format'
import { DIAS_SEMANA, deIso, hh, horasAte, rotuloDia } from '@/domain/datas'
import type { Reserva, StatusPlano } from '@/domain/tipos'
import {
  faturaDoMes,
  meuPlano,
  minhaSolicitacao,
  minhasReservas,
  podeCancelar,
  quadraPorId,
  useArena,
} from '@/store/arena'
import { toast } from '@/store/toast'
import { LinhaReserva } from '@/components/organisms/LinhaReserva'

const selosPlano: Record<StatusPlano, { tom: Tom; rotulo: string }> = {
  ativo: { tom: 'ok', rotulo: 'Ativo' },
  pendente: { tom: 'aviso', rotulo: 'Aguardando aprovação' },
  atrasado: { tom: 'atraso', rotulo: 'Mensalidade atrasada' },
  encerrado: { tom: 'neutro', rotulo: 'Encerrado' },
}

export function MinhasReservas() {
  const estado = useArena((s) => s)
  const usuario = estado.usuario
  const horasCancelamento = estado.configuracoes.horasCancelamento
  const cancelar = useArena((s) => s.cancelarReserva)

  const [paraCancelar, setParaCancelar] = useState<Reserva | null>(null)
  const [cancelando, setCancelando] = useState(false)

  useEffect(() => {
    document.title = 'Minhas reservas · ArenaFlow'
  }, [])

  if (!usuario) return null

  const { proximas, historico } = minhasReservas(estado, usuario.id)
  const plano = meuPlano(estado, usuario.id)
  const pedido = minhaSolicitacao(estado, usuario.id)
  const quadraPlano = plano ? quadraPorId(estado, plano.quadraId) : undefined
  const fatura = plano ? faturaDoMes(plano) : undefined

  // Atrasado é estado da fatura; o selo mostra o que a pessoa precisa resolver.
  const situacao: StatusPlano = plano
    ? fatura?.status === 'atrasado'
      ? 'atrasado'
      : plano.status
    : 'encerrado'

  async function confirmarCancelamento() {
    try {
      if (!paraCancelar) return
      setCancelando(true)
      await cancelar(paraCancelar.id)
      setCancelando(false)
      setParaCancelar(null)
      toast.ok(
        'Reserva cancelada',
        'O horário voltou para a agenda. Nenhum valor real foi movimentado.',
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
          Minhas reservas
        </h1>
        <p className="mt-2 text-[14.5px] text-ink-2">
          Cancelamento sem custo até {horasCancelamento} horas antes do jogo.
        </p>
      </header>

      {/* ---------------- plano de mensalista ---------------- */}
      {(plano || pedido) && (
        <section className="mt-7">
          <h2 className="text-[13px] font-semibold text-ink-3">Meu plano</h2>
          <div className="mt-3 overflow-hidden rounded-l border border-brand/35 bg-brand-soft/45">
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
                      {plano
                        ? `${quadraPlano?.nome} · toda ${DIAS_SEMANA[plano.diaSemana]}`
                        : 'Pedido de horário fixo'}
                    </h3>
                    <Badge tom={plano ? selosPlano[situacao].tom : 'aviso'}>
                      {plano
                        ? selosPlano[situacao].rotulo
                        : 'Aguardando aprovação'}
                    </Badge>
                  </div>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-2">
                    {plano ? (
                      <>
                        Seu horário fixo é às{' '}
                        <span className="num font-semibold text-ink">
                          {hh(plano.hora)}
                        </span>
                        , já reservado toda semana.{' '}
                        {situacao === 'atrasado'
                          ? 'A mensalidade deste mês está em atraso.'
                          : 'Você não precisa fazer nada.'}
                      </>
                    ) : (
                      <>
                        {quadraPorId(estado, pedido!.quadraId)?.nome} · toda{' '}
                        {DIAS_SEMANA[pedido!.diaSemana]} às {hh(pedido!.hora)}.
                        A arena responde em até um dia útil.
                      </>
                    )}
                  </p>
                </div>
              </div>

              {plano && (
                <p className="flex items-baseline gap-1.5 pl-8 sm:block sm:pl-0 sm:text-right">
                  <span className="num text-[19px] font-extrabold tracking-[-0.035em] text-ink sm:block">
                    {money(plano.valorMensal)}
                  </span>
                  <span className="text-[12px] text-ink-3">por mês</span>
                </p>
              )}
            </div>

            {plano && (
              <p className="flex items-start gap-2 border-t border-brand/25 px-5 py-3 text-[12.5px] leading-relaxed text-ink-2">
                <Info
                  aria-hidden
                  className="mt-px size-4 shrink-0 text-ink-3"
                />
                {/* No celular o texto corre junto com o link; no desktop o
                    `contents` devolve a composição de antes. */}
                <span className="sm:contents">
                  Pagamento da mensalidade e cancelamento do plano ficam no{' '}
                  <Link
                    to="/app/perfil"
                    className="font-semibold text-brand-ink underline underline-offset-2 hover:text-accent"
                  >
                    seu perfil
                  </Link>
                  {'.'}
                </span>
              </p>
            )}
          </div>
        </section>
      )}

      {/* ---------------- próximas ---------------- */}
      <section className="mt-8">
        <h2 className="text-[13px] font-semibold text-ink-3">
          Próximas partidas
        </h2>

        {proximas.length === 0 ? (
          <EstadoVazio
            className="mt-3"
            icone={Ticket}
            titulo="Nenhuma partida marcada"
            texto="Quando você reservar um horário, ele aparece aqui com o valor e a opção de cancelar."
            acao={
              <Link to="/app/reservar">
                <Button icon={<CalendarPlus aria-hidden className="size-4" />}>
                  Reservar um horário
                </Button>
              </Link>
            }
          />
        ) : (
          <ul className="mt-3 grid gap-px overflow-hidden rounded-l border border-hair bg-hair">
            {proximas.map((r) => {
              const cancelavel = podeCancelar(r, horasCancelamento)
              const faltam = Math.max(0, Math.floor(horasAte(r.data, r.hora)))
              return (
                <LinhaReserva
                  key={r.id}
                  reserva={r}
                  acao={
                    cancelavel ? (
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => setParaCancelar(r)}
                      >
                        Cancelar
                      </Button>
                    ) : (
                      <span
                        className="text-[12px] text-ink-3"
                        title={`Faltam ${faltam}h para o jogo`}
                      >
                        Prazo de cancelamento encerrado
                      </span>
                    )
                  }
                />
              )
            })}
          </ul>
        )}
      </section>

      {/* ---------------- histórico ---------------- */}
      <section className="mt-8">
        <h2 className="text-[13px] font-semibold text-ink-3">Histórico</h2>

        {historico.length === 0 ? (
          <EstadoVazio
            className="mt-3"
            icone={History}
            titulo="Ainda sem partidas jogadas"
            texto="Depois do primeiro jogo, o histórico fica guardado aqui para consulta."
          />
        ) : (
          <ul className="mt-3 grid gap-px overflow-hidden rounded-l border border-hair bg-hair">
            {historico.slice(0, 10).map((r) => (
              <LinhaReserva
                key={r.id}
                reserva={r}
                esmaecida
                acao={
                  // No celular o selo "Cancelada" ao lado da quadra já diz isso.
                  <span
                    className={cn(
                      'text-[12px] text-ink-3',
                      r.status === 'cancelada' && 'hidden sm:inline',
                    )}
                  >
                    {r.status === 'cancelada' ? 'Cancelada' : 'Realizada'}
                  </span>
                }
              />
            ))}
          </ul>
        )}
        {historico.length > 10 && (
          <p className="mt-3 text-[12.5px] text-ink-3">
            Mostrando as 10 partidas mais recentes de {historico.length}.
          </p>
        )}
      </section>

      {/* ---------------- confirmação de cancelamento ---------------- */}
      <Modal
        aberto={!!paraCancelar}
        aoFechar={() => setParaCancelar(null)}
        travado={cancelando}
        titulo="Cancelar esta reserva?"
        descricao="O horário volta a ficar disponível para outras pessoas."
        rodape={
          <>
            <Button
              variant="quiet"
              onClick={() => setParaCancelar(null)}
              disabled={cancelando}
            >
              Manter reserva
            </Button>
            <Button
              variant="danger"
              loading={cancelando}
              onClick={confirmarCancelamento}
            >
              {cancelando ? 'Cancelando…' : 'Cancelar reserva'}
            </Button>
          </>
        }
      >
        {paraCancelar && (
          <>
            <dl className="grid gap-px overflow-hidden rounded-m border border-hair bg-hair">
              <div className="flex items-center justify-between gap-4 bg-bg px-4 py-3">
                <dt className="text-[13px] text-ink-3">Quadra</dt>
                <dd className="text-[14px] font-semibold text-ink">
                  {quadraPorId(estado, paraCancelar.quadraId)?.nome}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 bg-bg px-4 py-3">
                <dt className="text-[13px] text-ink-3">Quando</dt>
                <dd className="text-right text-[14px] font-semibold text-ink">
                  {rotuloDia(paraCancelar.data)},{' '}
                  {DIAS_SEMANA[deIso(paraCancelar.data).getDay()]} às{' '}
                  {hh(paraCancelar.hora)}
                  {paraCancelar.duracao > 1 &&
                    ` – ${hh(paraCancelar.hora + paraCancelar.duracao)}`}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 bg-bg px-4 py-3">
                <dt className="text-[13px] text-ink-3">Valor da reserva</dt>
                <dd className="num text-[14px] font-semibold text-ok-ink">
                  {money(paraCancelar.valor)}
                </dd>
              </div>
            </dl>
            <p className="mt-4 text-[12.5px] leading-relaxed text-ink-3">
              Dentro do prazo de cancelamento, até {horasCancelamento} horas
              antes do jogo, o cancelamento é permitido. Na demonstração, não há
              cobrança nem estorno real.
            </p>
          </>
        )}
      </Modal>
    </>
  )
}
