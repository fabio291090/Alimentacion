import { useEffect, useMemo, useRef, useState } from 'react'
import { CantidadFila, HojaCantidad } from '../componentes/Cantidad.jsx'
import Hoja from '../componentes/Hoja.jsx'
import { HojaAnadirIngrediente, HojaIngrediente } from '../componentes/HojasIngrediente.jsx'
import Icono from '../componentes/Icono.jsx'
import { vibrar } from '../componentes/vibrar.js'
import {
  ETIQUETAS,
  GRUPOS,
  PLATOS_PROPUESTOS,
  RECETARIO,
  borrarPlato,
  capitalizar,
  escucharIngredientes,
  etiquetasDe,
  guardarIngrediente,
  guardarPlato,
  normalizar,
  useDatos,
} from '../datos/index.js'

// Platos conocidos para sugerir ingredientes al escribir el nombre.
const CONOCIDOS = [...RECETARIO, ...PLATOS_PROPUESTOS]

const TIPOS = [
  ['comida', 'Comida'],
  ['cena', 'Cena'],
  ['ambos', 'Las dos'],
]

// `plato` es null para uno nuevo. `atras` sube con cada Atrás del móvil.
export default function EditarPlato({ plato, atras, alVolver }) {
  const guardados = useDatos(escucharIngredientes)
  const [nombre, setNombre] = useState(plato?.nombre ?? '')
  const [tipo, setTipo] = useState(plato?.tipo ?? 'comida')
  const [dosDias, setDosDias] = useState(!!plato?.dosDias)
  const [etiquetas, setEtiquetas] = useState(plato?.etiquetas ?? [])
  const [lista, setLista] = useState(plato?.ingredientes ?? [])
  // Ingredientes nuevos o retocados: se guardan al pulsar «Guardar plato».
  const [cambiados, setCambiados] = useState({})
  const [hoja, setHoja] = useState(null)
  const [tocado, setTocado] = useState(false)
  const [aviso, setAviso] = useState('')
  // Ya se usó una idea: no se vuelven a sugerir.
  const [conIdea, setConIdea] = useState(false)

  const ingredientes = useMemo(() => {
    const m = new Map((guardados ?? []).map((i) => [i.id, i]))
    for (const i of Object.values(cambiados)) m.set(i.id, i)
    return m
  }, [guardados, cambiados])

  function cambiar(fn) {
    return (...args) => {
      setTocado(true)
      setAviso('')
      fn(...args)
    }
  }

  // Al añadir un ingrediente se marcan solas sus etiquetas (lentejas → Legumbre).
  function ponerEtiquetasDe(ingrediente) {
    const nuevas = etiquetasDe(ingrediente.nombre)
    if (!nuevas.length) return
    setEtiquetas((actuales) => {
      const todas = new Set([...actuales, ...nuevas])
      return Object.keys(ETIQUETAS).filter((k) => todas.has(k))
    })
  }

  // Plato nuevo: al escribir el nombre salen platos conocidos que encajan.
  const qNombre = normalizar(nombre)
  const parecidos = !plato && !conIdea && qNombre.length >= 3
    ? CONOCIDOS.filter((r) => normalizar(r.nombre).includes(qNombre)).slice(0, 3)
    : []

  // Pone los ingredientes marcados de una idea (los que faltan se crean),
  // su tipo, sus etiquetas y su nombre completo.
  const usarIdea = cambiar((receta, elegidos) => {
    const porNombre = new Map([...ingredientes.values()].map((i) => [normalizar(i.nombre), i]))
    const nuevosIng = {}
    const ids = []
    for (const r of elegidos) {
      let ing = porNombre.get(normalizar(r.nombre))
      if (!ing) {
        ing = { ...r, id: crypto.randomUUID() }
        nuevosIng[ing.id] = ing
      }
      ids.push(ing.id)
    }
    setCambiados((c) => ({ ...c, ...nuevosIng }))
    setLista((l) => {
      const hay = new Set(l.map((i) => i.ingredienteId))
      return [...l, ...ids.filter((id) => !hay.has(id)).map((id) => ({ ingredienteId: id, nota: '' }))]
    })
    setEtiquetas((actuales) => {
      const todas = new Set([...actuales, ...receta.etiquetas])
      return Object.keys(ETIQUETAS).filter((k) => todas.has(k))
    })
    setTipo(receta.tipo)
    setNombre(receta.nombre)
    setConIdea(true)
    setHoja(null)
  })

  const alternarEtiqueta = cambiar((clave) => {
    const nuevas = new Set(etiquetas)
    if (nuevas.has(clave)) nuevas.delete(clave)
    else nuevas.add(clave)
    // Siempre en el orden del catálogo.
    setEtiquetas(Object.keys(ETIQUETAS).filter((k) => nuevas.has(k)))
  })

  const quitar = cambiar((ingredienteId) => {
    setLista((l) => l.filter((i) => i.ingredienteId !== ingredienteId))
  })

  // Cantidad para este plato («4», «200 g»): la compra la suma. El
  // ingrediente recuerda si va por unidades, gramos o ml (se guarda con el plato).
  const ponerCantidad = cambiar((ingredienteId, cantidad, medida) => {
    setLista((l) => l.map((i) => (i.ingredienteId === ingredienteId ? { ...i, cantidad } : i)))
    const ing = ingredientes.get(ingredienteId)
    if (ing && medida && ing.medida !== medida) setCambiados((c) => ({ ...c, [ing.id]: { ...ing, medida } }))
  })

  // Lo que ya se sabe que va por unidades empieza en 1; el resto, sin cantidad.
  const anadir = cambiar((ingrediente) => {
    const cantidad = ingrediente.medida === 'u' ? '1' : ''
    setLista((l) => [...l, { ingredienteId: ingrediente.id, nota: '', cantidad }])
    ponerEtiquetasDe(ingrediente)
    setHoja(null)
  })

  const guardarIng = cambiar((ingrediente, nuevo) => {
    setCambiados((c) => ({ ...c, [ingrediente.id]: ingrediente }))
    if (nuevo) {
      setLista((l) => [...l, { ingredienteId: ingrediente.id, nota: '' }])
      ponerEtiquetasDe(ingrediente)
    }
    setHoja(null)
  })

  function guardar(e) {
    e.preventDefault()
    const limpio = nombre.trim()
    if (!limpio) {
      setAviso('Ponle un nombre al plato.')
      document.getElementById('nombre-plato')?.focus()
      return
    }
    vibrar()
    for (const ing of Object.values(cambiados)) guardarIngrediente(ing)
    guardarPlato({
      ...(plato && { id: plato.id }),
      nombre: limpio,
      tipo,
      dosDias,
      etiquetas,
      ingredientes: lista,
    })
    alVolver()
  }

  function cerrar() {
    if (tocado) setHoja({ tipo: 'salir' })
    else alVolver()
  }

  // Atrás del móvil hace lo mismo que la X: si hay cambios, pregunta.
  const cerrarRef = useRef(cerrar)
  useEffect(() => {
    cerrarRef.current = cerrar
  })
  useEffect(() => {
    if (atras) cerrarRef.current()
  }, [atras])

  // Lo que está siempre en casa (sal, aceite) no se enseña: solo ensucia.
  const visibles = lista.filter(({ ingredienteId }) => !ingredientes.get(ingredienteId)?.siempreEnCasa)

  return (
    <>
      <header className="cabecera">
        <button type="button" className="icono-btn pulsable" onClick={cerrar} aria-label="Cerrar sin guardar">
          <Icono nombre="close" />
        </button>
        <h1 className="cabecera-titulo cabecera-titulo-peq">{plato ? 'Editar plato' : 'Nuevo plato'}</h1>
        {plato && (
          <button type="button" className="icono-btn pulsable" onClick={() => setHoja({ tipo: 'borrar' })} aria-label="Borrar plato">
            <Icono nombre="delete" />
          </button>
        )}
      </header>

      <main className="cuerpo">
        <form id="form-plato" onSubmit={guardar} noValidate>
          <div className="campo">
            <input
              id="nombre-plato"
              autoComplete="off"
              autoFocus={!plato}
              placeholder=" "
              value={nombre}
              autoCapitalize="sentences"
              onChange={cambiar((e) => setNombre(capitalizar(e.target.value)))}
            />
            <label htmlFor="nombre-plato">Nombre</label>
          </div>
        </form>
        {parecidos.length > 0 && (
          <div className="tarjeta seccion-arriba-peq">
            {parecidos.map((r) => (
              <button key={r.nombre} type="button" className="fila fila-boton pulsable"
                onClick={() => setHoja({ tipo: 'idea', receta: r })}>
                <span className="fila-txt">
                  <span className="fila-nombre">{r.nombre}</span>
                  <span className="fila-sec">Usar sus ingredientes</span>
                </span>
                <Icono nombre="chevron_right" />
              </button>
            ))}
          </div>
        )}

        <h2 className="seccion-t" id="t-tipo">Cuándo se come</h2>
        <div className="segm" role="radiogroup" aria-labelledby="t-tipo">
          {TIPOS.map(([clave, texto]) => (
            <button
              key={clave}
              type="button"
              role="radio"
              aria-checked={tipo === clave}
              className={tipo === clave ? 'segm-elegido' : ''}
              onClick={cambiar(() => setTipo(clave))}
            >
              {texto}
            </button>
          ))}
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={dosDias}
          className="interruptor pulsable seccion-arriba-peq"
          onClick={cambiar(() => setDosDias((v) => !v))}
        >
          <span className="fila-txt">
            <span className="fila-nombre">Se hace para dos días</span>
            <span className="fila-sec">
              Al ponerlo en la semana viene marcado «Doble: la mitad al congelador»; se puede cambiar
              en cada comida.
            </span>
          </span>
          <span className="interruptor-pista" aria-hidden="true" />
        </button>

        <h2 className="seccion-t">Etiquetas</h2>
        {GRUPOS.map((g) => (
          <div key={g.clave} className="etq-grupo" role="group" aria-labelledby={`etq-${g.clave}`}>
            <h3 className="etq-grupo-t" id={`etq-${g.clave}`}>{g.nombre}</h3>
            <div className="etq-sel">
              {Object.entries(ETIQUETAS).filter(([, e]) => e.grupo === g.clave).map(([clave, e]) => {
                const puesta = etiquetas.includes(clave)
                return (
                  <button
                    key={clave}
                    type="button"
                    aria-pressed={puesta}
                    className={`et g-${e.grupo} pulsable ${puesta ? '' : 'et-quitada'}`}
                    onClick={() => alternarEtiqueta(clave)}
                  >
                    <Icono nombre={e.icono} />
                    {e.nombre}
                    {puesta && <Icono nombre="check" clase="et-ok" />}
                  </button>
                )
              })}
            </div>
          </div>
        ))}

        <h2 className="seccion-t">Ingredientes · {visibles.length}</h2>
        <div className="tarjeta">
          {visibles.map(({ ingredienteId, cantidad }) => {
            const ing = ingredientes.get(ingredienteId)
            if (!ing) {
              return (
                <div key={ingredienteId} className="fila">
                  <div className="fila-txt silueta-lineas">
                    <div className="silueta silueta-linea" />
                  </div>
                </div>
              )
            }
            return (
              <div key={ingredienteId} className="fila">
                <button
                  type="button"
                  className="fila-txt boton-texto"
                  onClick={() => setHoja({ tipo: 'ingrediente', ingrediente: ing })}
                >
                  <span className="fila-nombre">
                    {ing.nombre}
                  </span>
                  <span className="fila-sec">{ing.seccion}</span>
                </button>
                <CantidadFila
                  ingrediente={ing}
                  cantidad={cantidad ?? ''}
                  alCambiar={(texto, medida) => ponerCantidad(ingredienteId, texto, medida)}
                  alAbrir={() => setHoja({ tipo: 'cantidad', ingredienteId })}
                />
                <button type="button" className="icono-btn pulsable" onClick={() => quitar(ingredienteId)} aria-label={`Quitar ${ing.nombre}`}>
                  <Icono nombre="close" />
                </button>
              </div>
            )
          })}
          <button type="button" className="fila fila-boton fila-accion pulsable" onClick={() => setHoja({ tipo: 'anadir' })}>
            <Icono nombre="add" />
            Añadir ingrediente
          </button>
        </div>
        <p className="nota-texto">
          Al añadir un ingrediente nuevo se elige su sección de Mercadona una vez;
          los platos que lo usen lo recuerdan. Lo que está «siempre en casa» (sal,
          aceite) no sale aquí ni va a la compra.
        </p>
      </main>

      <div className="pie">
        {aviso && <p className="aviso pie-aviso" role="alert">{aviso}</p>}
        <button type="submit" form="form-plato" className="boton pulsable">Guardar plato</button>
      </div>

      {hoja?.tipo === 'anadir' && (
        <HojaAnadirIngrediente
          ingredientes={ingredientes}
          yaEstan={new Set(lista.map((i) => i.ingredienteId))}
          alElegir={anadir}
          alSugerido={(s) => guardarIng({ ...s, id: crypto.randomUUID() }, true)}
          alCrear={(texto) => setHoja({
            tipo: 'ingrediente',
            nuevo: true,
            ingrediente: {
              id: crypto.randomUUID(),
              nombre: texto.charAt(0).toLocaleUpperCase('es') + texto.slice(1),
              seccion: '',
              siempreEnCasa: false,
            },
          })}
          alCerrar={() => setHoja(null)}
        />
      )}
      {hoja?.tipo === 'idea' && (
        <HojaIdea receta={hoja.receta} alUsar={(elegidos) => usarIdea(hoja.receta, elegidos)}
          alCerrar={() => setHoja(null)} />
      )}
      {hoja?.tipo === 'ingrediente' && (
        <HojaIngrediente
          ingrediente={hoja.ingrediente}
          nuevo={!!hoja.nuevo}
          alGuardar={(ing) => guardarIng(ing, !!hoja.nuevo)}
          alCerrar={() => setHoja(null)}
        />
      )}
      {hoja?.tipo === 'cantidad' && ingredientes.get(hoja.ingredienteId) && (
        <HojaCantidad
          ingrediente={ingredientes.get(hoja.ingredienteId)}
          cantidad={lista.find((i) => i.ingredienteId === hoja.ingredienteId)?.cantidad ?? ''}
          alListo={(texto, medida) => {
            ponerCantidad(hoja.ingredienteId, texto, medida)
            setHoja(null)
          }}
          alCerrar={() => setHoja(null)}
        />
      )}
      {hoja?.tipo === 'borrar' && (
        <Hoja
          titulo={`¿Borrar «${plato.nombre}»?`}
          alCerrar={() => setHoja(null)}
          pie={(
            <>
              <button type="button" className="boton boton-peligro pulsable" onClick={() => { borrarPlato(plato.id); alVolver() }}>
                <Icono nombre="delete" />
                Borrar plato
              </button>
              <button type="button" className="boton boton-sec pulsable" onClick={() => setHoja(null)}>Cancelar</button>
            </>
          )}
        >
          <p className="nota-texto hoja-texto">
            Desaparece del recetario y se quita de los huecos de la semana donde esté.
            Sus ingredientes se quedan para otros platos.
          </p>
        </Hoja>
      )}
      {hoja?.tipo === 'salir' && (
        <Hoja
          titulo="¿Salir sin guardar?"
          alCerrar={() => setHoja(null)}
          pie={(
            <>
              <button type="button" className="boton pulsable" onClick={() => setHoja(null)}>Seguir editando</button>
              <button type="button" className="boton boton-sec pulsable" onClick={alVolver}>Descartar cambios</button>
            </>
          )}
        >
          <p className="nota-texto hoja-texto">Se perderán los cambios de este plato.</p>
        </Hoja>
      )}
    </>
  )
}

