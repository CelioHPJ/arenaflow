import { useEffect, useMemo, useState } from 'react'
import {
  CalendarCheck,
  CalendarDays,
  CalendarOff,
  Check,
  ChevronDown,
  CircleSlash2,
  Lock,
  LockOpen,
  Plus,
  Users,
  Volleyball,
  X,
} from 'lucide-react'
import { Avatar } from '@/ui/Avatar'
import { Badge, type Tom } from '@/ui/Badge'
import { Button } from '@/ui/Button'
import { CabecalhoPagina } from '@/ui/CabecalhoPagina'
import { Campo } from '@/ui/Campo'
import { CardResumo } from '@/ui/CardResumo'
import { EstadoVazio } from '@/ui/EstadoVazio'
import { Modal } from '@/ui/Modal'
import { Pills } from '@/ui/Pills'
import { SeletorDia } from '@/app/jogador/componentes/SeletorDia'
import { cn } from '@/lib/cn'
import { money } from '@/lib/format'
import {
  DIAS_SEMANA,
  deIso,
  hh,
  hoje,
  iso,
  jaPassou,
  rotuloDia,
  somaDias,
} from '@/domain/datas'
import type { Quadra, Reserva, StatusReserva } from '@/domain/tipos'
import { quadraPorId, reservaVale, slotsDoDia, useArena } from '@/store/arena'
import type { Arena } from '@/store/arena'
import { toast } from '@/store/toast'

/* ------------------------------------------------------------- vocabulário */

const SELOS: Record<StatusReserva, { tom: Tom; rotulo: string }> = {
  confirmada: { tom: 'ok', rotulo: 'Confirmada' },
  aguardando_pagamento: { tom: 'aviso', rotulo: 'Pendente' },
  realizada: { tom: 'neutro', rotulo: 'Realizada' },
  cancelada: { tom: 'atraso', rotulo: 'Cancelada' },
}

const ORIGEM: Record<Reserva['origem'], string> = {
  app: 'Reservou pelo aplicativo',
  balcao: 'Reserva feita no balcão',
  mensalista: 'Horário fixo de mensalista',
}

const CATEGORIA: Record<Quadra['esporte'], string> = {
  areia: 'Vôlei de areia',
  society: 'Futebol society',
}

type Filtro = 'todas' | StatusReserva

/**
 * O telefone só existe para quem já está no diretório de clientes ou é
 * mensalista. Para o resto mostramos por onde a reserva entrou — é informação
 * real e útil, em vez de um traço vazio embaixo do nome.
 */
function contatoDe(estado: Arena, r: Reserva) {
  const cliente = estado.clientes.find((c) => c.id === r.jogadorId)
  if (cliente?.telefone) return cliente.telefone
  const mensalista = estado.mensalistas.find((m) => m.jogadorId === r.jogadorId)
  if (mensalista?.telefone) return mensalista.telefone
  return ORIGEM[r.origem]
}

/** `r-42` → `#42`; `rm-lx3k-7` → `#LX3K-7`. */
const codigo = (id: string) => `#${id.replace(/^rm?-/, '').toUpperCase()}`

/* ------------------------------------------------------------- ocupação */

interface LinhaOcupacao {
  quadra: Quadra
  estado: 'ocupado' | 'mensalista' | 'bloqueado'
  quem?: string
  motivo?: string
}

interface Hora {
  hora: number
  passou: boolean
  linhas: LinhaOcupacao[]
  livres: Quadra[]
}

