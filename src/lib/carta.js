// Carta de Enrolla2. Precios en céntimos, IVA incluido.
// Los precios y el "agotado" que cambia el admin se guardan aparte (ajustes);
// aquí queda la carta base, que es la que se restaura al reiniciar la demo.

export const CATEGORIAS = [
  { id: 'enrollados', nombre: 'Enrollados', descripcion: 'En pan pita, con ensalada y salsas' },
  { id: 'menus', nombre: 'Menús', descripcion: 'Con refresco de lata' },
  { id: 'platos', nombre: 'Platos', descripcion: 'Para comer con calma' },
  { id: 'picar', nombre: 'Para picar', descripcion: 'Solos o para compartir' },
  { id: 'pizzas', nombre: 'Pizzas', descripcion: 'Masa fina, al horno' },
  { id: 'bebidas', nombre: 'Bebidas', descripcion: 'Bien frías' },
  { id: 'postres', nombre: 'Postre', descripcion: 'El remate dulce' },
]

const REFRESCOS = [
  { id: 'cola', nombre: 'Cola' },
  { id: 'cola-zero', nombre: 'Cola Zero' },
  { id: 'naranja', nombre: 'Naranja' },
  { id: 'limon', nombre: 'Limón' },
  { id: 'agua', nombre: 'Agua' },
]

const CARNES = [
  { id: 'pollo', nombre: 'Pollo' },
  { id: 'ternera', nombre: 'Ternera' },
  { id: 'mixto', nombre: 'Mixto' },
]

const SALSAS = [
  { id: 'ajo', nombre: 'Ajo' },
  { id: 'yogur', nombre: 'Yogur y tahini' },
  { id: 'picante', nombre: 'Picante' },
  { id: 'sin', nombre: 'Sin salsa' },
]

// tipo 'uno': se elige exactamente una opción (radio). 'varios': casillas.
// porDefecto: opción marcada al abrir. Si un grupo 'uno' no tiene porDefecto, es obligatorio elegir.
export const GRUPOS = {
  carne: { titulo: 'Carne', tipo: 'uno', opciones: CARNES },
  carne1: { titulo: 'Carne del shawarma 1', tipo: 'uno', opciones: CARNES },
  carne2: { titulo: 'Carne del shawarma 2', tipo: 'uno', opciones: CARNES },
  salsa: { titulo: 'Salsa', tipo: 'uno', porDefecto: 'ajo', opciones: SALSAS },
  salsa1: { titulo: 'Salsa del shawarma 1', tipo: 'uno', porDefecto: 'ajo', opciones: SALSAS },
  salsa2: { titulo: 'Salsa del shawarma 2', tipo: 'uno', porDefecto: 'ajo', opciones: SALSAS },
  picante: {
    titulo: 'Nivel de picante',
    tipo: 'uno',
    porDefecto: 'p0',
    opciones: [
      { id: 'p0', nombre: 'Nada' },
      { id: 'p1', nombre: '🌶️ Un toque' },
      { id: 'p2', nombre: '🌶️🌶️ Picante' },
      { id: 'p3', nombre: '🌶️🌶️🌶️ Fuego' },
    ],
  },
  quitar: {
    titulo: 'Quitar ingredientes',
    tipo: 'varios',
    opciones: [
      { id: 'cebolla', nombre: 'Sin cebolla' },
      { id: 'tomate', nombre: 'Sin tomate' },
      { id: 'lechuga', nombre: 'Sin lechuga' },
      { id: 'pepinillo', nombre: 'Sin pepinillo' },
    ],
  },
  extras: {
    titulo: 'Extras',
    tipo: 'varios',
    opciones: [
      { id: 'carne', nombre: 'Extra de carne', precio: 250 },
      { id: 'queso', nombre: 'Queso', precio: 100 },
      { id: 'salsa', nombre: 'Salsa extra', precio: 50 },
    ],
  },
  extrasVeg: {
    titulo: 'Extras',
    tipo: 'varios',
    opciones: [
      { id: 'falafel', nombre: 'Extra de falafel', precio: 200 },
      { id: 'queso', nombre: 'Queso', precio: 100 },
      { id: 'salsa', nombre: 'Salsa extra', precio: 50 },
    ],
  },
  refresco: { titulo: 'Refresco', tipo: 'uno', opciones: REFRESCOS },
  refresco1: { titulo: 'Refresco 1', tipo: 'uno', opciones: REFRESCOS },
  refresco2: { titulo: 'Refresco 2', tipo: 'uno', opciones: REFRESCOS },
  sabor: { titulo: 'Sabor', tipo: 'uno', opciones: REFRESCOS.filter((r) => r.id !== 'agua') },
  pizzaMenu: {
    titulo: 'Pizza',
    tipo: 'uno',
    porDefecto: 'margarita',
    opciones: [
      { id: 'margarita', nombre: 'Margarita' },
      { id: 'shawarma', nombre: 'Pizza shawarma', precio: 200 },
    ],
  },
}

