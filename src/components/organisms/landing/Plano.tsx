import { Check, ArrowRight } from 'lucide-react'
import { Button } from '@/components/atoms/Button'
import { Reveal } from '@/components/atoms/Reveal'
import { inclusos, fotos, img } from '@/data/landing'

export function Plano() {
  return (
    <section className="border-t border-hair bg-bg py-20 sm:py-28">
      <div className="mx-auto max-w-[1180px] px-5 sm:px-8 xl:max-w-[1400px] 2xl:max-w-[1600px]">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-center lg:gap-16">
          <Reveal>
            <h2 className="display-sm max-w-[16ch] text-[clamp(1.6rem,4vw,2.5rem)] text-ink">
              Um plano só. Sem comissão por reserva.
            </h2>
            <p className="mt-4 max-w-[46ch] text-[16.5px] leading-relaxed text-ink-2">
              Você não divide o faturamento da sua quadra com ninguém. Paga a
              mensalidade e pronto — se lotar a agenda, o dinheiro extra é todo
              seu.
            </p>
            <figure className="mt-9 overflow-hidden rounded-l border border-hair">
              <img
                src={img(fotos.jogo, 900)}
                alt="Time jogando vôlei de areia perto do mar, no fim da tarde"
                loading="lazy"
                className="aspect-16/10 w-full object-cover"
              />
            </figure>
          </Reveal>

          <Reveal delay={90}>
            <div className="rounded-xl border border-hair bg-surface p-7 sm:p-9">
              <div className="flex flex-wrap items-center gap-3">
                <h3 className="text-[19px] font-bold tracking-[-0.025em] text-ink">
                  ArenaFlow Completo
                </h3>
                <span className="rounded-full bg-brand-soft px-3 py-1 text-[12px] font-semibold text-brand-ink">
                  14 dias grátis
                </span>
              </div>

              <div className="mt-6 flex items-baseline gap-2">
                <span className="text-[15px] font-medium text-ink-3">a partir de</span>
              </div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="num text-[clamp(2.6rem,7vw,3.5rem)] leading-none font-extrabold tracking-[-0.05em] text-ink">
                  R$ 90
                </span>
                <span className="text-[16px] font-medium text-ink-3">por mês</span>
              </div>

              <ul className="mt-8 grid gap-3.5 border-t border-hair pt-7">
                {inclusos.map((item) => (
                  <li key={item} className="flex gap-3">
                    <Check
                      aria-hidden
                      className="mt-0.5 size-[18px] shrink-0 text-ok"
                      strokeWidth={2.2}
                    />
                    <span className="text-[14.5px] leading-relaxed text-ink-2">
                      {item}
                    </span>
                  </li>
                ))}
              </ul>

              <a href="#contato" className="mt-8 block">
                <Button
                  size="lg"
                  block
                  iconRight={<ArrowRight aria-hidden className="size-4" />}
                >
                  Agendar demonstração
                </Button>
              </a>
              <p className="mt-4 text-center text-[12.5px] text-ink-3">
                Sem cartão de crédito para testar. Cancela quando quiser.
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
