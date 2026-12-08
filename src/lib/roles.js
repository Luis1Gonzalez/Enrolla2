// PIN por rol. En la demo los PIN son públicos y se muestran en la pantalla de entrada.
// Con Supabase, el PIN se comprobaría en el servidor; aquí solo separa las pantallas.
export const ROLES = {
  caja: { nombre: 'Caja', pin: '1111', ruta: '/caja' },
  cocina: { nombre: 'Cocina', pin: '2222', ruta: '/cocina' },
  mostrador: { nombre: 'Mostrador', pin: '3333', ruta: '/mostrador' },
  admin: { nombre: 'Admin', pin: '4444', ruta: '/admin' },
}

export function rolPorPin(pin) {
  return Object.entries(ROLES).find(([, r]) => r.pin === pin)?.[0] ?? null
}

// El admin puede entrar en todas las pantallas del personal.
export const puedeEntrar = (rolSesion, rolPantalla) =>
  rolSesion === 'admin' || rolSesion === rolPantalla
