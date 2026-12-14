import { useState } from 'react'
import Hoja from '../componentes/Hoja.jsx'
import Icono from '../componentes/Icono.jsx'
import Raciones from '../componentes/Raciones.jsx'
import { vibrar } from '../componentes/vibrar.js'
import {
  DIAS, RACIONES_COMIDA, anadirAlCongelador, anadirParaNahia, capitalizar, editarDeNahia, escucharCongeladorNahia, escucharPlatos,
  fechaCorta, fechaLocal, normalizar, porNombre, quitarDeNahia, quitarDelCongelador, useCongelador, useDatos,
} from '../datos/index.js'

// Lo de Nahia que lleva este tiempo o más sale en color de aviso.
const DIAS_AVISO_NAHIA = 30

// Días desde una fecha «AAAA-MM-DD» hasta hoy.
function diasDesde(fecha) {
  const [a, m, d] = fecha.split('-').map(Number)
  const [ha, hm, hd] = fechaLocal().split('-').map(Number)
  return Math.round((Date.UTC(ha, hm - 1, hd) - Date.UTC(a, m - 1, d)) / 86400000)
}
const textoDias = (n) => (n <= 0 ? 'hoy' : n === 1 ? 'ayer' : `hace ${n} días`)

const nombreDia = (clave) => DIAS.find((d) => d.clave === clave).nombre.toLocaleLowerCase('es')

// Cada documento es una ración para una persona. En pantalla se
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

// Lo que hay en el congelador, para qué comida va cada cosa y qué falta.
// Diseño: docs/REDISENO1_ANALISIS.md («Lote y congelador»).
export default function Congelador({ alVolver }) {
  const congelador = useCongelador()
  const platos = useDatos(escucharPlatos)
  const deNahia = useDatos(escucharCongeladorNahia)
  const [vista, setVista] = useState('nuestro')
  const [anadiendo, setAnadiendo] = useState(false)
  // Raciones de Nahia que se están editando (un grupo: mismo nombre, ingredientes y día).
  const [editando, setEditando] = useState(null)
  const porId = new Map((platos ?? []).map((p) => [p.id, p]))
  const nombreDe = (c) => porId.get(c.platoId)?.nombre ?? c.nombre

  let cuerpo
  if (vista === 'nahia') {
    cuerpo = <VistaNahia deNahia={deNahia} alAnadir={() => setAnadiendo(true)} alEditar={setEditando} />
  } else if (!congelador || !platos) {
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
              La {f.momento} del {nombreDia(f.dia)} pide <b>{porId.get(f.platoId)?.nombre ?? 'un plato'}</b>{' '}
              ({f.raciones} {f.raciones === 1 ? 'ración' : 'raciones'}) y {f.quedan
                ? `solo queda ${f.quedan}`
                : 'no queda'}. Cambiad el plato o cocinadlo.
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
                const asignadas = docs.map((d) => congelador.para.get(d.id)).filter(Boolean)
                const libres = docs.length - asignadas.length
                const paras = [...new Map(asignadas.map((p) => [`${p.dia}.${p.momento}`, p])).values()]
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
              Cada ración es para una persona: una comida de los dos gasta {RACIONES_COMIDA}. Lo que se
              come según la semana se quita solo; si sobra o se congela más, ajustadlo con − y +.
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
      <main className="cuerpo">
        <div className="segm segm-dos segm-congelador" role="group" aria-label="Ver nuestro congelador o el de Nahia">
          {[['nuestro', 'Nuestro', congelador?.congelados.length], ['nahia', 'Nahia', deNahia?.length]].map(([v, nombre, n]) => (
            <button
              key={v}
              type="button"
              className={vista === v ? 'segm-elegido' : ''}
              aria-pressed={vista === v}
              onClick={() => setVista(v)}
            >
              {nombre}{n !== undefined && ` · ${n}`}
            </button>
          ))}
        </div>
        {cuerpo}
      </main>
      {anadiendo && (vista === 'nahia'
        ? <HojaNahia deNahia={deNahia ?? []} alCerrar={() => setAnadiendo(false)} />
        : <HojaAnadir platos={platos ?? []} alCerrar={() => setAnadiendo(false)} />)}
      {editando && <HojaNahia deNahia={[]} grupo={editando} alCerrar={() => setEditando(null)} />}
    </>
  )
}

