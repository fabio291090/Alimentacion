import { useState } from 'react'
import Icono from '../componentes/Icono.jsx'
import { escucharHogar, invitar, salir, useDatos } from '../datos/index.js'

const COLORES = ['avatar-principal', 'avatar-int']

export default function Hogar({ usuario, alVolver }) {
  const hogar = useDatos(escucharHogar)
  const [correo, setCorreo] = useState('')
  const [mensaje, setMensaje] = useState('')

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
        <h2 className="seccion-t">Quién comparte la semana y la compra</h2>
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
