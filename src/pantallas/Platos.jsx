import { useState } from 'react'
import Cabecera from '../componentes/Cabecera.jsx'
import Icono from '../componentes/Icono.jsx'
import {
  ETIQUETAS, GRUPOS, escucharIngredientes, escucharPlatos, normalizar, porNombre, useDatos,
} from '../datos/index.js'

export default function Platos({ alAbrirHogar, alEditarPlato }) {
  const platos = useDatos(escucharPlatos)
  const ingredientes = useDatos(escucharIngredientes)
  const [texto, setTexto] = useState('')
  // Grupo de etiqueta elegido en los filtros (leg, pes, ver, int) o null.
  const [grupo, setGrupo] = useState(null)
  // Lista que se ve: 'comida' o 'cena' (los de «las dos» salen en ambas).
  const [momento, setMomento] = useState('comida')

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
    </>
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