// «Añadir a mano»: un plato del recetario (o un nombre suelto) y el día en que entró.
function HojaAnadir({ platos, alCerrar }) {
  const [texto, setTexto] = useState('')
  const [platoId, setPlatoId] = useState(null)
  const [fecha, setFecha] = useState(fechaLocal())
  const [raciones, setRaciones] = useState(RACIONES_COMIDA)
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

// Congelador de Nahia: aparte de lo nuestro y a mano (no lo toca la semana).
// Lo más antiguo primero, con los días que lleva.
function VistaNahia({ deNahia, alAnadir, alEditar }) {
  if (!deNahia) {
    return (
      <div className="tarjeta" aria-busy="true">
        {[0, 1].map((i) => (
          <div key={i} className="fila">
            <div className="fila-txt silueta-lineas">
              <div className="silueta silueta-linea" />
              <div className="silueta silueta-linea-peq" />
            </div>
          </div>
        ))}
      </div>
    )
  }
  const boton = (
    <button type="button" className="boton boton-sec pulsable" onClick={alAnadir}>
      <Icono nombre="add" />
      Añadir para Nahia
    </button>
  )
  if (deNahia.length === 0) {
    return (
      <>
        <div className="vacio-blq">
          <Icono nombre="ac_unit" />
          <b>No hay nada de Nahia</b>
          <span>Cuando le congeléis comida, añadidla aquí y quitadla con − al sacarla.</span>
        </div>
        {boton}
      </>
    )
  }
  const grupos = agrupar(deNahia.map((c) => ({ ...c, nombre: `${c.nombre}|${c.detalle ?? ''}`, titulo: c.nombre })))
  const viejas = deNahia.filter((c) => diasDesde(c.fecha) >= DIAS_AVISO_NAHIA).length
  return (
    <>
      {viejas > 0 && (
        <p className="aviso-congelador" role="alert">
          <Icono nombre="error" />
          <span>
            {viejas === 1 ? 'Una ración lleva' : `${viejas} raciones llevan`} un mes o más en el congelador:
            gastadla{viejas === 1 ? '' : 's'} antes.
          </span>
        </p>
      )}
      <h2 className="seccion-t">{deNahia.length} {deNahia.length === 1 ? 'ración' : 'raciones'}</h2>
      <div className="tarjeta">
        {grupos.map(({ clave, docs }) => {
          const c = docs[0]
          const dias = diasDesde(c.fecha)
          return (
            <div key={clave} className="fila congelado">
              <button
                type="button"
                className="fila-txt fila-txt-boton"
                aria-label={`Editar ${c.titulo}`}
                onClick={() => alEditar(docs.map((d) => ({ id: d.id, nombre: d.titulo, detalle: d.detalle ?? '', fecha: d.fecha })))}
              >
                <span className="fila-nombre">{c.titulo}</span>
                {c.detalle && <span className="fila-sec">{c.detalle}</span>}
                <span className={`fila-sec ${dias >= DIAS_AVISO_NAHIA ? 'texto-aviso' : ''}`}>
                  Del {fechaCorta(c.fecha)} · {textoDias(dias)}
                </span>
              </button>
              <Raciones
                n={docs.length}
                nombre={c.titulo}
                alQuitar={() => quitarDeNahia(docs[0].id)}
                alSumar={() => anadirParaNahia({ nombre: c.titulo, detalle: c.detalle ?? '', fecha: c.fecha })}
              />
            </div>
          )
        })}
      </div>
      {boton}
    </>
  )
}

// «Añadir para Nahia»: qué es, sus ingredientes (o uno que ya está), el día y cuántas raciones.
// Con `grupo` (raciones ya guardadas) edita: cambia todas y ajusta cuántas hay.
function HojaNahia({ deNahia, grupo, alCerrar }) {
  const [nombre, setNombre] = useState(grupo?.[0].nombre ?? '')
  const [detalle, setDetalle] = useState(grupo?.[0].detalle ?? '')
  const [fecha, setFecha] = useState(grupo?.[0].fecha ?? fechaLocal())
  const [raciones, setRaciones] = useState(grupo?.length ?? 1)
  const [aviso, setAviso] = useState('')
  const conocidos = [...new Map(deNahia.map((c) => [`${c.nombre}|${c.detalle ?? ''}`, c])).values()]
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
  const esElegido = (c) => c.nombre === nombre && (c.detalle ?? '') === detalle

  function guardar() {
    const texto = nombre.trim()
    if (!texto) {
      setAviso('Escribe qué es.')
      return
    }
    if (!fecha) {
      setAviso('Pon el día en que entró.')
      return
    }
    vibrar()
    const datos = { nombre: capitalizar(texto), detalle: detalle.trim(), fecha }
    const previas = grupo ?? []
    previas.slice(0, raciones).forEach((c) => editarDeNahia(c.id, datos))
    previas.slice(raciones).forEach((c) => quitarDeNahia(c.id))
    for (let i = previas.length; i < raciones; i++) anadirParaNahia(datos)
    alCerrar()
  }

  return (
    <Hoja
      titulo={grupo ? 'Editar' : 'Añadir para Nahia'}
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
      <div className="hoja-fijo">
        <div className="campo">
          <input
            id="nombre-nahia"
            type="text"
            placeholder="Puré de calabacín"
            autoCapitalize="sentences"
            value={nombre}
            onChange={(e) => {
              setNombre(capitalizar(e.target.value))
              setAviso('')
            }}
          />
          <label htmlFor="nombre-nahia">Qué es</label>
        </div>
        <div className="campo">
          <input
            id="detalle-nahia"
            type="text"
            placeholder="Calabacín, zanahoria y tofu"
            value={detalle}
            onChange={(e) => setDetalle(e.target.value)}
          />
          <label htmlFor="detalle-nahia">Ingredientes (opcional)</label>
        </div>
        <div className="campo campo-fecha">
          <input id="fecha-nahia" type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} />
          <label htmlFor="fecha-nahia">Día en que entró</label>
        </div>
        <div className="fila-raciones">
          <span className="fila-nombre">Raciones</span>
          <Raciones n={raciones} nombre="lo que se añade" min={1}
            alQuitar={() => setRaciones((r) => r - 1)} alSumar={() => setRaciones((r) => r + 1)} />
        </div>
      </div>
      {conocidos.length > 0 && (
        <div>
          <p className="nota-texto hoja-texto">Ya hay:</p>
          {conocidos.map((c) => (
            <button
              key={`${c.nombre}|${c.detalle ?? ''}`}
              type="button"
              className={`fila fila-boton ${esElegido(c) ? 'fila-elegida' : ''}`}
              aria-pressed={esElegido(c)}
              onClick={() => {
                const quitar = esElegido(c)
                setNombre(quitar ? '' : c.nombre)
                setDetalle(quitar ? '' : c.detalle ?? '')
                setAviso('')
              }}
            >
              <span className="fila-txt">
                <span className="fila-nombre">{c.nombre}</span>
                {c.detalle && <span className="fila-sec">{c.detalle}</span>}
              </span>
              {esElegido(c) && <Icono nombre="check" clase="marca-elegida" />}
            </button>
          ))}
        </div>
      )}
    </Hoja>
  )
}
