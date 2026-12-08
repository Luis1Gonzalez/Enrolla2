import { useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Flame, Leaf, Plus, ShoppingBag } from 'lucide-react'
import { CATEGORIAS, PRODUCTOS, imagenProducto } from '../lib/carta'
import { estaAgotado, precioActual, ETIQUETA_ESTADO } from '../lib/store'
import { eur, numeroPedido } from '../lib/formato'
import { misPedidos, recordarPedido } from '../lib/misPedidos'
import { useEstado } from '../hooks/useEstado'
import { useCarrito } from '../hooks/useCarrito'
import { useSesion } from '../hooks/useSesion'
import { puedeEntrar } from '../lib/roles'
import Logo from './Logo'
import ProductoHoja from './ProductoHoja'
import CarritoHoja from './CarritoHoja'
import Hoja from './Hoja'
import PieCarta from './PieCarta'

const ACTIVOS = ['pendiente_pago', 'pagado', 'preparando', 'listo']

// Carta que ve el cliente al escanear el QR del foodtruck.
// Con ?desde=caja y sesión de caja, la usa el personal para tomar pedidos en el mostrador.
export default function Carta() {
  const estado = useEstado()
  const carrito = useCarrito()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const { rol } = useSesion()
  const enCaja = params.get('desde') === 'caja' && puedeEntrar(rol, 'caja')

  const [producto, setProducto] = useState(null)
  const [verCarrito, setVerCarrito] = useState(false)
  const [confirmado, setConfirmado] = useState(null)
  const [aviso, setAviso] = useState('')

  const pedidoActivo = useMemo(() => {
    if (enCaja) return null
    const ids = misPedidos()
    return ids.map((id) => estado.pedidos.find((p) => p.id === id)).find((p) => p && ACTIVOS.includes(p.estado)) ?? null
  }, [estado, enCaja])

  function anadir(linea) {
    carrito.anadir(linea)
    setProducto(null)
    setAviso(`${linea.cantidad} × ${linea.nombre} añadido`)
    setTimeout(() => setAviso(''), 1800)
  }

  function pedidoCreado(pedido) {
    setVerCarrito(false)
    if (enCaja) {
      setConfirmado(pedido)
    } else {
      recordarPedido(pedido.id)
      navigate(`/ticket/${pedido.id}`)
    }
  }

  return (
    <div className={enCaja ? 'min-h-dvh pb-28' : 'min-h-dvh'}>
      {!enCaja && (
        <div className="bg-naranja px-4 py-2 text-center text-xs font-medium text-crema">
          Demo: los pedidos se guardan en tu navegador. Abre{' '}
          <Link to="/personal" className="underline">
            el acceso del personal
          </Link>{' '}
          en otra pestaña para verlos llegar a caja y cocina.
        </div>
      )}

      <header className="bg-negro px-5 pt-6 pb-8 text-crema">
        <div className="mx-auto max-w-3xl">
          <div className="flex items-center justify-between">
            {enCaja ? (
              <Link to="/caja" className="flex items-center gap-1 text-sm text-crema/70">
                <ArrowLeft size={16} /> Volver a caja
              </Link>
            ) : (
              <span className="text-sm text-crema/60">Foodtruck de shawarmas</span>
            )}
          </div>
          <Logo className="mt-4 block text-5xl sm:text-6xl" />
          <p className="mt-3 max-w-md text-crema/80">
            {enCaja
              ? 'Tomando pedido en caja. Se cobra al enviarlo y pasa directo a cocina.'
              : 'Pide desde el móvil, paga y te avisamos cuando tu enrollado esté listo.'}
          </p>
        </div>
      </header>

      {pedidoActivo && (
        <Link
          to={`/ticket/${pedidoActivo.id}`}
          className="mx-auto -mt-5 flex max-w-3xl items-center justify-between gap-3 rounded-2xl bg-crema px-5 py-4 shadow-lg ring-2 ring-naranja sm:mx-auto"
        >
          <span>
            <span className="block text-sm text-humo">Tu pedido</span>
            <span className="font-display text-xl">#{numeroPedido(pedidoActivo.numero)}</span>
          </span>
          <span className="rounded-full bg-naranja px-3 py-1 text-sm font-semibold text-crema">
            {ETIQUETA_ESTADO[pedidoActivo.estado]} →
          </span>
        </Link>
      )}

      <nav className="sticky top-0 z-20 border-b border-crema-osc bg-crema/95 backdrop-blur">
        <div className="mx-auto flex max-w-3xl gap-2 overflow-x-auto px-4 py-3">
          {CATEGORIAS.map((c) => (
            <a
              key={c.id}
              href={`#${c.id}`}
              onClick={(e) => {
                e.preventDefault()
                document.getElementById(c.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }}
              className="shrink-0 rounded-full bg-crema-osc px-4 py-2 text-sm font-semibold hover:bg-naranja hover:text-crema"
            >
              {c.nombre}
            </a>
          ))}
        </div>
      </nav>

      <main className="mx-auto max-w-3xl px-4">
        {CATEGORIAS.map((c) => (
          <section key={c.id} id={c.id} className="scroll-mt-20 pt-8">
            <h2 className="font-display text-3xl">{c.nombre}</h2>
            <p className="mb-4 text-humo">{c.descripcion}</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {PRODUCTOS.filter((p) => p.categoria === c.id).map((p) => {
                const agotado = estaAgotado(estado, p.id)
                const imagen = imagenProducto(p)
                return (
                  <button
                    key={p.id}
                    disabled={agotado}
                    onClick={() => setProducto(p)}
                    className="group flex items-start gap-3 rounded-2xl bg-white/70 p-4 text-left shadow-sm ring-1 ring-crema-osc transition hover:ring-naranja disabled:opacity-50"
                  >
                    {imagen && (
                      <img
                        src={imagen}
                        alt=""
                        loading="lazy"
                        width="120"
                        height="80"
                        className="aspect-3/2 w-30 shrink-0 rounded-xl bg-white object-contain"
                      />
                    )}
                    <div className="flex-1">
                      <p className="flex flex-wrap items-center gap-1.5 font-semibold">
                        {p.nombre}
                        {p.destacado && !agotado && (
                          <span className="inline-flex items-center gap-0.5 rounded-full bg-naranja-cla px-2 py-0.5 text-xs text-naranja-osc">
                            <Flame size={12} /> Top
                          </span>
                        )}
                        {p.veggie && (
                          <span className="inline-flex items-center gap-0.5 rounded-full bg-verde/15 px-2 py-0.5 text-xs text-verde">
                            <Leaf size={12} /> Veggie
                          </span>
                        )}
                      </p>
                      <p className="mt-1 text-sm text-humo">{p.descripcion}</p>
                      <p className="mt-2 font-semibold text-naranja-osc">{agotado ? 'Agotado' : eur(precioActual(estado, p.id))}</p>
                    </div>
                    {!agotado && (
                      <span className="rounded-full bg-negro p-2 text-crema transition group-hover:bg-naranja">
                        <Plus size={18} />
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </section>
        ))}
        {enCaja && (
          <p className="py-10 text-center text-sm text-humo">Precios con IVA incluido · Negocio y datos inventados para la demo</p>
        )}
      </main>

      {!enCaja && <PieCarta pedidoActivo={pedidoActivo} />}

      {carrito.unidades > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-30 px-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <button
            onClick={() => setVerCarrito(true)}
            className="mx-auto flex w-full max-w-lg items-center justify-between rounded-full bg-negro px-6 py-4 font-semibold text-crema shadow-xl"
          >
            <span className="flex items-center gap-2">
              <ShoppingBag size={20} />
              Ver pedido
              <span className="rounded-full bg-naranja px-2 text-sm">{carrito.unidades}</span>
            </span>
            <span>{eur(carrito.total)}</span>
          </button>
        </div>
      )}

      {aviso && (
        <div className="fixed inset-x-0 bottom-24 z-40 flex justify-center px-4">
          <p className="rounded-full bg-verde px-4 py-2 text-sm font-medium text-crema shadow-lg">{aviso}</p>
        </div>
      )}

      {producto && (
        <ProductoHoja
          producto={producto}
          precioBase={precioActual(estado, producto.id)}
          onAnadir={anadir}
          onCerrar={() => setProducto(null)}
        />
      )}
      {verCarrito && <CarritoHoja enCaja={enCaja} onCerrar={() => setVerCarrito(false)} onPedidoCreado={pedidoCreado} />}
      {confirmado && (
        <Hoja titulo="Pedido enviado a cocina" onCerrar={() => setConfirmado(null)}>
          <div className="py-4 text-center">
            <p className="text-humo">Número para {confirmado.nombre}</p>
            <p className="font-display text-7xl text-naranja">#{numeroPedido(confirmado.numero)}</p>
            <p className="mt-2 text-humo">
              Código de recogida: <span className="font-mono font-bold text-negro">{confirmado.codigo}</span>
            </p>
            <div className="mt-6 grid grid-cols-2 gap-2">
              <button onClick={() => setConfirmado(null)} className="rounded-full bg-naranja py-3 font-semibold text-crema">
                Otro pedido
              </button>
              <Link to="/caja" className="rounded-full bg-crema-osc py-3 font-semibold">
                Volver a caja
              </Link>
            </div>
          </div>
        </Hoja>
      )}
    </div>
  )
}
