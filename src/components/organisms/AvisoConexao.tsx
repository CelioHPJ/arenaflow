import { WifiOff } from 'lucide-react'
import { Button } from '@/components/atoms/Button'
import { useArena } from '@/store/arena'

export function AvisoConexao() {
  const erro = useArena((s) => s.erroConexao)
  const reconectando = useArena((s) => s.reconectando)
  const iniciar = useArena((s) => s.iniciar)
  if (!erro) return null

  return (
    <section
      role="alert"
      aria-label="Conexão com o banco"
      className="mb-6 flex flex-wrap items-center gap-3 rounded-m border border-warn/30 bg-warn-soft p-4 text-warn-ink"
    >
      <WifiOff aria-hidden className="size-5 shrink-0" />
      <div className="min-w-0 flex-1 basis-48">
        <p className="text-[13px] font-semibold">Conexão indisponível</p>
        <p className="mt-1 text-[12px] leading-relaxed">
          {erro} Os dados exibidos podem estar desatualizados.
        </p>
      </div>
      <Button
        size="sm"
        variant="line"
        loading={reconectando}
        onClick={() => void iniciar()}
      >
        {reconectando ? 'Reconectando…' : 'Tentar novamente'}
      </Button>
    </section>
  )
}
