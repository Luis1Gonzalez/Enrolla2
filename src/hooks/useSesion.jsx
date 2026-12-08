import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { rolPorPin } from '../lib/roles'

const CLAVE = 'enrolla2:rol'
const SesionContext = createContext(null)

// La sesión del personal dura lo que la pestaña (sessionStorage).
export function SesionProvider({ children }) {
  const [rol, setRol] = useState(() => {
    try {
      return sessionStorage.getItem(CLAVE)
    } catch {
      return null
    }
  })

  const entrar = useCallback((pin) => {
    const r = rolPorPin(pin)
    if (!r) return null
    try {
      sessionStorage.setItem(CLAVE, r)
    } catch {
      /* sin almacenamiento */
    }
    setRol(r)
    return r
  }, [])

  const salir = useCallback(() => {
    try {
      sessionStorage.removeItem(CLAVE)
    } catch {
      /* sin almacenamiento */
    }
    setRol(null)
  }, [])

  const valor = useMemo(() => ({ rol, entrar, salir }), [rol, entrar, salir])
  return <SesionContext.Provider value={valor}>{children}</SesionContext.Provider>
}

export const useSesion = () => useContext(SesionContext)
