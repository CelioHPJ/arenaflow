import { ArrowRight, Play } from 'lucide-react'
import { Button } from '@/components/atoms/Button'
import { HeroVitrine } from '@/components/organisms/landing/HeroVitrine'
import { fotos, img } from '@/data/landing'

const numeros = [
  { valor: '+38%', rotulo: 'de ocupação em três meses' },
  { valor: 'R$ 0', rotulo: 'de taxa por reserva feita' },
  { valor: '4 min', rotulo: 'para pôr sua quadra no ar' },
]

export function Hero() {
  return (
    <section id="topo" className="grain relative overflow-hidden bg-void">
      {/* fotografia: a rede sozinha na areia, no fim da tarde */}
      <div aria-hidden className="absolute inset-0">
        <img
          src={img(fotos.hero, 1800)}
          srcSet={`${img(fotos.hero, 900)} 900w, ${img(fotos.hero, 1400)} 1400w, ${img(fotos.hero, 2000)} 2000w`}
          sizes="100vw"
          alt=""
          fetchPriority="high"
          className="size-full object-cover"
        />
        {/* Escurece o lado do texto; à direita a foto vira só atmosfera, com
            contraste baixo, para o celular e o painel ficarem na frente. */}
        <div className="absolute inset-0 bg-gradient-to-r from-void from-30% via-void/88 to-void/55" />
        <div className="absolute inset-0 bg-[radial-gradient(55%_65%_at_78%_55%,var(--color-void)_0%,transparent_100%)] opacity-60" />
        <div className="absolute inset-0 bg-gradient-to-b from-void/60 via-transparent to-void to-92%" />
        <div className="absolute inset-x-0 top-0 h-[520px] glow-brand animate-breathe opacity-40" />
        {/* Termina no mesmo tom da seção seguinte: sem emenda visível. */}
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-bg" />
      </div>

      <div className="relative mx-auto max-w-[1180px] px-5 pt-[112px] pb-16 sm:px-8 sm:pt-[128px] sm:pb-24 xl:max-w-[1400px] 2xl:max-w-[1600px]">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-8 xl:gap-12">
          <div>
            <p className="animate-rise text-[13.5px] font-semibold text-accent">
              Para donos de quadra de areia e society
            </p>

            <h1
              className="display animate-rise mt-5 max-w-[17ch] text-[clamp(2.1rem,5.6vw,3.65rem)] text-ink 2xl:text-7xl"
              style={{ animationDelay: '70ms' }}
            >
              Cada horário perdido no WhatsApp é dinheiro que não volta.
            </h1>

            <p
              className="animate-rise mt-6 max-w-[52ch] text-[clamp(1rem,1.7vw,1.15rem)] leading-relaxed text-ink-2"
              style={{ animationDelay: '140ms' }}
            >
              O ArenaFlow põe a agenda da sua quadra online. O jogador vê o que
              está livre, escolhe o horário e paga no PIX — e a reserva já entra
              confirmada, sem você responder nada.
            </p>

            <div
              className="animate-rise mt-9 flex flex-wrap items-center gap-3"
              style={{ animationDelay: '210ms' }}
            >
              <a href="#contato">
                <Button size="lg" iconRight={<ArrowRight aria-hidden className="size-4" />}>
                  Agendar demonstração
                </Button>
              </a>
              <a href="#como-funciona">
                <Button variant="line" size="lg" icon={<Play aria-hidden className="size-4" />}>
                  Ver como funciona
                </Button>
              </a>
            </div>

            <dl
              className="animate-rise mt-10 grid grid-cols-3 gap-x-4 gap-y-6 border-t border-hair pt-7 sm:flex sm:flex-wrap sm:gap-x-10"
              style={{ animationDelay: '280ms' }}
            >
              {numeros.map((n) => (
                <div key={n.rotulo}>
                  <dt className="sr-only">{n.rotulo}</dt>
                  <dd>
                    <span className="num block text-[clamp(1.4rem,2.6vw,1.75rem)] font-extrabold tracking-[-0.04em] text-ink">
                      {n.valor}
                    </span>
                    <span className="mt-1 block max-w-[22ch] text-[12.5px] font-medium text-ink-3">
                      {n.rotulo}
                    </span>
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
