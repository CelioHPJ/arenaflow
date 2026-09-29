import type { CSSProperties, ReactNode } from 'react'
import { CalendarCheck, MousePointerClick, QrCode } from 'lucide-react'
import { PhoneMockup } from '@/components/organisms/landing/PhoneMockup'
import { cn } from '@/lib/cn'

/* ---------------------------------------------------------------------------
   Coluna direita da hero: os dois lados do produto na mesma cena. Na frente,
   o jogador reservando no celular; atrás, o painel do dono recebendo o
   resultado. Tudo decorativo e fictício — a leitura para leitor de tela é o
   rótulo único do contêiner.

   Camadas (de trás para frente): luz da marca → painel → celular → avisos.
   A entrada é escalonada nessa mesma ordem, depois do texto da esquerda.
   -------------------------------------------------------------------------- */

const atraso = (ms: number): CSSProperties => ({ animationDelay: `${ms}ms` })

export function HeroVitrine() {
  return (
    <div
      role="img"
      aria-label="O jogador reserva e paga no PIX pelo celular; no mesmo instante, o painel do dono mostra o faturamento e a ocupação do dia."
      className="relative mx-auto h-[500px] w-full max-w-[380px] md:h-[600px] md:max-w-[680px] lg:h-[640px] lg:max-w-none xl:h-[680px]"
    >
      {/* 1 · luz da marca, dá profundidade sem virar mancha */}
      <div
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-[42%] size-[130%] -translate-x-1/2 -translate-y-1/2 bg-[radial-gradient(closest-side,var(--color-brand)_0%,transparent_100%)] opacity-30"
      />

      {/* 2 · painel do dono, atrás e à direita, some na borda da coluna */}
      <div
        aria-hidden
        className="animate-rise absolute top-6 -right-6 w-[420px] max-md:hidden lg:top-[7%] lg:-right-20 lg:w-[500px]"
        style={atraso(380)}
      >
        <PainelHoje />
      </div>

      {/* 3 · o celular, ponto focal */}
      <div
        className="animate-rise absolute top-[46%] left-1/2 -translate-x-1/2 -translate-y-1/2 md:top-[54%] md:left-[34%] lg:top-[52%] lg:left-[36%]"
        style={atraso(480)}
      >
        <div className="rotate-2 transition-[rotate,translate] duration-500 ease-out-quint md:scale-120 md:rotate-3 lg:scale-130 xl:scale-135 lg:hover:-translate-y-2 lg:hover:rotate-[1.5deg]">
          <PhoneMockup className="shadow-[0_1px_2px_rgba(0,0,0,.5),0_60px_90px_-30px_rgba(0,0,0,1),0_0_70px_-18px_var(--color-brand)]" />
        </div>
      </div>

      {/* 4 · avisos: a frase do subtítulo contada em três passos, cada um
          encostado na parte da cena de que fala — o horário escolhido, o
          botão do PIX e o painel do dono. Entram nessa ordem. */}
      <Aviso
        className="max-lg:hidden lg:top-[43%] lg:-left-4"
        entrada={640}
        fase={0}
        icone={<MousePointerClick className="size-4" />}
        tom="brand"
        titulo="Escolheu sexta, 19:00"
        texto="O jogador, pelo link da arena"
      />
      <Aviso
        className="bottom-0 left-1/2 -translate-x-1/2 md:right-[4%] md:bottom-[3%] md:left-auto md:translate-x-0 lg:right-[2%] lg:bottom-[1%]"
        entrada={740}
        fase={-2.4}
        icone={<QrCode className="size-4" />}
        tom="ok"
        titulo="Pagou R$ 120,00 no PIX"
        texto="Confirmado na hora, sem comprovante"
      />
      <Aviso
        className="max-md:hidden md:top-[47%] md:right-0 lg:top-[48%] lg:-right-2"
        entrada={840}
        fase={-4.1}
        icone={<CalendarCheck className="size-4" />}
        tom="ok"
        titulo="Entrou na sua agenda"
        texto="Areia 2 · sem você responder nada"
      />
    </div>
  )
}

/* ------------------------------------------------------------------------- */

