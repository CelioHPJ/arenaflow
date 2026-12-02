-- ArenaFlow — esquema da demonstração.
--
-- Cada coleção do store (`src/store/arena.ts`) vira uma tabela com uma linha
-- por entidade; o objeto inteiro fica em `dados` (jsonb), com o mesmo formato
-- dos tipos de `src/domain/tipos.ts`. É o suficiente para a reserva feita no
-- celular aparecer, ao vivo, no painel do admin em outro aparelho.
--
-- ATENÇÃO: ainda não existe login de verdade (Supabase Auth), então as
-- políticas liberam leitura e escrita para a chave pública (`anon`). Serve
-- para a demonstração; antes de ir para produção, trocar por colunas reais,
-- isolamento por `arena_id` e políticas por usuário.
--
-- Idempotente: pode rodar de novo sem perder dados.

do $$
declare
  t text;
begin
  foreach t in array array[
    'quadras', 'reservas', 'bloqueios', 'mensalistas', 'solicitacoes', 'clientes'
  ] loop
    execute format($f$
      create table if not exists public.%1$I (
        id text primary key,
        arena_id text not null default 'arena-vila-nova',
        dados jsonb not null,
        ordem bigint generated always as identity,
        atualizado_em timestamptz not null default now()
      )$f$, t);

    execute format('alter table public.%I enable row level security', t);
    execute format('grant select, insert, update, delete on public.%I to anon, authenticated', t);

    execute format('drop policy if exists "demo: acesso publico" on public.%I', t);
    execute format($f$
      create policy "demo: acesso publico" on public.%I
        for all to anon, authenticated
        using (true) with check (true)$f$, t);

    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t
    ) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end $$;

-- Marca de quando os dados de exemplo foram semeados. Eles são gerados em
-- relação a "hoje", então no dia seguinte o app semeia de novo.
-- Também guarda a identidade compartilhada em `configuracoes` (JSON em texto)
-- e uma versão pequena em `configuracoes_revisao` para verificar atualizações
-- sem baixar logo e capa a cada consulta. A semeadura diária preserva ambas.
create table if not exists public.meta (
  chave text primary key,
  valor text not null
);
alter table public.meta enable row level security;
grant select, insert, update on public.meta to anon, authenticated;
drop policy if exists "demo: acesso publico" on public.meta;
create policy "demo: acesso publico" on public.meta
  for all to anon, authenticated
  using (true) with check (true);
