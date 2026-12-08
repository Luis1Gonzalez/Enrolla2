import { useEffect, useRef, useState } from 'react'
import { Bell, BellOff, Check, Flame, ShoppingBag, Undo2, UtensilsCrossed } from 'lucide-react'
import { useEstado } from '../hooks/useEstado'
import { useAhora } from '../hooks/useAhora'
import { useAccion } from '../hooks/useAccion'
import { alternarLineaHecha, devolverACocina, empezar, esDeHoy, marcarListo } from '../lib/store'
import { minutosDesde, numeroPedido } from '../lib/formato'
import ErrorFlotante from './ErrorFlotante'

// Pitido corto con Web Audio, sin archivos de sonido.
function pitar() {
  try {
    const ctx = new AudioContext()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.frequency.value = 880
    gain.gain.setValueAtTime(0.2, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4)
    osc.connect(gain).connect(ctx.destination)
    osc.start()
    osc.stop(ctx.currentTime + 0.4)
    osc.onended = () => ctx.close()
  } catch {
    /* sin audio */
  }
}

// Pantalla de cocina (KDS). Varias personas pueden usarla a la vez desde dispositivos distintos:
// cada cambio se ve en todas las pantallas.
export default function Cocina() {
  const estado = useEstado()
  const ahora = useAhora(15000)
  const { error, ejecutar } = useAccion()
  const [sonido, setSonido] = useState(true)

  const enCola = estado.pedidos.filter((p) => p.estado === 'pagado').sort((a, b) => a.pagadoAt.localeCompare(b.pagadoAt))
  const preparando = estado.pedidos
    .filter((p) => p.estado === 'preparando')
    .sort((a, b) => a.pagadoAt.localeCompare(b.pagadoAt))
  const listos = estado.pedidos
    .filter((p) => p.estado === 'listo' && esDeHoy(p))
    .sort((a, b) => b.listoAt.localeCompare(a.listoAt))
    .slice(0, 6)

  // Avisa con un pitido cuando entra un pedido nuevo en cola.
  const anterior = useRef(enCola.length)
  useEffect(() => {
    if (sonido && enCola.length > anterior.current) pitar()
    anterior.current = enCola.length
  }, [enCola.length, sonido])

  const tarjeta = (p, enCurso) => {
    const min = minutosDesde(p.pagadoAt, ahora)
    const tarde = min >= 12
    return (
      <article key={p.id} className={`flex flex-col rounded-3xl bg-carbon p-4 ring-2 ${tarde ? 'ring-rojo' : enCurso ? 'ring-naranja' : 'ring-transparent'}`}>
        <header className="flex items-start justify-between gap-2">
          <div>
            <p className="font-display text-4xl leading-none">#{numeroPedido(p.numero)}</p>
            <p className="mt-1 font-semibold">{p.nombre}</p>
          </div>
          <div className="flex flex-col items-end gap-1 text-sm">
            <span className={`flex items-center gap-1 rounded-full px-2.5 py-1 font-semibold ${tarde ? 'bg-rojo' : 'bg-humo'}`}>
              {tarde && <Flame size={14} />} {min} min
            </span>
            <span className="flex items-center gap-1 text-crema/70">
              {p.modo === 'aqui' ? <UtensilsCrossed size={14} /> : <ShoppingBag size={14} />}
              {p.modo === 'aqui' ? 'Aquí' : 'Llevar'}
            </span>
          </div>
        </header>

        <ul className="mt-3 flex-1 space-y-2">
          {p.lineas.map((l, i) => (
            <li key={i}>
              <button
                onClick={() => ejecutar(() => alternarLineaHecha(p.id, i))}
                className={`flex w-full items-start gap-3 rounded-2xl px-3 py-2 text-left ${l.hecho ? 'bg-verde/20 text-crema/50 line-through' : 'bg-humo/60'}`}
              >
                <span className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 ${l.hecho ? 'border-verde bg-verde' : 'border-crema/40'}`}>
                  {l.hecho && <Check size={16} />}
                </span>
                <span>
                  <span className="text-lg font-semibold">
                    {l.cantidad} × {l.nombre}
                  </span>
                  {l.opciones.length > 0 && (
                    <span className="block text-sm text-crema/80">{l.opciones.map((o) => o.nombre).join(' · ')}</span>
                  )}
                  {l.nota && <span className="block text-sm font-semibold text-naranja">⚠ {l.nota}</span>}
                </span>
              </button>
            </li>
          ))}
        </ul>

        <button
          onClick={() => ejecutar(() => (enCurso ? marcarListo(p.id) : empezar(p.id)))}
          className={`mt-4 rounded-2xl py-3 text-lg font-semibold ${enCurso ? 'bg-verde' : 'bg-naranja'}`}
        >
          {enCurso ? '¡Listo!' : 'Empezar'}
        </button>
      </article>
    )
  }

  return (
    <main className="px-4 py-6">
      <div className="mb-5 flex items-center justify-between gap-3">
        <h1 className="font-display text-3xl">Cocina</h1>
        <button
          onClick={() => setSonido((s) => !s)}
          className="flex items-center gap-2 rounded-full bg-humo px-4 py-2 text-sm"
          aria-pressed={sonido}
        >
          {sonido ? <Bell size={16} /> : <BellOff size={16} />} Aviso sonoro {sonido ? 'activado' : 'apagado'}
        </button>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <section>
          <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold">
            En cola <span className="rounded-full bg-naranja px-2.5 text-sm">{enCola.length}</span>
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {enCola.map((p) => tarjeta(p, false))}
            {enCola.length === 0 && <p className="rounded-3xl border border-dashed border-humo p-8 text-center text-crema/50">Nada en cola</p>}
          </div>
        </section>
        <section>
          <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold">
            Preparando <span className="rounded-full bg-humo px-2.5 text-sm">{preparando.length}</span>
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {preparando.map((p) => tarjeta(p, true))}
            {preparando.length === 0 && <p className="rounded-3xl border border-dashed border-humo p-8 text-center text-crema/50">Nada al fuego</p>}
          </div>
        </section>
      </div>

      {listos.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-3 text-lg font-semibold text-crema/70">Listos, esperando recogida</h2>
          <div className="flex flex-wrap gap-2">
            {listos.map((p) => (
              <span key={p.id} className="flex items-center gap-2 rounded-full bg-carbon py-1.5 pr-1.5 pl-4">
                #{numeroPedido(p.numero)} {p.nombre}
                <button
                  onClick={() => ejecutar(() => devolverACocina(p.id))}
                  className="flex items-center gap-1 rounded-full bg-humo px-3 py-1 text-sm"
                  title="Devolver a cocina"
                >
                  <Undo2 size={14} /> Deshacer
                </button>
              </span>
            ))}
          </div>
        </section>
      )}
      <ErrorFlotante mensaje={error} />
    </main>
  )
}
