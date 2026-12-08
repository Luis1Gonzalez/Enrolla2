// Pedidos hechos desde este móvil, para poder volver al ticket aunque se cierre la pestaña.
const CLAVE = 'enrolla2:mis-pedidos'

export function misPedidos() {
  try {
    const ids = JSON.parse(localStorage.getItem(CLAVE) ?? '[]')
    return Array.isArray(ids) ? ids : []
  } catch {
    return []
  }
}

export function recordarPedido(id) {
  try {
    const ids = [id, ...misPedidos().filter((x) => x !== id)].slice(0, 10)
    localStorage.setItem(CLAVE, JSON.stringify(ids))
  } catch {
    /* sin almacenamiento */
  }
}
