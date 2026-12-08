import Logo from './Logo'
import Turnos from './Turnos'

// Pantalla pública para una TV junto al foodtruck. No necesita PIN: solo muestra números.
export default function Pantalla() {
  return (
    <main className="flex min-h-dvh flex-col gap-6 bg-negro p-6 text-crema md:p-10">
      <header className="flex items-center justify-between">
        <Logo className="text-4xl md:text-5xl" />
        <p className="text-lg text-crema/60">Recoge tu pedido cuando veas tu número en naranja</p>
      </header>
      <Turnos grande />
    </main>
  )
}
