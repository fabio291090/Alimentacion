import { Fragment, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import Cabecera from '../componentes/Cabecera.jsx'
import Etiqueta from '../componentes/Etiqueta.jsx'
import Hoja from '../componentes/Hoja.jsx'
import Icono from '../componentes/Icono.jsx'
import { vibrar } from '../componentes/vibrar.js'
import {
  DIAS, ETIQUETAS, MOMENTOS, PLATOS_POR_HUECO, diaDeHoy, escucharPlan, escucharPlatos, guardarHueco,
  idsDelHueco, normalizar, porNombre, useDatos,
} from '../datos/index.js'

const ICONO_MOMENTO = { comida: 'light_mode', cena: 'bedtime' }
const NOMBRE_MOMENTO = { comida: 'Comida', cena: 'Cena' }

// «Hoy» aparece suave solo la primera vez que se abre Semana en esta sesión,
// no cada vez que se vuelve a la pestaña.
let hoyYaSalio = false

// «Jueves, 4 de diciembre»
function fechaDeHoy() {
  const t = new Date().toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' })
  return t.charAt(0).toLocaleUpperCase('es') + t.slice(1)
}

export default function Semana({ alAbrirHogar, alEditarPlato }) {
  const plan = useDatos(escucharPlan)
  const platos = useDatos(escucharPlatos)
  // { dia, momento } mientras se elige plato para un hueco.
  const [eligiendo, setEligiendo] = useState(null)
  const [compartiendo, setCompartiendo] = useState(false)
  const [hoyEntra] = useState(() => !hoyYaSalio)
  useEffect(() => {
    hoyYaSalio = true
  }, [])

  const porId = new Map((platos ?? []).map((p) => [p.id, p]))
  // Platos de un hueco (0 a 2), sin los que ya no existen.
  const platosDe = (dia, momento) =>
    idsDelHueco(plan?.[dia]?.[momento]).map((id) => porId.get(id)).filter(Boolean)
  const hoy = diaDeHoy()

  let cuerpo
  if (plan === undefined || platos === undefined) {
    cuerpo = (
      <>
        <div className="hoy silueta-hoy" aria-busy="true">
          <div className="silueta silueta-linea-peq" />
          <div className="silueta silueta-plato" />
          <div className="silueta silueta-plato silueta-corta" />
          <div className="silueta silueta-plato" />
        </div>
        <h2 className="seccion-t">Resto de la semana</h2>
        <div className="tarjeta" aria-busy="true">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="fila-dia">
              <div className="silueta silueta-linea-peq silueta-dia" />
              {[0, 1].map((j) => (
                <div key={j} className="silueta-hueco">
                  <div className="silueta silueta-circulo-peq" />
                  <div className="silueta silueta-linea" />
                  <div className="silueta silueta-circulo" />
                </div>
              ))}
            </div>
          ))}
        </div>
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
        <section className={`hoy ${hoyEntra ? 'hoy-entra' : ''}`} aria-label="Hoy">
          <p className="hoy-dia">Hoy</p>
          {MOMENTOS.map((m, i) => {
            const ps = platosDe(hoy, m)
            const ets = etiquetasDe(ps)
            return (
              <Fragment key={m}>
              {i > 0 && <hr className="hoy-linea" />}
              <button
                type="button"
                className="hoy-hueco pulsable"
                onClick={() => elegir(hoy, m)}
                aria-label={describir(m, ps)}
              >
                <Icono nombre={ICONO_MOMENTO[m]} />
                <span className="hoy-txt">
                  <span className="hoy-momento">{NOMBRE_MOMENTO[m]}</span>
                  {ps.length
                    ? ps.map((p) => <span key={p.id} className="hoy-plato">{p.nombre}</span>)
                    : <span className="hoy-plato">Sin plato</span>}
                  {ets.length > 0 && (
                    <span className="chips">
                      {ets.map((k) => <Etiqueta key={k} clave={k} />)}
                    </span>
                  )}
                </span>
              </button>
              </Fragment>
            )
          })}
        </section>

        <h2 className="seccion-t">Resto de la semana</h2>
        <div className="tarjeta dias">
          {DIAS.filter((d) => d.clave !== hoy).map((d) => (
            <div key={d.clave} className="fila-dia">
              <h3 className="fila-dia-nombre">{d.nombre}</h3>
              {MOMENTOS.map((m) => (
                <Hueco key={m} momento={m} platos={platosDe(d.clave, m)} alPulsar={() => elegir(d.clave, m)} />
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
      <Cabecera
        alAbrirHogar={alAbrirHogar}
        antetitulo={fechaDeHoy()}
        titulo="Semana"
        accion={plan && platos?.length > 0 && (
          <button
            type="button"
            className="icono-btn pulsable"
            onClick={() => setCompartiendo(true)}
            aria-label="Compartir o imprimir la semana"
          >
            <Icono nombre="share" />
          </button>
        )}
      />
      <main className="cuerpo">{cuerpo}</main>
      {compartiendo && (
        <HojaCompartir texto={textoSemana(platosDe)} alCerrar={() => setCompartiendo(false)} />
      )}
      {plan && platos && createPortal(<MenuImprimir platosDe={platosDe} />, document.body)}
      {eligiendo && (
        <HojaElegir
          {...eligiendo}
          platos={platos}
          actuales={platosDe(eligiendo.dia, eligiendo.momento).map((p) => p.id)}
          alGuardar={(ids) => {
            guardarHueco(eligiendo.dia, eligiendo.momento, ids)
            setEligiendo(null)
          }}
          alNuevo={() => alEditarPlato(null)}
          alCerrar={() => setEligiendo(null)}
        />
      )}
    </>
  )
}

const SALTO = String.fromCharCode(10)
const nombres = (ps) => (ps.length ? ps.map((p) => p.nombre).join(' y ') : '—')

// Menú en texto para mandarlo por WhatsApp (con *negrita* de WhatsApp).
function textoSemana(platosDe) {
  const dias = DIAS.map(({ clave, nombre }) => [
    `*${nombre}*`,
    `☀️ ${nombres(platosDe(clave, 'comida'))}`,
    `🌙 ${nombres(platosDe(clave, 'cena'))}`,
  ].join(SALTO))
  return ['*Menú de la semana*', ...dias].join(SALTO + SALTO)
}

// Hoja «Compartir la semana»: WhatsApp, otras apps o imprimir.
function HojaCompartir({ texto, alCerrar }) {
  const otras = typeof navigator.share === 'function'
  return (
    <Hoja
      titulo="Compartir la semana"
      alCerrar={alCerrar}
      pie={(
        <>
          <a
            className="boton pulsable"
            href={`https://wa.me/?text=${encodeURIComponent(texto)}`}
            target="_blank"
            rel="noreferrer"
            onClick={alCerrar}
          >
            <Icono nombre="share" />
            Enviar por WhatsApp
          </a>
          <div className="pie-dos">
            <button type="button" className="boton boton-sec pulsable" onClick={() => window.print()}>
              <Icono nombre="print" />
              Imprimir
            </button>
            {otras && (
              <button
                type="button"
                className="boton boton-sec pulsable"
                onClick={() => navigator.share({ text: texto }).catch(() => {})}
              >
                <Icono nombre="more_vert" />
                Otras apps
              </button>
            )}
          </div>
        </>
      )}
    >
      <pre className="texto-compartir">{texto.replaceAll('*', '')}</pre>
    </Hoja>
  )
}

// Solo se ve al imprimir: tabla de días con comida y cena.
function MenuImprimir({ platosDe }) {
  return (
    <section className="imprimir" aria-hidden="true">
      <h1>Menú de la semana</h1>
      <table>
        <thead>
          <tr>
            <th />
            <th>Comida</th>
            <th>Cena</th>
          </tr>
        </thead>
        <tbody>
          {DIAS.map(({ clave, nombre }) => (
            <tr key={clave}>
              <th>{nombre}</th>
              <td>{nombres(platosDe(clave, 'comida'))}</td>
              <td>{nombres(platosDe(clave, 'cena'))}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}

// Etiquetas de uno o dos platos, sin repetir y solo las que existen.
function etiquetasDe(platos) {
  return [...new Set(platos.flatMap((p) => p.etiquetas ?? []))].filter((k) => ETIQUETAS[k])
}

// Texto para lectores de pantalla: «Comida: Crema de calabacín (Verdura) y Merluza…».
function describir(momento, platos) {
  if (!platos.length) return `${NOMBRE_MOMENTO[momento]}: sin plato`
  const uno = (p) => {
    const ets = etiquetasDe([p]).map((k) => ETIQUETAS[k].nombre)
    return ets.length ? `${p.nombre} (${ets.join(', ')})` : p.nombre
  }
  return `${NOMBRE_MOMENTO[momento]}: ${platos.map(uno).join(' y ')}`
}

// Un momento de un día: icono y, uno debajo de otro, sus platos con los
// iconos de sus etiquetas.
function Hueco({ momento, platos, alPulsar }) {
  if (!platos.length) {
    return (
      <button type="button" className="hueco hueco-vacio pulsable" onClick={alPulsar}>
        <Icono nombre={ICONO_MOMENTO[momento]} />
        <span className="hueco-linea">
          <span className="hueco-nombre">Añadir {momento}</span>
        </span>
      </button>
    )
  }
  return (
    <button type="button" className="hueco pulsable" onClick={alPulsar} aria-label={describir(momento, platos)}>
      <Icono nombre={ICONO_MOMENTO[momento]} />
      {platos.map((p) => {
        const ets = etiquetasDe([p])
        return (
          <span key={p.id} className="hueco-linea">
            <span className="hueco-nombre">{p.nombre}</span>
            {ets.length > 0 && (
              <span className="hueco-iconos">
                {ets.map((k) => (
                  <Icono key={k} nombre={ETIQUETAS[k].icono} clase={`ico-et g-${ETIQUETAS[k].grupo}`} />
                ))}
              </span>
            )}
          </span>
        )
      })}
    </button>
  )
}

// Hoja «Comida del lunes»: solo platos de ese momento (y los de «las dos»).
// Se marcan uno o dos (el primero es el entrante) y se guarda con «Hecho».
function HojaElegir({ dia, momento, platos, actuales, alGuardar, alNuevo, alCerrar }) {
  const [texto, setTexto] = useState('')
  const [elegidos, setElegidos] = useState(actuales)
  const q = normalizar(texto)
  const delMomento = platos.filter((p) => p.tipo === momento || p.tipo === 'ambos').sort(porNombre)
  const visibles = q ? delMomento.filter((p) => normalizar(p.nombre).includes(q)) : delMomento
  const nombreDia = DIAS.find((d) => d.clave === dia).nombre.toLocaleLowerCase('es')
  const plural = momento === 'comida' ? 'comidas' : 'cenas'

  // Tocar uno marcado lo quita; con dos ya marcados, el nuevo sustituye al segundo.
  const alternar = (id) => setElegidos((antes) => {
    if (antes.includes(id)) return antes.filter((x) => x !== id)
    return [...antes.slice(0, PLATOS_POR_HUECO - 1), id]
  })

  return (
    <Hoja
      titulo={`${NOMBRE_MOMENTO[momento]} del ${nombreDia}`}
      alCerrar={alCerrar}
      pie={(
        <div className="pie-dos">
          {actuales.length ? (
            <button type="button" className="boton boton-sec pulsable" onClick={() => alGuardar([])}>
              <Icono nombre="delete" />
              Vaciar
            </button>
          ) : (
            <button type="button" className="boton boton-sec pulsable" onClick={alNuevo}>
              <Icono nombre="add" />
              Nuevo plato
            </button>
          )}
          <button
            type="button"
            className="boton pulsable"
            onClick={() => {
              vibrar()
              alGuardar(elegidos)
            }}
          >
            <Icono nombre="check" />
            Hecho
          </button>
        </div>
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
          <p className="hoja-ayuda">Toca uno o dos platos. El primero sale arriba.</p>
        </div>
      )}
      <div>
        {visibles.map((p) => {
          const pos = elegidos.indexOf(p.id)
          return (
            <button
              key={p.id}
              type="button"
              className={`fila fila-boton ${pos >= 0 ? 'fila-elegida' : ''}`}
              aria-pressed={pos >= 0}
              onClick={() => alternar(p.id)}
            >
              <span className="fila-txt">
                <span className="fila-nombre">{p.nombre}</span>
                {p.etiquetas?.length > 0 && (
                  <span className="chips">
                    {p.etiquetas.map((k) => <Etiqueta key={k} clave={k} />)}
                  </span>
                )}
              </span>
              {pos >= 0 && <span className="num-plato" aria-hidden="true">{pos + 1}</span>}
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
