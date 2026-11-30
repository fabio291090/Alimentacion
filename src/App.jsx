import { useState } from 'react'
import BarraInferior from './componentes/BarraInferior.jsx'
import { observarSesion, useDatos } from './datos/index.js'
import Semana from './pantallas/Semana.jsx'
import Platos from './pantallas/Platos.jsx'
import Compra from './pantallas/Compra.jsx'
import Entrar from './pantallas/Entrar.jsx'
import Hogar from './pantallas/Hogar.jsx'

const PANTALLAS = { semana: Semana, platos: Platos, compra: Compra }

export default function App() {
  const usuario = useDatos(observarSesion)
  const [pantalla, setPantalla] = useState('semana')
  const [verHogar, setVerHogar] = useState(false)

  // Mientras se comprueba la sesión y se abre el hogar.
  if (usuario === undefined) {
    return (
      <div className="app" aria-busy="true">
        <header className="cabecera">
          <div className="silueta silueta-titulo" />
        </header>
        <main className="cuerpo">
          <div className="silueta silueta-bloque" />
        </main>
      </div>
    )
  }

  if (usuario === null) {
    return (
      <div className="app app-sin-barra">
        <Entrar />
      </div>
    )
  }

  if (verHogar) {
    return (
      <div className="app app-sin-barra">
        <Hogar usuario={usuario} alVolver={() => setVerHogar(false)} />
      </div>
    )
  }

  const Pantalla = PANTALLAS[pantalla]
  return (
    <div className="app">
      <Pantalla alAbrirHogar={() => setVerHogar(true)} />
      <BarraInferior actual={pantalla} alCambiar={setPantalla} />
    </div>
  )
}
