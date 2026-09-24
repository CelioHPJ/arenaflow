/** Controle deslizante com rótulo, valor formatado ao lado e linha de ajuda. */
export function ControleDeslizante({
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
