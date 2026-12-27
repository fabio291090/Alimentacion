import { ICONOS } from './iconos.js'

// Icono de Lucide, del tamaño de la letra (font-size) y de su color. Solo los
// que están en iconos.js. `lleno`: con un relleno suave (pestaña actual).
export default function Icono({ nombre, lleno = false, clase = '' }) {
  return (
    <span className={`icono ${lleno ? 'icono-lleno' : ''} ${clase}`} aria-hidden="true">
      <svg viewBox="0 0 24 24" dangerouslySetInnerHTML={{ __html: ICONOS[nombre] }} />
    </span>
  )
}
