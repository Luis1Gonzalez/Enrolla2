import { Link, useParams } from 'react-router-dom'
import { QRCodeSVG } from 'qrcode.react'
import { Check, Clock, ShoppingBag, UtensilsCrossed } from 'lucide-react'
import { useEstado } from '../hooks/useEstado'
import { useAhora } from '../hooks/useAhora'
import { ETIQUETA_ESTADO, venceA } from '../lib/store'
import { eur, hora, numeroPedido } from '../lib/formato'
import Logo from './Logo'

const PASOS = [
  { estado: 'pagado', texto: 'Pagado' },
  { estado: 'preparando', texto: 'En cocina' },
  { estado: 'listo', texto: '¡Listo!' },
  { estado: 'entregado', texto: 'Entregado' },
]
const ORDEN = ['pendiente_pago', 'pagado', 'preparando', 'listo', 'entregado']

// Ticket del cliente: número, código de recogida con QR y estado en tiempo real.
export default function Ticket() {
  const { id } = useParams()
  const estado = useEstado()
  const ahora = useAhora(10000)
  const pedido = estado.pedidos.find((p) => p.id === id)

  if (!pedido) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-negro p-6 text-center text-crema">
        <Logo className="text-4xl" />
        <p>No encontramos este pedido en este navegador.</p>
        <Link to="/" className="rounded-full bg-naranja px-6 py-3 font-semibold">
          Ir a la carta
        </Link>
      </main>
    )
  }

  const paso = ORDEN.indexOf(pedido.estado)
  const cerrado = ['cancelado', 'caducado'].includes(pedido.estado)
  const listo = pedido.estado === 'listo'
  const minutosParaPagar = Math.max(0, Math.ceil((venceA(pedido).getTime() - ahora) / 60000))

  return (
    <div className="min-h-dvh bg-negro pb-10 text-crema">
      <header className="flex items-center justify-between px-5 py-4">
        <Link to="/">
          <Logo className="text-2xl" />
        </Link>
        <span className="text-sm text-crema/60">{hora(pedido.creadoAt)}</span>
      </header>

      <main className="mx-auto max-w-md px-5">
        <section
          className={`rounded-3xl p-6 text-center ${listo ? 'bg-naranja' : cerrado ? 'bg-humo' : 'bg-carbon'}`}
          aria-live="polite"
        >
          <p className="text-crema/80">{pedido.nombre}, tu número es</p>
          <p className={`font-display text-8xl leading-tight ${listo ? 'latido' : ''}`}>#{numeroPedido(pedido.numero)}</p>
          <p className="mt-1 text-xl font-semibold">{ETIQUETA_ESTADO[pedido.estado]}</p>
          {listo && <p className="mt-2">Pasa por el mostrador y enseña este ticket.</p>}
          {pedido.estado === 'pendiente_pago' && (
            <p className="mt-3 rounded-2xl bg-negro/40 px-4 py-3 text-sm">
              Ve a la caja, di tu número y paga. Lo reservamos {minutosParaPagar} min más (hasta las {hora(venceA(pedido))}).
            </p>
          )}
          {pedido.estado === 'caducado' && <p className="mt-2 text-sm">Pasaron 20 minutos sin pagar. Haz un pedido nuevo cuando quieras.</p>}
          {pedido.estado === 'cancelado' && <p className="mt-2 text-sm">La caja canceló este pedido.</p>}
        </section>

        {!cerrado && (
          <ol className="mt-6 grid grid-cols-4 gap-1 text-center text-xs">
            {PASOS.map((p, i) => {
              const hecho = paso >= ORDEN.indexOf(p.estado)
              return (
                <li key={p.estado} className="flex flex-col items-center gap-1.5">
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-full ${hecho ? 'bg-naranja text-crema' : 'bg-humo text-crema/50'}`}
                  >
                    {hecho ? <Check size={16} /> : i + 1}
                  </span>
                  <span className={hecho ? 'text-crema' : 'text-crema/50'}>{p.texto}</span>
                </li>
              )
            })}
          </ol>
        )}

        {!cerrado && pedido.estado !== 'entregado' && (
          <section className="mt-6 flex items-center gap-5 rounded-3xl bg-crema p-5 text-negro">
            <div className="rounded-xl bg-white p-2">
              <QRCodeSVG value={`ENROLLA2:${pedido.codigo}`} size={112} />
            </div>
            <div>
              <p className="text-sm text-humo">Código de recogida</p>
              <p className="font-mono text-4xl font-bold tracking-widest">{pedido.codigo}</p>
              <p className="mt-1 text-sm text-humo">Enséñalo en el mostrador al recoger.</p>
            </div>
          </section>
        )}

        <section className="mt-6 rounded-3xl bg-carbon p-5">
          <div className="mb-3 flex items-center justify-between text-sm text-crema/70">
            <span className="flex items-center gap-1.5">
              {pedido.modo === 'aqui' ? <UtensilsCrossed size={16} /> : <ShoppingBag size={16} />}
              {pedido.modo === 'aqui' ? 'Tomar aquí' : 'Para llevar'}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock size={16} />
              {pedido.pago === 'online' ? 'Pagado online' : pedido.pago ? `Pagado (${pedido.pago})` : 'Sin pagar'}
            </span>
          </div>
          <ul className="divide-y divide-humo">
            {pedido.lineas.map((l, i) => (
              <li key={i} className="flex justify-between gap-3 py-2">
                <span>
                  {l.cantidad} × {l.nombre}
                  {l.opciones.length > 0 && <span className="block text-sm text-crema/60">{l.opciones.map((o) => o.nombre).join(' · ')}</span>}
                  {l.nota && <span className="block text-sm italic text-crema/60">“{l.nota}”</span>}
                </span>
                <span className="shrink-0">{eur(l.precioUnidad * l.cantidad)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 flex justify-between border-t border-humo pt-3 text-lg font-semibold">
            <span>Total</span>
            <span>{eur(pedido.total)}</span>
          </p>
        </section>

        <Link to="/" className="mt-6 block rounded-full bg-naranja py-4 text-center font-semibold">
          {cerrado || pedido.estado === 'entregado' ? 'Hacer otro pedido' : 'Volver a la carta'}
        </Link>
      </main>
    </div>
  )
}
