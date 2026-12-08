// Logotipo en texto: ENROLLA + el "2" destacado en naranja.
export default function Logo({ className = 'text-2xl', claro = true }) {
  return (
    <span className={`font-display tracking-tight leading-none ${claro ? 'text-crema' : 'text-negro'} ${className}`}>
      ENROLLA
      <span className="ml-0.5 inline-block -rotate-6 rounded-md bg-naranja px-1.5 text-crema">2</span>
    </span>
  )
}
