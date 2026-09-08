import { useId, useState, type ReactNode } from 'react'
import { cn } from '@/lib/cn'

/* ==========================================================================
   Gráficos do painel

   Duas formas, e só duas:
   · área contínua  → qualquer coisa ao longo do tempo
   · barra vertical → qualquer comparação entre categorias

   Regras que valem para as três:
   · o texto é HTML, nunca <text> dentro do SVG — assim os rótulos ficam
     nítidos em qualquer largura, em vez de encolherem junto com o desenho;
   · uma série = sem legenda (o título já diz o que é), várias séries = legenda
     com rótulo direto;
   · valor e rótulo usam sempre tinta de texto; a cor fica só na marca;
   · grade e eixos recuam — a linha de dados é a única coisa em destaque.
   ========================================================================== */

/** Teto "redondo" acima do maior valor: 1, 2, 2,5 ou 5 × 10ⁿ. */
function tetoBonito(max: number) {
  if (max <= 0) return 1
  const expoente = Math.floor(Math.log10(max))
  const base = 10 ** expoente
  const passos = [1, 2, 2.5, 5, 10]
  const passo = passos.find((p) => max / base <= p) ?? 10
  return passo * base
}

function Dica({
  x,
  children,
}: {
  /** Posição horizontal, em % da área de plotagem. */
  x: number
  children: ReactNode
}) {
  return (
    <div
      className={cn(
        'pointer-events-none absolute -top-1 z-10 -translate-y-full',
        x < 18 ? 'translate-x-0' : x > 82 ? '-translate-x-full' : '-translate-x-1/2',
      )}
      style={{ left: `${x}%` }}
    >
      <div className="rounded-s border border-hair-2 bg-surface-2 px-2.5 py-1.5 whitespace-nowrap shadow-[0_12px_28px_-14px_oklch(0_0_0/0.9)]">
        {children}
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------
   Área contínua
   ---------------------------------------------------------------------- */

interface Ponto {
  label: string
  valor: number
}

/**
 * Interpolação cúbica monotônica (Fritsch–Carlson): passa exatamente por cada
 * ponto, curva suave entre eles e — o que importa aqui — nunca ultrapassa o
 * valor dos vizinhos, então a área jamais desce abaixo de zero inventando um
 * faturamento negativo.
 */
function caminhoSuave(pts: { x: number; y: number }[]) {
  const n = pts.length
  if (n === 0) return ''
  if (n === 1) return `M ${pts[0].x} ${pts[0].y}`

  const dx: number[] = []
  const inclinacao: number[] = []
  for (let i = 0; i < n - 1; i++) {
    dx[i] = pts[i + 1].x - pts[i].x
    inclinacao[i] = (pts[i + 1].y - pts[i].y) / dx[i]
  }

  const t: number[] = new Array(n)
  t[0] = inclinacao[0]
  t[n - 1] = inclinacao[n - 2]
  for (let i = 1; i < n - 1; i++) {
    if (inclinacao[i - 1] * inclinacao[i] <= 0) {
      t[i] = 0
    } else {
      const w1 = 2 * dx[i] + dx[i - 1]
      const w2 = dx[i] + 2 * dx[i - 1]
      t[i] = (w1 + w2) / (w1 / inclinacao[i - 1] + w2 / inclinacao[i])
    }
  }

  let d = `M ${pts[0].x} ${pts[0].y}`
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i] / 3
    d +=
      ` C ${pts[i].x + h} ${pts[i].y + t[i] * h}` +
      ` ${pts[i + 1].x - h} ${pts[i + 1].y - t[i + 1] * h}` +
      ` ${pts[i + 1].x} ${pts[i + 1].y}`
  }
  return d
}

/** Fronteiras da faixa sensível de cada ponto: metade do caminho ao vizinho. */
function faixas(n: number) {
  if (n === 1) return [{ inicio: 0, fim: 100 }]
  const centro = (i: number) => (i / (n - 1)) * 100
  return Array.from({ length: n }, (_, i) => {
    const inicio = i === 0 ? 0 : (centro(i - 1) + centro(i)) / 2
    const fim = i === n - 1 ? 100 : (centro(i) + centro(i + 1)) / 2
    return { inicio, fim }
  })
}

