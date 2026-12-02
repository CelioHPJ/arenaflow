export type Papel = 'jogador' | 'admin'

export type Esporte = 'areia' | 'society'

export interface AparenciaArena {
  logo: string
  capa: string
  cor: string
  tema: 'noturno' | 'claro'
  fonte: 'esportiva' | 'classica'
  estilo: 'imersivo' | 'essencial'
  titulo: string
  descricao: string
  endereco: string
  instagram: string
  comodidades: string[]
}

export interface ConfiguracoesArena {
  nome: string
  cidade: string
  responsavel: string
  telefone: string
  chavePix: string
  horasCancelamento: number
  avisoSolicitacao: boolean
  avisoAtraso: boolean
  resumoDiario: boolean
  aparencia: AparenciaArena
}

export interface Usuario {
  id: string
  nome: string
  telefone: string
  email: string
  papel: Papel
}

export interface Quadra {
  id: string
  nome: string
  esporte: Esporte
  descricao: string
  precoHora: number
  /** Primeira hora que abre para reserva (inclusive). */
  abre: number
  /** Última hora que ainda pode ser reservada (inclusive). */
  fecha: number
  foto: string
  ativa: boolean
  /** Preenchido quando a quadra é pausada. */
  motivoPausa?: string
}

export type StatusReserva =
  | 'aguardando_pagamento'
  | 'confirmada'
  | 'realizada'
  | 'cancelada'

type OrigemReserva = 'app' | 'balcao' | 'mensalista'

export interface Reserva {
  id: string
  quadraId: string
  jogadorId: string
  jogadorNome: string
  /** ISO curto: 2026-08-22 */
  data: string
  /** Hora cheia: 19 */
  hora: number
  /** Quantas horas consecutivas a partir de `hora`. */
  duracao: number
  valor: number
  status: StatusReserva
  origem: OrigemReserva
  criadaEm: string
}

export interface Bloqueio {
  id: string
  quadraId: string
  data: string
  hora: number
  motivo: string
}

export type StatusPlano = 'ativo' | 'pendente' | 'atrasado' | 'encerrado'
export type StatusFatura = 'pago' | 'pendente' | 'atrasado'

export interface Fatura {
  id: string
  /** 2026-08 */
  mes: string
  valor: number
  status: StatusFatura
  pagoEm?: string
}

export interface Mensalista {
  id: string
  jogadorId: string
  jogadorNome: string
  telefone: string
  quadraId: string
  /** 0 = domingo … 6 = sábado */
  diaSemana: number
  hora: number
  valorMensal: number
  status: StatusPlano
  desde: string
  faturas: Fatura[]
}

export type StatusSolicitacao = 'pendente' | 'aprovada' | 'recusada'

export interface Solicitacao {
  id: string
  jogadorId: string
  jogadorNome: string
  telefone: string
  quadraId: string
  diaSemana: number
  hora: number
  criadaEm: string
  status: StatusSolicitacao
  motivoRecusa?: string
}

/** Estados possíveis de um horário na grade. A ordem importa: o primeiro que
 *  se aplica vence. */
export type EstadoSlot =
  | 'passou'
  | 'bloqueado'
  | 'meu_fixo'
  | 'mensalista'
  | 'ocupado'
  | 'livre'

export interface Slot {
  hora: number
  estado: EstadoSlot
  /** Quem está no horário, quando houver. */
  quem?: string
  motivo?: string
  reservaId?: string
  valor: number
}