function CartaoHora({
  h,
  aoAlugar,
  aoBloquear,
  aoLiberar,
}: {
  h: Hora
  aoAlugar: (hora: number, quadraId: string) => void
  aoBloquear: (hora: number, quadraId: string) => void
  aoLiberar: (hora: number, quadra: Quadra, motivo: string) => void
}) {
  return (
    <li
      className={cn(
        'flex flex-col rounded-m border border-hair bg-bg p-3.5 transition-colors duration-200',
        h.passou && 'opacity-55',
        h.linhas.length > 0 && !h.passou && 'border-hair-2',
      )}
    >
      <div className="flex items-baseline gap-2.5">
        <span className="num text-[16px] font-bold tracking-[-0.03em] text-ink">
          {hh(h.hora)}
        </span>
        {h.passou ? (
          <span className="text-[11.5px] text-ink-3">já passou</span>
        ) : (
          h.linhas.length > 0 && (
            <span className="num text-[11.5px] text-ink-3">
              {h.linhas.length} de {h.linhas.length + h.livres.length} ocupadas
            </span>
          )
        )}
      </div>

      {h.linhas.length > 0 && (
        <ul className="mt-3 grid gap-2.5">
          {h.linhas.map((l) =>
            l.estado === 'bloqueado' ? (
              <li key={l.quadra.id}>
                <button
                  type="button"
                  disabled={h.passou}
                  onClick={() =>
                    aoLiberar(h.hora, l.quadra, l.motivo ?? 'Bloqueado')
                  }
                  className="flex w-full cursor-pointer items-center gap-2.5 rounded-s text-left transition-colors duration-200 hover:bg-white/5 disabled:pointer-events-none"
                >
                  <span
                    aria-hidden
                    className="grid size-9 shrink-0 place-items-center rounded-full border border-dashed border-hair-2 text-ink-3"
                  >
                    <Lock strokeWidth={1.8} className="size-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[13.5px] font-semibold text-ink-2">
                      {l.motivo}
                    </span>
                    <span className="block truncate text-[11.5px] text-ink-3">
                      {l.quadra.nome} · bloqueado
                    </span>
                  </span>
                </button>
              </li>
            ) : (
              <li key={l.quadra.id} className="flex items-center gap-2.5">
                <Avatar nome={l.quem ?? '—'} tamanho="sm" />
                <span className="min-w-0">
                  <span className="block truncate text-[13.5px] font-semibold text-ink">
                    {l.quem}
                  </span>
                  <span className="block truncate text-[11.5px] text-ink-3">
                    {l.quadra.nome}
                    {l.estado === 'mensalista' && (
                      <span className="font-semibold text-brand-ink"> · fixo</span>
                    )}
                  </span>
                </span>
              </li>
            ),
          )}
        </ul>
      )}

      {!h.passou && h.livres.length > 0 && (
        <div
          className={cn(
            'mt-auto flex items-center gap-2',
            h.linhas.length > 0 ? 'border-t border-hair pt-3' : 'pt-3',
          )}
        >
          <span className="num min-w-0 flex-1 truncate text-[13px] text-ink-3">
            {h.linhas.length === 0
              ? 'Livre'
              : `${h.livres.length} ${h.livres.length === 1 ? 'livre' : 'livres'}`}
          </span>
          <button
            type="button"
            aria-label={`Bloquear ${hh(h.hora)}`}
            title="Bloquear horário"
            onClick={() => aoBloquear(h.hora, h.livres[0].id)}
            className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-s text-ink-3 transition-colors duration-200 hover:bg-white/6 hover:text-ink"
          >
            <Lock aria-hidden strokeWidth={1.8} className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => aoAlugar(h.hora, h.livres[0].id)}
            className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1 rounded-s border border-hair px-3 text-[12.5px] font-semibold text-ink-2 transition-colors duration-200 hover:border-hair-2 hover:bg-white/6 hover:text-ink"
          >
            <Plus aria-hidden strokeWidth={2.2} className="size-3.5" />
            Alugar
          </button>
        </div>
      )}
    </li>
  )
}

/* --------------------------------------------------------- escolha de slot */

