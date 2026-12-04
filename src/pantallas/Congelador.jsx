import { useState } from 'react'
import Hoja from '../componentes/Hoja.jsx'
import Icono from '../componentes/Icono.jsx'
import { vibrar } from '../componentes/vibrar.js'
import {
  DIAS, anadirAlCongelador, capitalizar, escucharPlatos, fechaCorta, fechaLocal, normalizar, porNombre,
  quitarDelCongelador, useCongelador, useDatos,
} from '../datos/index.js'

const nombreDia = (clave) => DIAS.find((d) => d.clave === clave).nombre.toLocaleLowerCase('es')

// Cada documento es una ración (una comida para los dos). En pantalla se
// juntan las del mismo plato y día: [{ clave, docs }] por fecha.
function agrupar(congelados) {
  const grupos = new Map()
  for (const c of [...congelados].sort((a, b) => (a.fecha ?? '').localeCompare(b.fecha ?? ''))) {
    const clave = `${c.platoId ?? c.nombre}|${c.fecha}`
    if (!grupos.has(clave)) grupos.set(clave, [])
    grupos.get(clave).push(c)
  }
  return [...grupos].map(([clave, docs]) => ({ clave, docs }))
}

// «−»: quita primero una libre y sin «Cocinado» de Hoy (así el botón de Hoy
// sigue marcado), luego una libre, y si no, cualquiera.
function cualQuitar(docs, para) {
  return docs.find((c) => !para.has(c.id) && !c.origen) ?? docs.find((c) => !para.has(c.id)) ?? docs.at(-1)
}

// Selector de cantidad «− 3 +».
function Raciones({ n, nombre, alQuitar, alSumar, min = 0 }) {
  return (
    <span className="raciones" role="group" aria-label={`Raciones de ${nombre}`}>
      <button type="button" className="icono-btn pulsable raciones-menos" onClick={alQuitar} disabled={n <= min}
        aria-label={`Una ración menos de ${nombre}`}>
        −
      </button>
      <b className="raciones-n" aria-live="polite">{n}</b>
      <button type="button" className="icono-btn pulsable" onClick={alSumar} aria-label={`Una ración más de ${nombre}`}>
        <Icono nombre="add" />
      </button>
    </span>
  )
}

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
    const lista = congelador.congelados
    const grupos = agrupar(lista)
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
            <h2 className="seccion-t">{lista.length} {lista.length === 1 ? 'ración' : 'raciones'}</h2>
            <div className="tarjeta">
              {grupos.map(({ clave, docs }) => {
                const c = docs[0]
                const paras = docs.map((d) => congelador.para.get(d.id)).filter(Boolean)
                const libres = docs.length - paras.length
                return (
                  <div key={clave} className="fila congelado">
                    <span className="fila-txt">
                      <span className="fila-nombre">{nombreDe(c)}</span>
                      <span className="fila-sec">
                        Del {fechaCorta(c.fecha)}
                        {paras.map((p) => (
                          <span key={`${p.dia}.${p.momento}`}>
                            {' · '}<b className="texto-frio">Para la {p.momento} del {nombreDia(p.dia)}</b>
                          </span>
                        ))}
                        {libres > 0 && ` · ${libres === docs.length && libres === 1 ? 'Libre' : `${libres} libre${libres > 1 ? 's' : ''}`}`}
                      </span>
                    </span>
                    <Raciones
                      n={docs.length}
                      nombre={nombreDe(c)}
                      alQuitar={() => quitarDelCongelador(cualQuitar(docs, congelador.para).id)}
                      alSumar={() => anadirAlCongelador({ platoId: c.platoId ?? null, nombre: c.nombre, fecha: c.fecha })}
                    />
                  </div>
                )
              })}
            </div>
            <p className="nota-texto">
              Cada ración es una comida para los dos. Lo que se come según la semana se quita solo;
              si sobra o se congela más, ajustadlo con − y +.
            </p>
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
  const [raciones, setRaciones] = useState(1)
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
    for (let i = 0; i < raciones; i++) {
      anadirAlCongelador({ platoId: elegido?.id ?? null, nombre: capitalizar(nombre), fecha })
    }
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
        <div className="fila-raciones">
          <span className="fila-nombre">Raciones</span>
          <Raciones n={raciones} nombre="lo que se añade" min={1}
            alQuitar={() => setRaciones((r) => r - 1)} alSumar={() => setRaciones((r) => r + 1)} />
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
