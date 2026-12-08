import { useMemo, useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import { GRUPOS, imagenProducto, resolverSeleccion, seleccionInicial } from '../lib/carta'
import { eur } from '../lib/formato'
import Hoja from './Hoja'

// Personalizar un producto (carne, salsa, picante, quitar, extras…) y añadirlo al carrito.
export default function ProductoHoja({ producto, precioBase, onAnadir, onCerrar }) {
  const [seleccion, setSeleccion] = useState(() => seleccionInicial(producto))
  const [cantidad, setCantidad] = useState(1)
  const [nota, setNota] = useState('')
  const [intentado, setIntentado] = useState(false)

  const { opciones, suplemento, faltan } = useMemo(() => resolverSeleccion(producto, seleccion), [producto, seleccion])
  const precioUnidad = precioBase + suplemento
  const imagen = imagenProducto(producto)

  function elegirUno(grupo, id) {
    setSeleccion((s) => ({ ...s, [grupo]: id }))
  }

  function alternar(grupo, id) {
    setSeleccion((s) => {
      const actual = s[grupo] ?? []
      return { ...s, [grupo]: actual.includes(id) ? actual.filter((x) => x !== id) : [...actual, id] }
    })
  }

  function anadir() {
    if (faltan.length) {
      setIntentado(true)
      return
    }
    onAnadir({
      productoId: producto.id,
      nombre: producto.nombre,
      cantidad,
      seleccion,
      nota: nota.trim(),
      precioUnidad,
      resumen: opciones.map((o) => o.nombre).join(' · '),
    })
  }

  return (
    <Hoja
      titulo={producto.nombre}
      onCerrar={onCerrar}
      pie={
        <div className="flex items-center gap-3">
          <div className="flex items-center rounded-full bg-crema-osc">
            <button className="p-3" onClick={() => setCantidad((c) => Math.max(1, c - 1))} aria-label="Quitar uno">
              <Minus size={18} />
            </button>
            <span className="w-6 text-center font-semibold">{cantidad}</span>
            <button className="p-3" onClick={() => setCantidad((c) => Math.min(20, c + 1))} aria-label="Añadir uno">
              <Plus size={18} />
            </button>
          </div>
          <button
            onClick={anadir}
            className="flex flex-1 items-center justify-between rounded-full bg-naranja px-5 py-3.5 font-semibold text-crema active:bg-naranja-osc"
          >
            <span>Añadir</span>
            <span>{eur(precioUnidad * cantidad)}</span>
          </button>
        </div>
      }
    >
      {imagen && (
        <img
          src={imagen}
          alt={producto.nombre}
          width="960"
          height="640"
          className="mb-4 aspect-3/2 w-full rounded-2xl bg-white object-contain"
        />
      )}
      <p className="text-humo">{producto.descripcion}</p>

      {producto.grupos.map((g) => {
        const grupo = GRUPOS[g]
        const falta = intentado && faltan.includes(grupo.titulo)
        return (
          <fieldset key={g} className="mt-5">
            <legend className="mb-2 flex w-full items-center justify-between font-semibold">
              {grupo.titulo}
              {grupo.tipo === 'uno' && !grupo.porDefecto && (
                <span className={`rounded-full px-2 py-0.5 text-xs ${falta ? 'bg-rojo text-crema' : 'bg-crema-osc text-humo'}`}>
                  Obligatorio
                </span>
              )}
            </legend>
            <div className="flex flex-wrap gap-2">
              {grupo.opciones.map((op) => {
                const activo =
                  grupo.tipo === 'uno' ? seleccion[g] === op.id : (seleccion[g] ?? []).includes(op.id)
                return (
                  <button
                    key={op.id}
                    type="button"
                    role={grupo.tipo === 'uno' ? 'radio' : 'checkbox'}
                    aria-checked={activo}
                    onClick={() => (grupo.tipo === 'uno' ? elegirUno(g, op.id) : alternar(g, op.id))}
                    className={`rounded-full border-2 px-4 py-2 text-sm font-medium transition ${
                      activo ? 'border-naranja bg-naranja text-crema' : 'border-crema-osc bg-white/60 text-negro'
                    }`}
                  >
                    {op.nombre}
                    {op.precio ? <span className="ml-1 opacity-80">+{eur(op.precio)}</span> : null}
                  </button>
                )
              })}
            </div>
          </fieldset>
        )
      })}

      <label className="mt-5 block">
        <span className="mb-2 block font-semibold">Nota para cocina</span>
        <input
          value={nota}
          onChange={(e) => setNota(e.target.value)}
          maxLength={80}
          placeholder="Ej.: bien tostado, salsa aparte…"
          className="w-full rounded-xl border-2 border-crema-osc bg-white/70 px-4 py-3 outline-none focus:border-naranja"
        />
      </label>

      {intentado && faltan.length > 0 && (
        <p className="mt-4 rounded-xl bg-rojo/10 px-4 py-3 text-sm text-rojo">Elige {faltan.join(', ').toLowerCase()}.</p>
      )}
    </Hoja>
  )
}