function EscolhaSlot({
  quadras,
  dia,
  quadraId,
  hora,
  aoTrocarQuadra,
  aoTrocarHora,
  horasDe,
}: {
  quadras: Quadra[]
  dia: string
  quadraId: string
  hora: number | undefined
  aoTrocarQuadra: (id: string) => void
  aoTrocarHora: (h: number) => void
  horasDe: (id: string) => number[]
}) {
  const horas = horasDe(quadraId)

  return (
    <>
      <p className="text-[13px] font-semibold text-ink-2">Quadra</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {quadras.map((q) => (
          <button
            key={q.id}
            type="button"
            aria-pressed={q.id === quadraId}
            onClick={() => aoTrocarQuadra(q.id)}
            className={cn(
              'cursor-pointer rounded-s border px-3 py-2 text-left transition-colors duration-200',
              q.id === quadraId
                ? 'border-brand bg-brand-soft'
                : 'border-hair hover:border-hair-2 hover:bg-white/4',
            )}
          >
            <span
              className={cn(
                'block text-[13px] font-semibold',
                q.id === quadraId ? 'text-brand-ink' : 'text-ink',
              )}
            >
              {q.nome}
            </span>
            <span className="num block text-[11.5px] text-ink-3">
              {money(q.precoHora)}/h
            </span>
          </button>
        ))}
      </div>

      <p className="mt-5 text-[13px] font-semibold text-ink-2">
        Horário livre em {rotuloDia(dia).toLowerCase()}
      </p>
      {horas.length === 0 ? (
        <p className="mt-2 rounded-s bg-warn-soft/50 p-3 text-[12.5px] leading-relaxed text-warn-ink">
          Esta quadra não tem mais horário livre neste dia. Escolha outra quadra
          ou outro dia.
        </p>
      ) : (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {horas.map((x) => (
            <button
              key={x}
              type="button"
              aria-pressed={x === hora}
              onClick={() => aoTrocarHora(x)}
              className={cn(
                'num h-9 cursor-pointer rounded-s border px-3 text-[13px] font-semibold transition-colors duration-200',
                x === hora
                  ? 'border-brand bg-brand text-white'
                  : 'border-hair text-ink-2 hover:border-hair-2 hover:bg-white/6 hover:text-ink',
              )}
            >
              {hh(x)}
            </button>
          ))}
        </div>
      )}
    </>
  )
}

/* ---------------------------------------------------------------- página */

type ModalEstado =
  | { tipo: 'reservar'; quadraId: string; hora?: number }
  | { tipo: 'bloquear'; quadraId: string; hora?: number }
  | { tipo: 'liberar'; bloqueioId: string; quadra: string; hora: number; motivo: string }
  | { tipo: 'cancelar'; reserva: Reserva }
  | null

