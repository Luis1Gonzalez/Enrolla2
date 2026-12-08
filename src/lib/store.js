// "Backend" de la demo: todo vive en localStorage del navegador.
// Las pestañas abiertas en el mismo navegador se enteran de los cambios con el
// evento `storage`, así que puedes tener cliente, caja, cocina y mostrador en
// pestañas distintas y ver el pedido moverse en tiempo real.
//
// Las acciones son async a propósito: la UI las usa igual que usaría las
// llamadas a Supabase, y cambiar de backend no obliga a tocar los componentes.
// Toda regla de negocio (precios, agotados, transiciones de estado) se valida
// aquí, no en los componentes.

import { PRODUCTO_POR_ID, resolverSeleccion } from './carta'

const CLAVE = 'enrolla2:demo:v1'
export const MINUTOS_PARA_PAGAR = 20

const ESTADOS_COBRADOS = ['pagado', 'preparando', 'listo', 'entregado']

const hoy = () => new Date().toLocaleDateString('sv-SE') // YYYY-MM-DD en hora local

const estadoVacio = () => ({ pedidos: [], ajustes: {}, contador: { fecha: hoy(), ultimo: 0 } })

// ---------- lectura, escritura y suscripción ----------

let cache = null
const oyentes = new Set()

function leerDisco() {
  try {
    const crudo = localStorage.getItem(CLAVE)
    if (!crudo) return sembrarDemo()
    const datos = JSON.parse(crudo)
    if (!Array.isArray(datos.pedidos) || !datos.contador) return sembrarDemo()
    // Si vuelves otro día, la demo arranca con pedidos de ejemplo de hoy (se conservan los ajustes de la carta).
    if (!datos.pedidos.some(esDeHoy)) return sembrarDemo(datos.ajustes)
    return datos
  } catch {
    return estadoVacio()
  }
}

function guardar(siguiente) {
  cache = siguiente
  try {
    localStorage.setItem(CLAVE, JSON.stringify(siguiente))
  } catch {
    // Sin almacenamiento (modo privado estricto): la app sigue en memoria.
  }
  oyentes.forEach((fn) => fn())
}

export function getEstado() {
  if (!cache) cache = leerDisco()
  return cache
}

export function suscribir(fn) {
  oyentes.add(fn)
  return () => oyentes.delete(fn)
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key !== CLAVE) return
    cache = null
    oyentes.forEach((fn) => fn())
  })
}

function modificar(fn) {
  const actual = getEstado()
  const copia = structuredClone(actual)
  const resultado = fn(copia)
  guardar(copia)
  return resultado
}

function buscarPedido(estado, id) {
  const p = estado.pedidos.find((x) => x.id === id)
  if (!p) throw new Error('Ese pedido no existe.')
  return p
}

function exigirEstado(pedido, permitidos, accion) {
  if (!permitidos.includes(pedido.estado)) {
    throw new Error(`No se puede ${accion}: el pedido está ${ETIQUETA_ESTADO[pedido.estado].toLowerCase()}.`)
  }
}

// ---------- carta con los ajustes del admin ----------

export function precioActual(estado, productoId) {
  return estado.ajustes[productoId]?.precio ?? PRODUCTO_POR_ID[productoId].precio
}

export function estaAgotado(estado, productoId) {
  return Boolean(estado.ajustes[productoId]?.agotado)
}

// ---------- pedidos ----------

export const ETIQUETA_ESTADO = {
  pendiente_pago: 'Pendiente de pago',
  pagado: 'En cola',
  preparando: 'En cocina',
  listo: '¡Listo!',
  entregado: 'Entregado',
  cancelado: 'Cancelado',
  caducado: 'Caducado',
}

const LETRAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789' // sin O/0 ni I/1 para no confundir

function codigoVerificacion() {
  const bytes = crypto.getRandomValues(new Uint8Array(4))
  return Array.from(bytes, (b) => LETRAS[b % LETRAS.length]).join('')
}

