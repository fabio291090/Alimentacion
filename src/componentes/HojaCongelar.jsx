// Añadir (o editar) algo en el congelador, nuestro o de Nahia, como un plato:
// nombre (o uno de Platos) e ingredientes de la lista. Los ingredientes nuevos
// se guardan en la lista; si la receta no está en Platos, pregunta si guardarla.
import { useMemo, useState } from 'react'
import Hoja from './Hoja.jsx'
import { HojaAnadirIngrediente, HojaIngrediente } from './HojasIngrediente.jsx'
import Icono from './Icono.jsx'
import Raciones from './Raciones.jsx'
import { vibrar } from './vibrar.js'
import {
  ETIQUETAS, anadirAlCongelador, anadirParaNahia, capitalizar, editarDeNahia, escucharIngredientes, etiquetasDe,
  fechaLocal, guardarIngrediente, guardarPlato, normalizar, porNombre, quitarDeNahia, useDatos,
} from '../datos/index.js'

const TIPOS = [
  ['comida', 'Comida'],
  ['cena', 'Cena'],
  ['ambos', 'Las dos'],
]

// `para`: 'nuestro' | 'nahia'. `grupo`: raciones de Nahia ya guardadas (editar).
export default function HojaCongelar({ para, platos, grupo, racionesIniciales, alCerrar }) {
  const guardados = useDatos(escucharIngredientes)
  const primera = grupo?.[0]
  const [nombre, setNombre] = useState(primera?.nombre ?? '')
  const [platoId, setPlatoId] = useState(primera?.platoId ?? null)
  const [ings, setIngs] = useState(primera?.ingredientes ?? [])
  const [cambiados, setCambiados] = useState({})
  const [fecha, setFecha] = useState(primera?.fecha ?? fechaLocal())
  const [raciones, setRaciones] = useState(grupo?.length ?? racionesIniciales)
  const [tipo, setTipo] = useState('ambos')
  // 'datos' | 'buscar' (ingrediente) | 'nuevoIng' | 'plato' (¿guardar en Platos?)
  const [paso, setPaso] = useState('datos')
  const [nuevoIng, setNuevoIng] = useState(null)
  const [aviso, setAviso] = useState('')

  const ingredientes = useMemo(() => {
    const m = new Map((guardados ?? []).map((i) => [i.id, i]))
    for (const i of Object.values(cambiados)) m.set(i.id, i)
    return m
  }, [guardados, cambiados])

  const q = normalizar(nombre)
  const parecidos = !platoId && q
    ? [...platos].sort(porNombre).filter((p) => normalizar(p.nombre).includes(q)).slice(0, 5)
    : []

  function elegirPlato(p) {
    setNombre(p.nombre)
    setPlatoId(p.id)
    setIngs(p.ingredientes.map((i) => i.ingredienteId).filter((id) => !ingredientes.get(id)?.siempreEnCasa))
    setAviso('')
  }

  function anadirIng(ing, nuevo) {
    if (nuevo) setCambiados((c) => ({ ...c, [ing.id]: ing }))
    setIngs((l) => (l.includes(ing.id) ? l : [...l, ing.id]))
    setPaso('datos')
  }

  // Al pulsar el botón: si la receta no está en Platos, antes se pregunta.
  function guardar() {
    if (!nombre.trim()) {
      setAviso('Escribe qué es o elige un plato.')
      return
    }
    if (!fecha) {
      setAviso('Pon el día en que entró.')
      return
    }
    const existente = platos.find((p) => p.id === platoId) ?? platos.find((p) => normalizar(p.nombre) === q)
    if (existente) terminar(existente.id)
    else setPaso('plato')
  }

  function guardarComoPlato() {
    const id = crypto.randomUUID()
    const todas = new Set(ings.flatMap((i) => etiquetasDe(ingredientes.get(i)?.nombre ?? '')))
    guardarPlato({
      id,
      nombre: nombre.trim(),
      tipo,
      dosDias: false,
      etiquetas: Object.keys(ETIQUETAS).filter((k) => todas.has(k)),
      ingredientes: ings.map((i) => ({ ingredienteId: i, nota: '', cantidad: '' })),
    })
    terminar(id)
  }

  function terminar(idPlato) {
    vibrar()
    for (const ing of Object.values(cambiados)) guardarIngrediente(ing)
    const datos = {
      platoId: idPlato,
      nombre: capitalizar(nombre.trim()),
      ingredientes: ings,
      fecha,
      // Los ingredientes escritos antes a mano se quedan si no se eligen otros.
      ...(para === 'nahia' && { detalle: ings.length ? '' : primera?.detalle ?? '' }),
    }
    if (para === 'nahia') {
      const previas = grupo ?? []
      previas.slice(0, raciones).forEach((c) => editarDeNahia(c.id, datos))
      previas.slice(raciones).forEach((c) => quitarDeNahia(c.id))
      for (let i = previas.length; i < raciones; i++) anadirParaNahia(datos)
    } else {
      for (let i = 0; i < raciones; i++) anadirAlCongelador(datos)
    }
    alCerrar()
  }

  if (paso === 'buscar') {
    return (
      <HojaAnadirIngrediente
        ingredientes={ingredientes}
        yaEstan={new Set(ings)}
        alElegir={(i) => anadirIng(i, false)}
        alSugerido={(s) => anadirIng({ ...s, id: crypto.randomUUID() }, true)}
        alCrear={(texto) => {
          setNuevoIng({ id: crypto.randomUUID(), nombre: capitalizar(texto), seccion: '', siempreEnCasa: false })
          setPaso('nuevoIng')
        }}
        alCerrar={() => setPaso('datos')}
      />
    )
  }
  if (paso === 'nuevoIng') {
    return (
      <HojaIngrediente ingrediente={nuevoIng} nuevo textoAnadir="Añadir"
        alGuardar={(i) => anadirIng(i, true)} alCerrar={() => setPaso('datos')} />
    )
  }
  if (paso === 'plato') {
    return (
      <Hoja
        titulo="¿Guardar también en Platos?"
        alCerrar={() => setPaso('datos')}
        pie={(
          <>
            <button type="button" className="boton pulsable" onClick={guardarComoPlato}>
              <Icono nombre="menu_book" />
              Guardar en Platos
            </button>
            <button type="button" className="boton boton-sec pulsable" onClick={() => terminar(null)}>
              No, solo al congelador
            </button>
          </>
        )}
      >
        <div className="hoja-form">
          <p className="nota-texto">
            «{nombre.trim()}» no está en Platos. Si lo guardáis, podréis elegirlo al montar la semana.
          </p>
          <h3 className="seccion-t" id="t-tipo-congelar">Cuándo se come</h3>
          <div className="segm" role="radiogroup" aria-labelledby="t-tipo-congelar">
            {TIPOS.map(([clave, texto]) => (
              <button key={clave} type="button" role="radio" aria-checked={tipo === clave}
                className={tipo === clave ? 'segm-elegido' : ''} onClick={() => setTipo(clave)}>
                {texto}
              </button>
            ))}
          </div>
        </div>
      </Hoja>
    )
  }

  const titulo = grupo ? 'Editar' : para === 'nahia' ? 'Añadir para Nahia' : 'Añadir al congelador'
  return (
    <Hoja
      titulo={titulo}
      alCerrar={alCerrar}
      pie={(
        <>
          {aviso && <p className="aviso pie-aviso" role="alert">{aviso}</p>}
          <button type="button" className="boton pulsable" onClick={guardar}>
            <Icono nombre={grupo ? 'check' : 'ac_unit'} />
            {grupo ? 'Guardar' : 'Añadir al congelador'}
          </button>
        </>
      )}
    >
      <div className="hoja-form">
        <div className="campo">
          <input
            id="nombre-congelar"
            type="text"
            autoComplete="off"
            placeholder="Escribe o elige un plato"
            autoCapitalize="sentences"
            value={nombre}
            onChange={(e) => {
              setNombre(capitalizar(e.target.value))
              setPlatoId(null)
              setAviso('')
            }}
          />
          <label htmlFor="nombre-congelar">Nombre</label>
        </div>
      </div>
      {parecidos.length > 0 && (
        <div>
          {parecidos.map((p) => (
            <button key={p.id} type="button" className="fila fila-boton" onClick={() => elegirPlato(p)}>
              <span className="fila-txt">
                <span className="fila-nombre">{p.nombre}</span>
                <span className="fila-sec">Usar este plato y sus ingredientes</span>
              </span>
              <Icono nombre="chevron_right" />
            </button>
          ))}
        </div>
      )}
      <h3 className="etq-grupo-t hoja-subt">Ingredientes</h3>
      <div>
        {ings.map((id) => (
          <div key={id} className="fila">
            <span className="fila-txt">
              <span className="fila-nombre">{ingredientes.get(id)?.nombre ?? '…'}</span>
            </span>
            <button type="button" className="icono-btn pulsable"
              aria-label={`Quitar ${ingredientes.get(id)?.nombre ?? 'ingrediente'}`}
              onClick={() => setIngs((l) => l.filter((x) => x !== id))}>
              <Icono nombre="close" />
            </button>
          </div>
        ))}
        {!ings.length && primera?.detalle && (
          <p className="nota-texto hoja-texto">Escritos antes: {primera.detalle}</p>
        )}
        <button type="button" className="fila fila-boton fila-accion" onClick={() => setPaso('buscar')}>
          <Icono nombre="add" />
          Añadir ingrediente
        </button>
      </div>
      <div className="hoja-form">
        <div className="campo campo-fecha">
          <input id="fecha-congelar" type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} />
          <label htmlFor="fecha-congelar">Día en que entró</label>
        </div>
        <div className="fila-raciones">
          <span className="fila-nombre">Raciones</span>
          <Raciones n={raciones} nombre="lo que se añade" min={1}
            alQuitar={() => setRaciones((r) => r - 1)} alSumar={() => setRaciones((r) => r + 1)} />
        </div>
      </div>
    </Hoja>
  )
}
