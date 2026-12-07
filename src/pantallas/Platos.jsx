import { useState } from 'react'
import Cabecera from '../componentes/Cabecera.jsx'
import Hoja from '../componentes/Hoja.jsx'
import Icono from '../componentes/Icono.jsx'
import { vibrar } from '../componentes/vibrar.js'
import {
  ETIQUETAS, GRUPOS, PLATOS_PROPUESTOS, RECETARIO, anadirPlatos, escucharIngredientes, escucharPlatos, normalizar,
  ponerCantidadesSugeridas, porNombre, proponerCantidades, useDatos,
} from '../datos/index.js'

// Platos propuestos que se dejaron sin añadir en este móvil.
const CLAVE_DESCARTADOS = 'alimentacion.propuestos-descartados'
function leerDescartados() {
  try {
    return new Set(JSON.parse(localStorage.getItem(CLAVE_DESCARTADOS) ?? '[]'))
  } catch {
    return new Set()
  }
}
function guardarDescartados(nombres) {
  try {
    localStorage.setItem(CLAVE_DESCARTADOS, JSON.stringify([...nombres]))
  } catch {
    // Sin almacenamiento: volverán a salir, no pasa nada.
  }
}

export default function Platos({ alAbrirHogar, alEditarPlato }) {
  const platos = useDatos(escucharPlatos)
  const ingredientes = useDatos(escucharIngredientes)
  const [texto, setTexto] = useState('')
  // Grupo de etiqueta elegido en los filtros (leg, pes, ver, int) o null.
  const [grupo, setGrupo] = useState(null)
  // Lista que se ve: 'comida' o 'cena' (los de «las dos» salen en ambas).
  const [momento, setMomento] = useState('comida')
  const [descartados, setDescartados] = useState(leerDescartados)
  const [revisando, setRevisando] = useState(false)
  const [viendoIdeas, setViendoIdeas] = useState(false)
  const [viendoCantidades, setViendoCantidades] = useState(false)
  const yaEstan = new Set((platos ?? []).map((p) => normalizar(p.nombre)))
  const propuestos = PLATOS_PROPUESTOS.filter((p) =>
    !yaEstan.has(normalizar(p.nombre)) && !descartados.has(p.nombre))
  const ideas = RECETARIO.filter((p) => !yaEstan.has(normalizar(p.nombre)))
  const sinCantidad = platos && ingredientes ? proponerCantidades(platos, ingredientes) : []
  const huecos = sinCantidad.reduce((n, p) => n + p.cambios.length, 0)

  let cuerpo
  if (platos === undefined) {
    cuerpo = (
      <div aria-busy="true">
        <div className="silueta silueta-buscar" />
        <div className="filtros">
          {[0, 1, 2, 3].map((i) => <div key={i} className="silueta silueta-filtro" />)}
        </div>
        <div className="silueta silueta-segm" />
        <div className="tarjeta seccion-arriba-peq">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="fila">
              <div className="fila-txt">
                <div className="silueta silueta-linea" />
              </div>
              <div className="silueta silueta-circulo" />
            </div>
          ))}
        </div>
      </div>
    )
  } else if (platos.length === 0) {
    cuerpo = (
      <div className="vacio-blq">
        <Icono nombre="menu_book" />
        <b>Aún no hay platos</b>
        <span>Apunta lo que soléis comer y cenar, con sus ingredientes.</span>
        <button type="button" className="boton pulsable" onClick={() => alEditarPlato(null)}>
          <Icono nombre="add" />
          Nuevo plato
        </button>
      </div>
    )
  } else {
    // Se busca por el nombre del plato o por el de sus ingredientes.
    const q = normalizar(texto)
    const nombreIng = new Map((ingredientes ?? []).map((i) => [i.id, normalizar(i.nombre)]))
    const visibles = platos
      .filter((p) => !q
        || normalizar(p.nombre).includes(q)
        || p.ingredientes?.some((i) => nombreIng.get(i.ingredienteId)?.includes(q)))
      .filter((p) => !grupo || p.etiquetas?.some((k) => ETIQUETAS[k]?.grupo === grupo))
      .sort(porNombre)
    const nombreGrupo = GRUPOS.find((g) => g.clave === grupo)?.nombre
    const comidas = visibles.filter((p) => p.tipo !== 'cena')
    const cenas = visibles.filter((p) => p.tipo !== 'comida')
    const lista = momento === 'comida' ? comidas : cenas

    cuerpo = (
      <>
        {propuestos.length > 0 && ingredientes && (
          <button type="button" className="propuestos-aviso pulsable" onClick={() => setRevisando(true)}>
            <span className="propuestos-ico" aria-hidden="true"><Icono nombre="menu_book" /></span>
            <span className="fila-txt">
              <span className="fila-nombre">{propuestos.length} platos propuestos</span>
              <span className="fila-sec">Revisa sus ingredientes y añádelos</span>
            </span>
            <Icono nombre="chevron_right" />
          </button>
        )}
        {huecos > 0 && (
          <button type="button" className="propuestos-aviso pulsable" onClick={() => setViendoCantidades(true)}>
            <span className="propuestos-ico" aria-hidden="true"><Icono nombre="add" /></span>
            <span className="fila-txt">
              <span className="fila-nombre">{huecos} ingredientes sin cantidad</span>
              <span className="fila-sec">Poner una orientativa para 4 raciones</span>
            </span>
            <Icono nombre="chevron_right" />
          </button>
        )}
        {ideas.length > 0 && ingredientes && (
          <button type="button" className="propuestos-aviso pulsable" onClick={() => setViendoIdeas(true)}>
            <span className="propuestos-ico" aria-hidden="true"><Icono nombre="eco" /></span>
            <span className="fila-txt">
              <span className="fila-nombre">Ideas de platos · {ideas.length}</span>
              <span className="fila-sec">Caseros y saludables, con y sin carne</span>
            </span>
            <Icono nombre="chevron_right" />
          </button>
        )}
        <label className="buscar">
          <Icono nombre="search" />
          <input
            type="search"
            placeholder="Buscar plato o ingrediente"
            aria-label="Buscar plato o ingrediente"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
          />
        </label>
        {/* Filtros: también son la leyenda de los iconos de cada plato. */}
        <div className="filtros" role="group" aria-label="Ver solo platos con">
          {GRUPOS.map((g) => (
            <button
              key={g.clave}
              type="button"
              className={`filtro g-${g.clave} pulsable ${grupo === g.clave ? 'filtro-elegido' : ''}`}
              aria-pressed={grupo === g.clave}
              onClick={() => setGrupo(grupo === g.clave ? null : g.clave)}
            >
              <Icono nombre={g.icono} />
              {g.nombre}
            </button>
          ))}
        </div>
        <div className="segm segm-dos" role="group" aria-label="Ver comidas o cenas">
          {[['comida', 'Comidas', comidas], ['cena', 'Cenas', cenas]].map(([m, nombre, ps]) => (
            <button
              key={m}
              type="button"
              className={momento === m ? 'segm-elegido' : ''}
              aria-pressed={momento === m}
              onClick={() => setMomento(m)}
            >
              {nombre} · {ps.length}
            </button>
          ))}
        </div>
        {lista.length === 0 && (
          <p className="nota-texto">
            Ninguna {momento}{q ? ` con «${texto.trim()}»` : ''}{grupo ? ` de ${nombreGrupo.toLocaleLowerCase('es')}` : ''}.
          </p>
        )}
        <Lista platos={lista} alEditar={alEditarPlato} />
      </>
    )
  }

  return (
    <>
      <Cabecera alAbrirHogar={alAbrirHogar}
        antetitulo={platos?.length ? `${platos.length} en el recetario` : ''}
        titulo="Platos"
      />
      <div className="zona">
        <main className="cuerpo cuerpo-con-fab">{cuerpo}</main>
        {platos?.length > 0 && (
          <button type="button" className="fab pulsable" onClick={() => alEditarPlato(null)}>
            <Icono nombre="add" />
            Nuevo plato
          </button>
        )}
      </div>
      {revisando && (
        <HojaPropuestos
          propuestos={propuestos}
          alAnadir={(lista, sinAnadir) => {
            anadirPlatos(lista, ingredientes ?? [])
            if (sinAnadir.length) {
              const nuevos = new Set([...descartados, ...sinAnadir])
              guardarDescartados(nuevos)
              setDescartados(nuevos)
            }
            setRevisando(false)
          }}
          alCerrar={() => setRevisando(false)}
        />
      )}
      {viendoCantidades && (
        <HojaCantidades
          propuesta={sinCantidad}
          huecos={huecos}
          alPoner={() => {
            vibrar()
            ponerCantidadesSugeridas(sinCantidad, ingredientes)
            setViendoCantidades(false)
          }}
          alCerrar={() => setViendoCantidades(false)}
        />
      )}
      {viendoIdeas && (
        <HojaPropuestos
          ideas
          propuestos={ideas}
          alAnadir={(lista) => {
            anadirPlatos(lista, ingredientes ?? [])
            setViendoIdeas(false)
          }}
          alCerrar={() => setViendoIdeas(false)}
        />
      )}
    </>
  )
}

