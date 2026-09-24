import { Badge, type Tom } from '@/components/atoms/Badge'
import { money } from '@/lib/format'
import { mesPorExtensoRef, rotuloDia } from '@/domain/datas'
import type { Fatura, StatusFatura } from '@/domain/tipos'

const selosFatura: Record<StatusFatura, { tom: Tom; rotulo: string }> = {
  pago: { tom: 'ok', rotulo: 'Pago' },
  pendente: { tom: 'aviso', rotulo: 'Em aberto' },
  atrasado: { tom: 'atraso', rotulo: 'Atrasado' },
}

/** "hoje" / "ontem" dispensam a preposição; uma data qualquer, não. */
function quando(dataIso: string) {
  const rotulo = rotuloDia(dataIso).toLowerCase()
  return ['hoje', 'ontem', 'amanhã'].includes(rotulo) ? rotulo : `em ${rotulo}`
}

export function LinhaFatura({ fatura }: { fatura: Fatura }) {
  const selo = selosFatura[fatura.status]
  return (
    <li className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1.5 bg-surface px-4 py-3.5 sm:flex sm:flex-wrap sm:gap-y-2 sm:px-5">
      <div className="row-span-2 min-w-0 flex-1">
        <p className="text-[14px] font-semibold text-ink">
          {mesPorExtensoRef(fatura.mes)}
        </p>
        <p className="mt-0.5 text-[12px] text-ink-3">
          {fatura.pagoEm ? `Pago ${quando(fatura.pagoEm)}` : 'Ainda não pago'}
        </p>
      </div>
      <p className="num text-right text-[14.5px] font-bold text-ink sm:text-left">
        {money(fatura.valor)}
      </p>
      <Badge tom={selo.tom} className="justify-self-end">
        {selo.rotulo}
      </Badge>
    </li>
  )
}
