import { Fragment, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import Cabecera from '../componentes/Cabecera.jsx'
import Etiqueta from '../componentes/Etiqueta.jsx'
import Hoja from '../componentes/Hoja.jsx'
import Icono from '../componentes/Icono.jsx'
import { colorDeMiembro, inicialDe } from '../componentes/miembros.js'
import { vibrar } from '../componentes/vibrar.js'
import {
  DIAS, ETIQUETAS, MOMENTOS, PLATOS_POR_HUECO, cadaUno, diaDeHoy, escucharHogar, escucharPlan,
  escucharPlatos, guardarHueco, idsDelHueco, normalizar, porNombre, useDatos,
} from '../datos/index.js'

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
  const hogar = useDatos(escucharHogar)
  // { dia, momento } mientras se elige plato para un hueco.
  const [eligiendo, setEligiendo] = useState(null)
  const [compartiendo, setCompartiendo] = useState(false)
  const [hoyEntra] = useState(() => !hoyYaSalio)
  useEffect(() => {
    hoyYaSalio = true
  }, [])

  const porId = new Map((platos ?? []).map((p) => [p.id, p]))
  const deIds = (ids) => ids.map((id) => porId.get(id)).filter(Boolean)
  // Todos los platos de un hueco, sin los que ya no existen.
  const platosDe = (dia, momento) => deIds(idsDelHueco(plan?.[dia]?.[momento]))
  // Cena de cada uno: [{ uid, platos }] de quien ha puesto plato ([] si
  // ninguno: «Cada uno la suya»); null si es de los dos.
  const porPersonaDe = (dia, momento) => {
    const cada = cadaUno(plan?.[dia]?.[momento])
    if (!cada) return null
    const miembros = hogar?.miembros ?? []
    const orden = [...miembros, ...Object.keys(cada).filter((uid) => !miembros.includes(uid))]
    return orden.map((uid) => ({ uid, platos: deIds(cada[uid] ?? []) })).filter((p) => p.platos.length)
  }
  const nombreDe = (uid) => hogar?.nombres?.[uid] ?? 'Sin nombre'
  // Texto de un hueco para compartir e imprimir.
  const textoDe = (dia, momento) => {
    const personas = porPersonaDe(dia, momento)
    if (!personas) return nombres(platosDe(dia, momento))
    if (!personas.length) return 'Cada uno la suya'
    return personas.map((p) => `${nombreDe(p.uid)}: ${nombres(p.platos)}`).join(' · ')
  }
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
                  <div className="silueta silueta-momento" />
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
            const personas = porPersonaDe(hoy, m)
            const ets = etiquetasDe(ps)
            return (
              <Fragment key={m}>
                {i > 0 && <hr className="hoy-linea" />}
                <button
                  type="button"
                  className="hoy-hueco pulsable"
                  onClick={() => elegir(hoy, m)}
                  aria-label={`${NOMBRE_MOMENTO[m]}: ${textoDe(hoy, m)}`}
                >
                  <span className="hoy-txt">
                    <span className="hoy-momento">{NOMBRE_MOMENTO[m]}</span>
                    {personas && !personas.length && <span className="hoy-plato hoy-libre">Cada uno la suya</span>}
                    {personas && personas.map(({ uid, platos: suyos }) => (
                      <span key={uid} className="hoy-plato hoy-persona">
                        <Persona hogar={hogar} uid={uid} />
                        {nombres(suyos)}
                      </span>
                    ))}
                    {!personas && (ps.length
                      ? ps.map((p) => <span key={p.id} className="hoy-plato">{p.nombre}</span>)
                      : <span className="hoy-plato">Sin plato</span>)}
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
                <Hueco
                  key={m}
                  momento={m}
                  platos={platosDe(d.clave, m)}
                  personas={porPersonaDe(d.clave, m)}
                  hogar={hogar}
                  texto={textoDe(d.clave, m)}
                  alPulsar={() => elegir(d.clave, m)}
                />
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
        <HojaCompartir texto={textoSemana(textoDe)} alCerrar={() => setCompartiendo(false)} />
      )}
      {plan && platos && createPortal(<MenuImprimir textoDe={textoDe} />, document.body)}
      {eligiendo && (
        <HojaElegir
          {...eligiendo}
          platos={platos}
          valor={plan?.[eligiendo.dia]?.[eligiendo.momento]}
          hogar={hogar}
          alGuardar={(valor) => {
            guardarHueco(eligiendo.dia, eligiendo.momento, valor)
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

// Inicial de un miembro en su círculo de color.
function Persona({ hogar, uid }) {
  return (
    <span className={`avatar avatar-quien ${colorDeMiembro(hogar, uid)}`} aria-hidden="true">
      {inicialDe(hogar, uid)}
    </span>
  )
}

// Menú en texto para mandarlo por WhatsApp (con *negrita* de WhatsApp).
function textoSemana(textoDe) {
  const dias = DIAS.map(({ clave, nombre }) => [
    `*${nombre}*`,
    `Comida: ${textoDe(clave, 'comida')}`,
    `Cena: ${textoDe(clave, 'cena')}`,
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
function MenuImprimir({ textoDe }) {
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
              <td>{textoDe(clave, 'comida')}</td>
              <td>{textoDe(clave, 'cena')}</td>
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

// Iconos de las etiquetas de un plato, en círculo.
function IconosPlato({ plato }) {
  const ets = etiquetasDe([plato])
  if (!ets.length) return null
  return (
    <span className="hueco-iconos">
      {ets.map((k) => (
        <Icono key={k} nombre={ETIQUETAS[k].icono} clase={`ico-et g-${ETIQUETAS[k].grupo}`} />
      ))}
    </span>
  )
}

// Un momento de un día: «Comida» o «Cena» a la izquierda y, uno debajo de
// otro, sus platos con los iconos de sus etiquetas. En una cena de cada uno,
// cada plato lleva la inicial de quien lo come.
function Hueco({ momento, platos, personas, hogar, texto, alPulsar }) {
  const etiqueta = <span className="hueco-momento">{NOMBRE_MOMENTO[momento]}</span>
  if (personas) {
    return (
      <button type="button" className="hueco pulsable" onClick={alPulsar} aria-label={`${NOMBRE_MOMENTO[momento]}: ${texto}`}>
        {etiqueta}
        {personas.length === 0 && (
          <span className="hueco-linea">
            <span className="hueco-nombre hueco-libre">Cada uno la suya</span>
          </span>
        )}
        {personas.flatMap(({ uid, platos: suyos }) => suyos.map((p) => (
          <span key={`${uid}-${p.id}`} className="hueco-linea">
            <Persona hogar={hogar} uid={uid} />
            <span className="hueco-nombre">{p.nombre}</span>
            <IconosPlato plato={p} />
          </span>
        )))}
      </button>
    )
  }
  if (!platos.length) {
    return (
      <button type="button" className="hueco hueco-vacio pulsable" onClick={alPulsar}>
        {etiqueta}
        <span className="hueco-linea">
          <span className="hueco-nombre">Añadir {momento}</span>
        </span>
      </button>
    )
  }
  return (
    <button type="button" className="hueco pulsable" onClick={alPulsar} aria-label={`${NOMBRE_MOMENTO[momento]}: ${texto}`}>
      {etiqueta}
      {platos.map((p) => (
        <span key={p.id} className="hueco-linea">
          <span className="hueco-nombre">{p.nombre}</span>
          <IconosPlato plato={p} />
        </span>
      ))}
    </button>
  )
}

// Hoja «Comida del lunes»: solo platos de ese momento (y los de «las dos»).
// Juntos: se marcan uno o dos (el primero es el entrante). En la cena se
// puede elegir «Cada uno la suya»: un plato por persona, o ninguno.
function HojaElegir({ dia, momento, platos, valor, hogar, alGuardar, alNuevo, alCerrar }) {
  const cadaAntes = cadaUno(valor)
  const miembros = hogar?.miembros ?? []
  const [texto, setTexto] = useState('')
  const [modo, setModo] = useState(cadaAntes ? 'cada' : 'juntos')
  const [elegidos, setElegidos] = useState(() => (cadaAntes ? [] : idsDelHueco(valor)))
  const [cada, setCada] = useState(() => ({ ...(cadaAntes ?? {}) }))
  const [quien, setQuien] = useState(miembros[0] ?? null)
  const quienActivo = quien ?? miembros[0] ?? null
  const q = normalizar(texto)
  const delMomento = platos.filter((p) => p.tipo === momento || p.tipo === 'ambos').sort(porNombre)
  const visibles = q ? delMomento.filter((p) => normalizar(p.nombre).includes(q)) : delMomento
  const nombreDia = DIAS.find((d) => d.clave === dia).nombre.toLocaleLowerCase('es')
  const plural = momento === 'comida' ? 'comidas' : 'cenas'
  const hayAlgo = idsDelHueco(valor).length > 0 || !!cadaAntes
  const nombreDe = (uid) => hogar?.nombres?.[uid] ?? 'Sin nombre'
  const porId = new Map(platos.map((p) => [p.id, p]))

  // Juntos: tocar uno marcado lo quita; con dos ya marcados, el nuevo sustituye al segundo.
  // Cada uno: el plato es de la persona elegida arriba (tocarlo otra vez lo quita).
  const alternar = (id) => {
    if (modo === 'cada') {
      if (!quienActivo) return
      setCada((c) => ({ ...c, [quienActivo]: c[quienActivo]?.[0] === id ? [] : [id] }))
      return
    }
    setElegidos((antes) => {
      if (antes.includes(id)) return antes.filter((x) => x !== id)
      return [...antes.slice(0, PLATOS_POR_HUECO - 1), id]
    })
  }

  function hecho() {
    vibrar()
    if (modo === 'juntos') {
      alGuardar(elegidos)
      return
    }
    alGuardar({ cada: Object.fromEntries(Object.entries(cada).filter(([, ids]) => ids?.length)) })
  }

  return (
    <Hoja
      titulo={`${NOMBRE_MOMENTO[momento]} del ${nombreDia}`}
      alCerrar={alCerrar}
      pie={(
        <div className="pie-dos">
          {hayAlgo ? (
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
          <button type="button" className="boton pulsable" onClick={hecho}>
            <Icono nombre="check" />
            Hecho
          </button>
        </div>
      )}
    >
      <div className="hoja-fijo">
        {momento === 'cena' && (
          <div className="segm segm-dos segm-hoja" role="group" aria-label="De quién es la cena">
            {[['juntos', 'Juntos'], ['cada', 'Cada uno la suya']].map(([m, nombre]) => (
              <button
                key={m}
                type="button"
                className={modo === m ? 'segm-elegido' : ''}
                aria-pressed={modo === m}
                onClick={() => setModo(m)}
              >
                {nombre}
              </button>
            ))}
          </div>
        )}
        {modo === 'cada' && miembros.length > 0 && (
          <div className="quien-sel" role="group" aria-label="De quién es el plato">
            {miembros.map((uid) => {
              const suyo = porId.get(cada[uid]?.[0])
              return (
                <button
                  key={uid}
                  type="button"
                  className={`quien pulsable ${quienActivo === uid ? 'quien-elegido' : ''}`}
                  aria-pressed={quienActivo === uid}
                  onClick={() => setQuien(uid)}
                >
                  <Persona hogar={hogar} uid={uid} />
                  <span className="quien-txt">
                    <b>{nombreDe(uid)}</b>
                    <small>{suyo ? suyo.nombre : 'Sin plato'}</small>
                  </span>
                </button>
              )
            })}
          </div>
        )}
        {delMomento.length > 0 && (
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
        )}
        <p className="hoja-ayuda">
          {modo === 'juntos' && 'Toca uno o dos platos. El primero sale arriba.'}
          {modo === 'cada' && miembros.length > 0
            && `Toca el plato de ${nombreDe(quienActivo)}. No hace falta: sin platos pone «Cada uno la suya».`}
          {modo === 'cada' && miembros.length === 0
            && 'No se pudo cargar quién está en el hogar: se guardará «Cada uno la suya».'}
        </p>
      </div>
      <div>
        {visibles.map((p) => {
          const pos = elegidos.indexOf(p.id)
          const deQuien = miembros.filter((uid) => cada[uid]?.includes(p.id))
          const marcado = modo === 'juntos' ? pos >= 0 : deQuien.includes(quienActivo)
          return (
            <button
              key={p.id}
              type="button"
              className={`fila fila-boton ${marcado ? 'fila-elegida' : ''}`}
              aria-pressed={marcado}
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
              {modo === 'juntos' && pos >= 0 && <span className="num-plato" aria-hidden="true">{pos + 1}</span>}
              {modo === 'cada' && deQuien.map((uid) => <Persona key={uid} hogar={hogar} uid={uid} />)}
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
