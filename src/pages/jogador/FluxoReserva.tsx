import { useEffect, useMemo, useState } from 'react'
import {
  Link,
  Navigate,
  useLocation,
  useNavigate,
  useParams,
} from 'react-router-dom'
import {
  ArrowLeft,
  CalendarDays,
  CalendarX2,
  CheckCircle2,
  ChevronDown,
  Clock,
  MapPin,
} from 'lucide-react'
import { Badge } from '@/components/atoms/Badge'
import { Button } from '@/components/atoms/Button'
import { Modal } from '@/components/molecules/Modal'
import { EstadoVazio } from '@/components/molecules/EstadoVazio'
import { Pills } from '@/components/molecules/Pills'
import { cn } from '@/lib/cn'
import { ModalPix } from '@/components/organisms/ModalPix'
import { SeletorDia } from '@/components/molecules/SeletorDia'
import {
  GradeHorarios,
  LegendaGrade,
} from '@/components/organisms/GradeHorarios'
import { SolicitarFixo } from '@/components/organisms/SolicitarFixo'
import { CompartilharResumoReserva } from '@/components/molecules/CompartilharResumoReserva'
import { ComoChegar } from '@/components/molecules/ComoChegar'
import { mascaraTelefone, money, soDigitos } from '@/lib/format'
import {
  hh,
  hoje,
  iso,
  rotuloDia,
  somaDias,
  deIso,
  DIAS_SEMANA,
} from '@/domain/datas'
import { quadraPorId, slotsDoDia, useArena } from '@/store/arena'
import { toast } from '@/store/toast'
import type { Reserva, Slot } from '@/domain/tipos'

type Etapa = 'confirmar' | 'identificar' | 'pagar' | 'sucesso' | null

interface ErrosIdentificacao {
  nome?: string
  telefone?: string
}

