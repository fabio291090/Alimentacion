import { useState } from 'react'
import Icono from '../componentes/Icono.jsx'
import { ACENTOS, elegirAcento, leerAcento } from '../componentes/acento.js'
import { escucharAlexa, escucharHogar, guardarAlexa, invitar, salir, useDatos } from '../datos/index.js'

const COLORES = ['avatar-principal', 'avatar-otro']

export default function Hogar({ usuario, alVolver }) {
  const hogar = useDatos(escucharHogar)
  const [acento, setAcento] = useState(leerAcento)
  const [correo, setCorreo] = useState('')
  const [mensaje, setMensaje] = useState('')
  // Enlace de la rutina de Alexa que vacía su lista (null = el guardado).
  const alexa = useDatos(escucharAlexa)
  const [enlace, setEnlace] = useState(null)
  const [mensajeAlexa, setMensajeAlexa] = useState('')

  function alGuardarAlexa(e) {
    e.preventDefault()
    const limpio = (enlace ?? alexa?.vaciar ?? '').trim()
    if (limpio && !/^https:\/\/\S+$/.test(limpio)) {
      setMensajeAlexa('Pega el enlace completo, que empieza por https://')
      return
    }
    guardarAlexa({ vaciar: limpio })
    setEnlace(null)
    setMensajeAlexa(limpio ? 'Enlace guardado.' : 'Enlace quitado.')
  }

  function alInvitar(e) {
    e.preventDefault()
    const limpio = correo.trim().toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(limpio)) {
      setMensaje('Escribe un correo completo, por ejemplo nombre@gmail.com.')
      return
    }
    invitar(limpio)
    setCorreo('')
    setMensaje('Invitación guardada.')
  }

  return (
    <>
      <header className="cabecera">
        <button type="button" className="icono-btn pulsable" onClick={alVolver} aria-label="Volver">
          <Icono nombre="arrow_back" />
        </button>
        <h1 className="cabecera-titulo cabecera-titulo-peq">Hogar</h1>
      </header>
      <main className="cuerpo">
        <h2 className="seccion-t">Quién comparte</h2>
        {hogar ? (
          <div className="tarjeta">
            {(hogar.miembros ?? []).map((uid, i) => (
              <div key={uid} className="fila">
                <span className={`avatar avatar-grande ${COLORES[i % COLORES.length]}`} aria-hidden="true">
                  {(hogar.nombres?.[uid] ?? '?').charAt(0)}
                </span>
                <div className="fila-txt">
                  <div>{hogar.nombres?.[uid] ?? 'Sin nombre'}</div>
                  {uid === usuario.uid && <div className="fila-sec">Tú</div>}
                </div>
              </div>
            ))}
            {(hogar.invitados ?? []).map((email) => (
              <div key={email} className="fila">
                <Icono nombre="person_add" clase="fila-icono" />
                <div className="fila-txt">
                  <div>{email}</div>
                  <div className="fila-sec">Invitación pendiente</div>
                </div>
              </div>
            ))}
          </div>
        ) : hogar === null ? (
          <p className="nota-texto">
            No se pudo cargar quién está en el hogar. Puedes invitar igualmente; si sigue sin salir,
            cierra la app y vuelve a entrar.
          </p>
        ) : (
          <div className="tarjeta silueta-bloque" aria-busy="true" />
        )}

        <h2 className="seccion-t seccion-t-num" id="t-color">
          <span>Color</span>
          <span>solo en este móvil</span>
        </h2>
        <div className="tarjeta colores" role="radiogroup" aria-labelledby="t-color">
          {ACENTOS.map(([id, nombre]) => (
            <button key={id} type="button" role="radio" aria-checked={acento === id} className="color pulsable"
              onClick={() => { elegirAcento(id); setAcento(id) }}>
              <span className="color-muestra" data-acento={id} aria-hidden="true">
                {acento === id && <Icono nombre="check" />}
              </span>
              {nombre}
            </button>
          ))}
        </div>

        <h2 className="seccion-t">Invitar a alguien</h2>
        <form onSubmit={alInvitar} noValidate>
          <div className="campo">
            <input
              id="correo-invitar"
              type="email"
              inputMode="email"
              autoComplete="off"
              placeholder=" "
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
            />
            <label htmlFor="correo-invitar">Correo de Google</label>
          </div>
          <p className="nota-texto">
            Cuando entre con ese correo, verá vuestra semana, platos y compra.
          </p>
          <button type="submit" className="boton boton-sec pulsable">
            <Icono nombre="person_add" />
            Invitar
          </button>
          {mensaje && <p className="nota-texto" role="status">{mensaje}</p>}
        </form>

        <h2 className="seccion-t seccion-t-separada">Vaciar la lista de Alexa</h2>
        <form onSubmit={alGuardarAlexa} noValidate>
          <div className="campo">
            <input
              id="enlace-alexa"
              type="url"
              inputMode="url"
              autoComplete="off"
              placeholder=" "
              value={enlace ?? alexa?.vaciar ?? ''}
              onChange={(e) => { setEnlace(e.target.value); setMensajeAlexa('') }}
            />
            <label htmlFor="enlace-alexa">Enlace de la rutina</label>
          </div>
          <p className="nota-texto">
            El enlace del disparador (URL Routine Trigger) de la rutina que dice «Vacía la lista de la
            compra». Con él, Compra ofrece vaciar Alexa después de importar.
          </p>
          <button type="submit" className="boton boton-sec pulsable">
            <Icono nombre="check" />
            Guardar enlace
          </button>
          {mensajeAlexa && <p className="nota-texto" role="status">{mensajeAlexa}</p>}
        </form>

        <h2 className="seccion-t seccion-t-separada">Cuenta</h2>
        <div className="tarjeta">
          <button type="button" className="fila fila-boton pulsable" onClick={() => { alVolver(); salir() }}>
            <Icono nombre="logout" />
            <span className="fila-txt">Salir</span>
          </button>
        </div>
      </main>
    </>
  )
}
