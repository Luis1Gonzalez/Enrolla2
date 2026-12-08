# Enrolla2 — notas del proyecto

Sistema de pedidos para un foodtruck de shawarmas (propuesta para un cliente con un foodtruck; la demo usa datos de ejemplo).
Demo pública en GitHub Pages, sin servidor: los datos viven en localStorage.

## Reglas de trabajo

- Responde en español, tono cercano y directo.
- JavaScript, sin TypeScript. Componentes en `.jsx`.
- Primero se define el alcance; se programa cuando Luis lo pide.
- Código completo y listo para usar, sin fragmentos sueltos.
- Convención: `App.jsx` solo proveedores, `Core.jsx` rutas, componentes en `components/`, lógica en `lib/` y `hooks/`.
- Las reglas de negocio (precios, agotados, transiciones de estado) van en `src/lib/store.js`, nunca en los componentes.
- Sin diálogos del navegador (`alert`/`confirm`): usar `BotonConfirmar`.

## Estados de un pedido

`pendiente_pago` → `pagado` (en cola) → `preparando` → `listo` → `entregado`
Ramas: `pendiente_pago` → `cancelado` (caja) o `caducado` (20 min sin pagar). `listo` → `preparando` (deshacer en cocina).

## Roles (PIN de la demo)

Caja 1111 · Cocina 2222 · Mostrador 3333 · Admin 4444 (entra en todo).

## Pendiente

- Backend Supabase (mismas funciones que `store.js`, con RLS y RPC).
- Lector de QR en mostrador, impresión de ticket de cocina, pago real.
