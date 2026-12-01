import { useState } from 'react'
import Cabecera from '../componentes/Cabecera.jsx'
import Icono from '../componentes/Icono.jsx'
import SiluetaFilas from '../componentes/SiluetaFilas.jsx'
import {
  ETIQUETAS, GRUPOS, escucharIngredientes, escucharPlatos, normalizar, porNombre, useDatos,
} from '../datos/index.js'

export default function Platos({ alAbrirHogar, alEditarPlato }) {
  const platos = useDatos(escucharPlatos)
  const ingredientes = useDatos(escucharIngredientes)
  const [texto, setTexto] = useState('')
  // Grupo de etiqueta elegido en los filtros (leg, pes, ver, int) o null.
  const [grupo, setGrupo] = useState(null)

  let cuerpo
  if (platos === undefined) {
    cuerpo = <SiluetaFilas n={6} />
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
        {visibles.length === 0 && (
          <p className="nota-texto">
            Ningún plato{q ? ` con «${texto.trim()}»` : ''}{grupo ? ` de ${nombreGrupo.toLocaleLowerCase('es')}` : ''}.
          </p>
        )}
        <Bloque titulo="Comidas" platos={visibles.filter((p) => p.tipo !== 'cena')} alEditar={alEditarPlato} />
        <Bloque titulo="Cenas" platos={visibles.filter((p) => p.tipo !== 'comida')} alEditar={alEditarPlato} />
      </>
    )
  }

  return (
    <>
      <Cabecera alAbrirHogar={alAbrirHogar}
        titulo="Platos"
        subtitulo={platos?.length ? `${platos.length} en el recetario` : ''}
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

// «Comidas» o «Cenas». Los platos de «las dos» salen en ambos.
function Bloque({ titulo, platos, alEditar }) {
  if (platos.length === 0) return null
  return (
    <>
      <h2 className="seccion-t">{titulo} · {platos.length}</h2>
      <div className="tarjeta">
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
