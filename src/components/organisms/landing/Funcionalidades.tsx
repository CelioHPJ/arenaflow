import { Reveal } from '@/components/atoms/Reveal'
import { recursos } from '@/data/landing'

export function Funcionalidades() {
  return (
    <section
      id="funcionalidades"
      className="grain relative overflow-hidden faixa-noturna scroll-mt-20 py-20 sm:py-28"
    >
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-[360px] glow-brand fade-topo opacity-25"
      />

      <div className="relative mx-auto max-w-[1180px] px-5 sm:px-8 xl:max-w-[1400px] 2xl:max-w-[1600px]">
        <Reveal>
          <h2 className="display-sm max-w-[20ch] text-[clamp(1.6rem,4vw,2.5rem)] text-ink">
            O que você precisa para cuidar da sua arena.
          </h2>
          <p className="mt-4 max-w-[58ch] text-[16.5px] leading-relaxed text-ink-2">
            Do horário avulso ao plano mensal, acompanhe a operação em um painel
            e ofereça ao jogador uma página com a sua marca.
          </p>
        </Reveal>

        <ul className="mt-12 grid gap-px overflow-hidden rounded-l border border-hair bg-hair sm:grid-cols-2 lg:grid-cols-3">
          {recursos.map((r, i) => (
            <Reveal as="li" key={r.titulo} delay={(i % 3) * 80}>
              <div className="group h-full bg-void p-7 transition-colors duration-200 hover:bg-surface">
                <r.icon
                  aria-hidden
                  className="size-6 text-brand-ink transition-colors duration-200 group-hover:text-accent"
                  strokeWidth={1.6}
                />
                <h3 className="mt-5 text-[17.5px] font-bold tracking-[-0.022em] text-ink">
                  {r.titulo}
                </h3>
                <p className="mt-2.5 text-[14.5px] leading-relaxed text-ink-2">
                  {r.texto}
                </p>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}