// Cantidades orientativas para los ingredientes que no la tienen, plato a
// plato, antes de ponerlas. Las que ya tienen cantidad no se tocan.
function HojaCantidades({ propuesta, huecos, alPoner, alCerrar }) {
  return (
    <Hoja
      titulo="Cantidades para 4 raciones"
      alCerrar={alCerrar}
      pie={(
        <div className="pie-dos">
          <button type="button" className="boton boton-sec pulsable" onClick={alCerrar}>Ahora no</button>
          <button type="button" className="boton pulsable" onClick={alPoner}>
            <Icono nombre="check" />
            Poner {huecos}
          </button>
        </div>
      )}
    >
      <p className="nota-texto hoja-texto">
        Son orientativas: luego se cambian en cada plato. Las que ya tienen cantidad no se tocan.
      </p>
      {[...propuesta].sort((a, b) => porNombre(a.plato, b.plato)).map(({ plato, cambios }) => (
        <section key={plato.id} className="propuesto" aria-label={plato.nombre}>
          <span className="fila-nombre cant-sug-plato">{plato.nombre}</span>
          <ul className="cant-sug">
            {cambios.map((c) => (
              <li key={c.ingredienteId}>
                <span>{c.nombre}</span>
                <b>{c.cantidad}</b>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </Hoja>
  )
}

const NOMBRE_TIPO = { comida: 'Comida', cena: 'Cena', ambos: 'Comida y cena' }

// Revisar los platos propuestos: cada uno se puede quitar y sus ingredientes
// se marcan o desmarcan. «Añadir» guarda los elegidos con lo marcado; los
// quitados no vuelven a salir en este móvil.
// Con `ideas` (recetario.js) empiezan todos sin marcar, se filtran «Sin carne
// | Todos» y lo que no se marca no se recuerda.
function HojaPropuestos({ ideas = false, propuestos, alAnadir, alCerrar }) {
  const [quitados, setQuitados] = useState(() => new Set(ideas ? propuestos.map((p) => p.nombre) : []))
  const [conCarne, setConCarne] = useState(false)
  const vistos = ideas && !conCarne ? propuestos.filter((p) => !p.carne) : propuestos
  const [marcados, setMarcados] = useState(() =>
    Object.fromEntries(propuestos.map((p) => [p.nombre, new Set(p.si.map((i) => i.nombre))])))
  const elegidos = propuestos.filter((p) => !quitados.has(p.nombre))

  const alternarPlato = (nombre) => setQuitados((q) => {
    const n = new Set(q)
    if (n.has(nombre)) n.delete(nombre)
    else n.add(nombre)
    return n
  })
  const alternarIng = (plato, ing) => setMarcados((m) => {
    const n = new Set(m[plato])
    if (n.has(ing)) n.delete(ing)
    else n.add(ing)
    return { ...m, [plato]: n }
  })

  function anadir() {
    vibrar()
    const lista = elegidos.map((p) => ({
      nombre: p.nombre,
      tipo: p.tipo,
      etiquetas: p.etiquetas,
      ingredientes: [...p.si, ...p.quiza].filter((i) => marcados[p.nombre].has(i.nombre)),
    }))
    alAnadir(lista, [...quitados])
  }

  return (
    <Hoja
      titulo={ideas ? 'Ideas de platos' : 'Platos propuestos'}
      alCerrar={alCerrar}
      pie={(
        <div className="pie-dos">
          <button type="button" className="boton boton-sec pulsable" onClick={alCerrar}>{ideas ? 'Cerrar' : 'Ahora no'}</button>
          <button type="button" className="boton pulsable" onClick={anadir} disabled={!elegidos.length}>
            <Icono nombre="add" />
            Añadir {elegidos.length}
          </button>
        </div>
      )}
    >
      {ideas ? (
        <>
          <p className="nota-texto hoja-texto">
            Marca los platos que queráis probar y revisa sus ingredientes. Aceite y sal no se
            apuntan: siempre hay.
          </p>
          <div className="segm segm-dos hoja-segm" role="group" aria-label="Qué platos ver">
            {[[false, 'Sin carne'], [true, 'Todos']].map(([v, texto]) => (
              <button key={texto} type="button" className={conCarne === v ? 'segm-elegido' : ''}
                aria-pressed={conCarne === v} onClick={() => setConCarne(v)}>
                {texto}
              </button>
            ))}
          </div>
        </>
      ) : (
        <p className="nota-texto hoja-texto">
          Marca los ingredientes que lleva cada plato y desmarca los que no. Quita el plato si no lo
          queréis.
        </p>
      )}
      {vistos.map((p) => {
        const dentro = !quitados.has(p.nombre)
        return (
          <section key={p.nombre} className={`propuesto ${dentro || ideas ? '' : 'propuesto-fuera'}`} aria-label={p.nombre}>
            <button
              type="button"
              role="checkbox"
              aria-checked={dentro}
              className="propuesto-cab pulsable"
              onClick={() => alternarPlato(p.nombre)}
            >
              <span className={`casilla ${dentro ? 'casilla-on' : ''}`}>
                {dentro && <Icono nombre="check" />}
              </span>
              <span className="fila-txt">
                <span className="fila-nombre">{p.nombre}</span>
                <span className="fila-sec">{NOMBRE_TIPO[p.tipo]}</span>
              </span>
              {ideas && (
                <span className="hueco-iconos">
                  {etiquetasDe(p).map((k) => (
                    <Icono key={k} nombre={ETIQUETAS[k].icono} clase={`ico-et g-${ETIQUETAS[k].grupo}`} />
                  ))}
                </span>
              )}
            </button>
            {dentro && (
              <div className="propuesto-ings">
                {[...p.si, ...p.quiza].filter((i) => !i.siempreEnCasa).map((i) => {
                  const on = marcados[p.nombre].has(i.nombre)
                  return (
                    <button
                      key={i.nombre}
                      type="button"
                      aria-pressed={on}
                      className={`ing-prop pulsable ${on ? 'ing-prop-on' : ''}`}
                      onClick={() => alternarIng(p.nombre, i.nombre)}
                    >
                      {on && <Icono nombre="check" />}
                      {i.nombre}
                    </button>
                  )
                })}
              </div>
            )}
          </section>
        )
      })}
    </Hoja>
  )
}

// Comidas o cenas. Los platos de «las dos» salen en ambas.
function Lista({ platos, alEditar }) {
  if (platos.length === 0) return null
  return (
    <>
      <div className="tarjeta seccion-arriba-peq">
        {platos.map((p) => (
          <button
            key={p.id}
            type="button"
            className="fila fila-boton pulsable"
            onClick={() => alEditar(p)}
            aria-label={etiquetasDe(p).length
              ? `${p.nombre}. ${etiquetasDe(p).map((k) => ETIQUETAS[k].nombre).join(', ')}`
              : undefined}
          >
            <PlatoFila plato={p} />
          </button>
        ))}
      </div>
    </>
  )
}

// Nombre en una línea e iconos de sus etiquetas a la derecha (como en Semana).
const etiquetasDe = (plato) => (plato.etiquetas ?? []).filter((k) => ETIQUETAS[k])

function PlatoFila({ plato }) {
  const etiquetas = etiquetasDe(plato)
  return (
    <>
      <span className="fila-txt fila-txt-una">
        <span className="fila-nombre">{plato.nombre}</span>
      </span>
      {etiquetas.length > 0 && (
        <span className="hueco-iconos">
          {etiquetas.map((k) => (
            <Icono key={k} nombre={ETIQUETAS[k].icono} clase={`ico-et g-${ETIQUETAS[k].grupo}`} />
          ))}
        </span>
      )}
    </>
  )
}
