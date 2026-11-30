import { escucharHogar, useDatos } from '../datos/index.js'
import { colorDeMiembro, inicialDe } from './miembros.js'

// `accion`: botón opcional junto a los círculos (p. ej. «Nueva compra»).
export default function Cabecera({ titulo, subtitulo, alAbrirHogar, accion }) {
  const hogar = useDatos(escucharHogar)
  const miembros = hogar?.miembros ?? []

  return (
    <header className="cabecera">
      <h1 className="cabecera-titulo">
        {titulo}
        {subtitulo && <span className="cabecera-sub">{subtitulo}</span>}
      </h1>
      {accion}
      {miembros.length > 0 && (
        <button
          type="button"
          className="avatares pulsable"
          onClick={alAbrirHogar}
          aria-label={`Hogar: ${miembros.map((uid) => hogar.nombres[uid] ?? '?').join(' y ')}`}
        >
          {miembros.map((uid) => (
            <span key={uid} className={`avatar ${colorDeMiembro(hogar, uid)}`} aria-hidden="true">
              {inicialDe(hogar, uid)}
            </span>
          ))}
        </button>
      )}
    </header>
  )
}