function siguienteNumero(estado) {
  if (estado.contador.fecha !== hoy()) estado.contador = { fecha: hoy(), ultimo: 0 }
  estado.contador.ultimo += 1
  return estado.contador.ultimo
}

// items: [{ productoId, cantidad, seleccion, nota }]
// pago: 'mostrador' (paga en caja) | 'online' (simulado) | 'efectivo' | 'tarjeta' (lo cobra la caja al tomarlo)
export async function crearPedido({ items, nombre, modo, pago }) {
  const nombreLimpio = String(nombre ?? '').trim().slice(0, 30)
  if (!nombreLimpio) throw new Error('Escribe un nombre para llamarte cuando esté listo.')
  if (!['aqui', 'llevar'].includes(modo)) throw new Error('Elige si es para tomar aquí o para llevar.')
  if (!['mostrador', 'online', 'efectivo', 'tarjeta'].includes(pago)) throw new Error('Forma de pago no válida.')
  if (!Array.isArray(items) || items.length === 0) throw new Error('El pedido está vacío.')

  return modificar((estado) => {
    // Los precios se calculan aquí con la carta vigente, nunca se fían del carrito.
    const lineas = items.map((it) => {
      const producto = PRODUCTO_POR_ID[it.productoId]
      if (!producto) throw new Error('Hay un producto que ya no está en la carta.')
      if (estaAgotado(estado, producto.id)) throw new Error(`${producto.nombre} se ha agotado. Quítalo del pedido.`)
      const cantidad = Math.min(20, Math.max(1, Math.floor(Number(it.cantidad) || 1)))
      const { opciones, suplemento, faltan } = resolverSeleccion(producto, it.seleccion)
      if (faltan.length) throw new Error(`${producto.nombre}: falta elegir ${faltan.join(', ').toLowerCase()}.`)
      const precioUnidad = precioActual(estado, producto.id) + suplemento
      return {
        productoId: producto.id,
        nombre: producto.nombre,
        cantidad,
        opciones,
        nota: String(it.nota ?? '').trim().slice(0, 80),
        precioUnidad,
        hecho: false,
      }
    })

    const ahora = new Date().toISOString()
    const cobradoYa = pago !== 'mostrador'
    const pedido = {
      id: crypto.randomUUID(),
      numero: siguienteNumero(estado),
      codigo: codigoVerificacion(),
      nombre: nombreLimpio,
      modo,
      pago: pago === 'mostrador' ? null : pago,
      estado: cobradoYa ? 'pagado' : 'pendiente_pago',
      lineas,
      total: lineas.reduce((s, l) => s + l.precioUnidad * l.cantidad, 0),
      creadoAt: ahora,
      pagadoAt: cobradoYa ? ahora : null,
      empezadoAt: null,
      listoAt: null,
      entregadoAt: null,
    }
    estado.pedidos.push(pedido)
    return pedido
  })
}

export async function cobrar(id, metodo) {
  if (!['efectivo', 'tarjeta'].includes(metodo)) throw new Error('Método de cobro no válido.')
  return modificar((estado) => {
    const p = buscarPedido(estado, id)
    exigirEstado(p, ['pendiente_pago'], 'cobrar')
    p.estado = 'pagado'
    p.pago = metodo
    p.pagadoAt = new Date().toISOString()
  })
}

export async function cancelar(id) {
  return modificar((estado) => {
    const p = buscarPedido(estado, id)
    exigirEstado(p, ['pendiente_pago'], 'cancelar')
    p.estado = 'cancelado'
  })
}

export async function empezar(id) {
  return modificar((estado) => {
    const p = buscarPedido(estado, id)
    exigirEstado(p, ['pagado'], 'empezar')
    p.estado = 'preparando'
    p.empezadoAt = new Date().toISOString()
  })
}

export async function alternarLineaHecha(id, indice) {
  return modificar((estado) => {
    const p = buscarPedido(estado, id)
    exigirEstado(p, ['pagado', 'preparando'], 'marcar')
    const linea = p.lineas[indice]
    if (!linea) throw new Error('Esa línea no existe.')
    linea.hecho = !linea.hecho
    // Marcar algo en un pedido en cola lo pasa a "en cocina".
    if (p.estado === 'pagado') {
      p.estado = 'preparando'
      p.empezadoAt = new Date().toISOString()
    }
  })
}

