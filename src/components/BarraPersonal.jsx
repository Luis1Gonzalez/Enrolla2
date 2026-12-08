import { NavLink, useNavigate } from 'react-router-dom'
import { LogOut } from 'lucide-react'
import { useSesion } from '../hooks/useSesion'
import { ROLES } from '../lib/roles'
import Logo from './Logo'

export default function BarraPersonal() {
  const { rol, salir } = useSesion()
  const navigate = useNavigate()
  const pantallas = rol === 'admin' ? Object.values(ROLES) : []

  return (
    <header className="sticky top-0 z-30 flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-humo bg-negro/95 px-4 py-3 backdrop-blur">
      <Logo className="text-xl" />
      <span className="rounded-full bg-humo px-3 py-1 text-sm font-semibold">{ROLES[rol]?.nombre}</span>
      {pantallas.length > 0 && (
        <nav className="flex flex-wrap gap-1 text-sm">
          {pantallas.map((p) => (
            <NavLink
              key={p.ruta}
              to={p.ruta}
              className={({ isActive }) =>
                `rounded-full px-3 py-1 ${isActive ? 'bg-naranja text-crema' : 'text-crema/70 hover:bg-humo'}`
              }
            >
              {p.nombre}
            </NavLink>
          ))}
          <a href="#/pantalla" target="_blank" rel="noreferrer" className="rounded-full px-3 py-1 text-crema/70 hover:bg-humo">
            Pantalla ↗
          </a>
        </nav>
      )}
      <button
        onClick={() => {
          salir()
          navigate('/personal')
        }}
        className="ml-auto flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm text-crema/70 hover:bg-humo"
      >
        <LogOut size={16} /> Salir
      </button>
    </header>
  )
}
