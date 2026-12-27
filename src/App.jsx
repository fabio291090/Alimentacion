import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import BarraInferior from './componentes/BarraInferior.jsx'
import { PESTANAS } from './componentes/pestanas.js'
import { escucharDeslizar } from './componentes/deslizar.js'
import { alAtras, cuandoQuieto } from './componentes/historial.js'
import { observarSesion, useDatos, vieneDeCompartir } from './datos/index.js'
import Semana from './pantallas/Semana.jsx'
import Platos from './pantallas/Platos.jsx'
import Compra from './pantallas/Compra.jsx'
import Variedad from './pantallas/Variedad.jsx'
import Entrar from './pantallas/Entrar.jsx'
import Hogar from './pantallas/Hogar.jsx'
import Congelador from './pantallas/Congelador.jsx'
import Secciones from './pantallas/Secciones.jsx'
import EditarPlato from './pantallas/EditarPlato.jsx'

const PANTALLAS = { semana: Semana, platos: Platos, compra: Compra, variedad: Variedad }
const ORDEN = PESTANAS.map((p) => p.id)
const BASE = { app: true, pantalla: 'semana', capa: null, nivel: 0 }
// Abierta desde «Compartir» (una captura de la lista de Alexa): va a Compra.
// También desde el atajo «Lista de la compra» del icono (?pantalla=compra).
// Con &anadir=1 (el + del widget de la compra) se abre además «Añadir a la
// compra», una sola vez: lo recoge Compra.
let anadirPendiente = false
const desdeCompartir = vieneDeCompartir() || vieneDeAtajo()

function tomarAnadir() {
  const abrir = anadirPendiente
  anadirPendiente = false
  return abrir
}

function vieneDeAtajo() {
  const url = new URL(window.location.href)
  if (url.searchParams.get('pantalla') !== 'compra') return false
  anadirPendiente = url.searchParams.has('anadir')
  url.searchParams.delete('pantalla')
  url.searchParams.delete('anadir')
  window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash)
  return true
}

