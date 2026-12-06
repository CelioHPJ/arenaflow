import { Check, ArrowRight } from 'lucide-react'
import { Reveal } from '@/components/atoms/Reveal'
import { planos, recursosDosPlanos, type PlanoId } from '@/data/landing'

export function Plano({
  onEscolher,
}: {
  onEscolher: (plano: PlanoId) => void
}) {
  return (
    <section id="plano" className="scroll-mt-20 bg-bg py-20 sm:py-28">
      <div className="mx-auto max-w-[1180px] px-5 sm:px-8 xl:max-w-[1400px] 2xl:max-w-[1600px]">
        <Reveal className="max-w-[68ch]">
          <p className="text-xs font-semibold tracking-widest text-accent uppercase">
            Planos ArenaFlow
          </p>
          <h2 className="display-sm mt-4 max-w-[25ch] text-[clamp(1.6rem,4vw,2.5rem)] text-ink">
            O mesmo cuidado. O plano do tamanho da sua arena.
          </h2>
          <p className="mt-5 text-base leading-relaxed text-ink-2">
            Escolha pela quantidade de quadras. A personalização e os recursos
            de gestão fazem parte dos dois planos, sem comissão da plataforma
            por reserva.
          </p>
        </Reveal>
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:gap-6">
          {planos.map((plano, i) => (
            <Reveal
              as="article"
              key={plano.id}
              delay={i * 80}
              className={`flex min-w-0 flex-col rounded-xl border p-6 sm:p-8 ${plano.id === 'essencial' ? 'border-brand-hi/50 bg-surface' : 'border-hair bg-surface/50'}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-2xl font-bold text-ink">{plano.nome}</h3>
                <span className="rounded-full bg-brand-soft px-3 py-1.5 text-xs font-semibold text-brand-ink">
                  {plano.capacidade}
                </span>
              </div>
              <p className="mt-4 min-h-12 max-w-[43ch] text-sm leading-relaxed text-ink-2">
                {plano.descricao}
              </p>
              <div className="mt-6 flex min-h-24 flex-col justify-center">
                <span className="text-xs font-medium text-ink-3">
                  Mensalidade
                </span>
                <p className="mt-2 flex flex-wrap items-baseline gap-2">
                  <span className="num text-5xl font-extrabold tracking-[-0.05em] text-ink">
                    R$ {plano.preco}
                  </span>
                  <span className="text-sm text-ink-3">/ mês</span>
                </p>
              </div>
              <p className="mt-4 min-h-10 text-xs leading-relaxed text-ink-3">
                {plano.detalhe}
              </p>
              <ul className="mt-5 mb-7 grid gap-3 border-t border-hair pt-6">
                {recursosDosPlanos.map((item) => (
                  <li key={item} className="flex gap-3">
                    <Check
                      aria-hidden
                      className="mt-0.5 size-4 shrink-0 text-brand-ink"
                    />
                    <span className="text-sm leading-relaxed text-ink-2">
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
              <a
                href="#contato"
                onClick={() => onEscolher(plano.id)}
                className={`mt-auto inline-flex min-h-12 items-center justify-center gap-2 rounded-s px-4 py-3 text-center text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent ${plano.id === 'essencial' ? 'bg-ink text-bg hover:bg-white' : 'border border-hair-2 text-ink hover:bg-surface-2'}`}
              >
                {plano.acao}
                <ArrowRight aria-hidden className="size-4 shrink-0" />
              </a>
            </Reveal>
          ))}
        </div>
        <p className="mt-6 text-sm leading-relaxed text-ink-2">
          Mais de 8 quadras?{' '}
          <a
            href="#contato"
            className="inline-flex min-h-11 items-center font-semibold text-brand-ink hover:underline"
          >
            Vamos montar uma proposta para sua operação.
          </a>
        </p>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <p className="text-xs leading-relaxed text-ink-2">
            Nos dois planos: suporte por WhatsApp em horário comercial e sem
            comissão da plataforma por reserva.
          </p>
          <p className="text-xs leading-relaxed text-ink-3">
            Ambiente demonstrativo com acesso simplificado e PIX simulado. Não
            há cobrança real durante a demonstração.
          </p>
        </div>
      </div>
    </section>
  )
}
