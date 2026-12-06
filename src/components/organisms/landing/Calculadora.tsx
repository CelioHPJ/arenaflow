import { useMemo, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { Button } from '@/components/atoms/Button'
import { Reveal } from '@/components/atoms/Reveal'
import { PRECO_ESSENCIAL } from '@/data/landing'
import { money, moneyShort } from '@/lib/format'
import { ControleDeslizante } from '@/components/molecules/ControleDeslizante'

/** Semanas por mês (365 / 7 / 12). Evita o arredondamento grosseiro de "4 semanas". */
const SEMANAS_NO_MES = 4.345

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
    <section className="grain relative overflow-hidden faixa-noturna py-20 sm:py-28">
      <div className="relative mx-auto max-w-[1180px] px-5 sm:px-8 xl:max-w-[1400px] 2xl:max-w-[1600px]">
        <Reveal>
          <h2 className="display-sm max-w-[20ch] text-[clamp(1.6rem,4vw,2.5rem)] text-ink">
            Quanto representam os horários vazios no seu mês?
          </h2>
          <p className="mt-4 max-w-[56ch] text-[16.5px] leading-relaxed text-ink-2">
            Informe o preço da hora e os horários perdidos por semana. Veja o
            valor mensal que eles representam e compare com o plano Essencial.
          </p>
        </Reveal>

        <Reveal delay={80}>
          <div className="mt-11 grid gap-px overflow-hidden rounded-xl border border-hair bg-hair lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)]">
            <div className="flex flex-col gap-8 bg-bg p-7 sm:p-9">
              <ControleDeslizante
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
              <ControleDeslizante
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
              <ControleDeslizante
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
                Receita potencial dos horários vazios
              </p>
              <p className="num mt-3 text-[clamp(2.1rem,6vw,3.25rem)] leading-none font-extrabold tracking-[-0.045em] text-accent">
                {money(mensal)}
              </p>
              <p className="mt-4 max-w-[34ch] text-[14.5px] leading-relaxed text-ink-2">
                São{' '}
                <span className="num font-semibold text-ink">
                  {moneyShort(anual)}
                </span>{' '}
                por ano em receita potencial, se esses horários fossem vendidos.
              </p>

              <div className="mt-7 border-t border-hair pt-6">
                <p className="text-[13.5px] leading-relaxed text-ink-2">
                  A mensalidade do Essencial é{' '}
                  <span className="num font-semibold text-ink">
                    {money(PRECO_ESSENCIAL)}
                  </span>{' '}
                  por mês. Em receita bruta,{' '}
                  <span className="num font-semibold text-ink">
                    {Math.max(1, Math.ceil(PRECO_ESSENCIAL / preco))}
                  </span>{' '}
                  {Math.max(1, Math.ceil(PRECO_ESSENCIAL / preco)) === 1
                    ? 'horário'
                    : 'horários'}{' '}
                  equivalem à mensalidade do Essencial.
                </p>
                <a href="#plano" className="mt-6 inline-block">
                  <Button
                    iconRight={<ArrowRight aria-hidden className="size-4" />}
                  >
                    Comparar os planos
                  </Button>
                </a>
              </div>
            </div>
          </div>
        </Reveal>

        <p className="mt-5 max-w-[70ch] text-[12.5px] leading-relaxed text-ink-3">
          Estimativa de receita bruta com 4,345 semanas por mês. Não conte o
          mesmo horário nos dois controles. Não considera custos nem garante a
          ocupação dos horários.
        </p>
      </div>
    </section>
  )
}
