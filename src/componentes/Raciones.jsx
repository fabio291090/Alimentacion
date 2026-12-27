import Icono from './Icono.jsx'

// Selector de cantidad «− 3 +» (raciones del congelador).
export default function Raciones({ n, nombre, alQuitar, alSumar, min = 0 }) {
  return (
    <span className="raciones" role="group" aria-label={`Raciones de ${nombre}`}>
      <button type="button" className="icono-btn pulsable raciones-menos" onClick={alQuitar} disabled={n <= min}
        aria-label={`Una ración menos de ${nombre}`}>
        <Icono nombre="minus" />
      </button>
      <b className="raciones-n" aria-live="polite">{n}</b>
      <button type="button" className="icono-btn pulsable" onClick={alSumar} aria-label={`Una ración más de ${nombre}`}>
        <Icono nombre="plus" />
      </button>
    </span>
  )
}
