import { useSyncExternalStore } from 'react'
import { getEstado, suscribir } from '../lib/store'

// Estado completo de la demo, siempre al día (también con cambios de otras pestañas).
export function useEstado() {
  return useSyncExternalStore(suscribir, getEstado, getEstado)
}
