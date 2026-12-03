import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type {
  Bloqueio,
  ConfiguracoesArena,
  EstadoSlot,
  Mensalista,
  Papel,
  Quadra,
  Reserva,
  Slot,
  Solicitacao,
  Usuario,
} from '@/domain/tipos'
import {
  hoje,
  iso,
  jaPassou,
  horasAte,
  mesRef,
  proximoDiaSemana,
  somaDias,
} from '@/domain/datas'
import {
  ADMIN_DEMO,
  BLOQUEIOS,
  CLIENTES_CADASTRADOS,
  CONFIGURACOES_INICIAIS,
  JOGADOR_DEMO,
  MENSALISTAS,
  QUADRAS,
  RESERVAS,
  SOLICITACOES,
  horarioNobre,
} from '@/mock/seed'
import { soDigitos } from '@/lib/format'

/** Cancelamento sem custo até 3h antes do jogo. */
export const HORAS_CANCELAMENTO_LIVRE = 3

export type DadosQuadra = Omit<Quadra, 'id' | 'ativa' | 'motivoPausa'> & {
  id?: string
}

const adminDemonstracao = (config: ConfiguracoesArena): Usuario => ({
  ...ADMIN_DEMO,
  nome: config.responsavel,
  telefone: config.telefone,
})

/** As ações aguardam a gravação da demo; a espera mantém o loading visível. */
const espera = (ms = 700) => new Promise((r) => setTimeout(r, ms))

interface ArenaState {
  carregando: boolean
  erroConexao: string | null
  reconectando: boolean
  usuario: Usuario | null
  configuracoes: ConfiguracoesArena
  configuracoesCompartilhadas: boolean

  quadras: Quadra[]
  reservas: Reserva[]
  bloqueios: Bloqueio[]
  mensalistas: Mensalista[]
  solicitacoes: Solicitacao[]
  /** Diretório de clientes já conhecidos pela arena — é nele que a chegada
   *  pelo link público reconhece um WhatsApp existente ou cadastra um novo. */
  clientes: Usuario[]

  /* ---- sessão ---- */
  iniciar: () => Promise<void>
  entrar: (nome: string, papel: Papel) => Promise<Usuario>
  /** Chegada anônima pelo link público: reconhece o WhatsApp já cadastrado ou
   *  cria a conta na hora, sem senha, e já deixa a sessão ativa. */
  identificar: (
    nome: string,
    telefone: string,
  ) => Promise<{ usuario: Usuario; novo: boolean }>
  /** Volta de quem já é cliente: só o WhatsApp, sem nome. `null` quando o
   *  número não está no diretório — aí a tela decide se oferece cadastro. */
  entrarPorWhatsapp: (telefone: string) => Promise<Usuario | null>
  sair: () => void

  /* ---- jogador ---- */
  /** Monta a reserva para a tela de pagamento, sem gravar: o horário só é
   *  ocupado de verdade em `pagarReserva`, no "Já paguei". */
  prepararReserva: (p: {
    quadraId: string
    data: string
    hora: number
    duracao: number
  }) => Reserva
  /** Grava a reserva já confirmada. `false` quando alguém ocupou algum dos
   *  horários enquanto o jogador pagava — aí nada é gravado. */
  pagarReserva: (reserva: Reserva) => Promise<boolean>
  /** Admin: confirma o pagamento de uma reserva que ficou pendente. */
  confirmarPagamento: (reservaId: string) => Promise<void>
  cancelarReserva: (reservaId: string) => Promise<void>
  solicitarMensalidade: (p: {
    quadraId: string
    diaSemana: number
    hora: number
  }) => Promise<void>
  pagarFatura: (mensalistaId: string, faturaId: string) => Promise<void>
  cancelarPlano: (mensalistaId: string) => Promise<void>

