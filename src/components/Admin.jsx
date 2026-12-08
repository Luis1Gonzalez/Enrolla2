import { useState } from 'react'
import { RotateCcw } from 'lucide-react'
import { useEstado } from '../hooks/useEstado'
import { useAccion } from '../hooks/useAccion'
import { CATEGORIAS, PRODUCTOS } from '../lib/carta'
import { cambiarAgotado, cambiarPrecio, estaAgotado, precioActual, restablecerDemo, ventasDeHoy } from '../lib/store'
import { eur, parsearPrecio, precioATexto } from '../lib/formato'
import BotonConfirmar from './BotonConfirmar'
import ErrorFlotante from './ErrorFlotante'

function Cifra({ titulo, valor, detalle }) {
  return (
    <div className="rounded-3xl bg-carbon p-5">
      <p className="text-sm text-crema/60">{titulo}</p>
      <p className="mt-1 font-display text-3xl">{valor}</p>
      {detalle && <p className="mt-1 text-sm text-crema/60">{detalle}</p>}
    </div>
  )
}

function CampoPrecio({ producto, centimos, onGuardar }) {
  const [texto, setTexto] = useState(precioATexto(centimos))
  const [editando, setEditando] = useState(false)
  const valor = editando ? texto : precioATexto(centimos)

  function guardar() {
    setEditando(false)
    const nuevo = parsearPrecio(texto)
    if (nuevo === null) return setTexto(precioATexto(centimos))
    if (nuevo !== centimos) onGuardar(nuevo)
  }

  return (
    <label className="flex items-center gap-1">
      <span className="sr-only">Precio de {producto.nombre}</span>
      <input
        value={valor}
        inputMode="decimal"
        onFocus={() => {
          setTexto(precioATexto(centimos))
          setEditando(true)
        }}
        onChange={(e) => setTexto(e.target.value)}
        onBlur={guardar}
        onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
        className="w-20 rounded-xl bg-humo px-3 py-2 text-right outline-none focus:ring-2 focus:ring-naranja"
      />
      <span className="text-crema/60">€</span>
    </label>
  )
}

// Admin: ventas del día y carta (precios y agotados).
export default function Admin() {
  const estado = useEstado()
  const { error, ejecutar } = useAccion()
  const [pestana, setPestana] = useState('ventas')
  const v = ventasDeHoy(estado)
  const maxUnidades = Math.max(1, ...v.top.map((t) => t.unidades))

  return (
    <main className="mx-auto max-w-5xl px-4 py-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1 rounded-full bg-carbon p-1">
          {[
            ['ventas', 'Ventas de hoy'],
            ['carta', 'Carta'],
          ].map(([id, texto]) => (
            <button
              key={id}
              onClick={() => setPestana(id)}
              className={`rounded-full px-5 py-2 font-semibold ${pestana === id ? 'bg-naranja' : 'text-crema/70'}`}
            >
              {texto}
            </button>
          ))}
        </div>
        <BotonConfirmar
          onConfirmar={restablecerDemo}
          textoConfirmar="Se borran pedidos y cambios. ¿Seguro?"
          className="flex items-center gap-2 rounded-full bg-humo px-4 py-2 text-sm"
        >
          <RotateCcw size={16} /> Restablecer demo
        </BotonConfirmar>
      </div>

      {pestana === 'ventas' ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Cifra titulo="Facturado" valor={eur(v.total)} detalle="Pedidos cobrados hoy" />
            <Cifra titulo="Pedidos" valor={v.pedidos} detalle={v.perdidos ? `${v.perdidos} cancelados o caducados` : 'Ninguno perdido'} />
            <Cifra titulo="Ticket medio" valor={eur(v.ticketMedio)} />
            <Cifra
              titulo="Tiempo en cocina"
              valor={v.minutosCocina === null ? '—' : `${v.minutosCocina} min`}
              detalle="De cobrado a listo, de media"
            />
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <section className="rounded-3xl bg-carbon p-5">
              <h2 className="mb-4 font-semibold">Lo más vendido</h2>
              <ul className="space-y-3">
                {v.top.map((t) => (
                  <li key={t.nombre}>
                    <div className="flex justify-between text-sm">
                      <span>{t.nombre}</span>
                      <span className="text-crema/60">
                        {t.unidades} uds · {eur(t.importe)}
                      </span>
                    </div>
                    <div className="mt-1 h-2 rounded-full bg-humo">
                      <div className="h-2 rounded-full bg-naranja" style={{ width: `${(t.unidades / maxUnidades) * 100}%` }} />
                    </div>
                  </li>
                ))}
                {v.top.length === 0 && <li className="text-crema/50">Aún no hay ventas hoy.</li>}
              </ul>
            </section>
            <section className="rounded-3xl bg-carbon p-5">
              <h2 className="mb-4 font-semibold">Por forma de pago</h2>
              <ul className="space-y-3">
                {[
                  ['efectivo', 'Efectivo'],
                  ['tarjeta', 'Tarjeta'],
                  ['online', 'Online'],
                ].map(([id, texto]) => (
                  <li key={id} className="flex justify-between rounded-2xl bg-humo px-4 py-3">
                    <span>{texto}</span>
                    <span className="font-semibold">{eur(v.porPago[id])}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </>
      ) : (
        <div className="space-y-6">
          {CATEGORIAS.map((c) => (
            <section key={c.id} className="rounded-3xl bg-carbon p-5">
              <h2 className="mb-3 font-display text-xl">{c.nombre}</h2>
              <ul className="divide-y divide-humo">
                {PRODUCTOS.filter((p) => p.categoria === c.id).map((p) => {
                  const agotado = estaAgotado(estado, p.id)
                  const precio = precioActual(estado, p.id)
                  return (
                    <li key={p.id} className="flex flex-wrap items-center gap-3 py-3">
                      <span className={`flex-1 ${agotado ? 'text-crema/40 line-through' : ''}`}>
                        {p.nombre}
                        {precio !== p.precio && <span className="ml-2 text-xs text-naranja">(carta: {eur(p.precio)})</span>}
                      </span>
                      <CampoPrecio producto={p} centimos={precio} onGuardar={(n) => ejecutar(() => cambiarPrecio(p.id, n))} />
                      <button
                        onClick={() => ejecutar(() => cambiarAgotado(p.id, !agotado))}
                        aria-pressed={agotado}
                        className={`w-28 rounded-full py-2 text-sm font-semibold ${agotado ? 'bg-rojo' : 'bg-humo text-crema/80'}`}
                      >
                        {agotado ? 'Agotado' : 'Disponible'}
                      </button>
                    </li>
                  )
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
      <ErrorFlotante mensaje={error} />
    </main>
  )
}
