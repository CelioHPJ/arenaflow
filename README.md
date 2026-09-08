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
  index.css              tokens do sistema visual (@theme) + base
  domain/
    tipos.ts             Quadra, Reserva, Mensalista, Solicitação, Slot…
    datas.ts             datas em ISO curto, "hoje/amanhã", horas até o jogo
  mock/seed.ts           dados iniciais, gerados em relação à data de hoje
  store/
    arena.ts             estado global + ações + leituras derivadas
    toast.ts             avisos globais
  app/
    Login.tsx            identificação + perfil de teste
    guards.tsx           ExigeSessao e ExigeAdmin
    rotas.tsx            rotas do sistema
    jogador/
      LayoutJogador.tsx  abas fixas (rodapé no celular, topo no desktop)
      Reservar.tsx       filtro por esporte + cards das quadras
      FluxoReserva.tsx   dia → horário → confirmação → PIX → sucesso
      MinhasReservas.tsx próximas, plano e histórico
      Perfil.tsx         dados, plano, faturas, cancelamento
      ModalPix.tsx       QR + copia e cola, usado na reserva e na mensalidade
      componentes/       SeletorDia, GradeHorarios, SolicitarFixo
  landing/
    LandingPage.tsx      monta as seções na ordem da página
    data.ts              conteúdo e fotos (URLs do Unsplash verificadas)
    sections/            Header, Hero, Problema, Funcionalidades,
                         ComoFunciona, Calculadora, Plano, Contato, Footer
    components/          PhoneMockup (o app renderizado em HTML, não imagem)
  ui/                    Button, Badge, Logo, Reveal, Skeleton, Toaster —
                         compartilhados entre landing e sistema
  lib/                   cn, formatação pt-BR (moeda, data, máscara de celular)
```

### Estado global

`useArena` (Zustand) guarda tudo em memória: usuário logado, quadras, reservas,
bloqueios, mensalistas e solicitações. As ações simulam ida ao servidor com um
atraso curto, para os botões terem estado de carregamento de verdade.

Leituras derivadas moram no mesmo arquivo como funções puras — `slotsDoDia`,
`minhasReservas`, `meuPlano`, `metricas`, `podeCancelar`. Duas distinções
importam: `reservaAtiva` é o que ainda vai acontecer; `reservaVale` é tudo que
não foi cancelado, e é o que conta para agenda e relatórios.

Regra de negócio embutida: cancelamento sem custo até **3 horas** antes do jogo
(`HORAS_CANCELAMENTO_LIVRE`).

A identidade visual está documentada em [DESIGN.md](./DESIGN.md). Leia antes de
criar tela nova — a landing e o sistema compartilham os mesmos tokens e
componentes.