  /* ---- admin ---- */
  aprovarSolicitacao: (id: string) => Promise<void>
  recusarSolicitacao: (id: string, motivo?: string) => Promise<void>
  criarReservaManual: (p: {
    quadraId: string
    data: string
    hora: number
    jogadorNome: string
  }) => Promise<void>
  bloquearHorario: (p: {
    quadraId: string
    data: string
    hora: number
    motivo: string
  }) => Promise<void>
  liberarBloqueio: (id: string) => Promise<void>
  encerrarPlano: (mensalistaId: string) => Promise<void>
  alternarQuadra: (quadraId: string, motivo?: string) => Promise<void>
  salvarQuadra: (dados: DadosQuadra) => Promise<void>
  salvarConfiguracoes: (dados: Partial<ConfiguracoesArena>) => Promise<void>

  /* ---- modo demonstração (andaime; ver src/dev/flag.ts) ---- */
  /** Troca o perfil logado na hora, sem passar pelo login. */
  trocarPerfilDemo: (papel: Papel) => Usuario
  /** Descarta o que foi feito na demonstração e volta aos dados de exemplo. */
  restaurarDemo: () => Promise<void>
}

let seq = 0
const novoId = (p: string) => `${p}-${Date.now().toString(36)}-${++seq}`

export const DADOS_INICIAIS = {
  quadras: QUADRAS,
  reservas: RESERVAS,
  bloqueios: BLOQUEIOS,
  mensalistas: MENSALISTAS,
  solicitacoes: SOLICITACOES,
  clientes: CLIENTES_CADASTRADOS,
}

/** Coleções compartilhadas: cada uma é uma tabela no Supabase. */
export type Colecao = keyof typeof DADOS_INICIAIS
export const COLECOES = Object.keys(DADOS_INICIAIS) as Colecao[]

async function salvar(mudanca: (s: ArenaState) => Partial<ArenaState>) {
  const { alterarEConfirmar } = await import('@/store/sincronia')
  await alterarEConfirmar(() => useArena.setState(mudanca))
}

