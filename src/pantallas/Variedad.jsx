import { useState } from 'react'
import Cabecera from '../componentes/Cabecera.jsx'
import Icono from '../componentes/Icono.jsx'
import { ETIQUETAS, FRUTA_TEMPORADA, MESES, useVariedad } from '../datos/index.js'

// Diseño: docs/DISENO_ANALISIS.md (Variedad) y docs/prototipos/variedad.html.
export default function Variedad({ alAbrirHogar }) {
  const variedad = useVariedad()

  let semana
  if (variedad === undefined) {
    semana = (
      <div className="rejilla-variedad" aria-busy="true">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="tarjeta dato-variedad silueta-lineas">
            <div className="silueta silueta-linea" />
            <div className="silueta silueta-cifra" />
            <div className="silueta silueta-linea-peq" />
          </div>
        ))}
      </div>
    )
  } else if (variedad.platos === 0) {
    semana = (
      <div className="vacio-blq vacio-blq-peq">
        <Icono nombre="nutrition" />
        <b>La semana está vacía</b>
        <span>
          Cuando pongas platos en la semana, aquí verás cuántas verduras distintas hay y si hay
          legumbre, pescado azul e integral.
        </span>
      </div>
    )
  } else {
    const nVerduras = variedad.verduras.length
    semana = (
      <>
        <div className="rejilla-variedad">
          <Dato
            icono="eco"
            grupo="ver"
            nombre="Verduras"
            cifra={nVerduras}
            unidad="distintas"
            detalle={nVerduras ? '' : 'Ninguna esta semana'}
          />
          {['legumbre', 'pescadoAzul', 'integral'].map((k) => {
            const { veces, dias } = variedad[k]
            return (
              <Dato
                key={k}
                icono={ETIQUETAS[k].icono}
                grupo={ETIQUETAS[k].grupo}
                nombre={ETIQUETAS[k].nombre}
                cifra={veces}
                unidad={veces === 1 ? 'vez' : 'veces'}
                detalle={veces ? dias.join(' · ') : 'Ninguna esta semana'}
              />
            )
          })}
        </div>
        {nVerduras > 0 && (
          <>
            <h2 className="seccion-t">Verduras de la semana</h2>
            <ul className="fichas-variedad">
              {variedad.verduras.map((n) => <li key={n} className="ficha-verdura">{n}</li>)}
            </ul>
          </>
        )}
      </>
    )
  }

  return (
    <>
      <Cabecera alAbrirHogar={alAbrirHogar} titulo="Variedad" subtitulo="De la semana actual" />
      <main className="cuerpo">
        <h2 className="seccion-t seccion-t-arriba">Esta semana</h2>
        {semana}
        <FrutaTemporada />
      </main>
    </>
  )
}

// Tarjeta de un dato: icono y nombre, cifra grande y días debajo.
function Dato({ icono, grupo, nombre, cifra, unidad, detalle }) {
  return (
    <div className={`tarjeta dato-variedad ${cifra ? '' : 'dato-cero'}`}>
      <span className="dato-nombre">
        <Icono nombre={icono} clase={`ico-et g-${grupo}`} />
        {nombre}
      </span>
      <span className="dato-cifra">
        {cifra}
        <small>{unidad}</small>
      </span>
      {detalle && <span className="dato-detalle">{detalle}</span>}
    </div>
  )
}

// Fruta del Levante del mes, con flechas para ver otros meses.
function FrutaTemporada() {
  const [mes, setMes] = useState(() => new Date().getMonth())
  const mover = (paso) => setMes((m) => (m + paso + 12) % 12)

  return (
    <section aria-label="Fruta de temporada">
      <div className="seccion-t seccion-t-mes">
        <h2 className="seccion-t-texto">Fruta de temporada</h2>
        <div className="selector-mes">
          <button type="button" className="icono-btn icono-btn-mes pulsable" onClick={() => mover(-1)} aria-label="Mes anterior">
            <Icono nombre="chevron_left" />
          </button>
          <span className="selector-mes-nombre" aria-live="polite">{MESES[mes]}</span>
          <button type="button" className="icono-btn icono-btn-mes pulsable" onClick={() => mover(1)} aria-label="Mes siguiente">
            <Icono nombre="chevron_right" />
          </button>
        </div>
      </div>
      <ul className="fichas-variedad">
        {FRUTA_TEMPORADA[mes].map((f) => <li key={f} className="ficha-fruta">{f}</li>)}
      </ul>
      <p className="nota-variedad">Levante: Murcia, Valencia y Alicante. Orientativo.</p>
    </section>
  )
}
