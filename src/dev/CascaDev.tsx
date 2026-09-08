import { Outlet } from 'react-router-dom'
import { MODO_DEV } from '@/dev/flag'
import { DevModeSwitcher } from '@/dev/DevModeSwitcher'

/**
 * Casca transparente da rota `/app`: não desenha layout nenhum, só pendura o
 * atalho de demonstração dentro do sistema. É o que garante que ele nunca
 * apareça na landing page — que fica fora desta rota.
 *
 * Andaime de protótipo; instruções de remoção em `src/dev/flag.ts`.
 */
export function CascaDev() {
  return (
    <>
      <Outlet />
      {MODO_DEV && <DevModeSwitcher />}
    </>
  )
}
