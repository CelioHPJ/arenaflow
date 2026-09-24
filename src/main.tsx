import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { LandingPage } from '@/pages/LandingPage'
import { rotasDoApp } from '@/routes/rotas'
import { LayoutPublico } from '@/components/templates/LayoutPublico'
import { Reservar } from '@/pages/jogador/Reservar'
import { FluxoReserva } from '@/pages/jogador/FluxoReserva'
// Andaime de protótipo — remoção descrita em `src/dev/flag.ts`.
import { CascaDev } from '@/dev/CascaDev'
import { Toaster } from '@/components/organisms/Toaster'
import { useArena } from '@/store/arena'
import './index.css'

// Conecta ao Supabase já na chegada — o link público de reserva não passa
// pelo login, e é ele que o cliente abre no celular.
void useArena.getState().iniciar()

const router = createBrowserRouter([
  { path: '/', element: <LandingPage /> },
  {
    // Link público de reserva (WhatsApp, Instagram): chega direto na vitrine
    // de quadras, sem passar pelo login. A identificação (nome + WhatsApp)
    // só acontece no meio do fluxo, depois de escolher o horário — ver
    // `FluxoReserva`.
    path: '/reservar',
    element: <LayoutPublico />,
    children: [
      { index: true, element: <Reservar /> },
      { path: ':quadraId', element: <FluxoReserva /> },
    ],
  },
  { path: '/app', element: <CascaDev />, children: rotasDoApp },
  {
    path: '*',
    lazy: async () => {
      const { NotFound } = await import('@/pages/NotFound')
      return { Component: NotFound }
    },
  },
])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
    <Toaster />
  </StrictMode>,
)