// Ingredientes de una idea: los habituales marcados y los posibles sin marcar.
function HojaIdea({ receta, alUsar, alCerrar }) {
  const todos = [...receta.si, ...receta.quiza].filter((i) => !i.siempreEnCasa)
  const [marcados, setMarcados] = useState(() => new Set(receta.si.map((i) => i.nombre)))
  const elegidos = todos.filter((i) => marcados.has(i.nombre))
  const alternar = (n) => setMarcados((m) => {
    const s = new Set(m)
    if (s.has(n)) s.delete(n)
    else s.add(n)
    return s
  })
  return (
    <Hoja
      titulo={receta.nombre}
      alCerrar={alCerrar}
      pie={(
        <button type="button" className="boton pulsable" onClick={() => alUsar(elegidos)}>
          <Icono nombre="check" />
          Usar {elegidos.length} ingredientes
        </button>
      )}
    >
      <p className="nota-texto hoja-texto">Marca los que lleva y desmarca los que no.</p>
      <div className="propuesto-ings hoja-texto">
        {todos.map((i) => {
          const on = marcados.has(i.nombre)
          return (
            <button key={i.nombre} type="button" aria-pressed={on}
              className={`ing-prop pulsable ${on ? 'ing-prop-on' : ''}`} onClick={() => alternar(i.nombre)}>
              {on && <Icono nombre="check" />}
              {i.nombre}
            </button>
          )
        })}
      </div>
    </Hoja>
  )
}