export function GraficoArea({
  dados,
  formatar,
  formatarEixo,
  altura = 178,
}: {
  dados: Ponto[]
  formatar: (v: number) => string
  /** Rótulo do eixo Y, quando precisa ser mais curto que o da dica. */
  formatarEixo?: (v: number) => string
  altura?: number
}) {
  const gradiente = useId()
  const [ativo, setAtivo] = useState<number | null>(null)

  const teto = tetoBonito(Math.max(...dados.map((d) => d.valor), 0))
  const marcas = [1, 0.75, 0.5, 0.25, 0]
  const eixoY = formatarEixo ?? formatar

  // Sistema de coordenadas interno; o SVG é esticado sem preservar proporção,
  // e só a espessura do traço é blindada com vector-effect.
  const L = 1000
  const A = 300
  const pts = dados.map((d, i) => ({
    x: dados.length === 1 ? L / 2 : (i / (dados.length - 1)) * L,
    y: A - (d.valor / teto) * A,
  }))
  const linha = caminhoSuave(pts)
  const area = `${linha} L ${pts[pts.length - 1].x} ${A} L ${pts[0].x} ${A} Z`
  const celulas = faixas(dados.length)
  const posicaoX = (i: number) =>
    dados.length === 1 ? 50 : (i / (dados.length - 1)) * 100

  return (
    <figure className="flex gap-3">
      <div
        aria-hidden
        className="num flex shrink-0 flex-col justify-between text-right text-[11px] font-medium text-ink-3"
        style={{ height: altura }}
      >
        {marcas.map((m) => (
          <span key={m} className="-translate-y-1/2 first:translate-y-0 last:-translate-y-full">
            {eixoY(teto * m)}
          </span>
        ))}
      </div>

      <div className="min-w-0 flex-1">
        <div
          className="relative"
          style={{ height: altura }}
          onPointerLeave={() => setAtivo(null)}
        >
          {marcas.map((m) => (
            <span
              key={m}
              aria-hidden
              className={cn(
                'absolute inset-x-0 border-t',
                m === 0 ? 'border-hair-2' : 'border-hair/60',
              )}
              style={{ top: `${(1 - m) * 100}%` }}
            />
          ))}

          <svg
            aria-hidden
            viewBox={`0 0 ${L} ${A}`}
            preserveAspectRatio="none"
            className="absolute inset-0 size-full"
          >
            <defs>
              <linearGradient id={gradiente} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--color-brand)" stopOpacity="0.45" />
                <stop offset="65%" stopColor="var(--color-brand)" stopOpacity="0.12" />
                <stop offset="100%" stopColor="var(--color-brand)" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d={area} fill={`url(#${gradiente})`} />
            <path
              d={linha}
              fill="none"
              stroke="var(--color-brand-hi)"
              strokeWidth="2"
              strokeLinejoin="round"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>

          {ativo !== null && (
            <>
              <span
                aria-hidden
                className="absolute inset-y-0 w-px bg-brand-hi/45"
                style={{ left: `${posicaoX(ativo)}%` }}
              />
              <span
                aria-hidden
                className="absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-brand-hi bg-bg"
                style={{
                  left: `${posicaoX(ativo)}%`,
                  top: `${(1 - dados[ativo].valor / teto) * 100}%`,
                }}
              />
              <Dica x={posicaoX(ativo)}>
                <span className="block text-[11px] font-medium text-ink-3">
                  {dados[ativo].label}
                </span>
                <span className="num block text-[13.5px] font-bold text-ink">
                  {formatar(dados[ativo].valor)}
                </span>
              </Dica>
            </>
          )}

          {dados.map((d, i) => (
            <button
              key={d.label}
              type="button"
              aria-label={`${d.label}: ${formatar(d.valor)}`}
              onPointerEnter={() => setAtivo(i)}
              onFocus={() => setAtivo(i)}
              onBlur={() => setAtivo(null)}
              className="absolute inset-y-0 cursor-default rounded-xs"
              style={{
                left: `${celulas[i].inicio}%`,
                width: `${celulas[i].fim - celulas[i].inicio}%`,
              }}
            />
          ))}
        </div>

        <div aria-hidden className="relative mt-2.5 h-4">
          {dados.map((d, i) => (
            <span
              key={d.label}
              className={cn(
                'absolute text-center text-[11.5px] font-medium transition-colors duration-200',
                ativo === i ? 'text-ink' : 'text-ink-3',
              )}
              style={{
                left: `${celulas[i].inicio}%`,
                width: `${celulas[i].fim - celulas[i].inicio}%`,
              }}
            >
              {d.label}
            </span>
          ))}
        </div>
      </div>
    </figure>
  )
}

/* -------------------------------------------------------------------------
   Barras verticais
   ---------------------------------------------------------------------- */