export default function App() {
  const usuario = useDatos(observarSesion)
  const [pantalla, setPantalla] = useState('semana')
  const [verHogar, setVerHogar] = useState(false)
  const [verCongelador, setVerCongelador] = useState(false)
  const [verSecciones, setVerSecciones] = useState(false)
  // { plato } mientras se edita uno (plato null si es nuevo).
  const [editando, setEditando] = useState(null)
  // Sube cada vez que se pulsa Atrás en Editar plato (pregunta si hay cambios).
  const [atrasEditar, setAtrasEditar] = useState(0)
  // Donde se desliza para cambiar de pestaña (null con una capa encima).
  const [zona, setZona] = useState(null)
  const capa = verHogar ? 'hogar' : verCongelador ? 'congelador' : verSecciones ? 'secciones' : editando ? 'editar' : null

  // Botón Atrás de Android (y del navegador), como en Contabilidapp: cada
  // pantalla deja una entrada en el historial para que Atrás no salga.
  //   - Pestañas: Semana es la base; las demás se sustituyen entre sí, así
  //     Atrás desde cualquiera vuelve a Semana (y desde Semana, sale).
  //   - Hogar, Congelador y Editar plato se apilan encima; Atrás las cierra.
  const desdeHistorial = useRef(false)
  const vistaActual = useRef({ pantalla, capa })
  useEffect(() => {
    vistaActual.current = { pantalla, capa }
  })
  useEffect(() => {
    const alVolver = (e) => {
      if (alAtras()) return // era de una hoja: ya está cerrada
      const destino = e.state?.app ? e.state : BASE
      const ahora = vistaActual.current
      if (ahora.capa === 'editar' && !destino.capa) {
        // Se queda en Editar plato y es él quien cierra (o pregunta).
        window.history.pushState({ app: true, pantalla: ahora.pantalla, capa: 'editar', nivel: destino.nivel + 1 }, '')
        setAtrasEditar((n) => n + 1)
        return
      }
      if (destino.capa) {
        // Adelante hacia una capa ya cerrada: no se puede rehacer.
        window.history.back()
        return
      }
      if (destino.pantalla === ahora.pantalla && !ahora.capa) return
      desdeHistorial.current = true
      setVerHogar(false)
      setVerCongelador(false)
      setVerSecciones(false)
      setPantalla(destino.pantalla)
    }
    window.addEventListener('popstate', alVolver)
    return () => window.removeEventListener('popstate', alVolver)
  }, [])
  useEffect(() => {
    if (!usuario) return
    if (desdeHistorial.current) {
      desdeHistorial.current = false
      return
    }
    // Si una hoja acaba de cerrarse, su back() va primero.
    cuandoQuieto(() => {
      const actual = window.history.state?.app ? window.history.state : BASE
      if (actual.pantalla === pantalla && actual.capa === capa) return
      if (!capa && actual.capa && actual.pantalla === pantalla) {
        window.history.back() // se cierra la capa: el popstate no cambia nada
      } else if (capa) {
        window.history.pushState({ app: true, pantalla, capa, nivel: actual.nivel + 1 }, '')
      } else if (pantalla === 'semana' && actual.nivel > 0) {
        window.history.go(-actual.nivel)
      } else if (actual.pantalla !== 'semana' && !actual.capa) {
        window.history.replaceState({ app: true, pantalla, capa: null, nivel: actual.nivel }, '')
      } else {
        window.history.pushState({ app: true, pantalla, capa: null, nivel: actual.nivel + 1 }, '')
      }
    })
  }, [usuario, pantalla, capa])

  // Deslizar a izquierda o derecha cambia de pestaña, sin fin (de Variedad se
  // pasa a Semana y al revés). La cabecera y la hoja no se mueven, solo lo de
  // dentro. No cuenta en la barra de abajo ni con una hoja abierta.
  useEffect(() => {
    if (!zona) return
    return escucharDeslizar(zona, {
      piezas: () => [...zona.querySelectorAll('.cuerpo > *')],
      cambiar: (paso) => flushSync(() => setPantalla((p) => ORDEN[(ORDEN.indexOf(p) + paso + ORDEN.length) % ORDEN.length])),
      bloqueado: (objetivo) => !objetivo.closest('.vista-pestana') || !!document.querySelector('.hoja'),
    })
  }, [zona])
  // Compra recoge la captura compartida al abrirse.
  const yaCompartido = useRef(false)
  useEffect(() => {
    if (!usuario || !desdeCompartir || yaCompartido.current) return
    yaCompartido.current = true
    setPantalla('compra')
  }, [usuario])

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

  if (verCongelador) {
    return (
      <div className="app app-sin-barra">
        <Congelador alVolver={() => setVerCongelador(false)} />
      </div>
    )
  }

  if (verSecciones) {
    return (
      <div className="app app-sin-barra">
        <Secciones alVolver={() => setVerSecciones(false)} />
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
        <EditarPlato plato={editando.plato} atras={atrasEditar} alVolver={() => setEditando(null)} />
      </div>
    )
  }

  const Pantalla = PANTALLAS[pantalla]
  return (
    <div className="app" ref={setZona}>
      <div key={pantalla} className="vista-pestana">
        <Pantalla
          alAbrirHogar={() => setVerHogar(true)}
          alAbrirCongelador={() => setVerCongelador(true)}
          alAbrirSecciones={() => setVerSecciones(true)}
          alEditarPlato={(plato) => {
            setAtrasEditar(0) // si no, el editor nuevo se cerraría solo
            setEditando({ plato })
          }}
          alIrA={setPantalla}
          tomarAnadir={tomarAnadir}
        />
      </div>
      <BarraInferior actual={pantalla} alCambiar={setPantalla} />
    </div>
  )
}
