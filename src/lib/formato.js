const EUR = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' })

export const eur = (centimos) => EUR.format((centimos ?? 0) / 100)

export const numeroPedido = (n) => String(n).padStart(3, '0')

export const hora = (iso) =>
  new Date(iso).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })

export const minutosDesde = (iso, ahora = Date.now()) =>
  Math.max(0, Math.floor((ahora - new Date(iso).getTime()) / 60000))

// "10,50" o "10.5" → 1050. Devuelve null si no es un precio válido.
export function parsearPrecio(texto) {
  const limpio = String(texto).trim().replace('€', '').replace(',', '.')
  if (!/^\d{1,3}(\.\d{1,2})?$/.test(limpio)) return null
  return Math.round(Number(limpio) * 100)
}

export const precioATexto = (centimos) => (centimos / 100).toFixed(2).replace('.', ',')
