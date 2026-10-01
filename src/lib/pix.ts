/**
 * Gera um código PIX "copia e cola" no formato BR Code para a demonstração.
 * A estrutura (TLV + CRC16) é a real; a chave e o TXID são fictícios — nenhum
 * pagamento acontece de verdade.
 */

const tlv = (id: string, valor: string) =>
  id + `${valor.length}`.padStart(2, '0') + valor

function crc16(payload: string) {
  let crc = 0xffff
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8
    for (let b = 0; b < 8; b++) {
      crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0')
}

const semAcento = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()

export function codigoPix({
  chave = 'arenavilanova@pix.com.br',
  nome = 'ARENA VILA NOVA',
  cidade = 'BELO HORIZONTE',
  valor,
  txid,
}: {
  chave?: string
  nome?: string
  cidade?: string
  valor: number
  txid: string
}) {
  const id = semAcento(txid).replace(/[^A-Z0-9]/g, '').slice(0, 25) || 'ARENAFLOW'
  const corpo =
    tlv('00', '01') +
    tlv('26', tlv('00', 'BR.GOV.BCB.PIX') + tlv('01', chave)) +
    tlv('52', '0000') +
    tlv('53', '986') +
    tlv('54', valor.toFixed(2)) +
    tlv('58', 'BR') +
    tlv('59', semAcento(nome).slice(0, 25)) +
    tlv('60', semAcento(cidade).slice(0, 15)) +
    tlv('62', tlv('05', id)) +
    '6304'
  return corpo + crc16(corpo)
}

/**
 * Matriz determinística para desenhar um QR ilustrativo. Não codifica dados —
 * é a representação visual do código acima na tela de pagamento.
 */
export function matrizQr(semente: string, lado = 29) {
  let h = 2166136261
  for (let i = 0; i < semente.length; i++) {
    h = Math.imul(h ^ semente.charCodeAt(i), 16777619) >>> 0
  }
  const proximo = () => {
    h = (Math.imul(h, 1664525) + 1013904223) >>> 0
    return h / 4_294_967_296
  }

  const m: boolean[][] = Array.from({ length: lado }, () =>
    Array.from({ length: lado }, () => proximo() > 0.52),
  )

  // Três marcadores de posição, como num QR de verdade.
  const marcador = (linha: number, coluna: number) => {
    for (let y = -1; y <= 7; y++) {
      for (let x = -1; x <= 7; x++) {
        const ly = linha + y
        const lx = coluna + x
        if (ly < 0 || lx < 0 || ly >= lado || lx >= lado) continue
        const borda = y === 0 || y === 6 || x === 0 || x === 6
        const centro = y >= 2 && y <= 4 && x >= 2 && x <= 4
        const dentro = y >= 0 && y <= 6 && x >= 0 && x <= 6
        m[ly][lx] = dentro && (borda || centro)
      }
    }
  }
  marcador(0, 0)
  marcador(0, lado - 7)
  marcador(lado - 7, 0)

  // Linhas de sincronismo.
  for (let i = 8; i < lado - 8; i++) {
    m[6][i] = i % 2 === 0
    m[i][6] = i % 2 === 0
  }

  return m
}
