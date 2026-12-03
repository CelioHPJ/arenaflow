import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CompartilharReserva } from '@/components/organisms/CompartilharReserva'
import {
  ArrowRight,
  CalendarCheck,
  CircleCheckBig,
  TriangleAlert,
  Users,
  Volleyball,
  Wallet,
} from 'lucide-react'
import { Avatar } from '@/components/atoms/Avatar'
import { CabecalhoPagina } from '@/components/organisms/CabecalhoPagina'
import { CardResumo } from '@/components/molecules/CardResumo'
import { Pills } from '@/components/molecules/Pills'
import {
  Donut,
  GraficoArea,
  GraficoBarras,
} from '@/components/organisms/Graficos'
import { money } from '@/lib/format'
import {
  DIAS_SEMANA,
  DIAS_SEMANA_CURTO,
  deIso,
  diasAte,
  hh,
  hoje,
  iso,
  somaDias,
} from '@/domain/datas'
import type { Reserva } from '@/domain/tipos'
import {
  emAtraso,
  metricas,
  quadraPorId,
  reservaVale,
  solicitacoesPendentes,
  useArena,
} from '@/store/arena'
import type { Arena } from '@/store/arena'
import { Painel } from '@/components/molecules/Painel'

type Periodo = 'hoje' | 'semana' | 'mes' | '90d'

const PERIODOS: { valor: Periodo; rotulo: string; dias: number }[] = [
  { valor: 'hoje', rotulo: 'Hoje', dias: 0 },
  { valor: 'semana', rotulo: 'Esta semana', dias: 6 },
  { valor: 'mes', rotulo: 'Este mês', dias: 29 },
  { valor: '90d', rotulo: '90 dias', dias: 89 },
]

const ROTULO_DETALHE: Record<Periodo, string> = {
  hoje: 'pagas hoje',
  semana: 'nos últimos 7 dias',
  mes: 'nos últimos 30 dias',
  '90d': 'nos últimos 90 dias',
}

/** Rótulo curto do eixo Y: "R$ 480", "R$ 2,5 mil". */
function eixoReais(v: number) {
  if (v >= 1000) {
    return `R$ ${(v / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} mil`
  }
  return `R$ ${Math.round(v)}`
}

/** Recebido por dia/semana: conta a data do pagamento (`criadaEm`), não a do
 *  jogo. No "hoje" os blocos seguem a hora da partida, que é o que o dono lê. */
function bucketsFaturamento(
  periodo: Periodo,
  pagas: Pick<Reserva, 'criadaEm' | 'hora' | 'valor'>[],
) {
  if (periodo === 'hoje') {
    const blocos: [number, number][] = [
      [7, 9],
      [10, 12],
      [13, 15],
      [16, 18],
      [19, 21],
      [22, 23],
    ]
    const porHora = blocos.map(([ini, fim]) => ({
      label: hh(ini),
      valor: pagas
        .filter((r) => r.hora >= ini && r.hora <= fim)
        .reduce((t, r) => t + r.valor, 0),
    }))
    const mensalidades = pagas
      .filter((r) => r.hora === -1)
      .reduce((total, r) => total + r.valor, 0)
    return mensalidades
      ? [...porHora, { label: 'Mensal.', valor: mensalidades }]
      : porHora
  }

  if (periodo === 'semana') {
    return Array.from({ length: 7 }, (_, i) => i - 6).map((offset) => {
      const dia = somaDias(hoje(), offset)
      const data = iso(dia)
      return {
        label: DIAS_SEMANA_CURTO[dia.getDay()],
        valor: pagas
          .filter((r) => r.criadaEm === data)
          .reduce((t, r) => t + r.valor, 0),
      }
    })
  }

  const dias = periodo === 'mes' ? 30 : 90
  const tamanhoBucket = periodo === 'mes' ? 7 : 15
  const totalBuckets = Math.ceil(dias / tamanhoBucket)
  const buckets: { label: string; valor: number }[] = []
  for (let b = totalBuckets - 1; b >= 0; b--) {
    const fimOffset = -b * tamanhoBucket
    const inicioOffset = fimOffset - (tamanhoBucket - 1)
    const valor = pagas
      .filter((r) => {
        const offset = diasAte(r.criadaEm)
        return offset >= inicioOffset && offset <= fimOffset
      })
      .reduce((t, r) => t + r.valor, 0)
    buckets.push({ label: `Sem ${totalBuckets - b}`, valor })
  }
  return buckets
}

