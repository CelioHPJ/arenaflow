import { useMemo } from 'react'
import { matrizQr } from '@/lib/pix'

/** QR Code ilustrativo do PIX, gerado a partir de uma semente estável. */
export function QrCode({ semente }: { semente: string }) {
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
