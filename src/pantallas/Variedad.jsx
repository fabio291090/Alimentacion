import { useState } from 'react'
import Cabecera from '../componentes/Cabecera.jsx'
import Icono from '../componentes/Icono.jsx'
import useContar from '../componentes/useContar.js'
import { DIAS, FRUTA_TEMPORADA, MESES, VERDURA_TEMPORADA, useVariedad } from '../datos/index.js'

const LETRAS = ['L', 'M', 'X', 'J', 'V', 'S', 'D']

// Diseño: docs/REDISENO1_ANALISIS.md (Variedad) y docs/prototipos/variedad-acabado.html.
export default function Variedad({ alAbrirHogar }) {
  const variedad = useVariedad()

  let semana
  if (variedad === undefined) {
    semana = (
      <div aria-busy="true">
        <div className="bloque bloque-silueta">
          <div className="silueta silueta-linea-peq" />
          <div className="silueta silueta-cifra" />
          <div className="fichas-variedad">
            {[0, 1, 2, 3, 4].map((i) => <div key={i} className="silueta silueta-filtro" />)}
          </div>
        </div>
        <div className="tarjeta seccion-arriba">
          {[0, 1, 2].map((i) => (
            <div key={i} className="dato-fila">
              <div className="silueta silueta-circulo-dato" />
              <div className="silueta silueta-linea" />
            </div>
          ))}
        </div>
      </div>
    )
  } else if (variedad.platos === 0) {
    semana = (
      <div className="vacio-blq vacio-blq-peq">
        <Icono nombre="nutrition" />
        <b>La semana está vacía</b>
        <span>
          Cuando pongas platos en la semana, aquí verás cuántas verduras distintas hay y cuántas
          veces sale cada grupo: legumbre, pescado, huevo, carne, verdura y cereales.
        </span>
      </div>
    )
  } else {
    semana = (
      <>
        <Verduras nombres={variedad.verduras} />
        <h2 className="seccion-t">Cuántas veces esta semana</h2>
        <div className="tarjeta">
          {variedad.grupos.map((g) => <DatoGrupo key={g.clave} grupo={g} />)}
        </div>
      </>
    )
  }

  return (
    <>
      <Cabecera alAbrirHogar={alAbrirHogar} antetitulo="Esta semana" titulo="Variedad" />
      <main className="cuerpo">
        {semana}
        <Temporada />
      </main>
    </>
  )
}

// Bloque protagonista: verduras distintas, con la cifra que cuenta.
function Verduras({ nombres }) {
  const cifra = useContar(nombres.length)
  return (
    <section className="bloque" aria-label="Verduras">
      <p className="bloque-eti">
        <Icono nombre="eco" />
        Verduras
      </p>
      <p className="bloque-cifras">
        <span className="cifra-grande">{cifra}</span>
        <span className="bloque-de">{nombres.length === 1 ? 'distinta' : 'distintas'} esta semana</span>
      </p>
      {nombres.length > 0 ? (
        <ul className="fichas-variedad fichas-bloque">
          {nombres.map((n) => <li key={n}>{n}</li>)}
        </ul>
      ) : (
        <p className="bloque-resto">Ninguna esta semana.</p>
      )}
    </section>
  )
}

// Una fila por grupo: icono, nombre, veces y un punto por día.
function DatoGrupo({ grupo }) {
  const { clave, nombre, icono, veces, dias } = grupo
  const cifra = useContar(veces)
  const cuando = dias.map((d) => DIAS[d].nombre.toLocaleLowerCase('es')).join(', ')
  return (
    <div
      className={`dato-fila g-${clave} ${veces ? '' : 'dato-cero'}`}
      role="group"
      aria-label={`${nombre}: ${veces} ${veces === 1 ? 'vez' : 'veces'}${cuando ? ` (${cuando})` : ''}`}
    >
      <span className="dato-circulo" aria-hidden="true">
        <Icono nombre={icono} />
      </span>
      <span className="dato-nombre-fila" aria-hidden="true">{nombre}</span>
      <span className="dato-veces" aria-hidden="true">
        {cifra}
        <small>{veces === 1 ? 'vez' : 'veces'}</small>
      </span>
      <span className="dias7" aria-hidden="true">
        {DIAS.map((d, i) => (
          <span key={d.clave} className="dia7">
            <i className={dias.includes(i) ? 'dia7-on' : ''} style={{ '--n': i }} />
            {LETRAS[i]}
          </span>
        ))}
      </span>
    </div>
  )
}

// Fruta y verdura del Levante del mes, con flechas para ver otros meses.
function Temporada() {
  const [mes, setMes] = useState(() => new Date().getMonth())
  const [que, setQue] = useState('fruta')
  const mover = (paso) => setMes((m) => (m + paso + 12) % 12)
  const lista = (que === 'fruta' ? FRUTA_TEMPORADA : VERDURA_TEMPORADA)[mes]

  return (
    <section aria-label="De temporada">
      <div className="seccion-t seccion-t-mes">
        <h2 className="seccion-t-texto">De temporada</h2>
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
      <div className="tarjeta tarjeta-temporada">
        <div className="segm segm-dos segm-temporada" role="group" aria-label="Fruta o verdura">
          {[['fruta', 'Fruta'], ['verdura', 'Verdura']].map(([v, nombre]) => (
            <button
              key={v}
              type="button"
              className={que === v ? 'segm-elegido' : ''}
              aria-pressed={que === v}
              onClick={() => setQue(v)}
            >
              {nombre}
            </button>
          ))}
        </div>
        <ul className="fichas-variedad">
          {lista.map((f) => <li key={f} className="ficha-temporada">{f}</li>)}
        </ul>
      </div>
    </section>
  )
}
