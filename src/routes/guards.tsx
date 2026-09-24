import { useEffect, useRef } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { useArena } from '@/store/arena'
import { toast } from '@/store/toast'
import { CarregandoSessao } from '@/components/templates/CarregandoSessao'

/**
 * Sem sessão não existe sistema: volta para o login.
 * Enquanto os dados "carregam", mostra esqueleto — nunca tela em branco.
 */
export function ExigeSessao() {
  const usuario = useArena((s) => s.usuario)
  const carregando = useArena((s) => s.carregando)
  const iniciar = useArena((s) => s.iniciar)

  useEffect(() => {
    if (usuario) void iniciar()
  }, [usuario, iniciar])

  if (!usuario) return <Navigate to="/app" replace />
  if (carregando) return <CarregandoSessao />
  return <Outlet />
}

/** Área do admin. Jogador que tentar entrar volta para a própria área. */
export function ExigeAdmin() {
  const usuario = useArena((s) => s.usuario)
  const jaAvisou = useRef(false)

  useEffect(() => {
    // O ref evita o aviso duplicado do StrictMode em desenvolvimento.
    if (usuario && usuario.papel !== 'admin' && !jaAvisou.current) {
      jaAvisou.current = true
      toast.warn('Área restrita', 'O painel de gestão é só para o dono da quadra.')
    }
  }, [usuario])

  if (usuario && usuario.papel !== 'admin') {
    return <Navigate to="/app/reservar" replace />
  }
  return <Outlet />
}
