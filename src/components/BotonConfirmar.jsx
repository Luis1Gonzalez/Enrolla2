import { useEffect, useState } from 'react'

// Botón de dos toques para acciones que no se deshacen (sin diálogos del navegador).
export default function BotonConfirmar({ onConfirmar, children, textoConfirmar = '¿Seguro?', className = '', ...resto }) {
  const [armado, setArmado] = useState(false)

  useEffect(() => {
    if (!armado) return
    const t = setTimeout(() => setArmado(false), 3000)
    return () => clearTimeout(t)
  }, [armado])

  return (
    <button
      {...resto}
      onClick={() => {
        if (armado) {
          setArmado(false)
          onConfirmar()
        } else setArmado(true)
      }}
      className={`${className} ${armado ? '!bg-rojo !text-crema' : ''}`}
    >
      {armado ? textoConfirmar : children}
    </button>
  )
}