export async function marcarListo(id) {
  return modificar((estado) => {
    const p = buscarPedido(estado, id)
    exigirEstado(p, ['pagado', 'preparando'], 'marcar como listo')
    p.estado = 'listo'
    p.empezadoAt ??= new Date().toISOString()
    p.listoAt = new Date().toISOString()
    p.lineas.forEach((l) => (l.hecho = true))
  })
}

export async function devolverACocina(id) {
  return modificar((estado) => {
    const p = buscarPedido(estado, id)
    exigirEstado(p, ['listo'], 'devolver a cocina')
    p.estado = 'preparando'
    p.listoAt = null
  })
}

export async function entregar(id) {
  return modificar((estado) => {
    const p = buscarPedido(estado, id)
    exigirEstado(p, ['listo'], 'entregar')
    p.estado = 'entregado'
    p.entregadoAt = new Date().toISOString()
  })
}

// Busca un pedido listo por su código del ticket (o por número, para cuando el cliente no tiene el móvil).
export function buscarParaEntregar(estado, texto) {
  const t = String(texto).trim().toUpperCase()
  if (!t) return null
  const deHoy = estado.pedidos.filter(esDeHoy)
  if (/^\d+$/.test(t)) return deHoy.findLast((p) => p.numero === Number(t)) ?? null
  return deHoy.find((p) => p.codigo === t) ?? null
}

export const esDeHoy = (p) => new Date(p.creadoAt).toLocaleDateString('sv-SE') === hoy()

// Pasa a "caducado" lo que lleva más de 20 minutos sin pagar. Se llama cada poco desde la app.
export function caducarPendientes() {
  const limite = Date.now() - MINUTOS_PARA_PAGAR * 60000
  const actual = getEstado()
  const hay = actual.pedidos.some((p) => p.estado === 'pendiente_pago' && new Date(p.creadoAt).getTime() < limite)
  if (!hay) return
  modificar((estado) => {
    for (const p of estado.pedidos) {
      if (p.estado === 'pendiente_pago' && new Date(p.creadoAt).getTime() < limite) p.estado = 'caducado'
    }
  })
}

export const venceA = (pedido) => new Date(new Date(pedido.creadoAt).getTime() + MINUTOS_PARA_PAGAR * 60000)

// ---------- admin ----------

export async function cambiarPrecio(productoId, centimos) {
  if (!PRODUCTO_POR_ID[productoId]) throw new Error('Producto desconocido.')
  if (!Number.isInteger(centimos) || centimos < 0 || centimos > 100000) throw new Error('Precio no válido.')
  return modificar((estado) => {
    const aj = (estado.ajustes[productoId] ??= {})
    if (centimos === PRODUCTO_POR_ID[productoId].precio) delete aj.precio
    else aj.precio = centimos
  })
}

export async function cambiarAgotado(productoId, agotado) {
  if (!PRODUCTO_POR_ID[productoId]) throw new Error('Producto desconocido.')
  return modificar((estado) => {
    const aj = (estado.ajustes[productoId] ??= {})
    if (agotado) aj.agotado = true
    else delete aj.agotado
  })
}

