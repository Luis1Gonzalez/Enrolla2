import { useState } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { Delete } from 'lucide-react'
import { useSesion } from '../hooks/useSesion'
import { ROLES, puedeEntrar } from '../lib/roles'
import Logo from './Logo'

const TECLAS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'borrar']

// Entrada del personal con PIN de 4 cifras. Cada PIN abre la pantalla de su rol.
export default function Personal() {
  const { rol, entrar } = useSesion()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const siguiente = params.get('siguiente')
  const [pin, setPin] = useState('')
  const [error, setError] = useState(false)

  if (rol) {
    const destino = siguiente && Object.entries(ROLES).some(([r, d]) => d.ruta === siguiente && puedeEntrar(rol, r))
    return <Navigate to={destino ? siguiente : ROLES[rol].ruta} replace />
  }

  function pulsar(t) {
    setError(false)
    if (t === 'borrar') return setPin((p) => p.slice(0, -1))
    const nuevo = (pin + t).slice(0, 4)
    setPin(nuevo)
    if (nuevo.length === 4) {
      const r = entrar(nuevo)
      if (r) navigate(ROLES[r].ruta, { replace: true })
      else {
        setError(true)
        setTimeout(() => setPin(''), 400)
      }
    }
  }

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-8 bg-negro px-6 py-10 text-crema">
      <Link to="/">
        <Logo className="text-4xl" />
      </Link>
      <div className="text-center">
        <h1 className="text-lg font-semibold">Acceso del personal</h1>
        <p className="text-sm text-crema/60">Introduce tu PIN</p>
      </div>

      <div className={`flex gap-3 ${error ? 'animate-pulse' : ''}`} aria-live="polite">
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className={`h-4 w-4 rounded-full border-2 ${error ? 'border-rojo bg-rojo' : i < pin.length ? 'border-naranja bg-naranja' : 'border-crema/40'}`}
          />
        ))}
      </div>
      {error && <p className="-mt-5 text-sm text-red-300">PIN incorrecto</p>}

      <div className="grid grid-cols-3 gap-3">
        {TECLAS.map((t, i) =>
          t === '' ? (
            <span key={i} />
          ) : (
            <button
              key={i}
              onClick={() => pulsar(t)}
              aria-label={t === 'borrar' ? 'Borrar' : t}
              className="flex h-16 w-16 items-center justify-center rounded-2xl bg-carbon text-2xl font-semibold active:bg-naranja"
            >
              {t === 'borrar' ? <Delete size={24} /> : t}
            </button>
          ),
        )}
      </div>

      <div className="w-full max-w-xs rounded-2xl border border-humo p-4 text-sm">
        <p className="mb-2 font-semibold text-naranja">PIN de la demo</p>
        <ul className="grid grid-cols-2 gap-1 text-crema/80">
          {Object.values(ROLES).map((r) => (
            <li key={r.pin}>
              {r.nombre}: <span className="font-mono">{r.pin}</span>
            </li>
          ))}
        </ul>
      </div>
    </main>
  )
}
