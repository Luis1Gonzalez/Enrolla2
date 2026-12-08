import { Link } from 'react-router-dom'
import { Banknote, CreditCard, Plus, X } from 'lucide-react'
import { useEstado } from '../hooks/useEstado'
import { useAhora } from '../hooks/useAhora'
import { useAccion } from '../hooks/useAccion'
import { cancelar, cobrar, esDeHoy, venceA, ETIQUETA_ESTADO } from '../lib/store'
import { eur, hora, numeroPedido } from '../lib/formato'
import ErrorFlotante from './ErrorFlotante'
import BotonConfirmar from './BotonConfirmar'

// Caja: cobra los pedidos "pagar en caja" (pasan a cocina al cobrarlos) y toma pedidos en el mostrador.
export default function Caja() {
  const estado = useEstado()
  const ahora = useAhora(10000)
  const { error, ejecutar } = useAccion()

  const pendientes = estado.pedidos
    .filter((p) => p.estado === 'pendiente_pago')
    .sort((a, b) => a.creadoAt.localeCompare(b.creadoAt))
  const recientes = estado.pedidos
    .filter((p) => esDeHoy(p) && p.estado !== 'pendiente_pago')
    .sort((a, b) => b.creadoAt.localeCompare(a.creadoAt))
    .slice(0, 8)

  return (
    <main className="mx-auto max-w-5xl px-4 py-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl">Por cobrar</h1>
          <p className="text-crema/60">Pedidos hechos desde el móvil con "pagar en caja". Caducan a los 20 minutos.</p>
        </div>
        <Link
          to="/?desde=caja"
          className="flex items-center gap-2 rounded-full bg-naranja px-5 py-3 font-semibold text-crema"
        >
          <Plus size={20} /> Tomar pedido
        </Link>
      </div>

      {pendientes.length === 0 ? (
        <p className="rounded-3xl border border-dashed border-humo p-10 text-center text-crema/60">No hay nada pendiente de cobro.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {pendientes.map((p) => {
            const quedan = Math.max(0, Math.ceil((venceA(p).getTime() - ahora) / 60000))
            return (
              <article key={p.id} className="rounded-3xl bg-carbon p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-display text-4xl text-naranja">#{numeroPedido(p.numero)}</p>
                    <p className="text-lg font-semibold">{p.nombre}</p>
                    <p className="text-sm text-crema/60">
                      {hora(p.creadoAt)} · {p.modo === 'aqui' ? 'Tomar aquí' : 'Para llevar'}
                    </p>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-sm font-semibold ${quedan <= 5 ? 'bg-rojo' : 'bg-humo'}`}>
                    {quedan} min
                  </span>
                </div>
                <ul className="mt-3 space-y-1 text-sm text-crema/80">
                  {p.lineas.map((l, i) => (
                    <li key={i}>
                      {l.cantidad} × {l.nombre}
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-2xl font-semibold">{eur(p.total)}</p>
                <div className="mt-4 grid grid-cols-[1fr_1fr_auto] gap-2">
                  <button
                    onClick={() => ejecutar(() => cobrar(p.id, 'efectivo'))}
                    className="flex items-center justify-center gap-2 rounded-2xl bg-verde py-3 font-semibold"
                  >
                    <Banknote size={18} /> Efectivo
                  </button>
                  <button
                    onClick={() => ejecutar(() => cobrar(p.id, 'tarjeta'))}
                    className="flex items-center justify-center gap-2 rounded-2xl bg-verde py-3 font-semibold"
                  >
                    <CreditCard size={18} /> Tarjeta
                  </button>
                  <BotonConfirmar
                    onConfirmar={() => ejecutar(() => cancelar(p.id))}
                    textoConfirmar="Cancelar"
                    className="rounded-2xl bg-humo px-4 text-sm font-semibold"
                    aria-label="Cancelar pedido"
                  >
                    <X size={18} />
                  </BotonConfirmar>
                </div>
              </article>
            )
          })}
        </div>
      )}

      <h2 className="mt-10 mb-3 text-lg font-semibold">Últimos de hoy</h2>
      <ul className="divide-y divide-humo rounded-3xl bg-carbon">
        {recientes.map((p) => (
          <li key={p.id} className="flex items-center justify-between gap-3 px-5 py-3">
            <span>
              <span className="font-semibold">#{numeroPedido(p.numero)}</span> · {p.nombre}
            </span>
            <span className="text-sm text-crema/60">{ETIQUETA_ESTADO[p.estado]}</span>
            <span className="font-semibold">{eur(p.total)}</span>
          </li>
        ))}
        {recientes.length === 0 && <li className="px-5 py-3 text-crema/60">Aún no hay pedidos.</li>}
      </ul>
      <ErrorFlotante mensaje={error} />
    </main>
  )
}
