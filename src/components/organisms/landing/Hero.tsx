import { ArrowRight, Play } from 'lucide-react'
import { fotos, img } from '@/data/landing'
import { HeroVitrine } from '@/components/organisms/landing/HeroVitrine'

const destaques = [
  { valor: '24 horas', rotulo: 'para consultar a agenda online' },
  { valor: 'Sua marca', rotulo: 'na experiência de quem joga' },
  { valor: 'Um painel', rotulo: 'para acompanhar a operação' },
]

export function Hero() {
  return (
    <section
      id="topo"
      className="relative overflow-hidden bg-gradient-to-b from-void to-bg"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 right-0 w-full opacity-35 lg:w-3/5"
      >
        <img
          src={img(fotos.jogo, 1400)}
          alt=""
          className="size-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-void via-void/80 to-void/40" />
        <div className="absolute inset-0 bg-gradient-to-b from-void/50 via-transparent to-bg" />
      </div>
      <div className="relative mx-auto max-w-[1180px] px-5 pt-[112px] pb-14 sm:px-8 sm:pt-[132px] sm:pb-20 xl:max-w-[1400px] 2xl:max-w-[1600px]">
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-12 xl:gap-16">
          <div>
            <p className="animate-rise flex items-center gap-2 text-[13px] font-semibold text-ink-2">
              <span aria-hidden className="h-px w-7 bg-accent" /> Gestão para
              arenas de areia e society
            </p>
            <h1
              className="display animate-rise mt-6 max-w-[17ch] text-[clamp(2.25rem,4.5vw,4rem)] leading-[1.08] text-ink"
              style={{ animationDelay: '70ms' }}
            >
              Cada reserva perdida no WhatsApp é dinheiro que não volta.
            </h1>
            <p
              className="animate-rise mt-6 max-w-[47ch] text-[clamp(1rem,1.5vw,1.125rem)] leading-relaxed text-ink-2"
              style={{ animationDelay: '140ms' }}
            >
              Deixe o jogador escolher o horário pelo celular e acompanhe as
              reservas em um só painel. Menos conversa para organizar, mais tempo
              para cuidar da sua arena.
            </p>
            <div
              className="animate-rise mt-8 flex flex-wrap gap-3"
              style={{ animationDelay: '210ms' }}
            >
              <a
                href="#contato"
                className="inline-flex min-h-12 items-center justify-center gap-3 rounded-s bg-ink px-5 py-3 text-sm font-semibold text-bg transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
              >
                Conhecer o ArenaFlow{' '}
                <ArrowRight aria-hidden className="size-4" />
              </a>
              <a
                href="#como-funciona"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-s border border-hair-2 px-5 py-3 text-sm font-semibold text-ink transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
              >
                <Play aria-hidden className="size-4" /> Ver como funciona
              </a>
            </div>
            <dl
              className="animate-rise mt-9 grid grid-cols-3 gap-4 border-t border-hair pt-6"
              style={{ animationDelay: '280ms' }}
            >
              {destaques.map((item) => (
                <div key={item.valor}>
                  <dt className="text-[clamp(.95rem,1.8vw,1.15rem)] font-bold tracking-tight text-ink">
                    {item.valor}
                  </dt>
                  <dd className="mt-1.5 max-w-[19ch] text-xs leading-relaxed text-ink-3">
                    {item.rotulo}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <HeroVitrine />
        </div>
      </div>
    </section>
  )
}
