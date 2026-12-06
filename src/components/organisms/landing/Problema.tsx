import { Reveal } from '@/components/atoms/Reveal'
import { dores } from '@/data/landing'

export function Problema() {
  return (
    <section className="bg-bg py-20 sm:py-28">
      <div className="mx-auto max-w-[1180px] px-5 sm:px-8 xl:max-w-[1400px] 2xl:max-w-[1600px]">
        <Reveal>
          <h2 className="display-sm max-w-[18ch] text-[clamp(1.6rem,4vw,2.5rem)] text-ink">
            O problema vai além de responder mensagens.
          </h2>
          <p className="mt-4 max-w-[58ch] text-[16.5px] leading-relaxed text-ink-2">
            Quando agenda, pagamentos e pedidos ficam espalhados, tarefas
            simples começam a tomar o seu dia. Alguma destas situações faz parte
            da sua rotina?
          </p>
        </Reveal>

        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {dores.map((d, i) => (
            <Reveal as="li" key={d.titulo} delay={i * 90}>
              <div className="flex h-full flex-col rounded-l border border-hair bg-surface p-6 transition-colors duration-200 hover:border-hair-2">
                <d.icon
                  aria-hidden
                  className="size-6 text-ink-3"
                  strokeWidth={1.6}
                />
                <h3 className="mt-5 text-[18px] leading-snug font-bold tracking-[-0.022em] text-ink">
                  {d.titulo}
                </h3>
                <p className="mt-3 text-[14.5px] leading-relaxed text-ink-2">
                  {d.texto}
                </p>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}
