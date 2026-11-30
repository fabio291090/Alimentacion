import { useState } from 'react'
import Cabecera from '../componentes/Cabecera.jsx'
import Etiqueta from '../componentes/Etiqueta.jsx'
import Icono from '../componentes/Icono.jsx'
import SiluetaFilas from '../componentes/SiluetaFilas.jsx'
import { escucharIngredientes, escucharPlatos, normalizar, porNombre, useDatos } from '../datos/index.js'

export default function Platos({ alAbrirHogar, alEditarPlato }) {
  const platos = useDatos(escucharPlatos)
  const ingredientes = useDatos(escucharIngredientes)
  const [texto, setTexto] = useState('')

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
      .sort(porNombre)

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
        {q && visibles.length === 0 && (
          <p className="nota-texto">Ningún plato con «{texto.trim()}».</p>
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
          <button key={p.id} type="button" className="fila fila-boton pulsable" onClick={() => alEditar(p)}>
            <span className="fila-txt">
              <span className="fila-nombre">{p.nombre}</span>
              {p.etiquetas?.length > 0 && (
                <span className="chips">
                  {p.etiquetas.map((k) => <Etiqueta key={k} clave={k} />)}
                </span>
              )}
            </span>
          </button>
        ))}
      </div>
    </>
  )
}