export function Agenda() {
  const estado = useArena((s) => s)
  const criarReservaManual = useArena((s) => s.criarReservaManual)
  const bloquearHorario = useArena((s) => s.bloquearHorario)
  const liberarBloqueio = useArena((s) => s.liberarBloqueio)
  const confirmarPagamento = useArena((s) => s.confirmarPagamento)
  const cancelarReserva = useArena((s) => s.cancelarReserva)

  const dias = useMemo(
    () => Array.from({ length: 14 }, (_, i) => iso(somaDias(hoje(), i))),
    [],
  )
  const [dia, setDia] = useState(dias[0])
  const [calendario, setCalendario] = useState(false)
  const [mostrarPassadas, setMostrarPassadas] = useState(false)
  const [filtro, setFiltro] = useState<Filtro>('todas')

  const [modal, setModal] = useState<ModalEstado>(null)
  const [horaEscolhida, setHoraEscolhida] = useState<number>()
  const [nome, setNome] = useState('')
  const [motivo, setMotivo] = useState('')
  const [erro, setErro] = useState<string>()
  const [salvando, setSalvando] = useState(false)
  const [confirmandoId, setConfirmandoId] = useState<string>()

  useEffect(() => {
    document.title = 'Agenda · ArenaFlow'
  }, [])

  const ativas = useMemo(
    () => estado.quadras.filter((q) => q.ativa),
    [estado.quadras],
  )

  const { abre, fecha } = useMemo(() => {
    if (ativas.length === 0) return { abre: 7, fecha: 22 }
    return {
      abre: Math.min(...ativas.map((q) => q.abre)),
      fecha: Math.max(...ativas.map((q) => q.fecha)),
    }
  }, [ativas])

  /* Uma linha por hora do dia, já resolvida por quadra. */
  const horas: Hora[] = useMemo(() => {
    const grades = ativas.map((q) => ({
      quadra: q,
      slots: slotsDoDia(estado, q.id, dia),
    }))

    return Array.from({ length: fecha - abre + 1 }, (_, i) => abre + i).map(
      (hora) => {
        const linhas: LinhaOcupacao[] = []
        const livres: Quadra[] = []

        for (const g of grades) {
          const slot = g.slots.find((s) => s.hora === hora)
          if (!slot) continue
          if (slot.estado === 'livre') livres.push(g.quadra)
          else if (slot.estado === 'bloqueado')
            linhas.push({
              quadra: g.quadra,
              estado: 'bloqueado',
              motivo: slot.motivo,
            })
          else if (slot.estado === 'ocupado')
            linhas.push({ quadra: g.quadra, estado: 'ocupado', quem: slot.quem })
          else if (slot.estado === 'mensalista' || slot.estado === 'meu_fixo')
            linhas.push({
              quadra: g.quadra,
              estado: 'mensalista',
              quem: slot.quem,
            })
        }

        return { hora, passou: jaPassou(dia, hora), linhas, livres }
      },
    )
  }, [ativas, estado, dia, abre, fecha])

  const vencidas = horas.filter((h) => h.passou)
  const visiveis = mostrarPassadas ? horas : horas.filter((h) => !h.passou)

  const livresTotal = horas.reduce((t, h) => t + h.livres.length, 0)
  const ocupadosTotal = horas.reduce(
    (t, h) => t + h.linhas.filter((l) => l.estado !== 'bloqueado').length,
    0,
  )
  const fixosTotal = horas.reduce(
    (t, h) => t + h.linhas.filter((l) => l.estado === 'mensalista').length,
    0,
  )
  const bloqueadosTotal = horas.reduce(
    (t, h) => t + h.linhas.filter((l) => l.estado === 'bloqueado').length,
    0,
  )

  /* ---- tabela de gerenciamento: as reservas do dia escolhido ---- */
  const doDia = useMemo(
    () =>
      estado.reservas
        .filter((r) => r.data === dia)
        .sort((a, b) => a.hora - b.hora || a.id.localeCompare(b.id)),
    [estado.reservas, dia],
  )
  const contagem = (s: StatusReserva) => doDia.filter((r) => r.status === s).length
  const listadas = filtro === 'todas' ? doDia : doDia.filter((r) => r.status === filtro)

  const horasLivresDe = (quadraId: string) =>
    slotsDoDia(estado, quadraId, dia)
      .filter((s) => s.estado === 'livre')
      .map((s) => s.hora)

  function fechar() {
    setModal(null)
    setHoraEscolhida(undefined)
    setNome('')
    setMotivo('')
    setErro(undefined)
  }

  function abrirReserva(hora: number | undefined, quadraId: string) {
    setModal({ tipo: 'reservar', quadraId, hora })
    setHoraEscolhida(hora)
    setNome('')
    setErro(undefined)
  }

  function abrirBloqueio(hora: number | undefined, quadraId: string) {
    setModal({ tipo: 'bloquear', quadraId, hora })
    setHoraEscolhida(hora)
    setMotivo('')
  }

  async function salvarReserva() {
    if (modal?.tipo !== 'reservar' || horaEscolhida === undefined) return
    if (nome.trim().length < 3) {
      setErro('Escreva o nome de quem vai jogar.')
      return
    }
    const quadra = quadraPorId(estado, modal.quadraId)!
    setSalvando(true)
    await criarReservaManual({
      quadraId: modal.quadraId,
      data: dia,
      hora: horaEscolhida,
      jogadorNome: nome,
    })
    setSalvando(false)
    toast.ok(
      'Reserva criada',
      `${quadra.nome}, ${rotuloDia(dia).toLowerCase()} às ${hh(horaEscolhida)} para ${nome.trim()}.`,
    )
    fechar()
  }

  async function salvarBloqueio() {
    if (modal?.tipo !== 'bloquear' || horaEscolhida === undefined) return
    setSalvando(true)
    await bloquearHorario({
      quadraId: modal.quadraId,
      data: dia,
      hora: horaEscolhida,
      motivo,
    })
    setSalvando(false)
    toast.ok('Horário bloqueado', 'Ele some da agenda pública até você liberar.')
    fechar()
  }

  async function soltar() {
    if (modal?.tipo !== 'liberar') return
    setSalvando(true)
    await liberarBloqueio(modal.bloqueioId)
    setSalvando(false)
    toast.ok('Horário liberado', 'Já pode ser reservado pelos jogadores.')
    fechar()
  }

  async function confirmar(r: Reserva) {
    setConfirmandoId(r.id)
    await confirmarPagamento(r.id)
    setConfirmandoId(undefined)
    toast.ok('Pagamento confirmado', `A reserva de ${r.jogadorNome} está fechada.`)
  }

  async function cancelar() {
    if (modal?.tipo !== 'cancelar') return
    const r = modal.reserva
    setSalvando(true)
    await cancelarReserva(r.id)
    setSalvando(false)
    toast.info('Reserva cancelada', `O horário de ${r.jogadorNome} voltou para a agenda.`)
    fechar()
  }

  const ehHoje = dia === dias[0]
  const dataLonga = `${rotuloDia(dia)} · ${DIAS_SEMANA[deIso(dia).getDay()]}`

  return (
    <>
      <CabecalhoPagina
        titulo="Agenda"
        subtitulo="A ocupação do dia hora a hora e todas as reservas em uma tabela — confirme, cancele ou alugue no balcão sem sair da tela."
      />

      <ul className="mt-7 grid gap-px overflow-hidden rounded-l border border-hair bg-hair sm:grid-cols-2 xl:grid-cols-4">
        <CardResumo
          enfase
          icone={CalendarCheck}
          rotulo="Horários livres"
          valor={`${livresTotal}`}
          detalhe={`${rotuloDia(dia).toLowerCase()}, no dia inteiro`}
          tomDetalhe={livresTotal > 0 ? 'bom' : 'aviso'}
          tomIcone={livresTotal > 0 ? 'bom' : 'aviso'}
        />
        <CardResumo
          icone={Users}
          rotulo="Ocupados"
          valor={`${ocupadosTotal}`}
          detalhe={
            fixosTotal > 0 ? `${fixosTotal} de horário fixo` : 'nenhum mensalista'
          }
        />
        <CardResumo
          icone={CircleSlash2}
          rotulo="Bloqueados"
          valor={`${bloqueadosTotal}`}
          detalhe="fora da agenda pública"
          tomDetalhe={bloqueadosTotal > 0 ? 'aviso' : 'neutro'}
          tomIcone={bloqueadosTotal > 0 ? 'aviso' : 'neutro'}
        />
        <CardResumo
          icone={Volleyball}
          rotulo="Quadras na grade"
          valor={`${ativas.length}`}
          detalhe={`${hh(abre)} às ${hh(fecha + 1)}`}
        />
      </ul>

      {/* ================= ocupação do dia ================= */}
      <section className="mt-4 rounded-l border border-hair bg-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-[15px] font-bold tracking-[-0.02em] text-ink">
              Ocupação · {dataLonga}
            </h2>
            {ehHoje && (
              <span className="inline-flex items-center gap-2 rounded-full bg-ok-soft px-2.5 py-1 text-[11.5px] font-semibold text-ok-ink">
                <span aria-hidden className="relative flex size-1.5">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-ok opacity-70" />
                  <span className="relative inline-flex size-1.5 rounded-full bg-ok" />
                </span>
                Ao vivo
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-pressed={dia === dias[0]}
              onClick={() => setDia(dias[0])}
              className={cn(
                'h-9 cursor-pointer rounded-s px-3.5 text-[12.5px] font-semibold transition-colors duration-200',
                dia === dias[0]
                  ? 'bg-surface-2 text-ink'
                  : 'text-ink-2 hover:bg-white/6 hover:text-ink',
              )}
            >
              Hoje
            </button>
            <button
              type="button"
              aria-pressed={dia === dias[1]}
              onClick={() => setDia(dias[1])}
              className={cn(
                'h-9 cursor-pointer rounded-s px-3.5 text-[12.5px] font-semibold transition-colors duration-200',
                dia === dias[1]
                  ? 'bg-surface-2 text-ink'
                  : 'text-ink-2 hover:bg-white/6 hover:text-ink',
              )}
            >
              Amanhã
            </button>
            <button
              type="button"
              aria-expanded={calendario}
              aria-label="Escolher outro dia"
              onClick={() => setCalendario((v) => !v)}
              className={cn(
                'grid size-9 cursor-pointer place-items-center rounded-s transition-colors duration-200',
                calendario
                  ? 'bg-surface-2 text-ink'
                  : 'text-ink-2 hover:bg-white/6 hover:text-ink',
              )}
            >
              <CalendarDays aria-hidden className="size-[18px]" />
            </button>
          </div>
        </div>

        {calendario && (
          <div className="animate-fade mt-4">
            <SeletorDia dias={dias} valor={dia} aoEscolher={setDia} />
          </div>
        )}

        {vencidas.length > 0 && (
          <button
            type="button"
            onClick={() => setMostrarPassadas((v) => !v)}
            aria-expanded={mostrarPassadas}
            className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-s text-[12.5px] font-medium text-ink-3 transition-colors hover:text-ink-2"
          >
            <ChevronDown
              aria-hidden
              className={cn(
                'size-4 transition-transform duration-200 ease-out-quint',
                mostrarPassadas && 'rotate-180',
              )}
            />
            {vencidas.length}{' '}
            {vencidas.length === 1 ? 'hora já passou' : 'horas já passaram'}
          </button>
        )}

        {ativas.length === 0 ? (
          <EstadoVazio
            className="mt-5"
            icone={CalendarOff}
            titulo="Nenhuma quadra ativa"
            texto="Todas as quadras estão pausadas. Reative pelo menos uma para que a agenda volte a funcionar."
          />
        ) : visiveis.length === 0 ? (
          <EstadoVazio
            className="mt-5"
            icone={CalendarCheck}
            titulo="O dia acabou"
            texto="Todos os horários de hoje já passaram. Abra o calendário para planejar os próximos dias."
          />
        ) : (
          <ul className="mt-5 grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
            {visiveis.map((h) => (
              <CartaoHora
                key={h.hora}
                h={h}
                aoAlugar={abrirReserva}
                aoBloquear={abrirBloqueio}
                aoLiberar={(hora, quadra, motivoTexto) => {
                  const b = estado.bloqueios.find(
                    (x) => x.quadraId === quadra.id && x.data === dia && x.hora === hora,
                  )
                  if (!b) return
                  setModal({
                    tipo: 'liberar',
                    bloqueioId: b.id,
                    quadra: quadra.nome,
                    hora,
                    motivo: motivoTexto,
                  })
                }}
              />
            ))}
          </ul>
        )}
      </section>

      {/* ================= gerenciamento de reservas ================= */}
      <section className="mt-4 rounded-l border border-hair bg-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
          <h2 className="text-[15px] font-bold tracking-[-0.02em] text-ink">
            Gerenciamento de reservas
            <span className="num ml-2 font-medium text-ink-3">
              {rotuloDia(dia).toLowerCase()}
            </span>
          </h2>
          <Button
            size="sm"
            icon={<Plus aria-hidden strokeWidth={2.2} className="size-4" />}
            onClick={() => abrirReserva(undefined, ativas[0]?.id ?? '')}
            disabled={ativas.length === 0}
          >
            Nova reserva
          </Button>
        </div>

        <Pills
          className="mt-4"
          rotulo="Filtrar reservas por situação"
          valor={filtro}
          aoEscolher={setFiltro}
          opcoes={[
            { valor: 'todas', rotulo: 'Todas', contador: doDia.length },
            {
              valor: 'confirmada',
              rotulo: 'Confirmadas',
              contador: contagem('confirmada'),
            },
            {
              valor: 'aguardando_pagamento',
              rotulo: 'Pendentes',
              contador: contagem('aguardando_pagamento'),
            },
            {
              valor: 'realizada',
              rotulo: 'Realizadas',
              contador: contagem('realizada'),
            },
            {
              valor: 'cancelada',
              rotulo: 'Canceladas',
              contador: contagem('cancelada'),
            },
          ]}
        />

        {listadas.length === 0 ? (
          <EstadoVazio
            className="mt-5"
            icone={CalendarOff}
            titulo="Nenhuma reserva neste filtro"
            texto="Troque a situação nas abas acima ou escolha outro dia no calendário para ver o movimento da arena."
          />
        ) : (
          <div className="mt-5 grid gap-px overflow-hidden rounded-m border border-hair bg-hair">
            <div className="hidden bg-void px-5 py-3 lg:grid lg:grid-cols-[88px_minmax(0,1.5fr)_minmax(0,1.1fr)_minmax(0,0.9fr)_70px_96px_112px_84px] lg:items-center lg:gap-4">
              {[
                'ID',
                'Cliente',
                'Quadra',
                'Data/Hora',
                'Duração',
                'Valor',
                'Status',
                'Ações',
              ].map((c) => (
                <span key={c} className="text-[11.5px] font-semibold text-ink-3">
                  {c}
                </span>
              ))}
            </div>

            {listadas.map((r) => {
              const quadra = quadraPorId(estado, r.quadraId)
              const selo = SELOS[r.status]
              const pendente = r.status === 'aguardando_pagamento'
              const cancelavel =
                reservaVale(r) &&
                r.status !== 'realizada' &&
                !jaPassou(r.data, r.hora)

              return (
                <div
                  key={r.id}
                  className="bg-surface px-4 py-4 transition-colors duration-200 hover:bg-white/[0.025] sm:px-5 lg:grid lg:grid-cols-[88px_minmax(0,1.5fr)_minmax(0,1.1fr)_minmax(0,0.9fr)_70px_96px_112px_84px] lg:items-center lg:gap-4"
                >
                  <span className="num block text-[12px] font-semibold text-ink-3">
                    {codigo(r.id)}
                  </span>

                  <div className="mt-2 flex min-w-0 items-center gap-3 lg:mt-0">
                    <Avatar nome={r.jogadorNome} tamanho="sm" />
                    <span className="min-w-0">
                      <span className="block truncate text-[14px] font-semibold tracking-[-0.015em] text-ink">
                        {r.jogadorNome}
                      </span>
                      <span className="num block truncate text-[12px] text-ink-3">
                        {contatoDe(estado, r)}
                      </span>
                    </span>
                  </div>

                  <div className="mt-2 min-w-0 lg:mt-0">
                    <span className="block truncate text-[13.5px] text-ink-2">
                      {quadra?.nome ?? '—'}
                    </span>
                    <span className="block truncate text-[11.5px] text-ink-3">
                      {quadra ? CATEGORIA[quadra.esporte] : ''}
                    </span>
                  </div>

                  <div className="mt-2 lg:mt-0">
                    <span className="num block text-[13.5px] font-semibold text-ink">
                      {hh(r.hora)}
                      {r.duracao > 1 && ` – ${hh(r.hora + r.duracao)}`}
                    </span>
                    <span className="block text-[11.5px] text-ink-3">
                      {rotuloDia(r.data)}
                    </span>
                  </div>

                  <span className="num mt-2 block text-[13px] text-ink-2 lg:mt-0">
                    {r.duracao}h
                    <span className="lg:hidden"> · duração</span>
                  </span>

                  <span className="num mt-2 block text-[14.5px] font-bold tracking-[-0.02em] text-ink lg:mt-0">
                    {money(r.valor)}
                  </span>

                  <span className="mt-2.5 block lg:mt-0">
                    <Badge tom={selo.tom}>{selo.rotulo}</Badge>
                  </span>

                  <div className="mt-3 flex items-center gap-1.5 lg:mt-0 lg:justify-end">
                    {pendente && (
                      <button
                        type="button"
                        aria-label={`Confirmar pagamento de ${r.jogadorNome}`}
                        title="Confirmar pagamento"
                        disabled={confirmandoId === r.id}
                        onClick={() => confirmar(r)}
                        className="grid size-9 cursor-pointer place-items-center rounded-full border border-hair text-ok-ink transition-colors duration-200 hover:border-ok/60 hover:bg-ok-soft disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        <Check aria-hidden strokeWidth={2.2} className="size-4" />
                      </button>
                    )}
                    {cancelavel && (
                      <button
                        type="button"
                        aria-label={`Cancelar reserva de ${r.jogadorNome}`}
                        title="Cancelar reserva"
                        onClick={() => setModal({ tipo: 'cancelar', reserva: r })}
                        className="grid size-9 cursor-pointer place-items-center rounded-full border border-hair text-danger-ink transition-colors duration-200 hover:border-danger/60 hover:bg-danger-soft"
                      >
                        <X aria-hidden strokeWidth={2.2} className="size-4" />
                      </button>
                    )}
                    {!pendente && !cancelavel && (
                      <span aria-hidden className="text-[13px] text-ink-3 lg:pr-3">
                        —
                      </span>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>

      {/* ---------- reserva no balcão ---------- */}
      <Modal
        aberto={modal?.tipo === 'reservar'}
        aoFechar={fechar}
        travado={salvando}
        titulo="Reserva no balcão"
        descricao={`Alguém ligou ou apareceu na recepção — ${rotuloDia(dia).toLowerCase()}.`}
        rodape={
          <>
            <Button variant="quiet" onClick={fechar} disabled={salvando}>
              Cancelar
            </Button>
            <Button
              loading={salvando}
              disabled={horaEscolhida === undefined}
              onClick={salvarReserva}
            >
              {salvando ? 'Criando…' : 'Criar reserva'}
            </Button>
          </>
        }
      >
        {modal?.tipo === 'reservar' && (
          <>
            <EscolhaSlot
              quadras={ativas}
              dia={dia}
              quadraId={modal.quadraId}
              hora={horaEscolhida}
              horasDe={horasLivresDe}
              aoTrocarQuadra={(id) => {
                setModal({ ...modal, quadraId: id })
                setHoraEscolhida(
                  horasLivresDe(id).includes(horaEscolhida ?? -1)
                    ? horaEscolhida
                    : undefined,
                )
              }}
              aoTrocarHora={setHoraEscolhida}
            />
            <Campo
              className="mt-5"
              rotulo="Nome de quem reservou"
              placeholder="Gustavo Almeida"
              value={nome}
              erro={erro}
              onChange={(e) => {
                setNome(e.target.value)
                setErro(undefined)
              }}
              ajuda="Aparece na agenda para você reconhecer o grupo na hora."
            />
          </>
        )}
      </Modal>

      {/* ---------- bloqueio ---------- */}
      <Modal
        aberto={modal?.tipo === 'bloquear'}
        aoFechar={fechar}
        travado={salvando}
        titulo="Bloquear horário"
        descricao="Manutenção, torneio ou uso pessoal. Para os jogadores, o horário apenas some da agenda."
        rodape={
          <>
            <Button variant="quiet" onClick={fechar} disabled={salvando}>
              Cancelar
            </Button>
            <Button
              loading={salvando}
              disabled={horaEscolhida === undefined}
              onClick={salvarBloqueio}
            >
              {salvando ? 'Bloqueando…' : 'Bloquear'}
            </Button>
          </>
        }
      >
        {modal?.tipo === 'bloquear' && (
          <>
            <EscolhaSlot
              quadras={ativas}
              dia={dia}
              quadraId={modal.quadraId}
              hora={horaEscolhida}
              horasDe={horasLivresDe}
              aoTrocarQuadra={(id) => {
                setModal({ ...modal, quadraId: id })
                setHoraEscolhida(
                  horasLivresDe(id).includes(horaEscolhida ?? -1)
                    ? horaEscolhida
                    : undefined,
                )
              }}
              aoTrocarHora={setHoraEscolhida}
            />
            <Campo
              className="mt-5"
              rotulo="Motivo"
              placeholder="Peneiramento da areia"
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              ajuda="Só você enxerga o motivo."
            />
          </>
        )}
      </Modal>

      {/* ---------- liberar bloqueio ---------- */}
      <Modal
        aberto={modal?.tipo === 'liberar'}
        aoFechar={fechar}
        travado={salvando}
        titulo="Liberar este horário?"
        descricao={
          modal?.tipo === 'liberar'
            ? `${modal.quadra} · ${rotuloDia(dia).toLowerCase()} às ${hh(modal.hora)}`
            : ''
        }
        rodape={
          <>
            <Button variant="quiet" onClick={fechar} disabled={salvando}>
              Manter bloqueado
            </Button>
            <Button
              loading={salvando}
              icon={salvando ? undefined : <LockOpen aria-hidden className="size-4" />}
              onClick={soltar}
            >
              {salvando ? 'Liberando…' : 'Liberar horário'}
            </Button>
          </>
        }
      >
        {modal?.tipo === 'liberar' && (
          <p className="text-[14.5px] leading-relaxed text-ink-2">
            Motivo do bloqueio:{' '}
            <span className="font-semibold text-ink">{modal.motivo}</span>. Ao
            liberar, o horário volta a aparecer para os jogadores imediatamente.
          </p>
        )}
      </Modal>

      {/* ---------- cancelar reserva ---------- */}
      <Modal
        aberto={modal?.tipo === 'cancelar'}
        aoFechar={fechar}
        travado={salvando}
        titulo="Cancelar esta reserva?"
        descricao="O horário volta na hora para a agenda pública."
        rodape={
          <>
            <Button variant="quiet" onClick={fechar} disabled={salvando}>
              Manter reserva
            </Button>
            <Button variant="danger" loading={salvando} onClick={cancelar}>
              {salvando ? 'Cancelando…' : 'Cancelar reserva'}
            </Button>
          </>
        }
      >
        {modal?.tipo === 'cancelar' && (
          <p className="text-[14.5px] leading-relaxed text-ink-2">
            <span className="font-semibold text-ink">
              {modal.reserva.jogadorNome}
            </span>{' '}
            perde {quadraPorId(estado, modal.reserva.quadraId)?.nome} às{' '}
            <span className="num font-semibold text-ink">
              {hh(modal.reserva.hora)}
            </span>{' '}
            de {rotuloDia(modal.reserva.data).toLowerCase()}. Avise a pessoa pelo
            WhatsApp — o sistema não manda aviso sozinho.
          </p>
        )}
      </Modal>
    </>
  )
}