export const PRODUCTOS = [
  // Enrollados
  {
    id: 'shawarma-pollo', categoria: 'enrollados', nombre: 'Shawarma de pollo', precio: 750,
    descripcion: 'Pollo marinado a la plancha, lechuga, tomate, cebolla y pepinillo.',
    grupos: ['salsa', 'picante', 'quitar', 'extras'], destacado: true, imagen: 'shawarma-pollo.webp',
  },
  {
    id: 'shawarma-ternera', categoria: 'enrollados', nombre: 'Shawarma de ternera', precio: 800,
    descripcion: 'Ternera especiada a la plancha, lechuga, tomate, cebolla y pepinillo.',
    grupos: ['salsa', 'picante', 'quitar', 'extras'],
  },
  {
    id: 'shawarma-mixto', categoria: 'enrollados', nombre: 'Shawarma mixto', precio: 800,
    descripcion: 'Pollo y ternera, para no tener que elegir.',
    grupos: ['salsa', 'picante', 'quitar', 'extras'], destacado: true,
  },
  {
    id: 'shawarma-falafel', categoria: 'enrollados', nombre: 'Shawarma de falafel', precio: 700,
    descripcion: 'Falafel casero, hummus, lechuga y tomate. Vegetariano.',
    grupos: ['salsa', 'picante', 'quitar', 'extrasVeg'], veggie: true,
  },

  // Menús
  {
    id: 'menu-shawarma', categoria: 'menus', nombre: 'Menú Shawarma', precio: 1050,
    descripcion: 'Shawarma a elegir + patatas fritas + refresco.',
    grupos: ['carne', 'salsa', 'picante', 'quitar', 'extras', 'refresco'], destacado: true,
  },
  {
    id: 'menu-falafel', categoria: 'menus', nombre: 'Menú Falafel', precio: 950,
    descripcion: 'Shawarma de falafel + patatas fritas + refresco.',
    grupos: ['salsa', 'picante', 'quitar', 'refresco'], veggie: true,
  },
  {
    id: 'menu-pizza', categoria: 'menus', nombre: 'Menú Pizza', precio: 1050,
    descripcion: 'Pizza margarita + refresco. Con pizza shawarma, 2 € más.',
    grupos: ['pizzaMenu', 'refresco'],
  },
  {
    id: 'menu-dos', categoria: 'menus', nombre: 'Menú Enrolla2 para dos', precio: 1990,
    descripcion: '2 shawarmas + patatas grandes + 2 refrescos.',
    grupos: ['carne1', 'salsa1', 'carne2', 'salsa2', 'refresco1', 'refresco2'], destacado: true,
  },

  // Platos
  {
    id: 'plato-shawarma', categoria: 'platos', nombre: 'Plato shawarma', precio: 1050,
    descripcion: 'Carne a elegir con patatas, ensalada y pan pita.',
    grupos: ['carne', 'salsa', 'picante', 'quitar', 'extras'],
  },
  {
    id: 'plato-falafel', categoria: 'platos', nombre: 'Plato falafel', precio: 950,
    descripcion: '6 falafel, hummus, ensalada y pan pita.',
    grupos: ['salsa', 'picante'], veggie: true,
  },

  // Para picar
  { id: 'quibes', categoria: 'picar', nombre: 'Quibes (3 uds)', precio: 550, descripcion: 'Croquetas de trigo y carne especiada.', grupos: [] },
  { id: 'falafel-6', categoria: 'picar', nombre: 'Falafel (6 uds)', precio: 500, descripcion: 'Con salsa de yogur.', grupos: [], veggie: true },
  { id: 'hummus', categoria: 'picar', nombre: 'Hummus con pita', precio: 450, descripcion: 'Garbanzo, tahini, limón y aceite de oliva.', grupos: [], veggie: true },
  { id: 'patatas', categoria: 'picar', nombre: 'Patatas fritas', precio: 300, descripcion: 'Ración individual.', grupos: [], veggie: true },
  {
    id: 'patatas-enrolla2', categoria: 'picar', nombre: 'Patatas Enrolla2', precio: 550,
    descripcion: 'Patatas fritas cubiertas de carne de shawarma y salsa.',
    grupos: ['carne', 'salsa', 'picante'], destacado: true,
  },

  // Pizzas
  { id: 'pizza-margarita', categoria: 'pizzas', nombre: 'Margarita', precio: 900, descripcion: 'Tomate, mozzarella y orégano.', grupos: ['quitar'], veggie: true },
  { id: 'pizza-shawarma', categoria: 'pizzas', nombre: 'Pizza shawarma', precio: 1100, descripcion: 'Pollo de shawarma, cebolla y salsa de ajo.', grupos: ['quitar'] },
  { id: 'pizza-vegetal', categoria: 'pizzas', nombre: 'Vegetal', precio: 1000, descripcion: 'Pimiento, cebolla, champiñón y aceitunas.', grupos: ['quitar'], veggie: true },

  // Bebidas
  { id: 'refresco', categoria: 'bebidas', nombre: 'Refresco de lata', precio: 200, descripcion: '33 cl.', grupos: ['sabor'] },
  { id: 'agua', categoria: 'bebidas', nombre: 'Agua', precio: 150, descripcion: '50 cl.', grupos: [] },
  { id: 'ayran', categoria: 'bebidas', nombre: 'Ayran', precio: 250, descripcion: 'Bebida fría de yogur con un toque de sal.', grupos: [] },
  { id: 'cerveza', categoria: 'bebidas', nombre: 'Cerveza', precio: 250, descripcion: 'Lata 33 cl.', grupos: [] },

  // Postre
  { id: 'baklava', categoria: 'postres', nombre: 'Baklava (2 uds)', precio: 350, descripcion: 'Hojaldre con pistacho y almíbar.', grupos: [], veggie: true },
]

