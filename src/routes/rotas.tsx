import type { RouteObject } from 'react-router-dom'
import { Navigate } from 'react-router-dom'
import { Login } from '@/pages/Login'
import { ExigeAdmin, ExigeSessao } from '@/routes/guards'
import { LayoutJogador } from '@/components/templates/LayoutJogador'
import { Reservar } from '@/pages/jogador/Reservar'
import { FluxoReserva } from '@/pages/jogador/FluxoReserva'
import { MinhasReservas } from '@/pages/jogador/MinhasReservas'
import { Perfil } from '@/pages/jogador/Perfil'
import { LayoutAdmin } from '@/components/templates/LayoutAdmin'
import { Dashboard } from '@/pages/admin/Dashboard'
import { Agenda } from '@/pages/admin/Agenda'
import { Solicitacoes } from '@/pages/admin/Solicitacoes'
import { Mensalistas } from '@/pages/admin/Mensalistas'
import { Quadras } from '@/pages/admin/Quadras'
import { Clientes } from '@/pages/admin/Clientes'
import { Configuracoes } from '@/pages/admin/Configuracoes'
import { MeuSite } from '@/pages/admin/MeuSite'

export const rotasDoApp: RouteObject[] = [
  { index: true, element: <Login /> },
  {
    element: <ExigeSessao />,
    children: [
      {
        element: <LayoutJogador />,
        children: [
          { path: 'reservar', element: <Reservar /> },
          { path: 'reservar/:quadraId', element: <FluxoReserva /> },
          { path: 'reservas', element: <MinhasReservas /> },
          { path: 'perfil', element: <Perfil /> },
        ],
      },
      {
        path: 'admin',
        element: <ExigeAdmin />,
        children: [
          {
            element: <LayoutAdmin />,
            children: [
              { index: true, element: <Dashboard /> },
              { path: 'agenda', element: <Agenda /> },
              { path: 'solicitacoes', element: <Solicitacoes /> },
              { path: 'mensalistas', element: <Mensalistas /> },
              { path: 'quadras', element: <Quadras /> },
              { path: 'clientes', element: <Clientes /> },
              { path: 'configuracoes', element: <Configuracoes /> },
              { path: 'meu-site', element: <MeuSite /> },
              { path: '*', element: <Navigate to="/app/admin" replace /> },
            ],
          },
        ],
      },
      { path: '*', element: <Navigate to="/app/reservar" replace /> },
    ],
  },
]
