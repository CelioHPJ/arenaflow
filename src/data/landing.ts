import {
  CalendarClock,
  Palette,
  CalendarSync,
  ChartNoAxesColumn,
  Wrench,
  LayoutGrid,
  NotebookPen,
  MessageSquareOff,
  CircleDollarSign,
  type LucideIcon,
} from 'lucide-react'

export const WHATSAPP = '5531997028696'
export const WHATSAPP_EXIBICAO = '(31) 9 9702-8696'

/** Link do WhatsApp comercial, já com a mensagem escrita. */
export const linkWhatsapp = (texto?: string) =>
  `https://wa.me/${WHATSAPP}${texto ? `?text=${encodeURIComponent(texto)}` : ''}`

export const fotos = {
  /* Rede de vôlei sozinha na areia, luz baixa — o hero. */
  hero: 'https://images.unsplash.com/photo-1530869685324-333806073961',
  /* Jogo de vôlei de areia acontecendo. */
  jogo: 'https://images.unsplash.com/photo-1748645288738-aadf398bcd3e',
  /* Quadras vistas de cima, à noite, sob refletor. */
  noite: 'https://images.unsplash.com/photo-1641576733595-34f6488653fa',
}

export const img = (base: string, w: number) =>
  `${base}?auto=format&fit=crop&w=${w}&q=72`

export interface Dor {
  icon: LucideIcon
  titulo: string
  texto: string
}

export const dores: Dor[] = [
  {
    icon: NotebookPen,
    titulo: 'Duas reservas no mesmo horário',
    texto:
      'Uma reserva fica no caderno, outra na conversa. Sem uma agenda central, fica mais difícil saber qual horário está realmente livre.',
  },
  {
    icon: MessageSquareOff,
    titulo: 'Mensagem às 23h que ninguém responde',
    texto:
      'O jogador quer organizar a próxima partida, mas precisa esperar você responder para descobrir os horários disponíveis.',
  },
  {
    icon: CircleDollarSign,
    titulo: 'Quem pagou? Quem ficou pendente?',
    texto:
      'Procurar comprovantes e conferir mensalidades em conversas separadas toma o tempo que você poderia dedicar à arena.',
  },
]

export interface Recurso {
  icon: LucideIcon
  titulo: string
  texto: string
}

export const recursos: Recurso[] = [
  {
    icon: CalendarClock,
    titulo: 'Agenda online 24 horas',
    texto:
      'Sua quadra ganha um link próprio. O jogador vê o que está livre e fecha sozinho, de madrugada se quiser.',
  },
  {
    icon: Palette,
    titulo: 'Sua arena, sua identidade',
    texto:
      'Personalize logo, cores e capa. A página do jogador e o painel do dono acompanham a identidade da sua arena.',
  },
  {
    icon: CalendarSync,
    titulo: 'Mensalistas sob controle',
    texto:
      'Organize os horários fixos da semana e acompanhe as mensalidades pagas, pendentes e atrasadas.',
  },
  {
    icon: ChartNoAxesColumn,
    titulo: 'Painel financeiro',
    texto:
      'Consulte os recebimentos, a ocupação e a origem da receita para acompanhar a operação da arena.',
  },
  {
    icon: Wrench,
    titulo: 'Bloqueio de horário',
    texto:
      'Manutenção, torneio ou jogo dos amigos: bloqueia o horário e ele some da agenda pública na hora.',
  },
  {
    icon: LayoutGrid,
    titulo: 'Várias quadras, um painel',
    texto:
      'Society, areia, coberta. Cada quadra com seu preço, seu horário de funcionamento e sua agenda.',
  },
]

export interface Passo {
  titulo: string
  texto: string
}

export const passos: Passo[] = [
  {
    titulo: 'Você cadastra suas quadras',
    texto:
      'Defina as modalidades, os preços e os horários. Complete a página com a identidade da sua arena.',
  },
  {
    titulo: 'Compartilhe o link da arena',
    texto:
      'O mesmo link vale para o grupo do WhatsApp, a bio do Instagram e o cartaz na entrada da quadra.',
  },
  {
    titulo: 'O jogador escolhe o horário',
    texto:
      'Quadra, dia e horário: o jogador faz a reserva pelo celular, sem instalar um aplicativo.',
  },
  {
    titulo: 'Você acompanha no painel',
    texto:
      'Confira as reservas na agenda. O jogador recebe a confirmação na tela e pode compartilhar o resumo com a turma.',
  },
]

export const PRECO_ESSENCIAL = 129
export const PRECO_EXPANSAO = 199
export type PlanoId = 'essencial' | 'expansao'

export const recursosDosPlanos = [
  'Agenda online e reservas ilimitadas',
  'Logo, cores e capa da sua arena',
  'Gestão de mensalistas e mensalidades',
  'Painel financeiro e taxa de ocupação',
  'Bloqueio de horários por quadra',
]

export const planos: {
  id: PlanoId
  nome: string
  capacidade: string
  preco: number
  descricao: string
  detalhe: string
  acao: string
}[] = [
  {
    id: 'essencial',
    nome: 'Essencial',
    capacidade: 'Até 3 quadras',
    preco: PRECO_ESSENCIAL,
    descricao: 'Para organizar as reservas e o dia a dia da sua arena.',
    detalhe: 'Uma unidade com até três quadras no mesmo painel.',
    acao: 'Conhecer o Essencial',
  },
  {
    id: 'expansao',
    nome: 'Expansão',
    capacidade: 'De 4 a 8 quadras',
    preco: PRECO_EXPANSAO,
    descricao: 'Para espaços maiores, com mais quadras para administrar.',
    detalhe: 'Uma unidade com quatro a oito quadras no mesmo painel.',
    acao: 'Conversar sobre o Expansão',
  },
]