export function ventasDeHoy(estado) {
  const deHoy = estado.pedidos.filter(esDeHoy)
  const cobrados = deHoy.filter((p) => ESTADOS_COBRADOS.includes(p.estado))
  const total = cobrados.reduce((s, p) => s + p.total, 0)
  const porPago = { efectivo: 0, tarjeta: 0, online: 0 }
  const porProducto = {}
  for (const p of cobrados) {
    porPago[p.pago] = (porPago[p.pago] ?? 0) + p.total
    for (const l of p.lineas) {
      const fila = (porProducto[l.productoId] ??= { nombre: l.nombre, unidades: 0, importe: 0 })
      fila.unidades += l.cantidad
      fila.importe += l.cantidad * l.precioUnidad
    }
  }
  const entregados = cobrados.filter((p) => p.listoAt && p.empezadoAt)
  const minutosCocina = entregados.length
    ? Math.round(
        entregados.reduce((s, p) => s + (new Date(p.listoAt) - new Date(p.pagadoAt)), 0) / entregados.length / 60000,
      )
    : null
  return {
    total,
    pedidos: cobrados.length,
    ticketMedio: cobrados.length ? Math.round(total / cobrados.length) : 0,
    porPago,
    top: Object.values(porProducto).sort((a, b) => b.unidades - a.unidades).slice(0, 5),
    perdidos: deHoy.filter((p) => ['cancelado', 'caducado'].includes(p.estado)).length,
    minutosCocina,
  }
}

// ---------- datos de ejemplo ----------

export function restablecerDemo() {
  guardar(sembrarDemo())
}

// Unos cuantos pedidos de hoy en distintos estados, para que caja, cocina,
// mostrador y admin no aparezcan vacíos la primera vez.
function sembrarDemo(ajustes = {}) {
  const estado = { ...estadoVacio(), ajustes }
  const haceMin = (m) => new Date(Date.now() - m * 60000).toISOString()
  const ej = [
    { nombre: 'Marta', modo: 'llevar', pago: 'tarjeta', estado: 'entregado', min: 55, lineas: [['menu-shawarma', 2, ['Pollo', 'Cola']], ['baklava', 1]] },
    { nombre: 'Jorge', modo: 'aqui', pago: 'efectivo', estado: 'entregado', min: 40, lineas: [['shawarma-mixto', 1, ['Ajo']], ['ayran', 1]] },
    { nombre: 'Lucía', modo: 'aqui', pago: 'online', estado: 'listo', min: 14, lineas: [['menu-dos', 1, ['Ternera', 'Pollo']], ['quibes', 1]] },
    { nombre: 'Andrés', modo: 'llevar', pago: 'tarjeta', estado: 'preparando', min: 8, lineas: [['plato-shawarma', 1, ['Mixto', '🌶️🌶️ Picante']], ['cerveza', 1]] },
    { nombre: 'Sara', modo: 'aqui', pago: 'online', estado: 'pagado', min: 3, lineas: [['pizza-shawarma', 1], ['refresco', 2, ['Naranja']]] },
    { nombre: 'Dani', modo: 'llevar', pago: null, estado: 'pendiente_pago', min: 2, lineas: [['shawarma-falafel', 1, ['Yogur y tahini']], ['patatas', 1]] },
  ]
  for (const e of ej) {
    const lineas = e.lineas.map(([id, cantidad, opciones = []]) => ({
      productoId: id,
      nombre: PRODUCTO_POR_ID[id].nombre,
      cantidad,
      opciones: opciones.map((nombre) => ({ grupo: '', nombre, precio: 0 })),
      nota: '',
      precioUnidad: PRODUCTO_POR_ID[id].precio,
      hecho: ['listo', 'entregado'].includes(e.estado),
    }))
    const creado = haceMin(e.min)
    estado.pedidos.push({
      id: crypto.randomUUID(),
      numero: siguienteNumero(estado),
      codigo: codigoVerificacion(),
      nombre: e.nombre,
      modo: e.modo,
      pago: e.pago,
      estado: e.estado,
      lineas,
      total: lineas.reduce((s, l) => s + l.precioUnidad * l.cantidad, 0),
      creadoAt: creado,
      pagadoAt: e.pago ? creado : null,
      empezadoAt: ['preparando', 'listo', 'entregado'].includes(e.estado) ? haceMin(e.min - 1) : null,
      listoAt: ['listo', 'entregado'].includes(e.estado) ? haceMin(Math.max(0, e.min - 9)) : null,
      entregadoAt: e.estado === 'entregado' ? haceMin(Math.max(0, e.min - 11)) : null,
    })
  }
  try {
    localStorage.setItem(CLAVE, JSON.stringify(estado))
  } catch {
    /* sin almacenamiento */
  }
  return estado
}
