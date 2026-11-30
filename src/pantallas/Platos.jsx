import Cabecera from '../componentes/Cabecera.jsx'
import { escucharPlatos, useDatos } from '../datos/index.js'

export default function Platos({ alAbrirHogar }) {
  const platos = useDatos(escucharPlatos)

  return (
    <>
      <Cabecera alAbrirHogar={alAbrirHogar}
        titulo="Platos"
        subtitulo={platos?.length ? `${platos.length} en el recetario` : ''}
      />
      <main className="cuerpo" />
    </>
  )
}
