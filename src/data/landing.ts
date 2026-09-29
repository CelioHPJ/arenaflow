import {
  CalendarClock,
  QrCode,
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
      'O caderno da recepção e a conversa no seu celular nunca batem. Quando não batem, quem descobre é o time que chegou por último.',
  },
  {
    icon: MessageSquareOff,
    titulo: 'Mensagem às 23h que ninguém responde',
    texto:
      'O jogador quer fechar o sábado agora. Se você está dormindo, ele manda a mesma mensagem para a quadra do lado.',
  },
  {
    icon: CircleDollarSign,
    titulo: 'Furou em cima da hora e não pagou nada',
    texto:
      'Sem pagamento antecipado, cancelar sai de graça para quem reservou. O prejuízo do horário vazio fica todo com você.',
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
    icon: QrCode,
    titulo: 'PIX antecipado',
    texto:
      'A reserva só entra na agenda depois do pagamento confirmado. Horário furado vira exceção, não rotina.',
  },
  {
    icon: CalendarSync,
    titulo: 'Mensalistas sob controle',
    texto:
      'Horário fixo toda semana, aprovado por você. O sistema cobra, avisa o atraso e mostra quem está em dia.',
  },
  {
    icon: ChartNoAxesColumn,
    titulo: 'Painel financeiro',
    texto:
      'Faturamento do mês, taxa de ocupação e os horários que mais rendem — em uma tela, sem planilha.',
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
      'Nome, tipo de esporte, preço da hora e horário de funcionamento. Leva uns quatro minutos por quadra.',
  },
  {
    titulo: 'Manda o link no grupo',
    texto:
      'O mesmo link vale para o grupo do WhatsApp, a bio do Instagram e o cartaz na entrada da quadra.',
  },
  {
    titulo: 'O jogador escolhe e paga',
    texto:
      'Ele vê os horários livres, escolhe o dele e paga no PIX. Tudo pelo celular, sem instalar nada.',
  },
  {
    titulo: 'A reserva já entra confirmada',
    texto:
      'Aparece na sua agenda com nome e telefone. Você só precisa abrir o portão na hora certa.',
  },
]

export const inclusos = [
  'Reservas ilimitadas, sem taxa por agendamento',
  'Pagamento no PIX com confirmação automática',
  'Gestão de mensalistas com cobrança mensal',
  'Painel financeiro e taxa de ocupação',
  'Até 3 quadras no plano inicial',
  'Suporte por WhatsApp em horário comercial',
]
