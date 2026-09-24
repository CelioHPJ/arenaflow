import { createClient } from '@supabase/supabase-js'

/* As chaves vêm da integração Supabase da Vercel (`vercel env pull`). Só a
   chave pública vai para o navegador — nunca a service role. */
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const chave = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ??
  import.meta.env.VITE_SUPABASE_ANON_KEY) as string | undefined

if (!url || !chave) {
  throw new Error(
    'Supabase sem configuração: rode `vercel env pull` para gerar o .env.local.',
  )
}

export const supabase = createClient(url, chave, {
  // Ainda não há Supabase Auth; a sessão do protótipo é a do store.
  auth: { persistSession: false },
})
