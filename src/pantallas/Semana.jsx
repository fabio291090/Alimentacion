import { useState } from 'react'
import Cabecera from '../componentes/Cabecera.jsx'
import Etiqueta from '../componentes/Etiqueta.jsx'
import Hoja from '../componentes/Hoja.jsx'
import Icono from '../componentes/Icono.jsx'
import SiluetaFilas from '../componentes/SiluetaFilas.jsx'
import {
  DIAS, ETIQUETAS, MOMENTOS, diaDeHoy, escucharPlan, escucharPlatos, guardarHueco, normalizar,
  porNombre, useDatos,
} from '../datos/index.js'

const ICONO_MOMENTO = { comida: 'light_mode', cena: 'bedtime' }
const NOMBRE_MOMENTO = { comida: 'Comida', cena: 'Cena' }

export default function Semana({ alAbrirHogar, alEditarPlato }) {
  const plan = useDatos(escucharPlan)
  const platos = useDatos(escucharPlatos)
  // { dia, momento } mientras se elige plato para un hueco.
  const [eligiendo, setEligiendo] = useState(null)

  const porId = new Map((platos ?? []).map((p) => [p.id, p]))
  // Un hueco cuyo plato ya no existe cuenta como vacío.
  const platoDe = (dia, momento) => porId.get(plan?.[dia]?.[momento]) ?? null
  const llenos = plan && platos
    ? DIAS.reduce((n, { clave }) => n + MOMENTOS.filter((m) => platoDe(clave, m)).length, 0)
    : 0
  const hoy = diaDeHoy()

  let cuerpo
  if (plan === undefined || platos === undefined) {
    cuerpo = (
      <>
        <div className="silueta silueta-bloque" aria-busy="true" />
        <h2 className="seccion-t">Resto de la semana</h2>
        <SiluetaFilas n={5} />
      </>
    )
  } else if (platos.length === 0) {
    cuerpo = (
      <div className="vacio-blq">
        <Icono nombre="calendar_view_week" />
        <b>La semana está vacía</b>
        <span>Primero apunta vuestros platos; luego los colocas en cada comida y cena.</span>
        <button type="button" className="boton pulsable" onClick={() => alEditarPlato(null)}>
          <Icono nombre="add" />
          Añadir platos
        </button>
      </div>
    )
  } else {
    const elegir = (dia, momento) => setEligiendo({ dia, momento })
    cuerpo = (
      <>
        <section className="hoy" aria-label="Hoy">
          <p className="hoy-dia">Hoy, {DIAS.find((d) => d.clave === hoy).nombre.toLocaleLowerCase('es')}</p>
          {MOMENTOS.map((m) => {
            const p = platoDe(hoy, m)
            return (
              <button key={m} type="button" className="hoy-hueco pulsable" onClick={() => elegir(hoy, m)}>
                <Icono nombre={ICONO_MOMENTO[m]} />
                <span className="hoy-txt">
                  <span className="hoy-momento">{NOMBRE_MOMENTO[m]}</span>
                  <span className="hoy-plato">{p ? p.nombre : 'Sin plato'}</span>
                  {p?.etiquetas?.length > 0 && (
                    <span className="chips">
                      {p.etiquetas.map((k) => <Etiqueta key={k} clave={k} />)}
                    </span>
                  )}
                </span>
              </button>
            )
          })}
        </section>

        <h2 className="seccion-t">Resto de la semana</h2>
        <div className="tarjeta dias">
          {DIAS.filter((d) => d.clave !== hoy).map((d) => (
            <div key={d.clave} className="fila-dia">
              <h3 className="fila-dia-nombre">{d.nombre}</h3>
              {MOMENTOS.map((m) => (
                <Hueco key={m} momento={m} plato={platoDe(d.clave, m)} alPulsar={() => elegir(d.clave, m)} />
              ))}
            </div>
          ))}
        </div>
        <p className="nota-linea">
          <Icono nombre="autorenew" />
          Se repite cada semana hasta que la cambies.
        </p>
      </>
    )
  }

  return (
    <>
      <Cabecera alAbrirHogar={alAbrirHogar} titulo="Semana" subtitulo={llenos ? `${llenos} comidas y cenas` : ''} />
      <main className="cuerpo">{cuerpo}</main>
      {eligiendo && (
        <HojaElegir
          {...eligiendo}
          platos={platos}
          actual={platoDe(eligiendo.dia, eligiendo.momento)?.id ?? null}
          alElegir={(platoId) => {
            guardarHueco(eligiendo.dia, eligiendo.momento, platoId)
            setEligiendo(null)
          }}
          alNuevo={() => alEditarPlato(null)}
          alCerrar={() => setEligiendo(null)}
        />
      )}
    </>
  )
}