function useVisaoGeral(estado: Arena, periodo: Periodo) {
  return useMemo(() => {
    const dias = PERIODOS.find((p) => p.valor === periodo)!.dias
    const inicioIso = iso(somaDias(hoje(), -dias))
    const hojeIso = iso(hoje())

    /* O período é o de quando a reserva foi fechada, não o da partida: o PIX
       pago agora para o jogo de sábado já é dinheiro no caixa hoje. */
    const todasNoPeriodo = estado.reservas.filter(
      (r) => r.criadaEm >= inicioIso && r.criadaEm <= hojeIso,
    )
    const validasNoPeriodo = todasNoPeriodo.filter(reservaVale)
    // Mensalista paga pela fatura do mês, não por partida.
    const pagas = validasNoPeriodo.filter(
      (r) => r.origem !== 'mensalista' && r.status !== 'aguardando_pagamento',
    )

    const faturasPagas = estado.mensalistas.flatMap((m) =>
      m.faturas
        .filter(
          (f) =>
            f.status === 'pago' &&
            f.pagoEm &&
            f.pagoEm >= inicioIso &&
            f.pagoEm <= hojeIso,
        )
        .map((f) => ({ criadaEm: f.pagoEm!, hora: -1, valor: f.valor })),
    )
    const receitaReservas = pagas.reduce((total, r) => total + r.valor, 0)
    const receitaMensalidades = faturasPagas.reduce(
      (total, f) => total + f.valor,
      0,
    )

    const ativas = estado.quadras.filter((q) => q.ativa)
    const abre = ativas.length ? Math.min(...ativas.map((q) => q.abre)) : 7
    const fecha = ativas.length ? Math.max(...ativas.map((q) => q.fecha)) : 22

    return {
      faturamento: receitaReservas + receitaMensalidades,
      receitaReservas,
      receitaMensalidades,
      totalReservas: validasNoPeriodo.length,
      grafico: bucketsFaturamento(periodo, [...pagas, ...faturasPagas]),
      porQuadra: ativas.map((q) => ({
        label: q.nome,
        valor: validasNoPeriodo.filter((r) => r.quadraId === q.id).length,
        detalhe: `${validasNoPeriodo.filter((r) => r.quadraId === q.id).length} reservas · ${money(q.precoHora)}/h`,
      })),
      porHora: Array.from({ length: fecha - abre + 1 }, (_, i) => abre + i).map(
        (hora) => {
          const total = validasNoPeriodo.filter((r) => r.hora === hora).length
          return {
            label: `${hora}`,
            valor: total,
            detalhe: `${total} ${total === 1 ? 'reserva' : 'reservas'} às ${hh(hora)}`,
          }
        },
      ),
      status: {
        confirmadas: todasNoPeriodo.filter(
          (r) => r.status === 'confirmada' || r.status === 'realizada',
        ).length,
        pendentes: todasNoPeriodo.filter(
          (r) => r.status === 'aguardando_pagamento',
        ).length,
        canceladas: todasNoPeriodo.filter((r) => r.status === 'cancelada')
          .length,
      },
    }
  }, [estado, periodo])
}

