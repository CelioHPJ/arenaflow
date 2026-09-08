import { useMemo, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { Button } from '@/ui/Button'
import { Reveal } from '@/ui/Reveal'
import { money, moneyShort } from '@/lib/format'

/** Semanas por mês (365 / 7 / 12). Evita o arredondamento grosseiro de "4 semanas". */
const SEMANAS_NO_MES = 4.345

function Controle({
  id,
  rotulo,
  ajuda,
  valor,
  min,
  max,
  passo,
  onChange,
  formatar,
}: {
  id: string
  rotulo: string
  ajuda: string
  valor: number
  min: number
  max: number
  passo: number
  onChange: (v: number) => void
  formatar: (v: number) => string
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="text-[14px] font-semibold text-ink">
          {rotulo}
        </label>
        <output
          htmlFor={id}
          className="num shrink-0 whitespace-nowrap text-[17px] font-bold text-ink"
        >
          {formatar(valor)}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={passo}
        value={valor}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-3.5 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-surface-2 accent-brand-hi"
      />
      <p className="mt-2 text-[12.5px] text-ink-3">{ajuda}</p>
    </div>
  )
}

export function Calculadora() {
  const [preco, setPreco] = useState(120)
  const [furos, setFuros] = useState(4)
  const [ociosos, setOciosos] = useState(6)

  const { mensal, anual } = useMemo(() => {
    const perdidosPorSemana = furos + ociosos
    const mensal = perdidosPorSemana * preco * SEMANAS_NO_MES
    return { mensal, anual: mensal * 12 }
  }, [preco, furos, ociosos])

  return (
    <section className="grain relative overflow-hidden border-t border-hair bg-void py-20 sm:py-28">
      <div className="relative mx-auto max-w-[1180px] px-5 sm:px-8 xl:max-w-[1400px] 2xl:max-w-[1600px]">
        <Reveal>
          <h2 className="display-sm max-w-[20ch] text-[clamp(1.6rem,4vw,2.5rem)] text-ink">
            Quanto a sua quadra deixa de faturar por semana?
          </h2>
          <p className="mt-4 max-w-[56ch] text-[16.5px] leading-relaxed text-ink-2">
            Mexa nos três controles com os números da sua realidade. A conta é
            simples e é a mesma que você já faz de cabeça — só que agora
            aparecendo por inteiro.
          </p>
        </Reveal>

        <Reveal delay={80}>
          <div className="mt-11 grid gap-px overflow-hidden rounded-xl border border-hair bg-hair lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)]">
            <div className="flex flex-col gap-8 bg-bg p-7 sm:p-9">
              <Controle
                id="calc-preco"
                rotulo="Preço médio da hora"
                ajuda="O valor cheio que você cobra por uma hora de quadra."
                valor={preco}
                min={40}
                max={400}
                passo={10}
                onChange={setPreco}
                formatar={money}
              />
              <Controle
                id="calc-furos"
                rotulo="Furos e cancelamentos por semana"
                ajuda="Reservou, não apareceu, não pagou — e o horário já era."
                valor={furos}
                min={0}
                max={20}
                passo={1}
                onChange={setFuros}
                formatar={(v) => `${v} ${v === 1 ? 'horário' : 'horários'}`}
              />
              <Controle
                id="calc-ociosos"
                rotulo="Horários que ficam vazios por semana"
                ajuda="Aqueles que ninguém chegou a pedir, mas a quadra estava livre."
                valor={ociosos}
                min={0}
                max={40}
                passo={1}
                onChange={setOciosos}
                formatar={(v) => `${v} ${v === 1 ? 'horário' : 'horários'}`}
              />
            </div>

            <div className="flex flex-col justify-center bg-surface p-7 sm:p-9">
              <p className="text-[13px] font-semibold text-ink-3">
                Prejuízo mensal estimado
              </p>
              <p className="num mt-3 text-[clamp(2.1rem,6vw,3.25rem)] leading-none font-extrabold tracking-[-0.045em] text-accent">
                {money(mensal)}
              </p>
              <p className="mt-4 max-w-[34ch] text-[14.5px] leading-relaxed text-ink-2">
                São <span className="num font-semibold text-ink">{moneyShort(anual)}</span>{' '}
                por ano em horas de quadra que existiram, mas não foram vendidas.
              </p>

              <div className="mt-7 border-t border-hair pt-6">
                <p className="text-[13.5px] leading-relaxed text-ink-2">
                  O ArenaFlow custa{' '}
                  <span className="num font-semibold text-ink">R$ 90</span> por
                  mês. Recuperar{' '}
                  <span className="num font-semibold text-ink">
                    {Math.max(1, Math.ceil(90 / preco))}
                  </span>{' '}
                  {Math.max(1, Math.ceil(90 / preco)) === 1
                    ? 'horário'
                    : 'horários'}{' '}
                  no mês já paga a assinatura.
                </p>
                <a href="#contato" className="mt-6 inline-block">
                  <Button iconRight={<ArrowRight aria-hidden className="size-4" />}>
                    Quero parar de perder isso
                  </Button>
                </a>
              </div>
            </div>
          </div>
        </Reveal>

        <p className="mt-5 max-w-[70ch] text-[12.5px] leading-relaxed text-ink-3">
          Estimativa baseada nos valores que você informou, considerando 4,3
          semanas por mês. Serve para dar ordem de grandeza, não para
          fechar o caixa.
        </p>
      </div>
    </section>
  )
}