export const PRODUCTO_POR_ID = Object.fromEntries(PRODUCTOS.map((p) => [p.id, p]))

// Ruta de la foto de un producto (en public/carta/), o null si aún no tiene.
// BASE_URL respeta la subcarpeta de GitHub Pages.
export function imagenProducto(producto) {
  return producto.imagen ? `${import.meta.env.BASE_URL}carta/${producto.imagen}` : null
}

// Selección inicial de un producto: la opción por defecto de cada grupo 'uno'
// (o ninguna si es obligatorio elegir) y nada marcado en los grupos 'varios'.
export function seleccionInicial(producto) {
  const sel = {}
  for (const g of producto.grupos) {
    const grupo = GRUPOS[g]
    sel[g] = grupo.tipo === 'uno' ? grupo.porDefecto ?? null : []
  }
  return sel
}

// Valida la selección y devuelve las opciones elegidas en forma legible,
// el suplemento total y los grupos obligatorios sin elegir.
export function resolverSeleccion(producto, seleccion) {
  const opciones = []
  const faltan = []
  let suplemento = 0

  for (const g of producto.grupos) {
    const grupo = GRUPOS[g]
    const valor = seleccion?.[g]
    if (grupo.tipo === 'uno') {
      const op = grupo.opciones.find((o) => o.id === valor)
      if (!op) {
        faltan.push(grupo.titulo)
        continue
      }
      // "Nada" de picante y la salsa de ajo por defecto no hace falta mostrarlos en cocina.
      const esNeutro = g === 'picante' && op.id === 'p0'
      if (!esNeutro) opciones.push({ grupo: grupo.titulo, nombre: op.nombre, precio: op.precio ?? 0 })
      suplemento += op.precio ?? 0
    } else {
      const ids = Array.isArray(valor) ? valor : []
      for (const op of grupo.opciones.filter((o) => ids.includes(o.id))) {
        opciones.push({ grupo: grupo.titulo, nombre: op.nombre, precio: op.precio ?? 0 })
        suplemento += op.precio ?? 0
      }
    }
  }
  return { opciones, suplemento, faltan }
}
