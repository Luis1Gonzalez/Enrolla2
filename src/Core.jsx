import { Navigate, Route, Routes } from 'react-router-dom'
import Carta from './components/Carta'
import Ticket from './components/Ticket'
import Personal from './components/Personal'
import RutaRol from './components/RutaRol'
import Caja from './components/Caja'
import Cocina from './components/Cocina'
import Mostrador from './components/Mostrador'
import Pantalla from './components/Pantalla'
import Admin from './components/Admin'

export default function Core() {
  return (
    <Routes>
      {/* Clientes */}
      <Route path="/" element={<Carta />} />
      <Route path="/ticket/:id" element={<Ticket />} />
      <Route path="/pantalla" element={<Pantalla />} />

      {/* Personal (PIN por rol) */}
      <Route path="/personal" element={<Personal />} />
      <Route path="/caja" element={<RutaRol rol="caja"><Caja /></RutaRol>} />
      <Route path="/cocina" element={<RutaRol rol="cocina"><Cocina /></RutaRol>} />
      <Route path="/mostrador" element={<RutaRol rol="mostrador"><Mostrador /></RutaRol>} />
      <Route path="/admin" element={<RutaRol rol="admin"><Admin /></RutaRol>} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
