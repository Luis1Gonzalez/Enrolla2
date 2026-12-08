import { Link } from 'react-router-dom'
import { ChefHat, Monitor, Receipt } from 'lucide-react'
import { CATEGORIAS } from '../lib/carta'
import { numeroPedido } from '../lib/formato'
import Logo from './Logo'

function irA(e, id) {
  e.preventDefault()
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

// Pie de la carta: mapa del sitio y, al final, el acceso del personal.
export default function PieCarta({ pedidoActivo }) {
  return (
    <footer className="mt-10 bg-negro px-5 pt-10 pb-32 text-crema">
      <div className="mx-auto max-w-3xl">
        <Logo className="block text-3xl" />

        <div className="mt-6 flex gap-8">
          <nav aria-label="La carta" className="flex-1">
            <h3 className="text-xs font-semibold tracking-wider text-crema/50 uppercase">La carta</h3>
            <ul className="mt-3 space-y-2">
              {CATEGORIAS.map((c) => (
                <li key={c.id}>
                  <a href={`#${c.id}`} onClick={(e) => irA(e, c.id)} className="text-sm text-crema/80 hover:text-crema">
                    {c.nombre}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Más" className="flex-1">
            <h3 className="text-xs font-semibold tracking-wider text-crema/50 uppercase">Más</h3>
            <ul className="mt-3 space-y-2">
              {pedidoActivo && (
                <li>
                  <Link
                    to={`/ticket/${pedidoActivo.id}`}
                    className="flex items-center gap-1.5 text-sm text-crema/80 hover:text-crema"
                  >
                    <Receipt size={15} /> Mi pedido #{numeroPedido(pedidoActivo.numero)}
                  </Link>
                </li>
              )}
              <li>
                <Link to="/pantalla" className="flex items-center gap-1.5 text-sm text-crema/80 hover:text-crema">
                  <Monitor size={15} /> Pantalla de pedidos
                </Link>
              </li>
              <li>
                <Link to="/personal" className="flex items-center gap-1.5 text-sm text-crema/80 hover:text-crema">
                  <ChefHat size={15} /> Acceso del personal
                </Link>
              </li>
            </ul>
          </nav>
        </div>

        <p className="mt-10 border-t border-crema/10 pt-6 text-center text-xs text-crema/50">
          Precios con IVA incluido · Negocio y datos inventados para la demo
        </p>
      </div>
    </footer>
  )
}
