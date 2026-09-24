# ArenaFlow

Protótipo de frontend do ArenaFlow — sistema de agendamento e gestão para
quadras esportivas (vôlei de areia, society). Sem back-end: os dados são
simulados em memória.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # typecheck + build de produção
```

## Rotas

| Rota | O que é | Etapa |
| --- | --- | --- |
| `/` | Landing page comercial | ✅ entregue |
| `/app` | Tela de login (perfil de teste: jogador ou dono) | ✅ entregue |
| `/app/reservar` · `/app/reservas` · `/app/perfil` | Área do jogador | ✅ entregue |
| `/app/reservar/:quadraId` | Fluxo de reserva: dia, horário, PIX | ✅ entregue |
| `/app/admin` | Painel do dono da quadra (protegido) | 5 |

Sem sessão, qualquer rota interna volta para `/app`. Jogador que tentar abrir
`/app/admin` é devolvido para a própria área com um aviso.

## Stack

React 19 + TypeScript · Vite · React Router · Zustand · Tailwind CSS v4 ·
lucide-react. Alias `@/` aponta para `src/`.

## Estrutura

```
src/
  main.tsx               roteador raiz (landing, link público, /app)
  index.css              tokens do sistema visual (@theme) + base
  components/            Atomic Design — cada nível só importa dos de baixo
    atoms/               Avatar, Badge, Button, Logo, QrCode, Reveal, Skeleton
    molecules/           Campo, CardResumo, Chave, ControleDeslizante,
                         EstadoVazio, LinhaFatura, MenuDiscreto, Metrica,
                         Modal, Painel, Pills, Secao, SeletorDia
    organisms/           CabecalhoPagina, CardQuadra, CartaoHora, EscolhaSlot,
                         GradeHorarios, Graficos, LinhaReserva, ModalPix,
                         SolicitarFixo, Toaster
      landing/           Header, Hero, Problema, Funcionalidades, ComoFunciona,
                         Calculadora, Plano, Contato, Footer, PhoneMockup
    templates/           LayoutAdmin, LayoutJogador, LayoutPublico,
                         CarregandoSessao
  pages/
    LandingPage.tsx      monta as seções da landing na ordem da página
    Login.tsx            identificação + perfil de teste
    NotFound.tsx
    jogador/             Reservar, FluxoReserva, MinhasReservas, Perfil
    admin/               Dashboard, Agenda, Solicitacoes, Mensalistas,
                         Quadras, Clientes, Configuracoes
  routes/
    rotas.tsx            rotas do sistema (/app)
    guards.tsx           ExigeSessao e ExigeAdmin
  data/landing.ts        conteúdo e fotos da landing (URLs do Unsplash verificadas)
  domain/
    tipos.ts             Quadra, Reserva, Mensalista, Solicitação, Slot…
    datas.ts             datas em ISO curto, "hoje/amanhã", horas até o jogo
  mock/seed.ts           dados iniciais, gerados em relação à data de hoje
  store/
    arena.ts             estado global + ações + leituras derivadas
    toast.ts             avisos globais
  lib/                   cn, formatação pt-BR (moeda, máscara de celular), PIX
  dev/                   modo demonstração (andaime removível, ver dev/flag.ts)
```

### Estado global

`useArena` (Zustand) guarda usuário logado, quadras, reservas, bloqueios,
mensalistas, solicitações e clientes. O estado é salvo no `localStorage`
(chave `arenaflow-demo`) para sobreviver a um F5, mas só vale no mesmo dia: os
dados de exemplo são gerados em relação a hoje. O "Modo dev" tem um atalho para
restaurar os dados de exemplo. As ações simulam ida ao servidor com um
atraso curto, para os botões terem estado de carregamento de verdade.

Leituras derivadas moram no mesmo arquivo como funções puras — `slotsDoDia`,
`minhasReservas`, `meuPlano`, `metricas`, `podeCancelar`. Duas distinções
importam: `reservaAtiva` (interna) é o que ainda vai acontecer; `reservaVale` é
tudo que não foi cancelado, e é o que conta para agenda e relatórios.

Regra de negócio embutida: cancelamento sem custo até **3 horas** antes do jogo
(`HORAS_CANCELAMENTO_LIVRE`).

A identidade visual está documentada em [DESIGN.md](./DESIGN.md). Leia antes de
criar tela nova — a landing e o sistema compartilham os mesmos tokens e
componentes.
