// Hojas de ingrediente que comparten Editar plato y Congelador.
import { useState } from 'react'
import Hoja from './Hoja.jsx'
import Icono from './Icono.jsx'
import { INGREDIENTES_SUGERIDOS, capitalizar, normalizar, porNombre, useSecciones } from '../datos/index.js'

// Buscar un ingrediente que ya existe o crear uno nuevo con lo escrito.
// Debajo, ingredientes comunes que aún no tenéis: se crean ya con su sección.
export function HojaAnadirIngrediente({ ingredientes, yaEstan, alElegir, alSugerido, alCrear, alCerrar }) {
  const [texto, setTexto] = useState('')
  const q = normalizar(texto)
  const todos = [...ingredientes.values()]
  const libres = todos.filter((i) => !yaEstan.has(i.id) && !i.siempreEnCasa).sort(porNombre)
  const encontrados = q ? libres.filter((i) => normalizar(i.nombre).includes(q)) : libres
  const tenemos = new Set(todos.map((i) => normalizar(i.nombre)))
  const sugeridos = q
    ? INGREDIENTES_SUGERIDOS.filter((s) =>
      !s.siempreEnCasa && !tenemos.has(normalizar(s.nombre)) && normalizar(s.nombre).includes(q))
      .sort((a, b) => Number(!normalizar(a.nombre).startsWith(q)) - Number(!normalizar(b.nombre).startsWith(q))
        || porNombre(a, b))
      .slice(0, 8)
    : []
  const existe = tenemos.has(q)
  const sugeridoExacto = sugeridos.find((s) => normalizar(s.nombre) === q)

  function alPulsarTecla(e) {
    if (e.key !== 'Enter') return
    e.preventDefault()
    const exacto = encontrados.find((i) => normalizar(i.nombre) === q)
    if (exacto) alElegir(exacto)
    else if (sugeridoExacto) alSugerido(sugeridoExacto)
    else if (q && !existe) alCrear(texto.trim())
  }

  return (
    <Hoja titulo="Añadir ingrediente" alCerrar={alCerrar}>
      <div className="hoja-fijo">
        <label className="buscar">
          <Icono nombre="search" />
          <input
            type="search"
            autoFocus
            placeholder="Buscar o escribir uno nuevo"
            aria-label="Buscar o escribir uno nuevo"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            onKeyDown={alPulsarTecla}
          />
        </label>
      </div>
      <div>
        {q && !existe && !sugeridoExacto && (
          <button type="button" className="fila fila-boton fila-accion" onClick={() => alCrear(texto.trim())}>
            <Icono nombre="plus" />
            Crear «{texto.trim()}»
          </button>
        )}
        {encontrados.map((i) => (
          <button key={i.id} type="button" className="fila fila-boton" onClick={() => alElegir(i)}>
            <span className="fila-txt">
              <span className="fila-nombre">{i.nombre}</span>
              <span className="fila-sec">{i.seccion}</span>
            </span>
          </button>
        ))}
        {sugeridos.length > 0 && <h3 className="etq-grupo-t hoja-subt">Sugerencias</h3>}
        {sugeridos.map((s) => (
          <button key={s.nombre} type="button" className="fila fila-boton" onClick={() => alSugerido(s)}>
            <span className="fila-txt">
              <span className="fila-nombre">{s.nombre}</span>
              <span className="fila-sec">{s.seccion}</span>
            </span>
            <Icono nombre="plus" />
          </button>
        ))}
        {!q && libres.length === 0 && (
          <p className="nota-texto hoja-texto">Escribe el nombre del ingrediente para crearlo.</p>
        )}
      </div>
    </Hoja>
  )
}

// Nombre, sección de Mercadona y «Siempre en casa» de un ingrediente.
export function HojaIngrediente({ ingrediente, nuevo, alGuardar, alCerrar, textoAnadir = 'Añadir al plato' }) {
  const secciones = useSecciones()
  const [nombre, setNombre] = useState(ingrediente.nombre)
  const [seccion, setSeccion] = useState(ingrediente.seccion ?? '')
  const [casa, setCasa] = useState(!!ingrediente.siempreEnCasa)
  const [aviso, setAviso] = useState('')

  function listo(e) {
    e.preventDefault()
    if (!nombre.trim()) {
      setAviso('Escribe el nombre del ingrediente.')
      return
    }
    if (!seccion) {
      setAviso('Elige en qué sección de Mercadona está.')
      return
    }
    alGuardar({ ...ingrediente, nombre: nombre.trim(), seccion, siempreEnCasa: casa })
  }

  return (
    <Hoja
      titulo={nuevo ? 'Nuevo ingrediente' : 'Ingrediente'}
      alCerrar={alCerrar}
      pie={(
        <>
          {aviso && <p className="aviso pie-aviso" role="alert">{aviso}</p>}
          <button type="submit" form="form-ingrediente" className="boton pulsable">
            {nuevo ? textoAnadir : 'Hecho'}
          </button>
        </>
      )}
    >
      <form id="form-ingrediente" className="hoja-form" onSubmit={listo} noValidate>
        <div className="campo">
          <input
            id="nombre-ing"
            autoComplete="off"
            placeholder=" "
            value={nombre}
            autoCapitalize="sentences"
            onChange={(e) => { setNombre(capitalizar(e.target.value)); setAviso('') }}
          />
          <label htmlFor="nombre-ing">Nombre</label>
        </div>
        <div className="campo">
          <select
            id="seccion-ing"
            autoFocus={nuevo}
            value={seccion}
            onChange={(e) => { setSeccion(e.target.value); setAviso('') }}
          >
            <option value="" disabled>Elige una sección</option>
            {secciones.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <label htmlFor="seccion-ing">Sección de Mercadona</label>
          <Icono nombre="chevron-down" clase="campo-flecha" />
        </div>
        <label className="interruptor">
          <span className="fila-txt">
            <span className="fila-nombre">Siempre en casa</span>
            <span className="fila-sec">Como la sal o el aceite: no se apunta en la compra.</span>
          </span>
          <input type="checkbox" checked={casa} onChange={(e) => setCasa(e.target.checked)} />
        </label>
        {!nuevo && (
          <p className="nota-texto">Los cambios valen para todos los platos que lo usan.</p>
        )}
      </form>
    </Hoja>
  )
}
