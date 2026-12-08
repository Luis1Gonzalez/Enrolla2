import { useCallback, useState } from 'react'

// Ejecuta una acción del store y guarda el mensaje de error, si lo hay, para mostrarlo.
export function useAccion() {
  const [error, setError] = useState('')
  const ejecutar = useCallback(async (fn) => {
    setError('')
    try {
      await fn()
      return true
    } catch (e) {
      setError(e.message)
      setTimeout(() => setError(''), 4000)
      return false
    }
  }, [])
  return { error, ejecutar }
}
