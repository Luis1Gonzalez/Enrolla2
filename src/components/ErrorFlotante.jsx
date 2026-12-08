export default function ErrorFlotante({ mensaje }) {
  if (!mensaje) return null
  return (
    <div className="fixed inset-x-0 bottom-6 z-50 flex justify-center px-4" role="alert">
      <p className="rounded-full bg-rojo px-5 py-3 text-sm font-medium text-crema shadow-xl">{mensaje}</p>
    </div>
  )
}
