import type { ConfiguracoesArena, Quadra, Reserva } from '@/domain/tipos'
import { deIso, hh } from '@/domain/datas'
import { money } from '@/lib/format'

export function enderecoArena(config: ConfiguracoesArena) {
  const endereco = config.aparencia.endereco.trim()
  const cidade = config.cidade.trim()
  if (!endereco) return ''
  return cidade &&
    !endereco
      .toLocaleLowerCase('pt-BR')
      .includes(cidade.toLocaleLowerCase('pt-BR'))
    ? `${endereco}, ${cidade}`
    : endereco
}

export function linkComoChegar(config: ConfiguracoesArena) {
  const endereco = enderecoArena(config)
  return endereco
    ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(endereco)}`
    : undefined
}

/** Resumo da partida: não contém telefone, dados de sessão ou código PIX. */
export function linkCompartilharReserva(
  reserva: Reserva,
  quadra: Quadra,
  config: ConfiguracoesArena,
) {
  if (reserva.status !== 'confirmada') return undefined
  const data = new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(deIso(reserva.data))
  const endereco = enderecoArena(config)
  const mapa = linkComoChegar(config)
  const texto = [
    `Vamos jogar na ${config.nome}?`,
    `Quadra: ${quadra.nome}`,
    `Data: ${data}`,
    `Horário: ${hh(reserva.hora)} às ${hh(reserva.hora + reserva.duracao)}`,
    `Valor da reserva: ${money(reserva.valor)}`,
    ...(endereco ? [`Endereço: ${endereco}`, `Como chegar: ${mapa}`] : []),
    '',
    'Reserva na demonstração ArenaFlow. Nenhum pagamento real foi realizado.',
  ].join('\n')
  return `https://wa.me/?text=${encodeURIComponent(texto)}`
}
