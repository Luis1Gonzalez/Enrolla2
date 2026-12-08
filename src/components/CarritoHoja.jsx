import { useState } from 'react'
import { Banknote, CreditCard, Minus, Plus, ShoppingBag, Smartphone, Store, Trash2, UtensilsCrossed } from 'lucide-react'
import { useCarrito } from '../hooks/useCarrito'
import { crearPedido } from '../lib/store'
import { eur } from '../lib/formato'
import Hoja from './Hoja'

// Revisar el pedido, elegir aquí/llevar, nombre y forma de pago, y enviarlo.
// enCaja: lo toma el personal de caja → se cobra en el momento (efectivo o tarjeta).
export default function CarritoHoja({ enCaja, onCerrar, onPedidoCreado }) {
  const { lineas, total, cambiarCantidad, quitar, vaciar } = useCarrito()
  const [modo, setModo] = useState('aqui')
  const [nombre, setNombre] = useState(() => (enCaja ? '' : localStorage.getItem('enrolla2:nombre') ?? ''))
  const [pago, setPago] = useState(enCaja ? 'efectivo' : 'mostrador')
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState('')

  const opcionesPago = enCaja
    ? [
        { id: 'efectivo', titulo: 'Efectivo', texto: 'Cobrado en caja', Icono: Banknote },
        { id: 'tarjeta', titulo: 'Tarjeta', texto: 'Cobrado con datáfono', Icono: CreditCard },
      ]
    : [
        { id: 'mostrador', titulo: 'Pagar en caja', texto: 'Dices tu número y pagas', Icono: Store },
        { id: 'online', titulo: 'Pagar ahora', texto: 'Pago online (simulado en la demo)', Icono: Smartphone },
      ]

  async function enviar() {
    setError('')
    setEnviando(true)
    try {
      if (pago === 'online') await new Promise((r) => setTimeout(r, 900)) // simula la pasarela
      const pedido = await crearPedido({
        items: lineas.map((l) => ({ productoId: l.productoId, cantidad: l.cantidad, seleccion: l.seleccion, nota: l.nota })),
        nombre,
        modo,
        pago,
      })
      if (!enCaja) {
        try {
          localStorage.setItem('enrolla2:nombre', nombre.trim())
        } catch {
          /* sin almacenamiento */
        }
      }
      vaciar()
      onPedidoCreado(pedido)
    } catch (e) {
      setError(e.message)
    } finally {
      setEnviando(false)
    }
  }

  if (lineas.length === 0) {
    return (
      <Hoja titulo="Tu pedido" onCerrar={onCerrar}>
        <div className="flex flex-col items-center gap-3 py-10 text-center text-humo">
          <ShoppingBag size={40} />
          <p>Aún no has añadido nada.</p>
        </div>
      </Hoja>
    )
  }

  return (
    <Hoja
      titulo={enCaja ? 'Pedido en caja' : 'Tu pedido'}
      onCerrar={onCerrar}
      pie={
        <>
          {error && <p className="mb-3 rounded-xl bg-rojo/10 px-4 py-3 text-sm text-rojo">{error}</p>}
          <button
            onClick={enviar}
            disabled={enviando}
            className="flex w-full items-center justify-between rounded-full bg-naranja px-6 py-4 font-semibold text-crema active:bg-naranja-osc disabled:opacity-60"
          >
            <span>
              {enviando
                ? pago === 'online'
                  ? 'Procesando pago…'
                  : 'Enviando…'
                : enCaja
                  ? 'Cobrar y enviar a cocina'
                  : pago === 'online'
                    ? 'Pagar y pedir'
                    : 'Hacer pedido'}
            </span>
            <span>{eur(total)}</span>
          </button>
        </>
      }
    >
      <ul className="divide-y divide-crema-osc">
        {lineas.map((l) => (
          <li key={l.clave} className="flex gap-3 py-3">
            <div className="flex-1">
              <p className="font-semibold">{l.nombre}</p>
              {l.resumen && <p className="text-sm text-humo">{l.resumen}</p>}
              {l.nota && <p className="text-sm italic text-humo">“{l.nota}”</p>}
              <p className="mt-1 text-sm font-semibold text-naranja-osc">{eur(l.precioUnidad * l.cantidad)}</p>
            </div>
            <div className="flex items-center gap-1 self-center">
              <button
                onClick={() => (l.cantidad === 1 ? quitar(l.clave) : cambiarCantidad(l.clave, -1))}
                className="rounded-full bg-crema-osc p-2"
                aria-label={l.cantidad === 1 ? 'Quitar' : 'Quitar uno'}
              >
                {l.cantidad === 1 ? <Trash2 size={16} /> : <Minus size={16} />}
              </button>
              <span className="w-6 text-center font-semibold">{l.cantidad}</span>
              <button onClick={() => cambiarCantidad(l.clave, 1)} className="rounded-full bg-crema-osc p-2" aria-label="Añadir uno">
                <Plus size={16} />
              </button>
            </div>
          </li>
        ))}
      </ul>

      <h3 className="mt-5 mb-2 font-semibold">¿Dónde te lo comes?</h3>
      <div className="grid grid-cols-2 gap-2">
        {[
          { id: 'aqui', texto: 'Tomar aquí', Icono: UtensilsCrossed },
          { id: 'llevar', texto: 'Para llevar', Icono: ShoppingBag },
        ].map(({ id, texto, Icono }) => (
          <button
            key={id}
            onClick={() => setModo(id)}
            aria-pressed={modo === id}
            className={`flex items-center justify-center gap-2 rounded-2xl border-2 py-3 font-medium ${
              modo === id ? 'border-naranja bg-naranja text-crema' : 'border-crema-osc bg-white/60'
            }`}
          >
            <Icono size={18} /> {texto}
          </button>
        ))}
      </div>

      <label className="mt-5 block">
        <span className="mb-2 block font-semibold">{enCaja ? 'Nombre del cliente' : '¿A nombre de quién?'}</span>
        <input
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          maxLength={30}
          autoComplete="given-name"
          placeholder="Para llamarte cuando esté listo"
          className="w-full rounded-xl border-2 border-crema-osc bg-white/70 px-4 py-3 outline-none focus:border-naranja"
        />
      </label>

      <h3 className="mt-5 mb-2 font-semibold">{enCaja ? 'Cobro' : 'Pago'}</h3>
      <div className="grid gap-2">
        {opcionesPago.map(({ id, titulo, texto, Icono }) => (
          <button
            key={id}
            onClick={() => setPago(id)}
            aria-pressed={pago === id}
            className={`flex items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left ${
              pago === id ? 'border-naranja bg-naranja-cla' : 'border-crema-osc bg-white/60'
            }`}
          >
            <Icono size={22} className="text-naranja-osc" />
            <span>
              <span className="block font-semibold">{titulo}</span>
              <span className="text-sm text-humo">{texto}</span>
            </span>
          </button>
        ))}
      </div>
    </Hoja>
  )
}
