import { useEffect, useMemo, useState } from 'react'
import { Check, Copy, QrCode, ShieldCheck } from 'lucide-react'
import { Modal } from '@/components/molecules/Modal'
import { Button } from '@/components/atoms/Button'
import { money } from '@/lib/format'
import { codigoPix } from '@/lib/pix'
import { toast } from '@/store/toast'
import { useArena } from '@/store/arena'
import { QrCode as QrPix } from '@/components/atoms/QrCode'

interface Props {
  aberto: boolean
  aoFechar: () => void
  aoConfirmar: () => Promise<void> | void
  titulo: string
  resumo: string
  valor: number
  referencia: string
  rotuloBotao?: string
  /** O que a pessoa ganha ao pagar. Muda entre reserva avulsa e mensalidade. */
  nota?: string
}

export function ModalPix({
  aberto,
  aoFechar,
  aoConfirmar,
  titulo,
  resumo,
  valor,
  referencia,
  rotuloBotao = 'Já paguei',
  nota = 'Ao confirmar a simulação, o horário fica reservado no seu nome.',
}: Props) {
  const [copiado, setCopiado] = useState(false)
  const [confirmando, setConfirmando] = useState(false)
  const [erroConfirmacao, setErroConfirmacao] = useState<string>()
  const { chavePix, nome, cidade } = useArena((s) => s.configuracoes)

  useEffect(() => {
    setErroConfirmacao(undefined)
  }, [aberto])

  const codigo = useMemo(
    () =>
      codigoPix({
        valor,
        txid: referencia,
        chave: chavePix,
        nome,
        cidade: cidade.split(',')[0].trim(),
      }),
    [valor, referencia, chavePix, nome, cidade],
  )

  async function copiar() {
    try {
      await navigator.clipboard.writeText(codigo)
      setCopiado(true)
      toast.ok(
        'Código demonstrativo copiado',
        'Nenhuma transferência é necessária.',
      )
      window.setTimeout(() => setCopiado(false), 2500)
    } catch {
      toast.warn(
        'Não deu para copiar',
        'Selecione o código na tela e copie manualmente.',
      )
    }
  }

  return (
    <Modal
      aberto={aberto}
      aoFechar={aoFechar}
      travado={confirmando}
      titulo={titulo}
      descricao={resumo}
      rodape={
        <>
          <Button variant="quiet" onClick={aoFechar} disabled={confirmando}>
            Pagar depois
          </Button>
          <Button
            loading={confirmando}
            icon={
              confirmando ? undefined : <Check aria-hidden className="size-4" />
            }
            onClick={async () => {
              setConfirmando(true)
              setErroConfirmacao(undefined)
              try {
                await aoConfirmar()
              } catch {
                setErroConfirmacao(
                  'Não foi possível confirmar. Confira sua conexão e tente novamente.',
                )
              } finally {
                setConfirmando(false)
              }
            }}
          >
            {confirmando ? 'Confirmando…' : rotuloBotao}
          </Button>
        </>
      }
    >
      {erroConfirmacao && (
        <p
          role="alert"
          className="mb-5 rounded-m bg-danger-soft p-3 text-[13px] leading-relaxed text-danger-ink"
        >
          {erroConfirmacao}
        </p>
      )}
      <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-start">
        <QrPix semente={referencia} />

        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-semibold text-ink-3">Valor a pagar</p>
          <p className="num mt-1 text-[30px] leading-none font-extrabold tracking-[-0.04em] text-ink">
            {money(valor)}
          </p>
          <p className="mt-3 text-[13.5px] leading-relaxed text-ink-2">
            Use o botão <span className="text-ink">Já paguei</span> para simular
            a confirmação. O QR e o código abaixo são demonstrativos.
          </p>

          <div className="mt-4 rounded-m border border-hair bg-bg p-3">
            <p className="text-[11.5px] font-semibold text-ink-3">
              PIX copia e cola
            </p>
            <p className="mt-1.5 line-clamp-2 font-mono text-[11px] leading-snug break-all text-ink-2">
              {codigo}
            </p>
            <Button
              variant="line"
              size="sm"
              block
              className="mt-3"
              onClick={copiar}
              icon={
                copiado ? (
                  <Check aria-hidden className="size-4 text-ok" />
                ) : (
                  <Copy aria-hidden className="size-4" />
                )
              }
            >
              {copiado ? 'Código copiado' : 'Copiar código'}
            </Button>
          </div>
        </div>
      </div>

      <p className="mt-5 flex items-start gap-2 rounded-m bg-brand-soft/60 p-3 text-[12.5px] leading-relaxed text-brand-ink">
        <ShieldCheck aria-hidden className="mt-px size-4 shrink-0" />
        <span>{nota} Demonstração: nenhum valor é cobrado de verdade.</span>
      </p>

      <p className="mt-3 flex items-center gap-1.5 text-[11.5px] text-ink-3">
        <QrCode aria-hidden className="size-3.5" />
        Código gerado para a referência {referencia}
      </p>
    </Modal>
  )
}
