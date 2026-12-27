import { useState } from 'react'
import Hoja from '../componentes/Hoja.jsx'
import Icono from '../componentes/Icono.jsx'
import {
  aprenderSeccion, cambiarSeccionExtra, capitalizar, escucharCompra, escucharIngredientes, escucharSecciones, guardarIngrediente, guardarRecorrido,
  moverSeccion, normalizar, porNombre, useDatos, useSecciones,
} from '../datos/index.js'

// Secciones del recorrido (nombre, orden, añadir, borrar) y sección de cada
// producto. Se abre desde Compra. «Otros» siempre está y va al final.
export default function Secciones({ alVolver }) {
  const [vista, setVista] = useState('secciones')
  return (
    <>
      <header className="cabecera">
        <button type="button" className="icono-btn pulsable" onClick={alVolver} aria-label="Volver">
          <Icono nombre="arrow-left" />
        </button>
        <h1 className="cabecera-titulo cabecera-titulo-peq">Secciones del súper</h1>
      </header>
      <main className="cuerpo">
        <div className="segm segm-dos segm-semana" role="group" aria-label="Qué editar">
          {[['secciones', 'Secciones'], ['productos', 'Productos']].map(([v, texto]) => (
            <button key={v} type="button" className={vista === v ? 'segm-elegido' : ''}
              aria-pressed={vista === v} onClick={() => setVista(v)}>
              {texto}
            </button>
          ))}
        </div>
        {vista === 'secciones' ? <ListaSecciones /> : <Productos />}
      </main>
    </>
  )
}

function ListaSecciones() {
  const secciones = useSecciones()
  const propias = secciones.filter((s) => s !== 'Otros')
  // { tipo: 'nueva' } | { tipo: 'editar', nombre } | null
  const [hoja, setHoja] = useState(null)

  const mover = (i, paso) => {
    const lista = [...propias]
    const [s] = lista.splice(i, 1)
    lista.splice(i + paso, 0, s)
    guardarRecorrido(lista)
  }

  return (
    <>
      <p className="nota-texto">En el orden en que recorréis el súper: así sale la lista de la compra.</p>
      <div className="tarjeta seccion-arriba-peq">
        {propias.map((s, i) => (
          <div key={s} className="fila seccion-fila">
            <button type="button" className="fila-txt boton-texto" onClick={() => setHoja({ tipo: 'editar', nombre: s })}>
              <span className="fila-nombre">{i + 1}. {s}</span>
            </button>
            <button type="button" className="icono-btn pulsable" onClick={() => mover(i, -1)} disabled={i === 0}
              aria-label={`Subir ${s}`}>
              <Icono nombre="chevron-down" clase="icono-arriba" />
            </button>
            <button type="button" className="icono-btn pulsable" onClick={() => mover(i, 1)}
              disabled={i === propias.length - 1} aria-label={`Bajar ${s}`}>
              <Icono nombre="chevron-down" />
            </button>
          </div>
        ))}
        <div className="fila">
          <span className="fila-txt"><span className="fila-nombre">Otros</span>
            <span className="fila-sec">Siempre al final</span></span>
        </div>
        <button type="button" className="fila fila-boton fila-accion pulsable" onClick={() => setHoja({ tipo: 'nueva' })}>
          <Icono nombre="plus" />
          Nueva sección
        </button>
      </div>
      {hoja && (
        <HojaSeccion
          nombre={hoja.nombre ?? ''}
          existentes={secciones}
          alGuardar={(nuevo) => {
            if (hoja.tipo === 'nueva') guardarRecorrido([...propias, nuevo])
            else {
              guardarRecorrido(propias.map((s) => (s === hoja.nombre ? nuevo : s)))
              moverSeccion(hoja.nombre, nuevo)
            }
            setHoja(null)
          }}
          alBorrar={hoja.tipo === 'editar' ? () => {
            guardarRecorrido(propias.filter((s) => s !== hoja.nombre))
            moverSeccion(hoja.nombre, 'Otros')
            setHoja(null)
          } : null}
          alCerrar={() => setHoja(null)}
        />
      )}
    </>
  )
}

