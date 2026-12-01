import { useState } from 'react'
import BarraInferior from './componentes/BarraInferior.jsx'
import { observarSesion, useDatos } from './datos/index.js'
import Semana from './pantallas/Semana.jsx'
import Platos from './pantallas/Platos.jsx'
import Compra from './pantallas/Compra.jsx'
import Variedad from './pantallas/Variedad.jsx'
import Entrar from './pantallas/Entrar.jsx'
import Hogar from './pantallas/Hogar.jsx'
import EditarPlato from './pantallas/EditarPlato.jsx'

const PANTALLAS = { semana: Semana, platos: Platos, compra: Compra, variedad: Variedad }

export default function App() {
  const usuario = useDatos(observarSesion)
  const [pantalla, setPantalla] = useState('semana')
  const [verHogar, setVerHogar] = useState(false)
  // { plato } mientras se edita uno (plato null si es nuevo).
  const [editando, setEditando] = useState(null)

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

  if (editando) {
    return (
      <div className="app">
        <EditarPlato plato={editando.plato} alVolver={() => setEditando(null)} />
      </div>
    )
  }

  const Pantalla = PANTALLAS[pantalla]
  return (
    <div className="app">
      <Pantalla
        alAbrirHogar={() => setVerHogar(true)}
        alEditarPlato={(plato) => setEditando({ plato })}
        alIrA={setPantalla}
      />
      <BarraInferior actual={pantalla} alCambiar={setPantalla} />
    </div>
  )
}