export const useArena = create<ArenaState>()(
  persist(
    (set, get) => ({
      carregando: true,
      erroConexao: null,
      reconectando: false,
      usuario: null,
      configuracoes: CONFIGURACOES_INICIAIS,
      configuracoesCompartilhadas: false,

      ...DADOS_INICIAIS,

      /* ------------------------------------------------------------- sessão --- */

      iniciar: async () => {
        set({ carregando: true })
        try {
          const { conectar } = await import('@/store/sincronia')
          await conectar()
        } catch {
          set({ erroConexao: 'Não foi possível carregar os dados da arena.' })
        } finally {
          set({ carregando: false })
        }
      },

      entrar: async (nome, papel) => {
        await espera(750)
        const base =
          papel === 'admin'
            ? adminDemonstracao(get().configuracoes)
            : JOGADOR_DEMO
        const limpo = nome.trim()
        const usuario: Usuario = limpo ? { ...base, nome: limpo } : base
        set({ usuario })
        return usuario
      },

      identificar: async (nome, telefone) => {
        await espera(600)
        const existente = clientePorTelefone(get(), telefone)
        if (existente) {
          set({ usuario: existente })
          return { usuario: existente, novo: false }
        }
        const novo: Usuario = {
          id: novoId('u'),
          nome: nome.trim(),
          telefone: telefone.trim(),
          email: '',
          papel: 'jogador',
        }
        await salvar((s) => ({
          usuario: novo,
          clientes: [...s.clientes, novo],
        }))
        return { usuario: novo, novo: true }
      },

      entrarPorWhatsapp: async (telefone) => {
        await espera(600)
        const cliente = clientePorTelefone(get(), telefone)
        if (cliente) set({ usuario: cliente })
        return cliente ?? null
      },

      sair: () => set({ usuario: null }),

      /* ---- modo demonstração (andaime; ver src/dev/flag.ts) ---- */
      // Sem `espera`: o atalho existe justamente para ser instantâneo.
      trocarPerfilDemo: (papel) => {
        const usuario =
          papel === 'admin'
            ? adminDemonstracao(get().configuracoes)
            : JOGADOR_DEMO
        set({ usuario })
        return usuario
      },

      restaurarDemo: async () => {
        await get().salvarConfiguracoes(CONFIGURACOES_INICIAIS)
        await salvar(() => DADOS_INICIAIS)
      },

      /* ------------------------------------------------------------ jogador --- */

      prepararReserva: ({ quadraId, data, hora, duracao }) => {
        const { usuario, quadras } = get()
        const quadra = quadras.find((q) => q.id === quadraId)!
        const reserva: Reserva = {
          id: novoId('r'),
          quadraId,
          jogadorId: usuario?.id ?? 'u-visitante',
          jogadorNome: usuario?.nome ?? 'Visitante',
          data,
          hora,
          duracao,
          valor: quadra.precoHora * duracao,
          status: 'aguardando_pagamento',
          origem: 'app',
          criadaEm: iso(hoje()),
        }
        return reserva
      },

      pagarReserva: async (reserva) => {
        // Confere com o banco, não só com a tela: ela pode estar parada há minutos.
        const { recarregar } = await import('@/store/sincronia')
        await Promise.all([espera(900), recarregar()])
        const grade = slotsDoDia(get(), reserva.quadraId, reserva.data)
        const livre = Array.from({ length: reserva.duracao }, (_, i) =>
          grade.find((x) => x.hora === reserva.hora + i),
        ).every((x) => x?.estado === 'livre')
        if (!livre) return false
        await salvar((s) => ({
          reservas: [...s.reservas, { ...reserva, status: 'confirmada' }],
        }))
        return true
      },

      confirmarPagamento: async (reservaId) => {
        await espera(900)
        await salvar((s) => ({
          reservas: s.reservas.map((r) =>
            r.id === reservaId ? { ...r, status: 'confirmada' } : r,
          ),
        }))
      },

      cancelarReserva: async (reservaId) => {
        await espera()
        await salvar((s) => ({
          reservas: s.reservas.map((r) =>
            r.id === reservaId ? { ...r, status: 'cancelada' } : r,
          ),
        }))
      },

      solicitarMensalidade: async ({ quadraId, diaSemana, hora }) => {
        await espera()
        const u = get().usuario
        if (!u) return
        const nova: Solicitacao = {
          id: novoId('s'),
          jogadorId: u.id,
          jogadorNome: u.nome,
          telefone: u.telefone,
          quadraId,
          diaSemana,
          hora,
          criadaEm: iso(hoje()),
          status: 'pendente',
        }
        await salvar((s) => ({ solicitacoes: [nova, ...s.solicitacoes] }))
      },

      pagarFatura: async (mensalistaId, faturaId) => {
        await espera(900)
        await salvar((s) => ({
          mensalistas: s.mensalistas.map((m) =>
            m.id !== mensalistaId
              ? m
              : {
                  ...m,
                  status: 'ativo',
                  faturas: m.faturas.map((f) =>
                    f.id === faturaId
                      ? { ...f, status: 'pago', pagoEm: iso(hoje()) }
                      : f,
                  ),
                },
          ),
        }))
      },

      cancelarPlano: async (mensalistaId) => {
        await espera()
        await encerrar(salvar, get, mensalistaId)
      },

      /* -------------------------------------------------------------- admin --- */

      aprovarSolicitacao: async (id) => {
        await espera()
        const s = get()
        const pedido = s.solicitacoes.find((x) => x.id === id)
        if (!pedido) return
        const quadra = s.quadras.find((q) => q.id === pedido.quadraId)!

        const novo: Mensalista = {
          id: novoId('m'),
          jogadorId: pedido.jogadorId,
          jogadorNome: pedido.jogadorNome,
          telefone: pedido.telefone,
          quadraId: pedido.quadraId,
          diaSemana: pedido.diaSemana,
          hora: pedido.hora,
          valorMensal: quadra.precoHora * 4,
          status: 'ativo',
          desde: iso(hoje()),
          faturas: [
            {
              id: novoId('f'),
              mes: mesRef(hoje()),
              valor: quadra.precoHora * 4,
              status: 'pendente',
            },
          ],
        }

        // O horário fixo passa a ocupar a agenda nas próximas 8 semanas.
        const novasReservas: Reserva[] = []
        let dia = proximoDiaSemana(hoje(), pedido.diaSemana)
        for (let semana = 0; semana < 8; semana++) {
          novasReservas.push({
            id: novoId('rm'),
            quadraId: pedido.quadraId,
            jogadorId: pedido.jogadorId,
            jogadorNome: pedido.jogadorNome,
            data: iso(dia),
            hora: pedido.hora,
            duracao: 1,
            valor: quadra.precoHora,
            status: 'confirmada',
            origem: 'mensalista',
            criadaEm: iso(hoje()),
          })
          dia = somaDias(dia, 7)
        }

        await salvar((st) => ({
          solicitacoes: st.solicitacoes.map((x) =>
            x.id === id ? { ...x, status: 'aprovada' } : x,
          ),
          mensalistas: [...st.mensalistas, novo],
          reservas: [...st.reservas, ...novasReservas],
        }))
      },

      recusarSolicitacao: async (id, motivo) => {
        await espera()
        await salvar((s) => ({
          solicitacoes: s.solicitacoes.map((x) =>
            x.id === id
              ? {
                  ...x,
                  status: 'recusada',
                  motivoRecusa: motivo?.trim() || undefined,
                }
              : x,
          ),
        }))
      },

      criarReservaManual: async ({ quadraId, data, hora, jogadorNome }) => {
        await espera()
        const quadra = get().quadras.find((q) => q.id === quadraId)!
        await salvar((s) => ({
          reservas: [
            ...s.reservas,
            {
              id: novoId('r'),
              quadraId,
              jogadorId: novoId('u'),
              jogadorNome: jogadorNome.trim() || 'Reserva no balcão',
              data,
              hora,
              duracao: 1,
              valor: quadra.precoHora,
              status: 'confirmada',
              origem: 'balcao',
              criadaEm: iso(hoje()),
            },
          ],
        }))
      },

      bloquearHorario: async ({ quadraId, data, hora, motivo }) => {
        await espera()
        await salvar((s) => ({
          bloqueios: [
            ...s.bloqueios,
            {
              id: novoId('b'),
              quadraId,
              data,
              hora,
              motivo: motivo.trim() || 'Bloqueado pelo administrador',
            },
          ],
        }))
      },

      liberarBloqueio: async (id) => {
        await espera(400)
        await salvar((s) => ({
          bloqueios: s.bloqueios.filter((b) => b.id !== id),
        }))
      },

      encerrarPlano: async (mensalistaId) => {
        await espera()
        await encerrar(salvar, get, mensalistaId)
      },

      salvarConfiguracoes: async (dados) => {
        const { salvarConfiguracoesCompartilhadas } =
          await import('@/store/configuracoesCompartilhadas')
        await salvarConfiguracoesCompartilhadas(dados)
      },

      salvarQuadra: async (dados) => {
        await espera(450)
        const s = get()
        const existente = s.quadras.find((q) => q.id === dados.id)
        if (dados.id && !existente)
          throw new Error(
            'Esta quadra não está mais disponível. Atualize a página.',
          )
        if (
          !dados.nome.trim() ||
          !Number.isFinite(dados.precoHora) ||
          dados.precoHora <= 0 ||
          !Number.isInteger(dados.abre) ||
          !Number.isInteger(dados.fecha) ||
          dados.abre < 0 ||
          dados.fecha > 23 ||
          dados.abre > dados.fecha
        )
          throw new Error(
            'Confira o nome, o preço e o horário de funcionamento.',
          )

        // Uma mudança de expediente não pode esconder compromissos existentes.
        const foraDoExpediente = (hora: number, duracao = 1) =>
          hora < dados.abre || hora + duracao - 1 > dados.fecha
        const dia = iso(hoje())
        const conflito =
          existente &&
          (s.reservas.some(
            (r) =>
              r.quadraId === existente.id &&
              r.data >= dia &&
              reservaVale(r) &&
              foraDoExpediente(r.hora, r.duracao),
          ) ||
            s.bloqueios.some(
              (b) =>
                b.quadraId === existente.id &&
                b.data >= dia &&
                foraDoExpediente(b.hora),
            ) ||
            s.mensalistas.some(
              (m) =>
                m.quadraId === existente.id &&
                m.status !== 'encerrado' &&
                foraDoExpediente(m.hora),
            ))
        if (conflito)
          throw new Error(
            'Há reservas, bloqueios ou mensalistas fora do novo expediente. Mantenha esses horários ou ajuste os compromissos antes de salvar.',
          )

        const quadra: Quadra = {
          ...dados,
          id: existente?.id ?? novoId('q'),
          nome: dados.nome.trim(),
          descricao: dados.descricao.trim(),
          ativa: existente?.ativa ?? true,
          motivoPausa: existente?.motivoPausa,
        }
        await salvar((st) => ({
          quadras: existente
            ? st.quadras.map((q) => (q.id === quadra.id ? quadra : q))
            : [...st.quadras, quadra],
        }))
      },

      alternarQuadra: async (quadraId, motivo) => {
        await espera(450)
        await salvar((s) => ({
          quadras: s.quadras.map((q) =>
            q.id !== quadraId
              ? q
              : {
                  ...q,
                  ativa: !q.ativa,
                  motivoPausa: q.ativa
                    ? motivo?.trim() || 'Pausada temporariamente'
                    : undefined,
                },
          ),
        }))
      },
    }),
    {
      /* A sessão é local. Configurações são um cache: o Supabase fornece a
         identidade compartilhada e confirma cada salvamento. */
      name: 'arenaflow-demo',
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        usuario: s.usuario,
        configuracoes: s.configuracoes,
      }),
      // Descarta o que versões antigas guardavam aqui (reservas, quadras…).
      merge: (salvo, atual) => ({
        ...atual,
        usuario: (salvo as Partial<ArenaState> | undefined)?.usuario ?? null,
        configuracoes: {
          ...CONFIGURACOES_INICIAIS,
          ...(salvo as Partial<ArenaState> | undefined)?.configuracoes,
          aparencia: {
            ...CONFIGURACOES_INICIAIS.aparencia,
            ...(salvo as Partial<ArenaState> | undefined)?.configuracoes
              ?.aparencia,
          },
        },
      }),
    },
  ),
)

