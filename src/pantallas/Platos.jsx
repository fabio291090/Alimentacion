import Cabecera from '../componentes/Cabecera.jsx'
import { escucharPlatos, useDatos } from '../datos/index.js'

export default function Platos() {
  const platos = useDatos(escucharPlatos)

  return (
    <>
      <Cabecera
        titulo="Platos"
        subtitulo={platos?.length ? `${platos.length} en el recetario` : ''}
      />
      <main className="cuerpo" />
    </>
  )
}
