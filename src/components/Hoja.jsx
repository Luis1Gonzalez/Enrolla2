import { useEffect } from 'react'
import { X } from 'lucide-react'

// Hoja que sube desde abajo en el móvil (y modal centrado en pantallas grandes).
export default function Hoja({ titulo, onCerrar, children, pie }) {
  useEffect(() => {
    const tecla = (e) => e.key === 'Escape' && onCerrar()
    document.addEventListener('keydown', tecla)
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', tecla)
      document.body.style.overflow = overflow
    }
  }, [onCerrar])

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-negro/60 sm:items-center" onClick={onCerrar}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={titulo}
        className="hoja flex max-h-[92dvh] w-full max-w-lg flex-col rounded-t-3xl bg-crema shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-crema-osc px-5 py-4">
          <h2 className="font-display text-xl">{titulo}</h2>
          <button onClick={onCerrar} className="rounded-full p-2 hover:bg-crema-osc" aria-label="Cerrar">
            <X size={22} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
        {pie && <div className="border-t border-crema-osc px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">{pie}</div>}
      </div>
    </div>
  )
}
