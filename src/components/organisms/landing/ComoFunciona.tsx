import {
  ArrowDown,
  ArrowRight,
  CalendarDays,
  Check,
  Link2,
  Settings2,
  Smartphone,
} from 'lucide-react'
import { Reveal } from '@/components/atoms/Reveal'
import { passos } from '@/data/landing'

const icones = [Settings2, Link2, Smartphone, CalendarDays]
const papeis = [
  'Você prepara',
  'Você divulga',
  'O jogador reserva',
  'Vocês acompanham',
]

/** Recortes visuais do fluxo; não são controles nem dados de uma arena real. */
function RecortePasso({ etapa }: { etapa: number }) {
  const moldura =
    'flex h-32 flex-col justify-center rounded-m border border-hair bg-bg p-4'
  if (etapa === 0)
    return (
      <div className={moldura}>
        <span className="text-[11px] font-medium text-ink-3">Sua quadra</span>
        <div className="mt-2 flex items-center justify-between gap-2">
          <span className="text-sm font-semibold text-ink">Areia 01</span>
          <span className="rounded-full bg-brand-soft px-2 py-1 text-[10px] font-semibold text-brand-ink">
            Ativa
          </span>
        </div>
        <span className="mt-3 border-t border-hair pt-2 text-[11px] text-ink-2">
          Vôlei · 07:00 às 23:00
        </span>
      </div>
    )
  if (etapa === 1)
    return (
      <div className={moldura}>
        <span className="text-[11px] font-medium text-ink-3">
          Um link para compartilhar
        </span>
        <div className="mt-3 flex items-center gap-2 rounded-s border border-hair bg-surface px-3 py-2">
          <Link2 aria-hidden className="size-3.5 shrink-0 text-brand-ink" />
          <span className="truncate text-xs text-ink">Página da sua arena</span>
        </div>
        <span className="mt-3 text-[11px] text-ink-2">
          WhatsApp · Instagram
        </span>
      </div>
    )
  if (etapa === 2)
    return (
      <div className={moldura}>
        <span className="text-[11px] font-medium text-ink-3">
          Sexta-feira · Areia 01
        </span>
        <div className="mt-3 grid grid-cols-3 gap-1.5">
          {['18:00', '19:00', '20:00'].map((hora) => (
            <span
              key={hora}
              className={`rounded-s border py-2 text-center text-xs font-semibold ${hora === '19:00' ? 'border-brand bg-brand text-white' : 'border-hair text-ink-3'}`}
            >
              {hora}
            </span>
          ))}
        </div>
        <span className="mt-3 text-[11px] text-ink-2">
          O jogador escolhe o melhor horário
        </span>
      </div>
    )
  return (
    <div className={moldura}>
      <span className="flex items-center gap-2 text-xs font-semibold text-ink">
        <Check aria-hidden className="size-4 text-brand-ink" /> Reserva
        confirmada
      </span>
      <span className="mt-3 text-sm font-semibold text-ink">
        Sexta-feira, 19:00
      </span>
      <span className="mt-2 text-[11px] text-ink-2">
        Na sua agenda e na tela do jogador
      </span>
    </div>
  )
}

export function ComoFunciona() {
  return (
    <section id="como-funciona" className="scroll-mt-20 bg-bg py-16 sm:py-24">
      <div className="mx-auto max-w-[1180px] px-5 sm:px-8 xl:max-w-[1400px] 2xl:max-w-[1600px]">
        <Reveal className="grid gap-5 lg:grid-cols-2 lg:items-end lg:gap-12">
          <div>
            <p className="text-xs font-semibold tracking-widest text-accent uppercase">
              Como funciona
            </p>
            <h2 className="display-sm mt-4 max-w-[21ch] text-[clamp(1.6rem,4vw,2.5rem)] text-ink">
              Do link ao portão aberto, em quatro passos.
            </h2>
          </div>
          <p className="max-w-[48ch] text-base leading-relaxed text-ink-2">
            Você organiza e compartilha. O jogador escolhe. A reserva reúne os
            dois lados na mesma agenda.
          </p>
        </Reveal>
        <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:mt-12 lg:grid-cols-4 lg:gap-5">
          {passos.map((passo, i) => {
            const Icone = icones[i]
            return (
              <Reveal
                as="li"
                key={passo.titulo}
                delay={i * 70}
                className="relative flex min-w-0 flex-col rounded-l border border-hair bg-surface/60 p-5 sm:p-6"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="num text-xs font-bold text-brand-ink">
                    0{i + 1}
                  </span>
                  <Icone
                    aria-hidden
                    className="size-5 text-ink-3"
                    strokeWidth={1.6}
                  />
                </div>
                <p className="mt-5 text-[11px] font-medium text-ink-3">
                  {papeis[i]}
                </p>
                <h3 className="mt-2 text-lg leading-snug font-bold text-ink">
                  {passo.titulo}
                </h3>
                <p className="mt-3 mb-6 grow text-sm leading-relaxed text-ink-2">
                  {passo.texto}
                </p>
                <div aria-hidden>
                  <RecortePasso etapa={i} />
                </div>
                {i < passos.length - 1 && (
                  <span
                    aria-hidden
                    className="absolute -bottom-3 left-1/2 z-1 flex size-6 -translate-x-1/2 items-center justify-center rounded-full border border-hair bg-bg text-brand-ink sm:hidden lg:top-1/2 lg:-right-4 lg:bottom-auto lg:left-auto lg:flex lg:translate-x-0 lg:-translate-y-1/2"
                  >
                    <ArrowDown className="size-3 lg:hidden" />
                    <ArrowRight className="hidden size-3 lg:block" />
                  </span>
                )}
              </Reveal>
            )
          })}
        </ol>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
          <p className="max-w-[64ch] text-xs leading-relaxed text-ink-3">
            Exemplos ilustrativos. Na demonstração, o PIX é simulado e não há
            cobrança real.
          </p>
          <a
            href="#contato"
            className="inline-flex min-h-11 shrink-0 items-center gap-2 self-start text-sm font-semibold text-brand-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          >
            Quero conhecer na prática{' '}
            <ArrowRight aria-hidden className="size-4" />
          </a>
        </div>
      </div>
    </section>
  )
}
