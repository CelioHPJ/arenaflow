import type {
  Bloqueio,
  ConfiguracoesArena,
  Fatura,
  Mensalista,
  Quadra,
  Reserva,
  Solicitacao,
  Usuario,
} from '@/domain/tipos'
import {
  hoje,
  iso,
  jaPassou,
  mesRef,
  proximoDiaSemana,
  somaDias,
  somaMeses,
} from '@/domain/datas'

export const ESTABELECIMENTO = {
  nome: 'Arena Vila Nova',
  cidade: 'Belo Horizonte, MG',
  dono: 'Marcelo Andrade',
}

export const CONFIGURACOES_INICIAIS: ConfiguracoesArena = {
  nome: ESTABELECIMENTO.nome,
  cidade: ESTABELECIMENTO.cidade,
  responsavel: ESTABELECIMENTO.dono,
  telefone: '(31) 9 9876-0000',
  chavePix: 'arenavilanova@pix.com.br',
  horasCancelamento: 3,
  avisoSolicitacao: true,
  avisoAtraso: true,
  resumoDiario: false,
  aparencia: {
    logo: '',
    capa: 'https://images.unsplash.com/photo-1530869685324-333806073961?auto=format&fit=crop&w=1600&q=80',
    cor: '#086ABC',
    tema: 'noturno',
    fonte: 'esportiva',
    estilo: 'imersivo',
    titulo: 'Seu próximo jogo começa aqui.',
    descricao:
      'Reúna a turma, escolha sua quadra e garanta o melhor horário. A gente cuida do espaço, vocês fazem o jogo.',
    endereco: '',
    instagram: '',
    comodidades: ['Estacionamento', 'Vestiários', 'Iluminação noturna'],
  },
}

/* ------------------------------------------------------------------ pessoas */

export const JOGADOR_DEMO: Usuario = {
  id: 'u-rafael',
  nome: 'Rafael Menezes',
  telefone: '(31) 9 8123-4477',
  email: 'rafael.menezes@email.com',
  papel: 'jogador',
}

export const ADMIN_DEMO: Usuario = {
  id: 'u-marcelo',
  nome: 'Marcelo Andrade',
  telefone: '(31) 9 9876-0000',
  email: 'marcelo@arenavilanova.com.br',
  papel: 'admin',
}

/* ------------------------------------------------------------------ quadras */

