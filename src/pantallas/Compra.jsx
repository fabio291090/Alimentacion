import Cabecera from '../componentes/Cabecera.jsx'

export default function Compra({ alAbrirHogar }) {
  return (
    <>
      <Cabecera alAbrirHogar={alAbrirHogar} titulo="Compra" subtitulo="De la semana actual" />
      <main className="cuerpo" />
    </>
  )
}
