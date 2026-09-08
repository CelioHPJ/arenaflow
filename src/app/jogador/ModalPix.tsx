import { useMemo, useState } from 'react'
import { Check, Copy, QrCode, ShieldCheck } from 'lucide-react'
import { Modal } from '@/ui/Modal'
import { Button } from '@/ui/Button'
import { money } from '@/lib/format'
import { codigoPix, matrizQr } from '@/lib/pix'
import { toast } from '@/store/toast'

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

function Qr({ semente }: { semente: string }) {
  const matriz = useMemo(() => matrizQr(semente), [semente])
  const lado = matriz.length
  return (
    <svg
      viewBox={`0 0 ${lado} ${lado}`}
      role="img"
      aria-label="QR Code do PIX (ilustrativo)"
      className="size-[172px] shrink-0 rounded-m bg-white p-2 sm:size-[184px]"
    >
      {matriz.map((linha, y) =>
        linha.map((preenchido, x) =>
          preenchido ? (
            <rect
              key={`${y}-${x}`}
              x={x}
              y={y}
              width={1.04}
              height={1.04}
              fill="#0A0C10"
            />
          ) : null,
        ),
      )}
    </svg>
  )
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
  nota = 'O horário fica reservado no seu nome enquanto o pagamento é confirmado.',
}: Props) {
  const [copiado, setCopiado] = useState(false)
  const [confirmando, setConfirmando] = useState(false)

  const codigo = useMemo(
    () => codigoPix({ valor, txid: referencia }),
    [valor, referencia],
  )

  async function copiar() {
    try {
      await navigator.clipboard.writeText(codigo)
      setCopiado(true)
      toast.ok('Código copiado', 'Cole no aplicativo do seu banco.')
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
            icon={confirmando ? undefined : <Check aria-hidden className="size-4" />}
            onClick={async () => {
              setConfirmando(true)
              await aoConfirmar()
              setConfirmando(false)
            }}
          >
            {confirmando ? 'Confirmando…' : rotuloBotao}
          </Button>
        </>
      }
    >
      <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-start">
        <Qr semente={referencia} />

        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-semibold text-ink-3">Valor a pagar</p>
          <p className="num mt-1 text-[30px] leading-none font-extrabold tracking-[-0.04em] text-ink">
            {money(valor)}
          </p>
          <p className="mt-3 text-[13.5px] leading-relaxed text-ink-2">
            Abra o app do banco, escolha <span className="text-ink">PIX</span> e
            aponte para o código — ou use o copia e cola abaixo.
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
