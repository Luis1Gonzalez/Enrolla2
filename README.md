<img src="docs/banner.png" alt="Enrolla2 · Sistema de pedidos para un foodtruck de shawarmas" width="100%">

<p align="center">
  <a href="https://luis1gonzalez.github.io/Enrolla2/"><img src="https://img.shields.io/badge/Probar_la_demo-D9661F?style=for-the-badge&logo=githubpages&logoColor=white" alt="Probar la demo"></a>
  <a href="https://luis1gonzalez.github.io/Enrolla2/#/personal"><img src="https://img.shields.io/badge/Acceso_personal-241E1B?style=for-the-badge&logo=lock&logoColor=white" alt="Acceso del personal"></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React_19-20232A?style=flat-square&logo=react&logoColor=61DAFB" alt="React 19">
  <img src="https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite">
  <img src="https://img.shields.io/badge/Tailwind_CSS_4-0F172A?style=flat-square&logo=tailwindcss&logoColor=38BDF8" alt="Tailwind CSS 4">
  <img src="https://img.shields.io/badge/React_Router_7-CA4245?style=flat-square&logo=reactrouter&logoColor=white" alt="React Router 7">
  <img src="https://img.shields.io/badge/GitHub_Pages-222222?style=flat-square&logo=githubpages&logoColor=white" alt="GitHub Pages">
</p>

El cliente pide desde el móvil escaneando un QR, la caja cobra, la cocina prepara en su pantalla y el mostrador entrega comprobando el código del ticket. Todo se actualiza en tiempo real.

> Propuesta preparada para un cliente con un foodtruck de shawarmas. La demo usa una carta y pedidos de ejemplo, funciona sin servidor y cualquiera puede probarla.

## 📱 Así lo ve el cliente

<p>
  <img src="docs/capturas/carta.png" alt="Carta en el móvil" width="24%">
  <img src="docs/capturas/producto.png" alt="Personalizar un shawarma" width="24%">
  <img src="docs/capturas/pedido.png" alt="Revisar el pedido" width="24%">
  <img src="docs/capturas/ticket.png" alt="Ticket con número y código QR" width="24%">
</p>

## 🧑‍🍳 Y así el equipo

![Pantalla de cocina](docs/capturas/cocina.png)

| | |
|---|---|
| ![Caja](docs/capturas/caja.png) | ![Mostrador](docs/capturas/mostrador.png) |
| **Caja**: cobra los pedidos "pagar en caja" y toma pedidos en el mostrador | **Mostrador**: busca por código del ticket y entrega |
| ![Admin](docs/capturas/admin.png) | ![Pantalla pública](docs/capturas/pantalla.png) |
| **Admin**: ventas del día, precios y productos agotados | **Pantalla** para una TV: números en preparación y listos |

## 🚀 Cómo probar la demo

1. Abre la **[carta](https://luis1gonzalez.github.io/Enrolla2/)** y haz un pedido eligiendo **Pagar en caja**.
2. En **otra pestaña** abre el **[acceso del personal](https://luis1gonzalez.github.io/Enrolla2/#/personal)** y entra con un PIN:

| Rol | PIN | Qué hace |
|---|---|---|
| Caja | `1111` | Cobra en efectivo o con tarjeta y el pedido pasa a cocina. También toma pedidos. |
| Cocina | `2222` | Ve la cola, marca cada producto hecho y pulsa **¡Listo!** |
| Mostrador | `3333` | Comprueba el código del ticket y entrega. |
| Admin | `4444` | Entra en todas las pantallas, ve las ventas y cambia precios o agotados. |

3. Mira cómo cambia el ticket del cliente en cada paso, sin recargar.

Los datos se guardan en tu navegador y las pestañas se sincronizan entre sí. Desde **Admin → Restablecer demo** vuelves a los pedidos de ejemplo.

## ✨ Qué incluye

**Cliente** (`/`)
- Carta por categorías con productos destacados, veggie y agotados.
- Personalización: carne, salsa, nivel de picante, quitar ingredientes, extras con precio y nota para cocina.
- Menús con elección de refresco o de pizza (con suplemento).
- Para tomar aquí o para llevar, a nombre de quien recoge.
- Pago en caja (reserva de 20 minutos) o pago online simulado.
- Ticket con número, **código de recogida con QR** y estado en tiempo real. Si cierras la pestaña, el pedido sigue accesible desde la carta.

**Personal** (PIN por rol)
- **Caja**: pendientes de cobro con cuenta atrás; los que pasan 20 minutos sin pagar caducan solos. Cancelar requiere doble toque.
- **Cocina (KDS)**: columnas *En cola* y *Preparando*, minutos desde el cobro (en rojo a partir de 12), checklist por producto, notas destacadas, aviso sonoro de pedido nuevo y *Deshacer* si se marcó listo por error. Pensada para varias personas a la vez.
- **Mostrador**: números en grande, búsqueda por código o número y entrega.
- **Pantalla pública** (`/pantalla`): para una TV junto al foodtruck; los números recién listos laten.
- **Admin**: facturado, pedidos, ticket medio, tiempo medio en cocina, lo más vendido, desglose por forma de pago, precios editables y agotados.

## 🧠 Decisiones técnicas

- **Las reglas de negocio están en un solo sitio** ([`src/lib/store.js`](src/lib/store.js)): el precio de cada pedido se recalcula con la carta vigente (nunca se fía del carrito), se rechazan productos agotados y opciones obligatorias sin elegir, y cada cambio de estado comprueba el estado anterior (no se puede entregar algo que no está listo).
- **Acciones asíncronas** aunque la demo sea local, para que pasar a Supabase no obligue a tocar los componentes.
- **Tiempo real entre pestañas** con el evento `storage` del navegador y `useSyncExternalStore`.
- **Carta como datos** ([`src/lib/carta.js`](src/lib/carta.js)): grupos de opciones reutilizables (`uno` o `varios`, con precio y valor por defecto).
- **HashRouter** para que recargar cualquier pantalla funcione en GitHub Pages.

## 🛠️ Stack

React 19 · Vite · Tailwind CSS 4 · React Router 7 · lucide-react · qrcode.react · GitHub Pages (GitHub Actions).

## 💻 Arrancarlo en local

```bash
npm install
npm run dev          # http://localhost:5173
npm run dev:movil    # para abrirlo desde el móvil en la misma red
npm run build        # compila para GitHub Pages
```

## 📁 Estructura

```
src/
  App.jsx          proveedores (router, sesión, carrito) y caducidad de pedidos
  Core.jsx         rutas
  lib/
    carta.js       categorías, productos y grupos de opciones
    store.js       "backend" de la demo: pedidos, estados, ventas, ajustes
    roles.js       PIN por rol
  hooks/           estado en tiempo real, sesión, carrito, reloj
  components/      Carta, Ticket, Caja, Cocina, Mostrador, Pantalla, Admin…
```

## 🗺️ Próximos pasos

- **Supabase**: tablas `pedidos`, `lineas` y `ajustes` con RLS, cambios de estado mediante funciones `security definer`, PIN comprobado en el servidor y Realtime para las pantallas.
- Lector de QR con la cámara en el mostrador.
- Impresión del ticket de cocina.
- Pago real (Redsys o Stripe).

## 📄 Licencia

MIT
