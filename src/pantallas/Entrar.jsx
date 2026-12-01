import { useEffect, useRef, useState } from 'react'
import Icono from '../componentes/Icono.jsx'
import { conSelectorGoogle, entrar, entrarConToken, pintarBotonGoogle, prepararGoogle } from '../datos/index.js'

const ERROR = 'No se pudo entrar. Revisa la conexión y vuelve a intentarlo.'

// Con el selector de Google (más rápido) se pinta su botón y se ofrece la
// cuenta del móvil al abrir; si no carga, queda el botón de siempre.
export default function Entrar() {
  const [error, setError] = useState('')
  const [selector, setSelector] = useState(conSelectorGoogle)
  const hueco = useRef(null)

  useEffect(() => {
    if (!conSelectorGoogle) return
    let vivo = true
    const alToken = (token) => {
      entrarConToken(token).catch((e) => {
        console.error('No se pudo entrar con el token de Google', e)
        setError(ERROR)
      })
    }
    prepararGoogle(alToken)
      .then(() => vivo && hueco.current && pintarBotonGoogle(hueco.current))
      .catch((e) => {
        console.error(e)
        if (vivo) setSelector(false)
      })
    return () => {
      vivo = false
    }
  }, [])

  async function alEntrar() {
    setError('')
    try {
      await entrar()
    } catch (e) {
      // Cerrar la ventana de Google no es un error.
      if (e?.code === 'auth/popup-closed-by-user' || e?.code === 'auth/cancelled-popup-request') return
      console.error('No se pudo entrar', e)
      setError(ERROR)
    }
  }

  return (
    <main className="entrar">
      <div className="logo">
        <Icono nombre="restaurant" />
      </div>
      <h1 className="entrar-titulo">Menú semanal</h1>
      <p className="entrar-texto">
        Vuestras comidas y cenas de la semana y la lista de la compra, compartidas.
      </p>
      {selector ? (
        <>
          <div ref={hueco} className="hueco-google" />
          {/* Por si Google no deja usar su botón en esta dirección. */}
          <button type="button" className="enlace pulsable" onClick={alEntrar}>
            Entrar con la ventana de Google
          </button>
        </>
      ) : (
        <button type="button" className="boton-google pulsable" onClick={alEntrar}>
          <span className="logo-google" aria-hidden="true" />
          Entrar con Google
        </button>
      )}
      {error && <p className="aviso" role="alert">{error}</p>}
    </main>
  )
}