// Nombre de una sección nueva o cambiar el de una (y borrarla).
function HojaSeccion({ nombre, existentes, alGuardar, alBorrar, alCerrar }) {
  const [texto, setTexto] = useState(nombre)
  const [aviso, setAviso] = useState('')
  const [borrando, setBorrando] = useState(false)

  function guardar(e) {
    e.preventDefault()
    const limpio = capitalizar(texto.trim())
    if (!limpio) {
      setAviso('Escribe el nombre de la sección.')
      return
    }
    if (limpio === nombre) {
      alCerrar()
      return
    }
    if (existentes.some((s) => normalizar(s) === normalizar(limpio))) {
      setAviso('Ya hay una sección con ese nombre.')
      return
    }
    alGuardar(limpio)
  }

  if (borrando) {
    return (
      <Hoja
        titulo={`¿Borrar «${nombre}»?`}
        alCerrar={alCerrar}
        pie={(
          <>
            <button type="button" className="boton boton-peligro pulsable" onClick={alBorrar}>
              <Icono nombre="trash-2" />
              Borrar sección
            </button>
            <button type="button" className="boton boton-sec pulsable" onClick={() => setBorrando(false)}>Cancelar</button>
          </>
        )}
      >
        <p className="nota-texto hoja-texto">Lo que estaba en ella pasa a «Otros».</p>
      </Hoja>
    )
  }

  return (
    <Hoja
      titulo={nombre ? 'Sección' : 'Nueva sección'}
      alCerrar={alCerrar}
      pie={(
        <>
          {aviso && <p className="aviso pie-aviso" role="alert">{aviso}</p>}
          <button type="submit" form="form-seccion" className="boton pulsable">
            <Icono nombre="check" />
            {nombre ? 'Guardar' : 'Añadir al final'}
          </button>
          {alBorrar && (
            <button type="button" className="boton boton-sec pulsable" onClick={() => setBorrando(true)}>
              <Icono nombre="trash-2" />
              Borrar sección
            </button>
          )}
        </>
      )}
    >
      <form id="form-seccion" className="hoja-form" onSubmit={guardar} noValidate>
        <div className="campo">
          <input
            id="nombre-seccion"
            autoFocus
            autoComplete="off"
            autoCapitalize="sentences"
            placeholder=" "
            value={texto}
            onChange={(e) => { setTexto(e.target.value); setAviso('') }}
          />
          <label htmlFor="nombre-seccion">Nombre</label>
        </div>
        {nombre && <p className="nota-texto">Los productos de esta sección se quedan en ella con el nombre nuevo.</p>}
      </form>
    </Hoja>
  )
}

// Todos los productos conocidos (ingredientes, lo aprendido al importar y
// lo añadido suelto a la lista) con su sección, para cambiarla.
function Productos() {
  const ingredientes = useDatos(escucharIngredientes)
  const aprendidas = useDatos(escucharSecciones)
  const compra = useDatos(escucharCompra)
  const secciones = useSecciones()
  const [texto, setTexto] = useState('')
  if (!ingredientes || !aprendidas || !compra) return <p className="nota-texto">Cargando…</p>

  // Extras de la lista por nombre: al cambiar uno también cambian ellos.
  const extras = compra.filter((c) => c.extra)
  const extrasDe = (nombre) => extras.filter((c) => normalizar(c.nombre) === normalizar(nombre))
  const conocidos = new Set(ingredientes.map((i) => normalizar(i.nombre)))
  const aprendidos = Object.entries(aprendidas).filter(([k]) => !conocidos.has(k))
  for (const [k] of aprendidos) conocidos.add(k)
  const sueltos = [...new Map(extras.filter((c) => !conocidos.has(normalizar(c.nombre)))
    .map((c) => [normalizar(c.nombre), c])).values()]
  const todos = [
    ...ingredientes.map((i) => ({ clave: i.id, nombre: i.nombre, seccion: i.seccion, ing: i })),
    ...aprendidos.map(([k, seccion]) => ({ clave: `a:${k}`, nombre: capitalizar(k), seccion, ing: null })),
    ...sueltos.map((c) => ({ clave: `e:${c.clave}`, nombre: c.nombre, seccion: c.seccion, ing: null })),
  ].sort(porNombre)
  const q = normalizar(texto)
  const visibles = q ? todos.filter((p) => normalizar(p.nombre).includes(q)) : todos

  const cambiar = (p, seccion) => {
    if (p.ing) guardarIngrediente({ ...p.ing, seccion })
    else aprenderSeccion(p.nombre, seccion)
    for (const c of extrasDe(p.nombre)) cambiarSeccionExtra(c.clave, seccion)
  }

  return (
    <>
      <label className="buscar">
        <Icono nombre="search" />
        <input type="search" placeholder="Buscar producto" aria-label="Buscar producto" value={texto}
          onChange={(e) => setTexto(e.target.value)} />
      </label>
      <p className="nota-texto">Cambia la sección de un producto y se quedará así para los dos.</p>
      <div className="tarjeta seccion-arriba-peq">
        {visibles.map((p) => (
          <div key={p.clave} className="importar-fila">
            <span className="fila-nombre importar-cab">{p.nombre}</span>
            <select
              className="importar-seccion"
              aria-label={`Sección de ${p.nombre}`}
              value={secciones.includes(p.seccion) ? p.seccion : 'Otros'}
              onChange={(e) => cambiar(p, e.target.value)}
            >
              {secciones.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        ))}
        {visibles.length === 0 && <p className="nota-texto hoja-texto">Ningún producto con «{texto.trim()}».</p>}
      </div>
    </>
  )
}
