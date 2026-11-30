import { escucharHogar, useDatos } from '../datos/index.js'

// Colores de los círculos de cada miembro, por orden de llegada al hogar.
const COLORES = ['avatar-principal', 'avatar-int']

export default function Cabecera({ titulo, subtitulo, alAbrirHogar }) {
  const hogar = useDatos(escucharHogar)
  const miembros = hogar ? hogar.miembros.map((uid) => hogar.nombres[uid] ?? '?') : []

  return (
    <header className="cabecera">
      <h1 className="cabecera-titulo">
        {titulo}
        {subtitulo && <span className="cabecera-sub">{subtitulo}</span>}
      </h1>
      {miembros.length > 0 && (
        <button
          type="button"
          className="avatares pulsable"
          onClick={alAbrirHogar}
          aria-label={`Hogar: ${miembros.join(' y ')}`}
        >
          {miembros.map((nombre, i) => (
            <span key={i} className={`avatar ${COLORES[i % COLORES.length]}`} aria-hidden="true">
              {nombre.charAt(0)}
            </span>
          ))}
        </button>
      )}
    </header>
  )
}
