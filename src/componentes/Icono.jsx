// Icono de Material Symbols. Solo los que están en public/fuentes/iconos.woff2.
export default function Icono({ nombre, lleno = false, clase = '' }) {
  return (
    <span className={`icono ${lleno ? 'icono-lleno' : ''} ${clase}`} aria-hidden="true">
      {nombre}
    </span>
  )
}