const F = (id: string) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=720&q=72`

/* Fotos verificadas (HTTP 200) — as mesmas famílias usadas na landing. */
const FOTO_AREIA_REDE = F('photo-1530869685324-333806073961')
const FOTO_AREIA_JOGO = F('photo-1748645288738-aadf398bcd3e')
const FOTO_AREIA_PRAIA = F('photo-1636867921812-c975562cc5cf')
const FOTO_NOTURNA = F('photo-1641576733595-34f6488653fa')

export const QUADRAS: Quadra[] = [
  {
    id: 'q-areia-1',
    nome: 'Areia 1',
    esporte: 'areia',
    descricao: 'Vôlei de areia · descoberta · areia fina',
    precoHora: 110,
    abre: 7,
    fecha: 22,
    foto: FOTO_AREIA_JOGO,
    ativa: true,
  },
  {
    id: 'q-areia-2',
    nome: 'Areia 2',
    esporte: 'areia',
    descricao: 'Vôlei de areia · coberta · iluminada até 23h',
    precoHora: 120,
    abre: 7,
    fecha: 22,
    foto: FOTO_AREIA_REDE,
    ativa: true,
  },
  {
    id: 'q-areia-3',
    nome: 'Areia 3',
    esporte: 'areia',
    descricao: 'Vôlei e futevôlei · descoberta',
    precoHora: 100,
    abre: 8,
    fecha: 21,
    foto: FOTO_AREIA_PRAIA,
    ativa: true,
  },
  {
    id: 'q-society-central',
    nome: 'Society Central',
    esporte: 'society',
    descricao: 'Society 7 · grama sintética nova · vestiário',
    precoHora: 180,
    abre: 8,
    fecha: 22,
    foto: FOTO_NOTURNA,
    ativa: true,
  },
  {
    id: 'q-society-coberto',
    nome: 'Society Coberto',
    esporte: 'society',
    descricao: 'Society 5 · cobertura completa',
    precoHora: 210,
    abre: 8,
    fecha: 22,
    foto: FOTO_NOTURNA,
    ativa: false,
    motivoPausa: 'Troca da grama sintética até o fim do mês',
  },
]

/* -------------------------------------------------------------- mensalistas */

const faturasDe = (
  valor: number,
  meses: number,
  ultimoStatus: Fatura['status'],
): Fatura[] => {
  const base = hoje()
  const lista: Fatura[] = []
  for (let i = meses - 1; i >= 0; i--) {
    const d = somaMeses(base, -i)
    const ref = mesRef(d)
    const atual = i === 0
    lista.push({
      id: `f-${ref}-${valor}-${i}`,
      mes: ref,
      valor,
      status: atual ? ultimoStatus : 'pago',
      pagoEm:
        atual && ultimoStatus !== 'pago'
          ? undefined
          : iso(new Date(d.getFullYear(), d.getMonth(), 5)),
    })
  }
  return lista.reverse()
}

export const MENSALISTAS: Mensalista[] = [
  {
    id: 'm-rafael',
    jogadorId: JOGADOR_DEMO.id,
    jogadorNome: JOGADOR_DEMO.nome,
    telefone: JOGADOR_DEMO.telefone,
    quadraId: 'q-areia-2',
    diaSemana: 2,
    hora: 21,
    valorMensal: 480,
    status: 'ativo',
    desde: iso(somaMeses(hoje(), -7)),
    // Em aberto de propósito: é o que deixa o pagamento da mensalidade
    // visível na demonstração.
    faturas: faturasDe(480, 6, 'pendente'),
  },
  {
    id: 'm-bruno',
    jogadorId: 'u-bruno',
    jogadorNome: 'Bruno Tavares',
    telefone: '(31) 9 9432-1180',
    quadraId: 'q-society-central',
    diaSemana: 4,
    hora: 20,
    valorMensal: 720,
    status: 'ativo',
    desde: iso(somaMeses(hoje(), -14)),
    faturas: faturasDe(720, 6, 'pago'),
  },
  {
    id: 'm-camila',
    jogadorId: 'u-camila',
    jogadorNome: 'Camila Prado',
    telefone: '(31) 9 9021-7734',
    quadraId: 'q-areia-1',
    diaSemana: 1,
    hora: 19,
    valorMensal: 440,
    status: 'atrasado',
    desde: iso(somaMeses(hoje(), -5)),
    faturas: faturasDe(440, 5, 'atrasado'),
  },
  {
    id: 'm-thiago',
    jogadorId: 'u-thiago',
    jogadorNome: 'Thiago Nogueira',
    telefone: '(31) 9 8845-2290',
    quadraId: 'q-society-central',
    diaSemana: 6,
    hora: 10,
    valorMensal: 720,
    status: 'ativo',
    desde: iso(somaMeses(hoje(), -3)),
    faturas: faturasDe(720, 3, 'pendente'),
  },
  {
    id: 'm-juliana',
    jogadorId: 'u-juliana',
    jogadorNome: 'Juliana Reis',
    telefone: '(31) 9 9765-4412',
    quadraId: 'q-areia-3',
    diaSemana: 3,
    hora: 18,
    valorMensal: 400,
    status: 'ativo',
    desde: iso(somaMeses(hoje(), -9)),
    faturas: faturasDe(400, 6, 'pago'),
  },
  {
    id: 'm-anderson',
    jogadorId: 'u-anderson',
    jogadorNome: 'Anderson Ribeiro',
    telefone: '(31) 9 9188-6603',
    quadraId: 'q-areia-2',
    diaSemana: 5,
    hora: 22,
    valorMensal: 480,
    status: 'ativo',
    desde: iso(somaMeses(hoje(), -2)),
    faturas: faturasDe(480, 2, 'pago'),
  },
]

/** Diretório de clientes que a arena já conhece — usado para reconhecer o
 *  WhatsApp de quem chega pelo link público de reserva, sem login prévio. */
export const CLIENTES_CADASTRADOS: Usuario[] = [
  JOGADOR_DEMO,
  // O Rafael também é mensalista — entra uma vez só, com o cadastro completo.
  ...MENSALISTAS.filter((m) => m.jogadorId !== JOGADOR_DEMO.id).map((m) => ({
    id: m.jogadorId,
    nome: m.jogadorNome,
    telefone: m.telefone,
    email: '',
    papel: 'jogador' as const,
  })),
]

/* ------------------------------------------------------------ solicitações */

export const SOLICITACOES: Solicitacao[] = [
  {
    id: 's-vinicius',
    jogadorId: 'u-vinicius',
    jogadorNome: 'Vinícius Lopes',
    telefone: '(31) 9 9330-8821',
    quadraId: 'q-society-central',
    diaSemana: 2,
    hora: 19,
    criadaEm: iso(somaDias(hoje(), -2)),
    status: 'pendente',
  },
  {
    id: 's-patricia',
    jogadorId: 'u-patricia',
    jogadorNome: 'Patrícia Gomes',
    telefone: '(31) 9 8877-1245',
    quadraId: 'q-areia-1',
    diaSemana: 4,
    hora: 20,
    criadaEm: iso(somaDias(hoje(), -1)),
    status: 'pendente',
  },
  {
    id: 's-fernanda',
    jogadorId: 'u-fernanda',
    jogadorNome: 'Fernanda Castro',
    telefone: '(31) 9 9654-0098',
    quadraId: 'q-areia-2',
    diaSemana: 0,
    hora: 9,
    criadaEm: iso(hoje()),
    status: 'pendente',
  },
]

/* ----------------------------------------------------------------- reservas */

const CLIENTES = [
  ['u-leandro', 'Leandro Pires'],
  ['u-marcos', 'Marcos Vinícius'],
  ['u-fernanda', 'Fernanda Castro'],
  ['u-patricia', 'Patrícia Gomes'],
  ['u-vinicius', 'Vinícius Lopes'],
  ['u-camila', 'Camila Prado'],
  ['u-thiago', 'Thiago Nogueira'],
  ['u-juliana', 'Juliana Reis'],
  ['u-bruno', 'Bruno Tavares'],
  ['u-anderson', 'Anderson Ribeiro'],
  ['u-gustavo', 'Gustavo Almeida'],
  ['u-larissa', 'Larissa Monteiro'],
  ['u-eduardo', 'Eduardo Sampaio'],
  ['u-priscila', 'Priscila Duarte'],
  ['u-rodrigo', 'Rodrigo Bittencourt'],
  ['u-tatiane', 'Tatiane Moraes'],
] as const

/** Horário nobre por dia da semana — é onde a quadra realmente vende. */
export function horarioNobre(diaSemana: number): number[] {
  if (diaSemana === 0) return [8, 9, 10, 11, 16, 17, 18, 19]
  if (diaSemana === 6) return [8, 9, 10, 11, 15, 16, 17, 18, 19, 20]
  return [18, 19, 20, 21, 22]
}

/** Gerador determinístico: os números da demonstração não mudam a cada F5. */
function sorteio(semente: number) {
  let s = semente >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4_294_967_296
  }
}

/* Alguns horários fixos do jogador demo, para a aba "Minhas reservas" nunca
   aparecer vazia na demonstração. */
const DO_JOGADOR_DEMO: { dias: number; hora: number; quadraId: string }[] = [
  { dias: -9, hora: 20, quadraId: 'q-areia-2' },
  { dias: -4, hora: 21, quadraId: 'q-areia-1' },
  { dias: 1, hora: 20, quadraId: 'q-areia-2' },
  { dias: 4, hora: 20, quadraId: 'q-society-central' },
]

/**
 * Semana crível de uma arena que já roda: noites cheias, manhãs vazias durante
 * a semana, fins de semana movimentados de manhã e à tarde. Cobre do dia 1º do
 * mês (para o faturamento fechar) até duas semanas à frente.
 */
function reservasAvulsas(): Reserva[] {
  const base = hoje()
  const rand = sorteio(20260817)
  const out: Reserva[] = []
  let n = 0

  const primeiroDoMes = new Date(base.getFullYear(), base.getMonth(), 1)
  const inicio = Math.round(
    (primeiroDoMes.getTime() - base.getTime()) / 86_400_000,
  )

  const ocupado = new Set<string>()

  // Os horários do jogador demo entram primeiro e não são sorteados.
  for (const r of DO_JOGADOR_DEMO) {
    const data = iso(somaDias(base, r.dias))
    const quadra = QUADRAS.find((q) => q.id === r.quadraId)!
    ocupado.add(`${r.quadraId}|${data}|${r.hora}`)
    out.push({
      id: `r-demo-${n++}`,
      quadraId: r.quadraId,
      jogadorId: JOGADOR_DEMO.id,
      jogadorNome: JOGADOR_DEMO.nome,
      data,
      hora: r.hora,
      duracao: 1,
      valor: quadra.precoHora,
      status: jaPassou(data, r.hora) ? 'realizada' : 'confirmada',
      origem: 'app',
      criadaEm: iso(somaDias(base, r.dias - 6)),
    })
  }

  // Horários já tomados pelos mensalistas não podem ser sorteados de novo.
  for (const m of MENSALISTAS) {
    let dia = proximoDiaSemana(base, m.diaSemana)
    for (let s = 0; s < 8; s++) {
      ocupado.add(`${m.quadraId}|${iso(dia)}|${m.hora}`)
      dia = somaDias(dia, 7)
    }
  }

  for (let d = inicio; d <= 14; d++) {
    const dia = somaDias(base, d)
    const data = iso(dia)
    const nobres = horarioNobre(dia.getDay())

    for (const quadra of QUADRAS) {
      if (!quadra.ativa) continue

      for (let hora = quadra.abre; hora <= quadra.fecha; hora++) {
        const chave = `${quadra.id}|${data}|${hora}`
        if (ocupado.has(chave)) continue

        const nobre = nobres.includes(hora)
        // Quanto mais longe no futuro, menos gente já fechou.
        const futuro = d > 0 ? Math.max(0.35, 1 - d * 0.06) : 1
        const chance = (nobre ? 0.82 : 0.16) * futuro
        if (rand() > chance) continue

        const [jogadorId, jogadorNome] =
          CLIENTES[Math.floor(rand() * CLIENTES.length)]
        ocupado.add(chave)
        out.push({
          id: `r-${n++}`,
          quadraId: quadra.id,
          jogadorId,
          jogadorNome,
          data,
          hora,
          duracao: 1,
          valor: quadra.precoHora,
          status: jaPassou(data, hora) ? 'realizada' : 'confirmada',
          origem: rand() < 0.18 ? 'balcao' : 'app',
          criadaEm: iso(somaDias(dia, -Math.ceil(rand() * 9) - 1)),
        })
      }
    }
  }

  return out
}

/** Materializa o horário fixo dos mensalistas nas próximas 8 semanas. */
function reservasDeMensalistas(): Reserva[] {
  const base = hoje()
  const out: Reserva[] = []
  for (const m of MENSALISTAS) {
    if (m.status === 'encerrado') continue
    const quadra = QUADRAS.find((q) => q.id === m.quadraId)!
    let dia = proximoDiaSemana(base, m.diaSemana)
    for (let semana = 0; semana < 8; semana++) {
      out.push({
        id: `rm-${m.id}-${semana}`,
        quadraId: m.quadraId,
        jogadorId: m.jogadorId,
        jogadorNome: m.jogadorNome,
        data: iso(dia),
        hora: m.hora,
        duracao: 1,
        valor: quadra.precoHora,
        status: 'confirmada',
        origem: 'mensalista',
        criadaEm: m.desde,
      })
      dia = somaDias(dia, 7)
    }
  }
  return out
}

export const RESERVAS: Reserva[] = [
  ...reservasAvulsas(),
  ...reservasDeMensalistas(),
]

/* ---------------------------------------------------------------- bloqueios */

export const BLOQUEIOS: Bloqueio[] = [
  {
    id: 'b-1',
    quadraId: 'q-areia-1',
    data: iso(proximoDiaSemana(hoje(), 6)),
    hora: 8,
    motivo: 'Peneiramento da areia',
  },
  {
    id: 'b-2',
    quadraId: 'q-areia-1',
    data: iso(proximoDiaSemana(hoje(), 6)),
    hora: 9,
    motivo: 'Peneiramento da areia',
  },
  {
    id: 'b-3',
    quadraId: 'q-society-central',
    data: iso(somaDias(hoje(), 3)),
    hora: 22,
    motivo: 'Confraternização do time da casa',
  },
]
