# ArenaFlow — sistema visual "Noturno"

Referência única de design para a landing e para o sistema. Tudo aqui já está
implementado em `src/index.css` (bloco `@theme`); este arquivo explica **por
quê**, para que as próximas telas não inventem regra nova.

## A cena

Uma quadra de areia sob refletor, 22h. O dono confere o celular enquanto entra
o último jogo; o jogador fecha o sábado deitado no sofá. O produto assume o
escuro como estado natural, não como tema alternativo.

Duas saídas óbvias da categoria foram descartadas de propósito: **verde grama /
laranja de bola** (o primeiro reflexo) e **azul-marinho de fintech** (o
segundo). A marca fica num azul elétrico frio com ciano como luz.

## Cor

Tudo em OKLCH, dentro do gamut sRGB. Contrastes conferidos por cálculo, não a
olho.

| Token | Valor | Hex | Papel | Contraste |
| --- | --- | --- | --- | --- |
| `--color-void` | `oklch(0.135 0.008 262)` | `#050609` | Faixas de marca, rodapé, hero | — |
| `--color-bg` | `oklch(0.155 0.008 262)` | `#0A0C10` | Fundo padrão | — |
| `--color-surface` | `oklch(0.205 0.010 262)` | `#15171C` | Cartões e painéis | — |
| `--color-surface-2` | `oklch(0.255 0.012 262)` | `#202329` | Elevado, hover, slot ocupado | — |
| `--color-ink` | `oklch(0.968 0.004 262)` | `#F3F4F7` | Texto principal | 17,8:1 |
| `--color-ink-2` | `oklch(0.735 0.012 262)` | `#A5A9B1` | Corpo secundário | 8,3:1 |
| `--color-ink-3` | `oklch(0.610 0.012 262)` | `#7F838B` | Legendas, placeholder | 5,2:1 |
| `--color-brand` | `oklch(0.520 0.152 252)` | `#086ABC` | Ação, seleção, dia ativo | branco 5,5:1 |
| `--color-brand-hi` | `oklch(0.640 0.150 252)` | — | Hover, anel de foco | — |
| `--color-brand-soft` | `oklch(0.290 0.055 252)` | `#152D46` | Tinta de fundo (mensalista, item ativo) | — |
| `--color-brand-ink` | `oklch(0.820 0.090 252)` | `#9AC8FD` | Texto sobre `brand-soft` | 8,1:1 |
| `--color-accent` | `oklch(0.850 0.130 196)` | `#45E8E9` | A luz do refletor: destaque único | 13,0:1 |

Semânticos separados da marca — `ok` (pago), `warn` (pendente), `danger`
(atrasado), cada um com par `-soft` / `-ink`. **Nunca** usados como enfeite.

### Regras de uso

- O botão principal é **branco sólido** (`bg-ink text-bg`), não azul. É o que
  faz a tela escura parecer cara em vez de escura por acaso.
- O azul da marca fica reservado a ação secundária, seleção e estado.
- O ciano aparece no máximo uma vez por tela.
- Ação destrutiva (`variant="danger"`) não tem preenchimento: só se colore no
  hover, e sempre com modal de confirmação.
- Placeholder usa `ink-2`, nunca `ink-3` — `ink-3` não passa 4,5:1 em campo de
  formulário.

## Tipografia

**Archivo variável** (eixos de largura 62–125 e peso 400–800), família única. A
hierarquia vem de largura + peso, não de misturar fontes.

| Classe | Uso |
| --- | --- |
| `.display` | Títulos de herói — largura 122%, peso 800, tracking −0.045em |
| `.display-sm` | Títulos de seção — largura 118%, peso 800, tracking −0.038em |
| `h1–h4` (base) | Largura 112%, tracking −0.032em, `text-wrap: balance` |
| `.num` | `font-variant-numeric: tabular-nums` — horários, valores, métricas |

Landing usa `clamp()` nos títulos. **O sistema usa escala fixa em rem**: título
fluido dentro de um painel encolhe errado.

## Forma e movimento

- Raios: `--radius-xs 8` · `s 10` · `m 14` · `l 20` · `xl 28`.
- Hairline de 1px (`--color-hair`, branco a 10%) no lugar de borda cinza grossa.
- Transições de 150–220ms com `--ease-out-quint`. Sem bounce.
- Luz ambiente (`.glow-brand` + `.animate-breathe`) só em faixas de marca.
- Grão (`.grain`) sobre superfícies escuras grandes, para tirar o "chapado".
- `prefers-reduced-motion` desliga tudo — já tratado globalmente no `index.css`.
- Revelação ao rolar (`<Reveal>`) **melhora um padrão já visível**: se o JS não
  rodar, o conteúdo aparece normalmente.

## Camadas

`--z-sticky 30` → `--z-backdrop 40` → `--z-modal 50` → `--z-toast 60`. Nada de
`z-index: 9999`.

## Regras que valem para as próximas telas

1. Nenhuma tela em branco durante carregamento: skeleton, não spinner no meio
   do conteúdo.
2. Estado vazio sempre com ilustração/ícone, frase amigável e próximo passo.
3. Todo componente interativo tem: padrão, hover, foco, ativo, desabilitado,
   carregando, erro.
4. Alvo de toque ≥ 44px. Testado a partir de 360px de largura.
5. Dados mockados realistas — nomes, quadras e horários brasileiros.
6. Vocabulário de componente idêntico entre telas: mesmo botão, mesmo campo,
   mesmo selo.
