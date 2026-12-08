import { useEffect, useState } from 'react'

// Devuelve Date.now() y se refresca cada `cadaMs`, para contadores de minutos.
export function useAhora(cadaMs = 15000) {
  const [ahora, setAhora] = useState(() => Date.now())
  useEffect(() => {
    const t = setInterval(() => setAhora(Date.now()), cadaMs)
    return () => clearInterval(t)
  }, [cadaMs])
  return ahora
}