function Aviso({
  className,
  entrada,
  fase,
  icone,
  tom,
  titulo,
  texto,
}: {
  className?: string
  /** Atraso da entrada, em ms. */
  entrada: number
  /** Deslocamento da flutuação, em s — cada aviso num ponto da onda. */
  fase: number
  icone: ReactNode
  tom: 'ok' | 'brand'
  titulo: string
  texto: string
}) {
  return (
    <div aria-hidden className={cn('animate-rise absolute z-10 flex', className)} style={atraso(entrada)}>
      <div
        className="animate-float motion-reduce:animate-none flex items-center gap-3 rounded-full border border-hair-2 bg-surface/95 py-2 pr-5 pl-2 shadow-[0_18px_40px_-16px_rgba(0,0,0,.9)] backdrop-blur-md"
        style={{ animationDelay: `${fase}s` }}
      >
        <span
          className={cn(
            'grid size-8 shrink-0 place-items-center rounded-full',
            tom === 'ok' ? 'bg-ok-soft text-ok-ink' : 'bg-brand-soft text-brand-ink',
          )}
        >
          {icone}
        </span>
        <span className="min-w-0">
          <span className="num block text-[12.5px] font-bold tracking-[-0.015em] whitespace-nowrap text-ink">
            {titulo}
          </span>
          <span className="block text-[11px] whitespace-nowrap text-ink-3">{texto}</span>
        </span>
        {/* indicador de status: aconteceu agora */}
        <span className={cn('ml-1 size-1.5 shrink-0 rounded-full', tom === 'ok' ? 'bg-ok' : 'bg-brand-hi')} />
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------------- */

type Celula = 'cheio' | 'fixo' | 'livre' | 'novo'

/* Areia 2 bate com o celular: 19h acabou de ser paga, 21h é o time fixo. */
const agenda: { quadra: string; horas: Celula[] }[] = [
  { quadra: 'Areia 1', horas: ['cheio', 'cheio', 'livre', 'cheio', 'cheio', 'fixo'] },
  { quadra: 'Areia 2', horas: ['cheio', 'livre', 'novo', 'cheio', 'fixo', 'livre'] },
  { quadra: 'Society', horas: ['livre', 'cheio', 'cheio', 'fixo', 'cheio', 'livre'] },
]
const horas = ['17', '18', '19', '20', '21', '22']

function PainelHoje() {
  return (
    // O celular cobre a metade esquerda do painel: o que precisa ser lido
    // (dia e números) mora na coluna da direita; a agenda aparece em parte,
    // como uma janela que continua atrás.
    <div className="grid grid-cols-[minmax(0,1fr)_150px] gap-4 rounded-xl border border-hair bg-surface/55 p-5 shadow-[0_40px_80px_-40px_rgba(0,0,0,.9)] backdrop-blur-xl lg:pr-20 lg:[mask-image:linear-gradient(to_right,#000_84%,transparent)]">
      {/* mini agenda */}
      <div>
        <span className="block text-[11px] font-semibold text-ink-3">Agenda</span>
        <div className="mt-3 rounded-m border border-hair bg-bg/40 p-3">
          <div className="grid grid-cols-[44px_repeat(6,minmax(0,1fr))] gap-1">
            <span />
            {horas.map((h) => (
              <span key={h} className="num text-center text-[9.5px] font-medium text-ink-3">
                {h}h
              </span>
            ))}
            {agenda.map((linha) => (
              <Linha key={linha.quadra} {...linha} />
            ))}
          </div>
        </div>
      </div>

      <div>
        <div className="flex items-baseline justify-between">
          <span className="text-[16px] font-bold tracking-[-0.02em] text-ink">Hoje</span>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-ok-ink">
            <span className="size-1.5 rounded-full bg-ok" />
            ao vivo
          </span>
        </div>

        {/* métricas do dia */}
        <div className="mt-2.5 grid gap-2.5">
          <div className="rounded-m border border-hair bg-bg/40 px-3 py-2.5">
            <span className="block text-[10.5px] font-medium text-ink-3">Faturamento</span>
            <span className="num mt-0.5 block text-[18px] font-extrabold tracking-[-0.035em] text-ink">
              R$ 1.200
            </span>
            <span className="num block text-[10.5px] font-semibold text-ok-ink">+ R$ 120 agora</span>
          </div>
          <div className="rounded-m border border-hair bg-bg/40 px-3 py-2.5">
            <span className="block text-[10.5px] font-medium text-ink-3">Ocupação</span>
            <span className="num mt-0.5 block text-[18px] font-extrabold tracking-[-0.035em] text-ink">
              72%
            </span>
            <span className="mt-1.5 block h-1 overflow-hidden rounded-full bg-surface-2">
              <span className="block h-full w-[72%] rounded-full bg-brand-hi" />
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

function Linha({ quadra, horas: celulas }: { quadra: string; horas: Celula[] }) {
  return (
    <>
      <span className="self-center truncate text-[10px] font-medium text-ink-2">{quadra}</span>
      {celulas.map((c, i) => (
        <span
          key={i}
          className={cn(
            'h-6 rounded-[5px] border',
            c === 'cheio' && 'border-transparent bg-brand/70',
            c === 'fixo' && 'border-brand/40 bg-brand-soft',
            c === 'livre' && 'border-dashed border-hair-2',
            c === 'novo' && 'border-white/50 bg-brand-hi shadow-[0_0_12px_-2px_var(--color-brand-hi)]',
          )}
        />
      ))}
    </>
  )
}
