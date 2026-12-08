import { useState } from 'react'
import { PackageCheck, Search, ShoppingBag, UtensilsCrossed } from 'lucide-react'
import { useEstado } from '../hooks/useEstado'
import { useAccion } from '../hooks/useAccion'
import { buscarParaEntregar, entregar, esDeHoy, ETIQUETA_ESTADO } from '../lib/store'
import { eur, numeroPedido } from '../lib/formato'
import ErrorFlotante from './ErrorFlotante'
import Turnos from './Turnos'

// Mostrador: ve qué está listo, comprueba el código del ticket y entrega.
export default function Mostrador() {
  const estado = useEstado()
  const { error, ejecutar } = useAccion()
  const [texto, setTexto] = useState('')
  const [seleccionado, setSeleccionado] = useState(null)
  const [entregado, setEntregado] = useState(null)

  const pedido = seleccionado ? estado.pedidos.find((p) => p.id === seleccionado) : null
  const listos = estado.pedidos.filter((p) => p.estado === 'listo' && esDeHoy(p)).sort((a, b) => a.listoAt.localeCompare(b.listoAt))

  function buscar(e) {
    e.preventDefault()
    setEntregado(null)
    const p = buscarParaEntregar(estado, texto)
    setSeleccionado(p?.id ?? 'no-encontrado')
  }

  async function confirmarEntrega() {
    const ok = await ejecutar(() => entregar(pedido.id))
    if (ok) {
      setEntregado(pedido.numero)
      setSeleccionado(null)
      setTexto('')
    }
  }

  return (
    <main className="grid gap-6 px-4 py-6 lg:grid-cols-[1fr_380px]">
      <div>
        <h1 className="mb-4 font-display text-3xl">Mostrador</h1>
        <Turnos />
      </div>

      <aside className="space-y-4">
        <form onSubmit={buscar} className="rounded-3xl bg-carbon p-5">
          <label htmlFor="codigo" className="mb-2 block font-semibold">
            Código del ticket o número
          </label>
          <div className="flex gap-2">
            <input
              id="codigo"
              value={texto}
              onChange={(e) => setTexto(e.target.value.toUpperCase())}
              maxLength={6}
              autoComplete="off"
              placeholder="K7M4 o 12"
              className="w-full rounded-2xl bg-humo px-4 py-3 font-mono text-xl tracking-widest uppercase outline-none focus:ring-2 focus:ring-naranja"
            />
            <button className="rounded-2xl bg-naranja px-4" aria-label="Buscar">
              <Search size={22} />
            </button>
          </div>
        </form>

        {entregado && (
          <p className="flex items-center gap-2 rounded-3xl bg-verde px-5 py-4 font-semibold">
            <PackageCheck size={22} /> #{numeroPedido(entregado)} entregado
          </p>
        )}

        {seleccionado === 'no-encontrado' && (
          <p className="rounded-3xl bg-rojo/20 px-5 py-4">No hay ningún pedido de hoy con ese código o número.</p>
        )}

        {pedido && (
          <section className="rounded-3xl bg-crema p-5 text-negro">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-display text-5xl text-naranja">#{numeroPedido(pedido.numero)}</p>
                <p className="text-lg font-semibold">{pedido.nombre}</p>
              </div>
              <span className="flex items-center gap-1 rounded-full bg-crema-osc px-3 py-1 text-sm">
                {pedido.modo === 'aqui' ? <UtensilsCrossed size={14} /> : <ShoppingBag size={14} />}
                {pedido.modo === 'aqui' ? 'Aquí' : 'Llevar'}
              </span>
            </div>
            <p className="mt-1 text-sm text-humo">
              Código <span className="font-mono font-bold text-negro">{pedido.codigo}</span> · {ETIQUETA_ESTADO[pedido.estado]}
            </p>
            <ul className="mt-3 space-y-1">
              {pedido.lineas.map((l, i) => (
                <li key={i}>
                  {l.cantidad} × {l.nombre}
                </li>
              ))}
            </ul>
            <p className="mt-2 font-semibold">{eur(pedido.total)}</p>
            {pedido.estado === 'listo' ? (
              <button onClick={confirmarEntrega} className="mt-4 w-full rounded-2xl bg-verde py-3 text-lg font-semibold text-crema">
                Entregar
              </button>
            ) : (
              <p className="mt-4 rounded-2xl bg-crema-osc px-4 py-3 text-sm">
                {pedido.estado === 'entregado' ? 'Este pedido ya se entregó.' : 'Aún no está listo para entregar.'}
              </p>
            )}
          </section>
        )}

        <section className="rounded-3xl bg-carbon p-5">
          <h2 className="mb-3 font-semibold">Listos para entregar</h2>
          <ul className="space-y-2">
            {listos.map((p) => (
              <li key={p.id}>
                <button
                  onClick={() => {
                    setEntregado(null)
                    setSeleccionado(p.id)
                  }}
                  className="flex w-full items-center justify-between rounded-2xl bg-humo px-4 py-3 text-left"
                >
                  <span>
                    <span className="font-display text-xl">#{numeroPedido(p.numero)}</span> {p.nombre}
                  </span>
                  <span className="text-sm text-crema/60">Ver</span>
                </button>
              </li>
            ))}
            {listos.length === 0 && <li className="text-crema/50">Nada listo ahora mismo.</li>}
          </ul>
        </section>
      </aside>
      <ErrorFlotante mensaje={error} />
    </main>
  )
}
