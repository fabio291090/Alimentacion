import { useState } from 'react'
import Hoja from '../componentes/Hoja.jsx'
import Icono from '../componentes/Icono.jsx'
import { vibrar } from '../componentes/vibrar.js'
import {
  DIAS, anadirAlCongelador, capitalizar, escucharPlatos, fechaCorta, fechaLocal, normalizar, porNombre,
  quitarDelCongelador, useCongelador, useDatos,
} from '../datos/index.js'

const nombreDia = (clave) => DIAS.find((d) => d.clave === clave).nombre.toLocaleLowerCase('es')

// Lo que hay en el congelador, para qué comida va cada cosa y qué falta.
// Diseño: docs/REDISENO1_ANALISIS.md («Lote y congelador»).
export default function Congelador({ alVolver }) {
  const congelador = useCongelador()
  const platos = useDatos(escucharPlatos)
  const [anadiendo, setAnadiendo] = useState(false)
  const porId = new Map((platos ?? []).map((p) => [p.id, p]))
  const nombreDe = (c) => porId.get(c.platoId)?.nombre ?? c.nombre

  let cuerpo
  if (!congelador || !platos) {
    cuerpo = (
      <div className="tarjeta" aria-busy="true">
        {[0, 1, 2].map((i) => (
          <div key={i} className="fila">
            <div className="fila-txt silueta-lineas">
              <div className="silueta silueta-linea" />
              <div className="silueta silueta-linea-peq" />
            </div>
          </div>
        ))}
      </div>
    )
  } else {
    const lista = [...congelador.congelados].sort((a, b) => (a.fecha ?? '').localeCompare(b.fecha ?? ''))
    cuerpo = (
      <>
        {congelador.faltan.map((f) => (
          <p key={`${f.dia}.${f.momento}.${f.platoId}`} className="aviso-congelador" role="alert">
            <Icono nombre="error" />
            <span>
              La {f.momento} del {nombreDia(f.dia)} pide <b>{porId.get(f.platoId)?.nombre ?? 'un plato'}</b> y
              no queda. Cambiad el plato o cocinadlo.
            </span>
          </p>
        ))}
        {lista.length === 0 ? (
          <div className="vacio-blq">
            <Icono nombre="ac_unit" />
            <b>El congelador está vacío</b>
            <span>Cuando cocinéis el doble, pulsad «Cocinado: la mitad al congelador» en Hoy.</span>
          </div>
        ) : (
          <>
            <h2 className="seccion-t">{lista.length} {lista.length === 1 ? 'comida' : 'comidas'} para los dos</h2>
            <div className="tarjeta">
              {lista.map((c) => {
                const para = congelador.para.get(c.id)
                return (
                  <div key={c.id} className="fila congelado">
                    <span className="fila-txt">
                      <span className="fila-nombre">{nombreDe(c)}</span>
                      <span className="fila-sec">
                        Del {fechaCorta(c.fecha)} ·{' '}
                        {para
                          ? <b className="texto-frio">Para la {para.momento} del {nombreDia(para.dia)}</b>
                          : 'Libre'}
                      </span>
                    </span>
                    <button
                      type="button"
                      className="icono-btn pulsable"
                      onClick={() => quitarDelCongelador(c.id)}
                      aria-label={`Quitar ${nombreDe(c)} del congelador`}
                    >
                      <Icono nombre="close" />
                    </button>
                  </div>
                )
              })}
            </div>
          </>
        )}
        <button type="button" className="boton boton-sec pulsable" onClick={() => setAnadiendo(true)}>
          <Icono nombre="add" />
          Añadir a mano
        </button>
      </>
    )
  }

  return (
    <>
      <header className="cabecera">
        <button type="button" className="icono-btn pulsable" onClick={alVolver} aria-label="Volver">
          <Icono nombre="arrow_back" />
        </button>
        <h1 className="cabecera-titulo cabecera-titulo-peq">Congelador</h1>
      </header>
      <main className="cuerpo">{cuerpo}</main>
      {anadiendo && <HojaAnadir platos={platos ?? []} alCerrar={() => setAnadiendo(false)} />}
    </>
  )
}

// «Añadir a mano»: un plato del recetario (o un nombre suelto) y el día en que entró.
function HojaAnadir({ platos, alCerrar }) {
  const [texto, setTexto] = useState('')
  const [platoId, setPlatoId] = useState(null)
  const [fecha, setFecha] = useState(fechaLocal())
  const [aviso, setAviso] = useState('')
  const q = normalizar(texto)
  const visibles = [...platos].sort(porNombre).filter((p) => !q || normalizar(p.nombre).includes(q))
  const elegido = platos.find((p) => p.id === platoId)

  function guardar() {
    const nombre = elegido?.nombre ?? texto.trim()
    if (!nombre) {
      setAviso('Elige un plato o escribe qué es.')
      return
    }
    if (!fecha) {
      setAviso('Pon el día en que entró.')
      return
    }
    vibrar()
    anadirAlCongelador({ platoId: elegido?.id ?? null, nombre: capitalizar(nombre), fecha })
    alCerrar()
  }

  return (
    <Hoja
      titulo="Añadir al congelador"
      alCerrar={alCerrar}
      pie={(
        <>
          {aviso && <p className="aviso pie-aviso" role="alert">{aviso}</p>}
          <button type="button" className="boton pulsable" onClick={guardar}>
            <Icono nombre="ac_unit" />
            Añadir al congelador
          </button>
        </>
      )}
    >
      <div className="hoja-fijo">
        <label className="buscar">
          <Icono nombre="search" />
          <input
            type="search"
            placeholder="Buscar plato o escribir otro"
            aria-label="Buscar plato o escribir otro"
            autoCapitalize="sentences"
            value={texto}
            onChange={(e) => {
              setTexto(capitalizar(e.target.value))
              setPlatoId(null)
              setAviso('')
            }}
          />
        </label>
        <div className="campo campo-fecha">
          <input id="fecha-congelado" type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} />
          <label htmlFor="fecha-congelado">Día en que entró</label>
        </div>
      </div>
      <div>
        {visibles.map((p) => (
          <button
            key={p.id}
            type="button"
            className={`fila fila-boton ${p.id === platoId ? 'fila-elegida' : ''}`}
            aria-pressed={p.id === platoId}
            onClick={() => {
              setPlatoId(p.id === platoId ? null : p.id)
              setAviso('')
            }}
          >
            <span className="fila-txt">
              <span className="fila-nombre">{p.nombre}</span>
            </span>
            {p.id === platoId && <Icono nombre="check" clase="marca-elegida" />}
          </button>
        ))}
        {q && visibles.length === 0 && (
          <p className="nota-texto hoja-texto">
            No está en el recetario: se guardará como «{texto.trim()}».
          </p>
        )}
      </div>
    </Hoja>
  )
}
