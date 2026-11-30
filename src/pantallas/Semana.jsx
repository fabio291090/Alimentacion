import Cabecera from '../componentes/Cabecera.jsx'
import { escucharPlan, useDatos } from '../datos/index.js'

export default function Semana({ alAbrirHogar }) {
  const plan = useDatos(escucharPlan)
  const llenos = plan
    ? Object.values(plan).reduce((n, d) => n + (d.comida ? 1 : 0) + (d.cena ? 1 : 0), 0)
    : 0

  return (
    <>
      <Cabecera alAbrirHogar={alAbrirHogar} titulo="Semana" subtitulo={llenos ? `${llenos} comidas y cenas` : ''} />
      <main className="cuerpo" />
    </>
  )
}
