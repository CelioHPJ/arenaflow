import { Check } from 'lucide-react'
import { cn } from '@/lib/cn'

const slots = [
  { h: '17:00', estado: 'passou' },
  { h: '18:00', estado: 'livre' },
  { h: '19:00', estado: 'escolhido' },
  { h: '20:00', estado: 'ocupado', quem: 'Rafael M.' },
  { h: '21:00', estado: 'fixo', quem: 'Time do Bar' },
  { h: '22:00', estado: 'livre' },
] as const

const dias = [
  { n: 20, d: 'qua' },
  { n: 21, d: 'qui' },
  { n: 22, d: 'sex', ativo: true },
  { n: 23, d: 'sáb' },
]

/**
 * Recorte do app rodando no celular. É uma reprodução em HTML da tela de
 * reserva — não uma imagem — para ficar nítida em qualquer densidade de tela.
 */
export function PhoneMockup({ className }: { className?: string }) {
  return (
    <div
      role="img"
      aria-label="Tela de reserva do ArenaFlow no celular, mostrando os horários da sexta-feira na quadra Areia 2"
      className={cn(
        'w-[264px] rounded-[38px] border border-hair-2 bg-void p-2.5 shadow-[0_1px_2px_rgba(0,0,0,.5),0_50px_80px_-40px_rgba(0,0,0,1)]',
        className,
      )}
    >
      <div className="overflow-hidden rounded-[28px] border border-hair bg-bg">
        {/* barra de status */}
        <div className="flex items-center justify-between px-4 pt-3 pb-1 text-[10px] font-semibold text-ink-3">
          <span className="num">21:47</span>
          <span className="flex items-center gap-1">
            <span className="inline-block h-2 w-4 rounded-[2px] border border-ink-3" />
          </span>
        </div>

        <div className="px-4 pb-4">
          <p className="mt-2 text-[15px] font-bold tracking-[-0.02em] text-ink">
            Areia 2 · Vôlei
          </p>
          <p className="mt-0.5 text-[11px] text-ink-3">
            Arena Vila Nova · R$ 120 a hora
          </p>

          {/* seletor de dia */}
          <div className="mt-3 flex gap-1.5">
            {dias.map((d) => (
              <div
                key={d.n}
                className={cn(
                  'flex-1 rounded-s border py-1.5 text-center',
                  d.ativo
                    ? 'border-brand bg-brand'
                    : 'border-hair bg-transparent',
                )}
              >
                <span
                  className={cn(
                    'num block text-[13px] font-bold',
                    d.ativo ? 'text-white' : 'text-ink',
                  )}
                >
                  {d.n}
                </span>
                <span
                  className={cn(
                    'block text-[9px] font-medium',
                    d.ativo ? 'text-white/75' : 'text-ink-3',
                  )}
                >
                  {d.d}
                </span>
              </div>
            ))}
          </div>

          {/* grade de horários */}
          <div className="mt-2.5 grid grid-cols-2 gap-1.5">
            {slots.map((s) => (
              <div
                key={s.h}
                className={cn(
                  'rounded-s border px-2.5 py-2',
                  s.estado === 'livre' && 'border-hair bg-transparent',
                  s.estado === 'escolhido' && 'border-brand bg-brand',
                  s.estado === 'ocupado' && 'border-transparent bg-surface-2',
                  s.estado === 'fixo' && 'border-brand/40 bg-brand-soft',
                  s.estado === 'passou' && 'border-dashed border-hair',
                )}
              >
                <span
                  className={cn(
                    'num block text-[12.5px] font-bold',
                    s.estado === 'escolhido' && 'text-white',
                    s.estado === 'fixo' && 'text-brand-ink',
                    s.estado === 'passou' && 'font-medium text-ink-3',
                    (s.estado === 'livre' || s.estado === 'ocupado') && 'text-ink',
                  )}
                >
                  {s.h}
                </span>
                <span
                  className={cn(
                    'block truncate text-[9.5px] font-medium',
                    s.estado === 'escolhido' ? 'text-white/75' : 'text-ink-3',
                    s.estado === 'fixo' && 'text-brand-ink/80',
                  )}
                >
                  {s.estado === 'livre' && 'livre'}
                  {s.estado === 'escolhido' && 'escolhido'}
                  {s.estado === 'passou' && 'já passou'}
                  {(s.estado === 'ocupado' || s.estado === 'fixo') && s.quem}
                </span>
              </div>
            ))}
          </div>

          {/* rodapé de ação */}
          <div className="mt-3 flex items-center justify-between rounded-m border border-hair bg-surface px-3 py-2.5">
            <div>
              <span className="block text-[9.5px] font-medium text-ink-3">
                Sexta, 19:00
              </span>
              <span className="num block text-[14px] font-extrabold tracking-[-0.03em] text-ink">
                R$ 120,00
              </span>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-s bg-ink px-3 py-2 text-[11.5px] font-semibold text-bg">
              <Check aria-hidden className="size-3.5" />
              Pagar no PIX
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
