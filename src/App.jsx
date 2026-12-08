import { useEffect } from 'react'
import { HashRouter } from 'react-router-dom'
import { SesionProvider } from './hooks/useSesion'
import { CarritoProvider } from './hooks/useCarrito'
import { caducarPendientes } from './lib/store'
import Core from './Core'

// Proveedores y tareas globales. Las rutas y el layout están en Core.jsx.
export default function App() {
  useEffect(() => {
    caducarPendientes()
    const t = setInterval(caducarPendientes, 30000)
    return () => clearInterval(t)
  }, [])

  return (
    // HashRouter: GitHub Pages no sabe reescribir rutas, así que /#/caja funciona al recargar.
    <HashRouter>
      <SesionProvider>
        <CarritoProvider>
          <Core />
        </CarritoProvider>
      </SesionProvider>
    </HashRouter>
  )
}