export function Dashboard() {
  const estado = useArena((s) => s)
  const estabelecimento = estado.configuracoes
  const [periodo, setPeriodo] = useState<Periodo>('semana')

  useEffect(() => {
    document.title = 'Painel · ArenaFlow'
  }, [])

  const m = metricas(estado)
  const pendentes = solicitacoesPendentes(estado)
  const atrasados = emAtraso(estado)
  const visao = useVisaoGeral(estado, periodo)
  const receitas = [
    {
      rotulo: 'Reservas avulsas',
      valor: visao.receitaReservas,
      cor: 'var(--color-brand)',
      icone: CalendarCheck,
    },
    {
      rotulo: 'Mensalidades',
      valor: visao.receitaMensalidades,
      cor: 'var(--color-accent)',
      icone: Users,
    },
  ].map((item) => ({
    ...item,
    pct: visao.faturamento ? item.valor / visao.faturamento : 0,
  }))

  const hojeIso = iso(hoje())
  const agora = new Date().getHours()
  const proximas = estado.reservas
    .filter((r) => r.data === hojeIso && r.hora >= agora && reservaVale(r))
    .sort((a, b) => a.hora - b.hora)
    .slice(0, 6)

  const acoes = [
    {
      quantidade: pendentes.length,
      icone: Users,
      texto:
        pendentes.length === 1
          ? 'solicitação de mensalista esperando resposta'
          : 'solicitações de mensalista esperando resposta',
      para: '/app/admin/solicitacoes',
      tom: 'aviso' as const,
    },
    {
      quantidade: atrasados.length,
      icone: TriangleAlert,
      texto:
        atrasados.length === 1
          ? 'mensalista com mensalidade atrasada'
          : 'mensalistas com mensalidade atrasada',
      para: '/app/admin/mensalistas',
      tom: 'atraso' as const,
    },
  ].filter((a) => a.quantidade > 0)

  return (
    <>
      <CabecalhoPagina
        titulo="Painel de controle"
        acao={<CompartilharReserva />}
        subtitulo={
          <>
            {estabelecimento.nome} · {DIAS_SEMANA[deIso(hojeIso).getDay()]},{' '}
            {deIso(hojeIso).getDate()} — um resumo de como a arena está indo.
          </>
        }
      />

      {/* ---------- o que precisa de você agora ---------- */}
      {acoes.length > 0 && (
        <ul className="mt-6 grid gap-2 sm:grid-cols-2">
          {acoes.map((a) => (
            <li key={a.para}>
              <Link
                to={a.para}
                className="group flex items-center gap-3 rounded-m border border-hair bg-surface px-4 py-3 transition-colors duration-200 ease-out-quint hover:border-hair-2 hover:bg-surface-2"
              >
                <span
                  aria-hidden
                  className={
                    a.tom === 'atraso'
                      ? 'grid size-8 shrink-0 place-items-center rounded-full bg-danger-soft text-danger-ink'
                      : 'grid size-8 shrink-0 place-items-center rounded-full bg-warn-soft text-warn-ink'
                  }
                >
                  <a.icone strokeWidth={1.9} className="size-4" />
                </span>
                <p className="min-w-0 flex-1 text-[13.5px] leading-snug text-ink-2">
                  <span className="num font-bold text-ink">{a.quantidade}</span>{' '}
                  {a.texto}
                </p>
                <ArrowRight
                  aria-hidden
                  className="size-4 shrink-0 text-ink-3 transition-transform duration-200 ease-out-quint group-hover:translate-x-0.5 group-hover:text-ink"
                />
              </Link>
            </li>
          ))}
        </ul>
      )}

      {/* ---------- métricas ---------- */}
      <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[15px] font-bold tracking-[-0.02em] text-ink">
          Visão geral
        </h2>
        <Pills
          rotulo="Período da visão geral"
          valor={periodo}
          opcoes={PERIODOS}
          aoEscolher={setPeriodo}
        />
      </div>

      <ul className="mt-4 grid gap-px overflow-hidden rounded-l border border-hair bg-hair sm:grid-cols-2 xl:grid-cols-4">
        <CardResumo
          enfase
          icone={Wallet}
          rotulo="Faturamento bruto"
          valor={money(visao.faturamento)}
          detalhe={ROTULO_DETALHE[periodo]}
        />
        <CardResumo
          icone={CalendarCheck}
          rotulo="Total de reservas"
          valor={`${visao.totalReservas}`}
          detalhe={`${m.ocupacao}% de ocupação no horário nobre`}
          tomDetalhe={m.ocupacao >= 70 ? 'bom' : 'neutro'}
        />
        <CardResumo
          icone={Users}
          rotulo="Total de clientes"
          valor={`${estado.clientes.length}`}
          detalhe={
            atrasados.length > 0
              ? `${atrasados.length} mensalista(s) em atraso`
              : `${m.mensalistas} mensalistas em dia`
          }
          tomDetalhe={atrasados.length > 0 ? 'ruim' : 'bom'}
          tomIcone={atrasados.length > 0 ? 'ruim' : 'neutro'}
        />
        <CardResumo
          icone={Volleyball}
          rotulo="Total de quadras"
          valor={`${estado.quadras.length}`}
          detalhe={`${estado.quadras.filter((q) => q.ativa).length} ativas agora`}
        />
      </ul>

      {/* ---------- receita por forma de pagamento ---------- */}
      <section className="mt-4 rounded-l border border-hair bg-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <div>
            <h2 className="text-[15px] font-bold tracking-[-0.02em] text-ink">
              Receita por origem
            </h2>
            <p className="mt-1 text-[12.5px] text-ink-3">
              Reservas avulsas e mensalidades marcadas como pagas no período.
            </p>
          </div>
          <p className="text-right">
            <span className="block text-[11.5px] font-semibold text-ink-3">
              Total geral
            </span>
            <span className="num block text-[22px] font-extrabold tracking-[-0.04em] text-ink">
              {money(visao.faturamento)}
            </span>
          </p>
        </div>

        <div
          aria-hidden
          className="mt-5 flex h-3 w-full gap-[3px] overflow-hidden rounded-full"
        >
          {receitas.map((f) => (
            <span
              key={f.rotulo}
              style={{ width: `${f.pct * 100}%`, background: f.cor }}
              className="h-full rounded-full"
            />
          ))}
        </div>

        <ul className="mt-5 grid gap-x-6 gap-y-4 sm:grid-cols-2">
          {receitas.map((f) => (
            <li key={f.rotulo} className="min-w-0 max-w-[280px]">
              <div className="flex items-center gap-2">
                <span
                  aria-hidden
                  className="size-2.5 shrink-0 rounded-full"
                  style={{ background: f.cor }}
                />
                <f.icone
                  aria-hidden
                  strokeWidth={1.7}
                  className="size-3.5 shrink-0 text-ink-3"
                />
                <span className="min-w-0 flex-1 truncate text-[13px] text-ink-2">
                  {f.rotulo}
                </span>
                <span className="num shrink-0 text-[13px] font-bold text-ink-2 tabular-nums">
                  {Math.round(f.pct * 100)}%
                </span>
              </div>
              <p className="num mt-1 pl-[26px] text-[16px] font-bold tracking-[-0.025em] text-ink">
                {money(f.valor)}
              </p>
            </li>
          ))}
        </ul>
      </section>

      {/* ---------- desempenho + ocupação ---------- */}
      <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] xl:items-start">
        <Painel
          titulo="Desempenho de faturamento"
          nota={ROTULO_DETALHE[periodo]}
        >
          <GraficoArea
            dados={visao.grafico}
            formatar={money}
            formatarEixo={eixoReais}
          />
        </Painel>

        <Painel titulo="Ocupação por quadra" nota={ROTULO_DETALHE[periodo]}>
          {visao.porQuadra.length === 0 ? (
            <p className="text-[13.5px] text-ink-2">Nenhuma quadra ativa.</p>
          ) : (
            <GraficoBarras
              dados={visao.porQuadra}
              formatar={(v) => `${v}`}
              altura={178}
            />
          )}
        </Painel>
      </div>

      {/* ---------- status + horários de pico ---------- */}
      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <Painel titulo="Status das reservas" nota={ROTULO_DETALHE[periodo]}>
          <Donut
            centroRotulo="reservas"
            segmentos={[
              {
                rotulo: 'Confirmadas',
                valor: visao.status.confirmadas,
                cor: 'var(--color-ok)',
              },
              {
                rotulo: 'Pendentes',
                valor: visao.status.pendentes,
                cor: 'var(--color-warn)',
              },
              {
                rotulo: 'Canceladas',
                valor: visao.status.canceladas,
                cor: 'var(--color-danger)',
              },
            ]}
          />
        </Painel>

        <Painel
          titulo="Mapa de horários de pico"
          nota="reservas por hora do dia"
        >
          <GraficoBarras
            dados={visao.porHora}
            formatar={(v) => `${v}`}
            rotulos="pico"
            altura={162}
          />
        </Painel>
      </div>

      {/* ---------- ainda hoje ---------- */}
      <section className="mt-4 rounded-l border border-hair bg-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2 className="text-[15px] font-bold tracking-[-0.02em] text-ink">
            Ainda hoje na arena
          </h2>
          <Link
            to="/app/admin/agenda"
            className="group inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-ink-2 transition-colors hover:text-ink"
          >
            Ver agenda
            <ArrowRight
              aria-hidden
              className="size-3.5 transition-transform duration-200 ease-out-quint group-hover:translate-x-0.5"
            />
          </Link>
        </div>

        {proximas.length === 0 ? (
          <p className="mt-5 flex items-center gap-2.5 text-[13.5px] text-ink-2">
            <CircleCheckBig
              aria-hidden
              className="size-4 shrink-0 text-ok-ink"
            />
            Não há mais horários marcados para hoje.
          </p>
        ) : (
          <ul className="mt-5 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
            {proximas.map((r) => (
              <li
                key={r.id}
                className="flex items-center gap-3 rounded-m border border-hair px-3.5 py-2.5"
              >
                <Avatar nome={r.jogadorNome} tamanho="sm" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13.5px] font-semibold text-ink">
                    {r.jogadorNome}
                  </span>
                  <span className="block truncate text-[11.5px] text-ink-3">
                    {quadraPorId(estado, r.quadraId)?.nome}
                    {r.origem === 'mensalista' && (
                      <span className="font-semibold text-brand-ink">
                        {' '}
                        · fixo
                      </span>
                    )}
                  </span>
                </span>
                <span className="num shrink-0 text-[14px] font-bold text-ink">
                  {hh(r.hora)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  )
}
