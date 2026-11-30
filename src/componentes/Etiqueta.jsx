import Icono from './Icono.jsx'
import { ETIQUETAS } from '../datos/index.js'

// Ficha de etiqueta: icono y nombre siempre juntos, con el color de su grupo.
export default function Etiqueta({ clave }) {
  const e = ETIQUETAS[clave]
  if (!e) return null
  return (
    <span className={`et g-${e.grupo}`}>
      <Icono nombre={e.icono} />
      {e.nombre}
    </span>
  )
}