/** Encerra o plano e devolve os horários futuros à agenda. */
async function encerrar(
  salvar: (fn: (s: ArenaState) => Partial<ArenaState>) => Promise<void>,
  get: () => ArenaState,
  mensalistaId: string,
) {
  const m = get().mensalistas.find((x) => x.id === mensalistaId)
  if (!m) return
  const de = iso(hoje())
  await salvar((s) => ({
    mensalistas: s.mensalistas.map((x) =>
      x.id === mensalistaId ? { ...x, status: 'encerrado' } : x,
    ),
    reservas: s.reservas.filter(
      (r) =>
        !(
          r.origem === 'mensalista' &&
          r.jogadorId === m.jogadorId &&
          r.quadraId === m.quadraId &&
          r.hora === m.hora &&
          r.data >= de
        ),
    ),
  }))
}

/* ======================================================================== */
/*  Leituras derivadas — funções puras sobre o estado                        */
/* ======================================================================== */

export type Arena = ArenaState

export const quadraPorId = (s: Arena, id: string) =>
  s.quadras.find((q) => q.id === id)

/** Cliente do diretório pelo WhatsApp, ignorando máscara e pontuação. */
const clientePorTelefone = (s: Arena, telefone: string) => {
  const digitos = soDigitos(telefone)
  return s.clientes.find((c) => soDigitos(c.telefone) === digitos)
}

