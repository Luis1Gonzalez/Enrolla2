import { useEstado } from '../hooks/useEstado'
import { useAhora } from '../hooks/useAhora'
import { esDeHoy } from '../lib/store'
import { numeroPedido } from '../lib/formato'

// Números "en preparación" y "listos" en grande. Lo usan el mostrador y la pantalla pública.
export default function Turnos({ grande = false }) {
  const estado = useEstado()
  const ahora = useAhora(10000)
  const deHoy = estado.pedidos.filter(esDeHoy)
  const preparando = deHoy
    .filter((p) => ['pagado', 'preparando'].includes(p.estado))
    .sort((a, b) => a.pagadoAt.localeCompare(b.pagadoAt))
  const listos = deHoy.filter((p) => p.estado === 'listo').sort((a, b) => b.listoAt.localeCompare(a.listoAt))

  const tam = grande ? 'text-6xl md:text-8xl' : 'text-4xl'
  const hueco = grande ? 'gap-x-10 gap-y-4' : 'gap-x-5 gap-y-2'
  const alto = grande ? 'md:min-h-[65dvh]' : ''

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <section className={`rounded-3xl bg-carbon p-5 ${alto}`}>
        <h2 className={`mb-4 font-display text-crema/70 ${grande ? 'text-3xl' : 'text-xl'}`}>Preparando</h2>
        <div className={`flex flex-wrap ${hueco}`}>
          {preparando.map((p) => (
            <span key={p.id} className={`font-display text-crema/80 ${tam}`}>
              {numeroPedido(p.numero)}
            </span>
          ))}
          {preparando.length === 0 && <span className="text-crema/40">—</span>}
        </div>
      </section>
      <section className={`rounded-3xl bg-naranja p-5 ${alto}`}>
        <h2 className={`mb-4 font-display ${grande ? 'text-3xl' : 'text-xl'}`}>¡Listos!</h2>
        <div className={`flex flex-wrap ${hueco}`}>
          {listos.map((p) => {
            const reciente = ahora - new Date(p.listoAt).getTime() < 2 * 60000
            return (
              <span key={p.id} className={`font-display ${tam} ${reciente ? 'latido' : ''}`}>
                {numeroPedido(p.numero)}
              </span>
            )
          })}
          {listos.length === 0 && <span className="text-crema/60">—</span>}
        </div>
      </section>
    </div>
  )
}
