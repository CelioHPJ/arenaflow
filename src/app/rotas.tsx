import type { RouteObject } from 'react-router-dom'
import { Navigate } from 'react-router-dom'
import { Login } from '@/app/Login'
import { ExigeAdmin, ExigeSessao } from '@/app/guards'
import { LayoutJogador } from '@/app/jogador/LayoutJogador'
import { Reservar } from '@/app/jogador/Reservar'
import { FluxoReserva } from '@/app/jogador/FluxoReserva'
import { MinhasReservas } from '@/app/jogador/MinhasReservas'
import { Perfil } from '@/app/jogador/Perfil'
import { LayoutAdmin } from '@/app/admin/LayoutAdmin'
import { Dashboard } from '@/app/admin/Dashboard'
import { Agenda } from '@/app/admin/Agenda'
import { Solicitacoes } from '@/app/admin/Solicitacoes'
import { Mensalistas } from '@/app/admin/Mensalistas'
import { Quadras } from '@/app/admin/Quadras'
import { Clientes } from '@/app/admin/Clientes'
import { Configuracoes } from '@/app/admin/Configuracoes'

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
              { path: '*', element: <Navigate to="/app/admin" replace /> },
            ],
          },
        ],
      },
      { path: '*', element: <Navigate to="/app/reservar" replace /> },
    ],
  },
]