export function GraficoBarras({
  dados,
  formatar,
  altura = 150,
  rotulos = 'todos',
  larguraMaxBarra = 46,
}: {
  dados: { label: string; valor: number; detalhe?: string }[]
  formatar: (v: number) => string
  altura?: number
  /** `todos` rotula cada barra; `pico` só a maior — para séries longas. */
  rotulos?: 'todos' | 'pico'
  /** Teto de largura da barra: marca fina, nunca bloco de cor. */
  larguraMaxBarra?: number
}) {
  const [ativo, setAtivo] = useState<number | null>(null)
  const maior = Math.max(...dados.map((d) => d.valor), 0)
  const teto = tetoBonito(maior)
  const larguraCelula = 100 / dados.length

  return (
    <figure onPointerLeave={() => setAtivo(null)}>
      <div className="relative flex items-end gap-1.5" style={{ height: altura }}>
        <span
          aria-hidden
          className="absolute inset-x-0 bottom-0 border-t border-hair-2"
        />
        {dados.map((d, i) => {
          const mostraRotulo =
            rotulos === 'todos' || ativo === i || (ativo === null && d.valor === maior)
          return (
            <button
              key={d.label}
              type="button"
              aria-label={`${d.label}: ${formatar(d.valor)}`}
              onPointerEnter={() => setAtivo(i)}
              onFocus={() => setAtivo(i)}
              onBlur={() => setAtivo(null)}
              className="group flex h-full min-w-0 flex-1 cursor-default flex-col items-center justify-end"
            >
              <span
                className={cn(
                  'num block pb-1.5 text-center text-[11.5px] font-bold tabular-nums transition-opacity duration-200',
                  mostraRotulo ? 'text-ink opacity-100' : 'opacity-0',
                )}
              >
                {d.valor > 0 || rotulos === 'todos' ? formatar(d.valor) : ''}
              </span>
              <span
                className={cn(
                  'block w-full rounded-t-[4px] transition-[height,background-color] duration-300 ease-out-quint',
                  ativo === i ? 'bg-brand-hi' : 'bg-brand',
                )}
                style={{
                  maxWidth: larguraMaxBarra,
                  height: `${teto > 0 ? Math.max(d.valor > 0 ? 3 : 0, (d.valor / teto) * 100) : 0}%`,
                }}
              />
            </button>
          )
        })}

        {ativo !== null && dados[ativo].detalhe && (
          <Dica x={larguraCelula * (ativo + 0.5)}>
            <span className="block text-[11px] font-medium text-ink-3">
              {dados[ativo].label}
            </span>
            <span className="block text-[12.5px] font-semibold text-ink">
              {dados[ativo].detalhe}
            </span>
          </Dica>
        )}
      </div>

      <div aria-hidden className="mt-2 flex gap-1.5">
        {dados.map((d, i) => (
          <span
            key={d.label}
            className={cn(
              'min-w-0 flex-1 truncate text-center text-[11.5px] font-medium transition-colors duration-200',
              ativo === i ? 'text-ink' : 'text-ink-3',
            )}
          >
            {d.label}
          </span>
        ))}
      </div>
    </figure>
  )
}

/* -------------------------------------------------------------------------
   Rosca
   ---------------------------------------------------------------------- */

export interface Segmento {
  rotulo: string
  valor: number
  cor: string
}

export function Donut({
  segmentos,
  centroRotulo,
}: {
  segmentos: Segmento[]
  centroRotulo: string
}) {
  const total = segmentos.reduce((t, s) => t + s.valor, 0)
  const visiveis = segmentos.filter((s) => s.valor > 0)
  // 1,2 unidades de vão entre fatias, no mesmo tom da superfície do cartão.
  const vao = visiveis.length > 1 ? 1.2 : 0
  let acumulado = 0

  return (
    <div className="flex flex-wrap items-center gap-x-7 gap-y-5">
      <div className="relative shrink-0">
        <svg viewBox="0 0 42 42" className="size-[136px] -rotate-90" aria-hidden>
          <circle
            cx="21"
            cy="21"
            r="15.915"
            pathLength={100}
            fill="none"
            stroke="var(--color-surface-2)"
            strokeWidth="4.5"
          />
          {total > 0 &&
            visiveis.map((s) => {
              const pct = (s.valor / total) * 100
              const offset = -acumulado
              acumulado += pct
              return (
                <circle
                  key={s.rotulo}
                  cx="21"
                  cy="21"
                  r="15.915"
                  pathLength={100}
                  fill="none"
                  stroke={s.cor}
                  strokeWidth="4.5"
                  strokeDasharray={`${Math.max(0, pct - vao)} ${100 - Math.max(0, pct - vao)}`}
                  strokeDashoffset={offset}
                />
              )
            })}
        </svg>
        <div className="absolute inset-0 grid place-content-center text-center">
          <span className="num block text-[24px] font-extrabold tracking-[-0.04em] text-ink">
            {total}
          </span>
          <span className="mt-0.5 block text-[11px] font-medium text-ink-3">
            {centroRotulo}
          </span>
        </div>
      </div>

      <ul className="grid w-full max-w-[300px] min-w-[170px] flex-1 gap-2.5">
        {segmentos.map((s) => (
          <li key={s.rotulo} className="flex items-center gap-2.5 text-[13px]">
            <span
              aria-hidden
              className="size-2.5 shrink-0 rounded-full"
              style={{ background: s.cor }}
            />
            <span className="min-w-0 flex-1 truncate font-semibold text-ink">
              {s.rotulo}
            </span>
            <span className="num shrink-0 font-semibold text-ink-2 tabular-nums">
              {s.valor}
            </span>
            <span className="num w-[42px] shrink-0 text-right text-ink-3 tabular-nums">
              {total > 0 ? Math.round((s.valor / total) * 100) : 0}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
