import { useState } from 'react'
import BarraInferior from './componentes/BarraInferior.jsx'
import Semana from './pantallas/Semana.jsx'
import Platos from './pantallas/Platos.jsx'
import Compra from './pantallas/Compra.jsx'

const PANTALLAS = { semana: Semana, platos: Platos, compra: Compra }

export default function App() {
  const [pantalla, setPantalla] = useState('semana')
  const Pantalla = PANTALLAS[pantalla]

  return (
    <div className="app">
      <Pantalla />
      <BarraInferior actual={pantalla} alCambiar={setPantalla} />
    </div>
  )
}
