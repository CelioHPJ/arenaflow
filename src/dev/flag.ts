/**
 * ---------------------------------------------------------------------------
 * MODO DEMONSTRAÇÃO — andaime de protótipo, não faz parte do produto.
 * ---------------------------------------------------------------------------
 *
 * Liga o atalho que troca o perfil logado sem passar pelo login. Existe para
 * apresentar o sistema a um cliente: em segundos dá para mostrar a mesma arena
 * pelos olhos do jogador e pelos olhos do dono.
 *
 * Fica `true` de propósito — a demonstração roda em build de produção
 * (`vite build`), onde `import.meta.env.DEV` seria `false` e o atalho sumiria.
 *
 * COMO REMOVER quando entrar autenticação de verdade:
 *   1. apagar a pasta `src/dev/`;
 *   2. em `src/main.tsx`, tirar o `element: <CascaDev />` da rota `/app`;
 *   3. em `src/store/arena.ts`, apagar o bloco marcado "modo demonstração"
 *      (a ação `trocarPerfilDemo`, na interface e na implementação).
 * Nada mais no projeto depende disto.
 */
export const MODO_DEV = true
