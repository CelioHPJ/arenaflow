import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarSync, Clock3, Hourglass } from 'lucide-react'
import { Badge } from '@/components/atoms/Badge'
import { Button } from '@/components/atoms/Button'
import { Modal } from '@/components/molecules/Modal'
import { cn } from '@/lib/cn'
import { money } from '@/lib/format'
import { DIAS_SEMANA, DIAS_SEMANA_CURTO, hh } from '@/domain/datas'
import type { Quadra } from '@/domain/tipos'
import {
  meuPlano,
  minhaSolicitacao,
  quadraPorId,
  useArena,
} from '@/store/arena'
import { toast } from '@/store/toast'

/**
 * Convite para virar mensalista, a partir da quadra que a pessoa está olhando.
 * Se já existe plano ou pedido em análise, o bloco vira informação em vez de
 * oferecer de novo.
 */
export function SolicitarFixo({
  quadra,
  className,
}: {
  quadra: Quadra
  className?: string
}) {
  const estado = useArena((s) => s)
  const solicitar = useArena((s) => s.solicitarMensalidade)
  const usuario = estado.usuario

  const plano = usuario ? meuPlano(estado, usuario.id) : undefined
  const pedido = usuario ? minhaSolicitacao(estado, usuario.id) : undefined

  const [aberto, setAberto] = useState(false)
  const [diaSemana, setDiaSemana] = useState(2)
  const [hora, setHora] = useState(19)
  const [enviando, setEnviando] = useState(false)

  const horas = useMemo(
    () =>
      Array.from(
        { length: quadra.fecha - quadra.abre + 1 },
        (_, i) => quadra.abre + i,
      ),
    [quadra.abre, quadra.fecha],
  )

  const mensal = quadra.precoHora * 4

  /* ---- já é mensalista ---- */
  if (plano && plano.status !== 'encerrado') {
    const quadraPlano = quadraPorId(estado, plano.quadraId)
    return (
      <section
        className={cn(
          'rounded-l border border-hair bg-surface p-5 sm:p-6',
          className,
        )}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <CalendarSync
              aria-hidden
              strokeWidth={1.6}
              className="mt-0.5 size-5 shrink-0 text-brand-ink"
            />
            <div>
              <h2 className="text-[16px] font-bold tracking-[-0.022em] text-ink">
                Você já tem horário fixo
              </h2>
              <p className="mt-1 text-[13.5px] leading-relaxed text-ink-2">
                {quadraPlano?.nome} · toda {DIAS_SEMANA[plano.diaSemana]} às{' '}
                {hh(plano.hora)}. Esse horário fica reservado sem você precisar
                fazer nada.
              </p>
            </div>
          </div>
          <Link to="/app/perfil">
            <Button variant="line" size="sm">
              Ver meu plano
            </Button>
          </Link>
        </div>
      </section>
    )
  }

  /* ---- pedido em análise ---- */
  if (pedido) {
    const quadraPedido = quadraPorId(estado, pedido.quadraId)
    return (
      <section
        className={cn(
          'rounded-l border border-hair bg-surface p-5 sm:p-6',
          className,
        )}
      >
        <div className="flex items-start gap-3">
          <Hourglass
            aria-hidden
            strokeWidth={1.6}
            className="mt-0.5 size-5 shrink-0 text-warn-ink"
          />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-[16px] font-bold tracking-[-0.022em] text-ink">
                Pedido de horário fixo em análise
              </h2>
              <Badge tom="aviso">Aguardando aprovação</Badge>
            </div>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-2">
              {quadraPedido?.nome} · toda {DIAS_SEMANA[pedido.diaSemana]} às{' '}
              {hh(pedido.hora)}. A arena avalia o pedido. Quando aprovado, seu
              plano aparece no perfil.
            </p>
          </div>
        </div>
      </section>
    )
  }

  /* ---- oferta ---- */
  async function enviar() {
    try {
      setEnviando(true)
      await solicitar({ quadraId: quadra.id, diaSemana, hora })
      setEnviando(false)
      setAberto(false)
      toast.ok(
        'Pedido enviado',
        `A arena vai avaliar seu horário fixo de ${DIAS_SEMANA[diaSemana]} às ${hh(hora)}.`,
      )
    } catch {
      toast.danger(
        'Não foi possível salvar',
        'Confira a conexão e tente novamente.',
      )
    } finally {
      setEnviando(false)
    }
  }

  return (
    <>
      <section
        className={cn(
          'flex flex-wrap items-center justify-between gap-4 rounded-l border border-hair bg-surface p-5 sm:p-6',
          className,
        )}
      >
        <div className="flex items-start gap-3">
          <CalendarSync
            aria-hidden
            strokeWidth={1.6}
            className="mt-0.5 size-5 shrink-0 text-brand-ink"
          />
          <div>
            <h2 className="text-[16px] font-bold tracking-[-0.022em] text-ink">
              Joga sempre no mesmo dia?
            </h2>
            <p className="mt-1 max-w-[56ch] text-[13.5px] leading-relaxed text-ink-2">
              Peça um horário fixo semanal na {quadra.nome} por{' '}
              <span className="num font-semibold text-ink">
                {money(mensal)}
              </span>{' '}
              por mês. O horário deixa de aparecer para os outros e você para de
              disputar a agenda toda semana.
            </p>
          </div>
        </div>
        <Button variant="line" onClick={() => setAberto(true)}>
          Pedir horário fixo
        </Button>
      </section>

      <Modal
        aberto={aberto}
        aoFechar={() => setAberto(false)}
        travado={enviando}
        titulo="Pedir horário fixo"
        descricao={`${quadra.nome} · ${money(mensal)} por mês`}
        rodape={
          <>
            <Button
              variant="quiet"
              onClick={() => setAberto(false)}
              disabled={enviando}
            >
              Cancelar
            </Button>
            <Button loading={enviando} onClick={enviar}>
              {enviando ? 'Enviando…' : 'Enviar pedido'}
            </Button>
          </>
        }
      >
        <fieldset>
          <legend className="text-[13px] font-semibold text-ink-2">
            Dia da semana
          </legend>
          <div role="radiogroup" className="mt-2.5 flex flex-wrap gap-2">
            {DIAS_SEMANA_CURTO.map((rotulo, i) => {
              const ativo = i === diaSemana
              return (
                <button
                  key={rotulo}
                  type="button"
                  role="radio"
                  aria-checked={ativo}
                  aria-label={DIAS_SEMANA[i]}
                  onClick={() => setDiaSemana(i)}
                  className={cn(
                    'min-w-[52px] cursor-pointer rounded-s border px-3 py-2 text-[13px] font-semibold transition-all duration-200 ease-out-quint',
                    ativo
                      ? 'border-brand bg-brand text-white'
                      : 'border-hair text-ink-2 hover:border-hair-2 hover:text-ink',
                  )}
                >
                  {rotulo}
                </button>
              )
            })}
          </div>
        </fieldset>

        <fieldset className="mt-6">
          <legend className="text-[13px] font-semibold text-ink-2">
            Horário
          </legend>
          <div
            role="radiogroup"
            className="mt-2.5 grid grid-cols-[repeat(auto-fill,minmax(76px,1fr))] gap-2"
          >
            {horas.map((h) => {
              const ativo = h === hora
              return (
                <button
                  key={h}
                  type="button"
                  role="radio"
                  aria-checked={ativo}
                  onClick={() => setHora(h)}
                  className={cn(
                    'num cursor-pointer rounded-s border px-2 py-2 text-[13.5px] font-semibold transition-all duration-200 ease-out-quint',
                    ativo
                      ? 'border-brand bg-brand text-white'
                      : 'border-hair text-ink-2 hover:border-hair-2 hover:text-ink',
                  )}
                >
                  {hh(h)}
                </button>
              )
            })}
          </div>
        </fieldset>

        <p className="mt-6 flex items-start gap-2 rounded-m bg-surface-2 p-3 text-[12.5px] leading-relaxed text-ink-2">
          <Clock3 aria-hidden className="mt-px size-4 shrink-0 text-ink-3" />
          Toda {DIAS_SEMANA[diaSemana]} às {hh(hora)}, a partir da aprovação. A
          arena confere a disponibilidade antes de aprovar.
        </p>
      </Modal>
    </>
  )
}