export function FluxoReserva() {
  const { quadraId = '' } = useParams()
  const navegar = useNavigate()
  const local = useLocation()
  // A tela mora tanto no link público `/reservar/:id` quanto na área logada
  // `/app/reservar/:id` — links internos precisam respeitar de onde veio.
  const base = local.pathname.startsWith('/app') ? '/app' : ''

  const estado = useArena((s) => s)
  const usuario = estado.usuario
  const prepararReserva = useArena((s) => s.prepararReserva)
  const pagarReserva = useArena((s) => s.pagarReserva)
  const identificar = useArena((s) => s.identificar)

  const quadra = quadraPorId(estado, quadraId)

  const dias = useMemo(
    () => Array.from({ length: 14 }, (_, i) => iso(somaDias(hoje(), i))),
    [],
  )
  const [dia, setDia] = useState(dias[0])
  const [escolhido, setEscolhido] = useState<Slot | null>(null)
  const [duracao, setDuracao] = useState(1)
  const [etapa, setEtapa] = useState<Etapa>(null)
  const [reserva, setReserva] = useState<Reserva | null>(null)
  const [mostrarPassados, setMostrarPassados] = useState(false)

  /** Máximo de horas seguidas a partir do horário escolhido: para no fim do
   *  expediente ou no primeiro horário que não está mais livre. Limitado a 4h
   *  — depois disso o jogador de verdade prefere fazer uma segunda reserva. */
  const TETO_DURACAO = 4
  function duracaoMaxima(slot: Slot) {
    let n = 0
    for (let h = slot.hora; h <= quadra!.fecha; h++) {
      const s = slots.find((x) => x.hora === h)
      if (!s || s.estado !== 'livre') break
      n++
      if (n === TETO_DURACAO) break
    }
    return n
  }

  /* ---- identificação rápida de quem chega sem sessão ---- */
  const [nomeId, setNomeId] = useState('')
  const [telId, setTelId] = useState('')
  const [errosId, setErrosId] = useState<ErrosIdentificacao>({})
  const [identificando, setIdentificando] = useState(false)

  useEffect(() => {
    if (quadra) document.title = `${quadra.nome} · ArenaFlow`
  }, [quadra])

  const slots = useMemo(
    () => (quadra ? slotsDoDia(estado, quadra.id, dia, usuario?.id) : []),
    [estado, quadra, dia, usuario?.id],
  )

  const livres = slots.filter((s) => s.estado === 'livre').length
  /* Horários que já passaram vêm recolhidos: no celular, eles empurram o que
     ainda dá para reservar para fora da tela. */
  const passados = slots.filter((s) => s.estado === 'passou')
  const restantes = slots.filter((s) => s.estado !== 'passou')

  if (!quadra) return <Navigate to={`${base}/reservar`} replace />
  if (!quadra.ativa) return <Navigate to={`${base}/reservar`} replace />

  function abrirConfirmacao(slot: Slot) {
    setEscolhido(slot)
    setDuracao(1)
    setEtapa('confirmar')
  }

  function finalizarReserva() {
    if (!escolhido || !quadra) return
    const nova = prepararReserva({
      quadraId: quadra.id,
      data: dia,
      hora: escolhido.hora,
      duracao,
    })
    setReserva(nova)
    setEtapa('pagar')
  }

  /** Quem já tem sessão vai direto para o pagamento — igual sempre foi.
   *  Quem chegou pelo link público ainda não tem conta: primeiro se
   *  identifica com nome e WhatsApp, só então a reserva é montada. Em ambos
   *  os casos, nada é gravado antes do "Já paguei". */
  function aoConfirmarHorario() {
    if (!escolhido) return
    if (usuario) finalizarReserva()
    else setEtapa('identificar')
  }

  function validarIdentificacao(): ErrosIdentificacao {
    const e: ErrosIdentificacao = {}
    if (nomeId.trim().length < 3) e.nome = 'Escreva seu nome completo.'
    if (soDigitos(telId).length < 10)
      e.telefone = 'Informe o WhatsApp com DDD, como (31) 9 8765-4321.'
    return e
  }

  async function confirmarIdentificacao() {
    try {
      const e = validarIdentificacao()
      setErrosId(e)
      if (Object.keys(e).length) return

      setIdentificando(true)
      const { usuario: u, novo } = await identificar(nomeId, telId)
      setIdentificando(false)

      const primeiroNome = u.nome.split(' ')[0]
      toast.ok(
        novo
          ? `Prazer, ${primeiroNome}!`
          : `Boa te ver de novo, ${primeiroNome}!`,
        novo
          ? 'Sua conta foi criada na hora. Falta só confirmar o pagamento.'
          : 'Reconhecemos seu WhatsApp. Falta só confirmar o pagamento.',
      )
      finalizarReserva()
    } catch {
      toast.danger(
        'Não foi possível salvar',
        'Confira a conexão e tente novamente.',
      )
    } finally {
      setIdentificando(false)
    }
  }

  async function pagar() {
    if (!reserva) return
    if (!(await pagarReserva(reserva))) {
      setReserva(null)
      setEscolhido(null)
      setEtapa(null)
      toast.warn(
        'Esse horário acabou de ser reservado',
        'Alguém confirmou antes de você. Escolha outro horário na grade.',
      )
      return
    }
    setReserva({ ...reserva, status: 'confirmada' })
    setEtapa('sucesso')
    toast.ok(
      'Reserva confirmada',
      `${quadra?.nome}, ${rotuloDia(dia).toLowerCase()} às ${hh(reserva.hora)}${
        reserva.duracao > 1 ? `–${hh(reserva.hora + reserva.duracao)}` : ''
      }.`,
    )
  }

  /** Sair do pagamento sem pagar: como nada foi gravado, o horário segue livre. */
  function desistirDoPagamento() {
    setReserva(null)
    setEscolhido(null)
    setEtapa(null)
    toast.info(
      'Reserva não concluída',
      'Nada foi reservado — o horário continua livre.',
    )
  }

  function fecharSucesso() {
    setEtapa(null)
    setEscolhido(null)
    setReserva(null)
    navegar('/app/reservas')
  }

  return (
    <>
      <Link
        to={`${base}/reservar`}
        className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-ink-2 transition-colors hover:text-ink"
      >
        <ArrowLeft aria-hidden className="size-4" />
        Todas as quadras
      </Link>

      <header className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="display-sm text-[25px] text-ink sm:text-[29px]">
            {quadra.nome}
          </h1>
          <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13.5px] text-ink-2">
            <span className="inline-flex items-center gap-1.5">
              <MapPin aria-hidden className="size-3.5 text-ink-3" />
              {quadra.descricao}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock aria-hidden className="size-3.5 text-ink-3" />
              {hh(quadra.abre)} às {hh(quadra.fecha + 1)}
            </span>
          </p>
        </div>
        <p className="rounded-m border border-hair bg-surface px-4 py-2.5">
          <span className="num text-[19px] font-extrabold tracking-[-0.035em] text-ink">
            {money(quadra.precoHora)}
          </span>
          <span className="ml-1 text-[13px] text-ink-3">a hora</span>
        </p>
      </header>

      <section className="mt-7">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-[15px] font-bold tracking-[-0.02em] text-ink">
            Escolha o dia
          </h2>
          <span className="text-[12.5px] text-ink-3">próximos 14 dias</span>
        </div>
        <div className="mt-3">
          <SeletorDia dias={dias} valor={dia} aoEscolher={setDia} />
        </div>
      </section>

      <section className="mt-7">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-[15px] font-bold tracking-[-0.02em] text-ink">
            {rotuloDia(dia)}
            <span className="ml-2 font-medium text-ink-3">
              {DIAS_SEMANA[deIso(dia).getDay()]}
            </span>
          </h2>
          {livres > 0 ? (
            <Badge tom="ok">
              {livres} {livres === 1 ? 'horário livre' : 'horários livres'}
            </Badge>
          ) : (
            <Badge tom="aviso">Sem horário livre nesse dia</Badge>
          )}
        </div>

        {passados.length > 0 && (
          <button
            type="button"
            onClick={() => setMostrarPassados((v) => !v)}
            aria-expanded={mostrarPassados}
            className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-s text-[13px] font-medium text-ink-3 transition-colors hover:text-ink-2"
          >
            <ChevronDown
              aria-hidden
              className={cn(
                'size-4 transition-transform duration-200 ease-out-quint',
                mostrarPassados && 'rotate-180',
              )}
            />
            {passados.length}{' '}
            {passados.length === 1
              ? 'horário já passou'
              : 'horários já passaram'}
          </button>
        )}

        {mostrarPassados && passados.length > 0 && (
          <div className="mt-3">
            <GradeHorarios slots={passados} aoEscolher={abrirConfirmacao} />
          </div>
        )}

        {restantes.length === 0 ? (
          <EstadoVazio
            className="mt-4"
            icone={CalendarX2}
            titulo="Esse dia já acabou"
            texto="Todos os horários deste dia já passaram. Escolha outro dia no calendário acima."
          />
        ) : (
          <div className="mt-3">
            <GradeHorarios
              slots={restantes}
              selecionada={escolhido?.hora ?? null}
              aoEscolher={abrirConfirmacao}
            />
          </div>
        )}

        <div className="mt-4">
          <LegendaGrade />
        </div>
      </section>

      {/* Horário fixo pressupõe cliente identificado — quem chegou pelo link
          público ainda não tem sessão nesse ponto do fluxo. */}
      {usuario && <SolicitarFixo quadra={quadra} className="mt-8" />}

      {/* ---------- confirmação ---------- */}
      <Modal
        aberto={etapa === 'confirmar'}
        aoFechar={() => {
          setEtapa(null)
          setEscolhido(null)
        }}
        titulo="Confirmar horário"
        descricao="Confira antes de ir para o pagamento."
        rodape={
          <>
            <Button
              variant="quiet"
              onClick={() => {
                setEtapa(null)
                setEscolhido(null)
              }}
            >
              Voltar
            </Button>
            <Button onClick={aoConfirmarHorario}>
              {usuario ? 'Ir para o pagamento' : 'Continuar'}
            </Button>
          </>
        }
      >
        {escolhido && duracaoMaxima(escolhido) > 1 && (
          <div className="mb-5">
            <p className="text-[13px] font-semibold text-ink-2">
              Quantas horas?
            </p>
            {/* Celular: segmentos de largura igual, com o total de cada opção.
                As pílulas quebravam "4 horas" para uma segunda linha. */}
            <div
              role="radiogroup"
              aria-label="Quantidade de horas"
              className="mt-2 grid gap-2 sm:hidden"
              style={{
                gridTemplateColumns: `repeat(${duracaoMaxima(escolhido)}, minmax(0, 1fr))`,
              }}
            >
              {Array.from(
                { length: duracaoMaxima(escolhido) },
                (_, i) => i + 1,
              ).map((n) => {
                const ativo = n === duracao
                return (
                  <button
                    key={n}
                    type="button"
                    role="radio"
                    aria-checked={ativo}
                    aria-label={`${n === 1 ? '1 hora' : `${n} horas`}, ${money(quadra.precoHora * n)}`}
                    onClick={() => setDuracao(n)}
                    className={cn(
                      'flex min-h-[54px] cursor-pointer flex-col items-center justify-center rounded-m border px-1 transition-colors duration-200 ease-out-quint',
                      ativo
                        ? 'border-brand/70 bg-brand-soft text-brand-ink'
                        : 'border-hair bg-surface-2/60 text-ink-2 active:bg-white/6',
                    )}
                  >
                    <span className="text-[13px] leading-none font-semibold whitespace-nowrap">
                      {n === 1 ? '1 hora' : `${n} horas`}
                    </span>
                    <span
                      className={cn(
                        'num mt-1.5 text-[11.5px] leading-none',
                        ativo ? 'text-brand-ink/80' : 'text-ink-3',
                      )}
                    >
                      {money(quadra.precoHora * n).replace(',00', '')}
                    </span>
                  </button>
                )
              })}
            </div>
            {/* Desktop: as pílulas de sempre, que cabem numa linha. */}
            <div className="hidden sm:contents">
              <Pills
                className="mt-2"
                rotulo="Quantidade de horas"
                valor={`${duracao}`}
                aoEscolher={(v) => setDuracao(Number(v))}
                opcoes={Array.from(
                  { length: duracaoMaxima(escolhido) },
                  (_, i) => i + 1,
                ).map((n) => ({
                  valor: `${n}`,
                  rotulo: n === 1 ? '1 hora' : `${n} horas`,
                }))}
              />
            </div>
          </div>
        )}

        <dl className="grid gap-px overflow-hidden rounded-m border border-hair bg-hair">
          {[
            {
              k: 'Quadra',
              v: `${quadra.nome} · ${quadra.descricao.split(' · ')[0]}`,
            },
            {
              k: 'Dia',
              v: `${rotuloDia(dia)}, ${DIAS_SEMANA[deIso(dia).getDay()]}`,
            },
            {
              k: 'Horário',
              v: escolhido
                ? `${hh(escolhido.hora)} às ${hh(escolhido.hora + duracao)}`
                : '—',
            },
          ].map((linha) => (
            <div
              key={linha.k}
              className="flex items-center justify-between gap-4 bg-surface px-4 py-3"
            >
              <dt className="text-[13px] text-ink-3">{linha.k}</dt>
              <dd className="text-right text-[14px] font-semibold text-ink">
                {linha.v}
              </dd>
            </div>
          ))}
          <div className="flex items-center justify-between gap-4 bg-surface px-4 py-3">
            <dt className="text-[13px] text-ink-3">Valor</dt>
            <dd className="num text-right text-[19px] font-extrabold tracking-[-0.03em] text-ink">
              {money(quadra.precoHora * duracao)}
            </dd>
          </div>
        </dl>

        <p className="mt-4 text-[12.5px] leading-relaxed text-ink-3">
          Cancelamento sem custo até {estado.configuracoes.horasCancelamento}{' '}
          horas antes do jogo.
        </p>
      </Modal>

      {/* ---------- identificação rápida (só quem chegou sem sessão) ---------- */}
      <Modal
        aberto={etapa === 'identificar'}
        aoFechar={() => setEtapa(null)}
        travado={identificando}
        titulo="Falta só um passo"
        descricao="Nome e WhatsApp para reservar no seu nome — sem senha, sem cadastro completo."
        rodape={
          <>
            <Button
              variant="quiet"
              onClick={() => setEtapa(null)}
              disabled={identificando}
            >
              Voltar
            </Button>
            <Button loading={identificando} onClick={confirmarIdentificacao}>
              {identificando ? 'Confirmando…' : 'Continuar para o pagamento'}
            </Button>
          </>
        }
      >
        <div className="grid gap-5">
          <div>
            <label
              htmlFor="id-nome"
              className="block text-[13px] font-semibold text-ink-2"
            >
              Seu nome
            </label>
            <input
              id="id-nome"
              value={nomeId}
              onChange={(e) => {
                setNomeId(e.target.value)
                setErrosId((s) => ({ ...s, nome: undefined }))
              }}
              placeholder="Seu nome completo"
              autoComplete="name"
              aria-invalid={!!errosId.nome}
              className={cn(
                'mt-2 w-full rounded-m border bg-bg px-3.5 py-3 text-[15px] text-ink',
                'placeholder:text-ink-3 transition-[border-color,box-shadow] duration-200',
                'focus:border-brand-hi focus:outline-none focus:ring-3 focus:ring-brand/25',
                errosId.nome ? 'border-danger/70' : 'border-hair',
              )}
            />
            {errosId.nome && (
              <p className="mt-2 text-[12.5px] text-danger-ink">
                {errosId.nome}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="id-whatsapp"
              className="block text-[13px] font-semibold text-ink-2"
            >
              WhatsApp
            </label>
            <input
              id="id-whatsapp"
              value={telId}
              onChange={(e) => {
                setTelId(mascaraTelefone(e.target.value))
                setErrosId((s) => ({ ...s, telefone: undefined }))
              }}
              placeholder="(31) 9 8765-4321"
              inputMode="tel"
              autoComplete="tel"
              aria-invalid={!!errosId.telefone}
              className={cn(
                'mt-2 w-full rounded-m border bg-bg px-3.5 py-3 text-[15px] text-ink',
                'placeholder:text-ink-3 transition-[border-color,box-shadow] duration-200',
                'focus:border-brand-hi focus:outline-none focus:ring-3 focus:ring-brand/25',
                errosId.telefone ? 'border-danger/70' : 'border-hair',
              )}
            />
            {errosId.telefone && (
              <p className="mt-2 text-[12.5px] text-danger-ink">
                {errosId.telefone}
              </p>
            )}
          </div>
        </div>

        <p className="mt-5 text-[12.5px] leading-relaxed text-ink-3">
          Se esse WhatsApp já for cliente da arena, reconhecemos você na hora.
          Se não for, criamos sua conta agora mesmo.
        </p>
      </Modal>

      {/* ---------- pagamento ---------- */}
      <ModalPix
        aberto={etapa === 'pagar'}
        aoFechar={desistirDoPagamento}
        aoConfirmar={pagar}
        titulo="Pagar com PIX"
        resumo={
          escolhido
            ? `${quadra.nome} · ${rotuloDia(dia).toLowerCase()} às ${hh(escolhido.hora)}${
                duracao > 1 ? `–${hh(escolhido.hora + duracao)}` : ''
              }`
            : ''
        }
        valor={reserva?.valor ?? quadra.precoHora}
        referencia={reserva?.id ?? 'reserva'}
      />

      {/* ---------- sucesso ---------- */}
      <Modal
        aberto={etapa === 'sucesso'}
        aoFechar={fecharSucesso}
        titulo="Reserva confirmada"
        descricao="O horário já está no seu nome."
        rodape={
          <>
            <Button
              variant="quiet"
              onClick={() => {
                setEtapa(null)
                setEscolhido(null)
                setReserva(null)
              }}
            >
              Reservar outro horário
            </Button>
            <Button onClick={fecharSucesso}>Ver minhas reservas</Button>
          </>
        }
      >
        <div className="flex flex-col items-center text-center">
          <CheckCircle2
            aria-hidden
            strokeWidth={1.5}
            className="size-12 text-ok"
          />
          <p className="mt-4 text-[15px] leading-relaxed text-ink-2">
            Reserva registrada na demonstração. É só combinar com a turma.
          </p>
        </div>

        <dl className="mt-6 grid gap-px overflow-hidden rounded-m border border-hair bg-hair">
          <div className="flex items-center justify-between gap-4 bg-bg px-4 py-3">
            <dt className="text-[13px] text-ink-3">Quadra</dt>
            <dd className="text-[14px] font-semibold text-ink">
              {quadra.nome}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4 bg-bg px-4 py-3">
            <dt className="text-[13px] text-ink-3">Quando</dt>
            <dd className="text-right text-[14px] font-semibold text-ink">
              {rotuloDia(dia)},{' '}
              {reserva &&
                `${hh(reserva.hora)}${
                  reserva.duracao > 1
                    ? ` às ${hh(reserva.hora + reserva.duracao)}`
                    : ''
                }`}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4 bg-bg px-4 py-3">
            <dt className="text-[13px] text-ink-3">Pago</dt>
            <dd className="num text-[14px] font-semibold text-ok-ink">
              {money(reserva?.valor ?? quadra.precoHora)}
            </dd>
          </div>
        </dl>

        {reserva && (
          <div className="mt-5 flex flex-wrap gap-2">
            <CompartilharResumoReserva
              reserva={reserva}
              quadra={quadra}
              config={estado.configuracoes}
            />
            <ComoChegar config={estado.configuracoes} />
            <p className="w-full text-[12px] leading-relaxed text-ink-3">
              No WhatsApp, escolha o contato ou grupo e confirme o envio.
            </p>
          </div>
        )}

        <p className="mt-4 flex items-start gap-2 text-[12.5px] leading-relaxed text-ink-3">
          <CalendarDays aria-hidden className="mt-px size-4 shrink-0" />
          Joga toda semana no mesmo horário? Peça um horário fixo e não precisa
          reservar de novo.
        </p>
      </Modal>
    </>
  )
}
