# ArenaFlow

Demonstração comercial do ArenaFlow — sistema de agendamento e gestão para
quadras esportivas (vôlei de areia e society). O frontend usa dados de exemplo
compartilhados pelo Supabase, com sincronização entre aparelhos. Login,
pagamentos e avisos de WhatsApp continuam simulados.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # typecheck + build de produção
npm run lint     # análise estática
```

Para conectar a demonstração, configure `VITE_SUPABASE_URL` e
`VITE_SUPABASE_PUBLISHABLE_KEY` (ou a chave legada `VITE_SUPABASE_ANON_KEY`) no
`.env.local`. O esquema usado está em `supabase/schema.sql`. Não coloque chaves
secretas no frontend. A configuração de hospedagem na Vercel já inclui as
reescritas das rotas da SPA.

## Rotas

| Rota | O que é | Etapa |
| --- | --- | --- |
| `/` | Landing page comercial | ✅ entregue |
| `/reservar` · `/reservar/:quadraId` | Link público, com identificação depois da escolha do horário | ✅ entregue |
| `/app` | Tela de login (perfil de teste: jogador ou dono) | ✅ entregue |
| `/app/reservar` · `/app/reservas` · `/app/perfil` | Área do jogador | ✅ entregue |
| `/app/reservar/:quadraId` | Fluxo de reserva: dia, horário, PIX | ✅ entregue |
| `/app/admin` | Dashboard do dono da quadra | ✅ entregue |
| `/app/admin/agenda` · `/app/admin/solicitacoes` | Agenda e aprovação de horários fixos | ✅ entregue |
| `/app/admin/mensalistas` · `/app/admin/clientes` | Planos, faturas e diretório de clientes | ✅ entregue |
| `/app/admin/quadras` | Cadastro, edição, pausa e reativação de quadras | ✅ entregue |
| `/app/admin/configuracoes` | Dados da arena e preferências compartilhadas | ✅ entregue |
| `/app/admin/meu-site` | Logo, capa, cores, temas e apresentação da arena com prévia | ✅ entregue |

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
    sincronia.ts         persistência das coleções + Supabase Realtime
    toast.ts             avisos globais
  lib/                   cn, formatação pt-BR (moeda, máscara de celular), PIX
  dev/                   modo demonstração (andaime removível, ver dev/flag.ts)
```

### Estado global

`useArena` (Zustand) guarda usuário logado, configurações, quadras, reservas,
bloqueios, mensalistas, solicitações e clientes. As seis coleções são gravadas
no Supabase e acompanhadas por Realtime. Configurações e identidade são
compartilhadas pela tabela `meta`; a sessão e um cache das configurações ficam
no `localStorage` deste navegador (chave `arenaflow-demo`).

`configuracoesCompartilhadas.ts` confirma a gravação antes de mostrar sucesso.
A cada três segundos, com a página visível, verifica uma revisão pequena;
logo e capa só são baixados quando a revisão muda. Também verifica ao voltar
para a página e ao recuperar a conexão. Nenhuma migração é necessária: usa as
chaves `configuracoes` e `configuracoes_revisao` na tabela `meta` existente.

Os dados de exemplo são criados apenas em um banco novo e vazio. As mudanças
ficam preservadas nos próximos dias. O menu **Demonstração** permite restaurar
os dados manualmente: essa ação afeta as coleções em todos os aparelhos e restaura as
configurações em todos os aparelhos. As ações de reserva têm uma espera curta para mostrar
os estados de carregamento. As ações aguardam a fila do banco antes de mostrar
sucesso; falhas liberam nova tentativa e desfazem a alteração local quando possível.

Leituras derivadas moram no mesmo arquivo como funções puras — `slotsDoDia`,
`minhasReservas`, `meuPlano`, `metricas`, `podeCancelar`. Duas distinções
importam: `reservaAtiva` (interna) é o que ainda vai acontecer; `reservaVale` é
tudo que não foi cancelado, e é o que conta para agenda e relatórios.

O prazo de cancelamento começa em **3 horas** e pode ser alterado em
Configurações. O faturamento soma reservas avulsas e faturas de mensalistas
marcadas como pagas, pela data do pagamento. A receita por origem usa esses
valores, sem proporções fictícias de cartão ou dinheiro. Nome, cidade, responsável e chave Pix salvos são usados nas
telas da demonstração e no código copia e cola. O QR é ilustrativo. Salvar
preferências de avisos não dispara mensagens reais.

Em **Meu site**, o dono personaliza o nome e a cidade, envia seu logo e uma
foto de capa, escolhe cor, tema claro ou noturno e tipografia, e monta a
apresentação da página de reservas. Há duas composições: foto em destaque ou
texto e foto lado a lado. Chamada, descrição, endereço, Instagram e comodidades
completam a identidade. A prévia usa as alterações antes de salvar; o logo, a
cor, o tema e a tipografia salvos também são aplicados ao painel e à área do
jogador. A landing comercial mantém a marca ArenaFlow.

Após confirmar uma reserva, o jogador pode usar **Compartilhar reserva** para
abrir o WhatsApp com arena, quadra, data completa, horário, valor e endereço.
O jogador escolhe o contato ou grupo e confirma o envio. O resumo identifica
a simulação e não inclui telefone do jogador nem código PIX. O botão também
aparece nas próximas reservas confirmadas em **Minhas reservas**.

