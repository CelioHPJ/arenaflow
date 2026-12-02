import { useState } from 'react'
import { Check, Copy, ExternalLink, Share2 } from 'lucide-react'
import { Button } from '@/components/atoms/Button'
import { Campo } from '@/components/molecules/Campo'
import { Modal } from '@/components/molecules/Modal'
import { useArena } from '@/store/arena'
import { toast } from '@/store/toast'

export function CompartilharReserva() {
  const nome = useArena((s) => s.configuracoes.nome)
  const [aberto, setAberto] = useState(false)
  const [copiado, setCopiado] = useState(false)
  const link = new URL('/reservar', window.location.origin).href

  async function copiar() {
    try {
      await navigator.clipboard.writeText(link)
      setCopiado(true)
    } catch {
      toast.info(
        'Selecione o link para copiar',
        'O endereço está no campo abaixo.',
      )
    }
  }

  return (
    <>
      <Button
        size="sm"
        variant="line"
        icon={<Share2 aria-hidden className="size-4" />}
        onClick={() => {
          setCopiado(false)
          setAberto(true)
        }}
      >
        Link de reserva
      </Button>
      <Modal
        aberto={aberto}
        aoFechar={() => setAberto(false)}
        titulo="Compartilhar link de reserva"
        descricao={nome}
        rodape={<Button onClick={() => setAberto(false)}>Concluir</Button>}
      >
        <p className="text-[14px] leading-relaxed text-ink-2">
          Envie este link para seus clientes ou coloque na bio do Instagram.
          Eles escolhem a quadra e o horário antes de se identificar.
        </p>
        <Campo
          className="mt-5"
          rotulo="Link público de reserva"
          value={link}
          readOnly
          onFocus={(e) => e.target.select()}
        />
        <div className="mt-4 flex flex-wrap gap-2">
          <Button
            size="sm"
            onClick={copiar}
            icon={
              copiado ? (
                <Check aria-hidden className="size-4" />
              ) : (
                <Copy aria-hidden className="size-4" />
              )
            }
          >
            {copiado ? 'Link copiado' : 'Copiar link'}
          </Button>
          <a
            href={link}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 rounded-s border border-hair-2 px-4 py-2.5 text-[13.5px] font-semibold text-ink transition-colors hover:bg-white/5"
          >
            <ExternalLink aria-hidden className="size-4" /> Abrir página
          </a>
        </div>
        <p role="status" className="mt-4 text-[12.5px] text-ink-3">
          {copiado
            ? 'Pronto para colar no WhatsApp ou em outra conversa.'
            : 'O link abre a demonstração. Nenhum pagamento real será cobrado.'}
        </p>
      </Modal>
    </>
  )
}
