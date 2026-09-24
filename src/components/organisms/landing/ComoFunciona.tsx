import { Reveal } from '@/components/atoms/Reveal'
import { passos, fotos, img } from '@/data/landing'

export function ComoFunciona() {
  return (
    <section
      id="como-funciona"
      className="border-t border-hair bg-bg py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1180px] px-5 sm:px-8 xl:max-w-[1400px] 2xl:max-w-[1600px]">
        <Reveal>
          <h2 className="display-sm max-w-[16ch] text-[clamp(1.6rem,4vw,2.5rem)] text-ink">
            Do link ao portão aberto, em quatro passos.
          </h2>
        </Reveal>

        <div className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)] lg:gap-16 xl:gap-20">
          <Reveal className="lg:sticky lg:top-24 lg:self-start">
            <figure className="overflow-hidden rounded-xl border border-hair">
              <img
                src={img(fotos.noite, 900)}
                alt="Quadras esportivas vistas de cima à noite, iluminadas por refletores"
                loading="lazy"
                className="aspect-4/5 w-full object-cover"
              />
              <figcaption className="border-t border-hair bg-surface px-5 py-4 text-[13px] leading-relaxed text-ink-2">
                Às 22h a quadra continua vendendo. É nesse horário que a maior
                parte das reservas da semana seguinte é fechada.
              </figcaption>
            </figure>
          </Reveal>

          {/* A numeração aqui é informação: a ordem dos passos importa. */}
          <ol className="relative">
            <div
              aria-hidden
              className="absolute top-3 bottom-3 left-[19px] w-px bg-hair"
            />
            {passos.map((p, i) => (
              <Reveal as="li" key={p.titulo} delay={i * 80} className="relative pb-10 last:pb-0">
                <div className="flex gap-5">
                  <span className="num relative z-1 flex size-10 shrink-0 items-center justify-center rounded-full border border-hair bg-surface text-[14px] font-bold text-brand-ink">
                    {i + 1}
                  </span>
                  <div className="pt-1.5">
                    <h3 className="text-[19px] font-bold tracking-[-0.025em] text-ink">
                      {p.titulo}
                    </h3>
                    <p className="mt-2 max-w-[46ch] text-[15px] leading-relaxed text-ink-2">
                      {p.texto}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
