import { Navigate, useLocation } from 'react-router-dom'
import { useSesion } from '../hooks/useSesion'
import { puedeEntrar } from '../lib/roles'
import BarraPersonal from './BarraPersonal'

// Protege las pantallas del personal. Sin PIN del rol, a la pantalla de entrada.
export default function RutaRol({ rol, children }) {
  const { rol: rolSesion } = useSesion()
  const { pathname } = useLocation()
  if (!puedeEntrar(rolSesion, rol)) {
    return <Navigate to={`/personal?siguiente=${encodeURIComponent(pathname)}`} replace />
  }
  return (
    <div className="min-h-dvh bg-negro text-crema">
      <BarraPersonal />
      {children}
    </div>
  )
}
