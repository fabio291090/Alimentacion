import { useState } from 'react'
import Icono from '../componentes/Icono.jsx'
import { entrar } from '../datos/index.js'

export default function Entrar() {
  const [error, setError] = useState('')

  async function alEntrar() {
    setError('')
    try {
      await entrar()
    } catch (e) {
      // Cerrar la ventana de Google no es un error.
      if (e?.code === 'auth/popup-closed-by-user' || e?.code === 'auth/cancelled-popup-request') return
      console.error('No se pudo entrar', e)
      setError('No se pudo entrar. Revisa la conexión y vuelve a intentarlo.')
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
      <button type="button" className="boton-google pulsable" onClick={alEntrar}>
        <span className="logo-google" aria-hidden="true" />
        Entrar con Google
      </button>
      {error && <p className="aviso" role="alert">{error}</p>}
    </main>
  )
}