// Una línea de un día: icono del momento, plato e iconos de sus etiquetas.
function Hueco({ momento, plato, alPulsar }) {
  if (!plato) {
    return (
      <button type="button" className="hueco hueco-vacio pulsable" onClick={alPulsar}>
        <Icono nombre={ICONO_MOMENTO[momento]} />
        <span className="hueco-nombre">Añadir {momento}</span>
      </button>
    )
  }
  const etiquetas = (plato.etiquetas ?? []).filter((k) => ETIQUETAS[k])
  return (
    <button
      type="button"
      className="hueco pulsable"
      onClick={alPulsar}
      aria-label={`${NOMBRE_MOMENTO[momento]}: ${plato.nombre}${etiquetas.length ? `. ${etiquetas.map((k) => ETIQUETAS[k].nombre).join(', ')}` : ''}`}
    >
      <Icono nombre={ICONO_MOMENTO[momento]} />
      <span className="hueco-nombre">{plato.nombre}</span>
      {etiquetas.length > 0 && (
        <span className="hueco-iconos">
          {etiquetas.map((k) => (
            <Icono key={k} nombre={ETIQUETAS[k].icono} clase={`ico-et g-${ETIQUETAS[k].grupo}`} />
          ))}
        </span>
      )}
    </button>
  )
}

// Hoja «Comida del lunes»: solo platos de ese momento (y los de «las dos»).
function HojaElegir({ dia, momento, platos, actual, alElegir, alNuevo, alCerrar }) {
  const [texto, setTexto] = useState('')
  const q = normalizar(texto)
  const delMomento = platos.filter((p) => p.tipo === momento || p.tipo === 'ambos').sort(porNombre)
  const visibles = q ? delMomento.filter((p) => normalizar(p.nombre).includes(q)) : delMomento
  const nombreDia = DIAS.find((d) => d.clave === dia).nombre.toLocaleLowerCase('es')
  const plural = momento === 'comida' ? 'comidas' : 'cenas'

  return (
    <Hoja
      titulo={`${NOMBRE_MOMENTO[momento]} del ${nombreDia}`}
      alCerrar={alCerrar}
      pie={actual ? (
        <button type="button" className="boton boton-sec pulsable" onClick={() => alElegir(null)}>
          <Icono nombre="delete" />
          Dejar vacío
        </button>
      ) : (
        <button type="button" className="boton boton-sec pulsable" onClick={alNuevo}>
          <Icono nombre="add" />
          Nuevo plato
        </button>
      )}
    >
      {delMomento.length > 0 && (
        <div className="hoja-fijo">
          <label className="buscar">
            <Icono nombre="search" />
            <input
              type="search"
              placeholder={`Buscar entre ${delMomento.length} ${plural}`}
              aria-label={`Buscar entre ${delMomento.length} ${plural}`}
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
            />
          </label>
        </div>
      )}
      <div>
        {visibles.map((p) => {
          const elegido = p.id === actual
          return (
            <button
              key={p.id}
              type="button"
              className={`fila fila-boton ${elegido ? 'fila-elegida' : ''}`}
              aria-pressed={elegido}
              onClick={() => alElegir(p.id)}
            >
              <span className="fila-txt">
                <span className="fila-nombre">{p.nombre}</span>
                {p.etiquetas?.length > 0 && (
                  <span className="chips">
                    {p.etiquetas.map((k) => <Etiqueta key={k} clave={k} />)}
                  </span>
                )}
              </span>
              {elegido && <Icono nombre="check" clase="fila-ok" />}
            </button>
          )
        })}
        {delMomento.length === 0 && (
          <p className="nota-texto hoja-texto">Aún no hay platos de {momento}. Crea uno nuevo.</p>
        )}
        {q && delMomento.length > 0 && visibles.length === 0 && (
          <p className="nota-texto hoja-texto">Ninguna {momento} con «{texto.trim()}».</p>
        )}
      </div>
    </Hoja>
  )
}