/** Reserva que ainda vai acontecer (ou está esperando pagamento). */
const reservaAtiva = (r: Reserva) =>
  r.status === 'confirmada' || r.status === 'aguardando_pagamento'

/** Reserva que conta para agenda e números: tudo que não foi cancelado.
 *  Inclui as já realizadas — sem isso, o passado some dos relatórios. */
export const reservaVale = (r: Reserva) => r.status !== 'cancelada'

/** Monta a grade de horários de uma quadra num dia, já resolvida por estado. */
export function slotsDoDia(
  s: Arena,
  quadraId: string,
  data: string,
  usuarioId?: string,
): Slot[] {
  const quadra = quadraPorId(s, quadraId)
  if (!quadra) return []

  const doDia = s.reservas.filter(
    (r) => r.quadraId === quadraId && r.data === data && reservaVale(r),
  )
  const bloqueiosDoDia = s.bloqueios.filter(
    (b) => b.quadraId === quadraId && b.data === data,
  )

  const slots: Slot[] = []
  for (let hora = quadra.abre; hora <= quadra.fecha; hora++) {
    const bloqueio = bloqueiosDoDia.find((b) => b.hora === hora)
    const reserva = doDia.find(
      (r) => hora >= r.hora && hora < r.hora + r.duracao,
    )

    let estado: EstadoSlot = 'livre'
    if (jaPassou(data, hora)) estado = 'passou'
    else if (bloqueio) estado = 'bloqueado'
    else if (reserva) {
      if (reserva.origem === 'mensalista')
        estado = reserva.jogadorId === usuarioId ? 'meu_fixo' : 'mensalista'
      else estado = 'ocupado'
    }

    slots.push({
      hora,
      estado,
      quem: reserva?.jogadorNome,
      motivo: bloqueio?.motivo,
      reservaId: reserva?.id,
      valor: quadra.precoHora,
    })
  }
  return slots
}

