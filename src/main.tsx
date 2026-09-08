import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { LandingPage } from '@/landing/LandingPage'
import { rotasDoApp } from '@/app/rotas'
import { LayoutPublico } from '@/app/jogador/LayoutPublico'
import { Reservar } from '@/app/jogador/Reservar'
import { FluxoReserva } from '@/app/jogador/FluxoReserva'
// Andaime de protótipo — remoção descrita em `src/dev/flag.ts`.
import { CascaDev } from '@/dev/CascaDev'
import { Toaster } from '@/ui/Toaster'
import './index.css'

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
      const { NotFound } = await import('@/landing/NotFound')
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
