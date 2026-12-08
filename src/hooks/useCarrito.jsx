import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

const CLAVE = 'enrolla2:carrito'
const CarritoContext = createContext(null)

function leer() {
  try {
    const datos = JSON.parse(localStorage.getItem(CLAVE) ?? '[]')
    return Array.isArray(datos) ? datos : []
  } catch {
    return []
  }
}

// Línea del carrito: { clave, productoId, cantidad, seleccion, nota, precioUnidad, resumen }
// precioUnidad y resumen son solo para mostrar: el precio real lo calcula store.crearPedido.
export function CarritoProvider({ children }) {
  const [lineas, setLineas] = useState(leer)

  useEffect(() => {
    try {
      localStorage.setItem(CLAVE, JSON.stringify(lineas))
    } catch {
      /* sin almacenamiento */
    }
  }, [lineas])

  const anadir = useCallback((linea) => {
    setLineas((ls) => {
      // Misma elección del mismo producto: se suma a la línea existente.
      const firma = JSON.stringify([linea.productoId, linea.seleccion, linea.nota])
      const i = ls.findIndex((l) => JSON.stringify([l.productoId, l.seleccion, l.nota]) === firma)
      if (i === -1) return [...ls, { ...linea, clave: crypto.randomUUID() }]
      const copia = [...ls]
      copia[i] = { ...copia[i], cantidad: Math.min(20, copia[i].cantidad + linea.cantidad) }
      return copia
    })
  }, [])

  const cambiarCantidad = useCallback((clave, delta) => {
    setLineas((ls) =>
      ls
        .map((l) => (l.clave === clave ? { ...l, cantidad: Math.min(20, l.cantidad + delta) } : l))
        .filter((l) => l.cantidad > 0),
    )
  }, [])

  const quitar = useCallback((clave) => setLineas((ls) => ls.filter((l) => l.clave !== clave)), [])
  const vaciar = useCallback(() => setLineas([]), [])

  const valor = useMemo(() => {
    const unidades = lineas.reduce((s, l) => s + l.cantidad, 0)
    const total = lineas.reduce((s, l) => s + l.cantidad * l.precioUnidad, 0)
    return { lineas, unidades, total, anadir, cambiarCantidad, quitar, vaciar }
  }, [lineas, anadir, cambiarCantidad, quitar, vaciar])

  return <CarritoContext.Provider value={valor}>{children}</CarritoContext.Provider>
}

export const useCarrito = () => useContext(CarritoContext)