**Como chegar** abre as direções no Google Maps, usando o endereço e a cidade
cadastrados em **Meu site**. Aparece na apresentação da arena, na confirmação
e nas próximas reservas. Sem endereço cadastrado, o botão fica oculto.

Na demonstração, as imagens são guardadas junto às configurações no Supabase
(PNG, JPG ou WebP; logo até 300 KB, capa até 1 MB). A identidade aparece nos
outros navegadores ao abrir a página ou em até alguns segundos quando ela já
está aberta. Todos os visitantes usam a mesma arena de demonstração. O
isolamento entre arenas fica para a integração de produção.

### Conferir a identidade entre computador e celular

1. No computador, entre como dono e abra **Meu site**. Mude o nome, a cor ou a
   capa e clique em **Salvar identidade**. Aguarde a confirmação do salvamento.
2. No celular, abra `https://arenaflow-sand.vercel.app/reservar`. A mesma marca
   deve aparecer, mesmo sem login e sem copiar a sessão do computador.
3. Mantenha a página aberta no celular e salve outra mudança no computador.
   Ela deve aparecer em alguns segundos. Feche e reabra a página para conferir
   que a identidade continua salva.
4. Se o banco estiver indisponível, o editor mostra erro e mantém a prévia
   para tentar novamente. Não considera um salvamento local como confirmação.

### Recuperação da conexão

Se o primeiro acesso ao banco falhar, o aplicativo mantém um aviso visível e
um botão **Tentar novamente**. Enquanto a página está visível, tenta recuperar
a conexão a cada cinco segundos, sem exigir um F5. Voltar à página ou recuperar
a rede também provoca uma nova verificação. Se o Realtime estiver indisponível,
a agenda é atualizada por consultas periódicas.

Uma falha ao conferir os horários impede a confirmação da reserva. O modal de
PIX mostra o erro e libera o botão para tentar novamente, mantendo a seleção.

### Validação do fluxo entre dono e jogador

Em 03/12/2026, o fluxo foi exercitado no site publicado em duas sessões
independentes do Chromium (admin no desktop e cliente com tela de celular),
usando a API real sem substituir suas respostas. Cada gravação foi conferida
diretamente no Supabase:

- Identidade salva pelo dono e carregada pelo cliente.
- Cadastro de quadra, identificação de cliente e reserva com PIX simulado.
- Reserva aparecendo na agenda do dono e em Minhas reservas.
- Cancelamento da reserva e liberação do horário.
- Solicitação de horário fixo, aprovação pelo dono, criação do plano e das oito
  reservas recorrentes.
- Pagamento simulado da mensalidade, recarga do perfil e encerramento do plano.

A recuperação de uma falha inicial e a perda de rede durante a confirmação
também foram verificadas na versão local com a API real, interrompendo as
requisições apenas nos momentos de falha. Os registros temporários criados
pelos testes foram removidos e a identidade original foi preservada. Isso
valida a persistência e a interface da demonstração; pagamentos e autenticação
continuam simulados. A rede Wi-Fi específica de um aparelho precisa ser
verificada nesse aparelho.

A revisão seguinte também verificou a rejeição de uma gravação com nova
tentativa, o aumento exato do faturamento após pagar uma mensalidade e a
preservação das quadras ao abrir a página com a data do dia seguinte. A
restauração da demonstração passou a ser exclusivamente manual.

Editar o preço de uma quadra preserva os valores das reservas e planos já
combinados. Mudanças de expediente são impedidas se excluírem horários de
reservas futuras, bloqueios ou mensalistas ativos.

A identidade visual está documentada em [DESIGN.md](./DESIGN.md). Leia antes de
criar tela nova — a landing e o sistema compartilham os mesmos tokens e
componentes.

## Roteiro de apresentação — cerca de 5 minutos

1. **Prepare a visita.** Abra `/app`, selecione o perfil do dono e use os dados
   de exemplo. Em **Meu site**, personalize a marca, a capa e o tema para
   mostrar como cada arena pode ter sua própria identidade.
   Evite restaurar os dados enquanto outra apresentação estiver acontecendo.
2. **Mostre o resultado para o dono.** No painel, destaque a agenda, as
   reservas e os mensalistas. Use o botão **Link de reserva** para copiar o
   endereço e abrir a experiência do cliente em outro aparelho ou janela
   anônima. Para usar o celular, compartilhe o endereço hospedado da demo.
3. **Faça uma reserva como cliente.** No link público, escolha uma quadra, o
   dia de amanhã e um horário livre. Informe nome e WhatsApp fictícios e
   confirme o PIX simulado em **Já paguei**.
4. **Volte para o painel.** Mostre a reserva na agenda. Apresente também uma
   reserva de balcão e o bloqueio de um horário para manutenção. No mesmo
   navegador, use o menu Demonstração para alternar os perfis.
5. **Mostre a recorrência.** Aprove uma solicitação de horário fixo e confira
   o plano em Mensalistas. Explique como a organização dos horários e das
   cobranças reduz o trabalho manual da arena.

Use somente dados fictícios. As políticas atuais do banco dão acesso público
às coleções para viabilizar a demonstração. Antes de operar com clientes
reais, será necessário implementar autenticação, autorização por arena,
validação de disponibilidade no servidor e confirmação real dos pagamentos.
Não há cobrança ou envio automático de WhatsApp nesta versão.