/** Quantos horários livres a quadra ainda tem hoje. */
export function livresHoje(s: Arena, quadraId: string) {
  return slotsDoDia(s, quadraId, iso(hoje())).filter(
    (x) => x.estado === 'livre',
  ).length
}

export function minhasReservas(s: Arena, usuarioId: string) {
  const minhas = s.reservas.filter(
    (r) => r.jogadorId === usuarioId && r.origem !== 'mensalista',
  )
  const ordena = (a: Reserva, b: Reserva) =>
    a.data === b.data ? a.hora - b.hora : a.data.localeCompare(b.data)

  return {
    proximas: minhas
      .filter((r) => reservaAtiva(r) && !jaPassou(r.data, r.hora))
      .sort(ordena),
    historico: minhas
      .filter((r) => jaPassou(r.data, r.hora) || r.status === 'cancelada')
      .sort((a, b) => -ordena(a, b)),
  }
}

export const meuPlano = (s: Arena, usuarioId: string) =>
  s.mensalistas.find(
    (m) => m.jogadorId === usuarioId && m.status !== 'encerrado',
  )

export const minhaSolicitacao = (s: Arena, usuarioId: string) =>
  s.solicitacoes.find(
    (x) => x.jogadorId === usuarioId && x.status === 'pendente',
  )

export const podeCancelar = (r: Reserva, horas = HORAS_CANCELAMENTO_LIVRE) =>
  horasAte(r.data, r.hora) >= horas

export const solicitacoesPendentes = (s: Arena) =>
  s.solicitacoes.filter((x) => x.status === 'pendente')

const mensalistasAtivos = (s: Arena) =>
  s.mensalistas.filter((m) => m.status !== 'encerrado')

export const faturaDoMes = (m: Mensalista) =>
  m.faturas.find((f) => f.mes === mesRef(hoje()))

export const emAtraso = (s: Arena) =>
  mensalistasAtivos(s).filter((m) => faturaDoMes(m)?.status === 'atrasado')

/* ------------------------------------------------------------- métricas --- */

export interface Metricas {
  ocupacao: number
  mensalistas: number
}

export function metricas(s: Arena): Metricas {
  /* Ocupação do horário nobre nos últimos 7 dias. É o número que o dono usa:
     manhã de terça vazia é normal, sexta às 20h vazia é prejuízo. */
  const ativas = s.quadras.filter((q) => q.ativa)
  let capacidade = 0
  let ocupados = 0
  for (let d = -6; d <= 0; d++) {
    const dia = somaDias(hoje(), d)
    const data = iso(dia)
    const nobres = horarioNobre(dia.getDay())
    for (const q of ativas) {
      const horas = nobres.filter((h) => h >= q.abre && h <= q.fecha)
      capacidade += horas.length
      ocupados += s.reservas.filter(
        (r) =>
          r.quadraId === q.id &&
          r.data === data &&
          horas.includes(r.hora) &&
          reservaVale(r),
      ).length
    }
  }

  return {
    ocupacao: capacidade ? Math.round((ocupados / capacidade) * 100) : 0,
    mensalistas: mensalistasAtivos(s).length,
  }
}
