import { Fragment, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import Cabecera from '../componentes/Cabecera.jsx'
import Etiqueta from '../componentes/Etiqueta.jsx'
import Hoja from '../componentes/Hoja.jsx'
import Icono from '../componentes/Icono.jsx'
import Raciones from '../componentes/Raciones.jsx'
import { colorDeMiembro, inicialDe } from '../componentes/miembros.js'
import { vibrar } from '../componentes/vibrar.js'
import {
  DIAS, ETIQUETAS, MOMENTOS, PLATOS_POR_HUECO, RACIONES_COMIDA, anadirAlCongelador, cadaUno, conModo, diaDeFecha, diaDeHoy,
  doblesDe, elementosDelHueco, escucharHogar, fechaCorta, escucharPlanes, escucharPlatos, fechaLocal, guardarAjustes,
  guardarHueco, guardarSemana, idDe, lunesDe, semanaDe, modoDe, normalizar, porNombre, quitarDelCongelador, sumarDias, useCongelador, useDatos,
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

export default function Semana({ alAbrirHogar, alEditarPlato, alAbrirCongelador }) {
  const planes = useDatos(escucharPlanes)
  const platos = useDatos(escucharPlatos)
  // Con dos semanas que se alternan: ver la siguiente en vez de esta.
  const [verSiguiente, setVerSiguiente] = useState(false)
  const dos = !!planes?.ajustes?.dosSemanas
  const viendoOtra = dos && verSiguiente
  const semanaVista = planes && (viendoOtra ? planes.siguiente : planes.actual)
  const plan = planes?.[semanaVista]
  const planHoy = planes?.[planes.actual]
  const hogar = useDatos(escucharHogar)
  const congelador = useCongelador()
  // { dia, momento } mientras se elige plato para un hueco.
  const [eligiendo, setEligiendo] = useState(null)
  const [compartiendo, setCompartiendo] = useState(false)
  // Plato doble al que se le está diciendo cuántas raciones van al congelador.
  const [cocinando, setCocinando] = useState(null)
  const [hoyEntra] = useState(() => !hoyYaSalio)
  useEffect(() => {
    hoyYaSalio = true
  }, [])

  const porId = new Map((platos ?? []).map((p) => [p.id, p]))
  // Elementos → [{ plato, modo, falta }] sin los platos que ya no existen.
  // `falta`: es del congelador y no queda.
  const deElementos = (lista, dia, momento) => lista
    .map((e) => ({ plato: porId.get(idDe(e)), modo: modoDe(e) }))
    .filter((x) => x.plato)
    .map((x) => ({
      ...x,
      falta: x.modo === 'congelador' && congelador?.asignado.get(`${dia}.${momento}.${x.plato.id}`) === null,
    }))
  // Todos los platos de un hueco.
  const elementosDe = (dia, momento) => deElementos(elementosDelHueco(plan?.[dia]?.[momento]), dia, momento)
  const platosDe = (dia, momento) => elementosDe(dia, momento).map((x) => x.plato)
  // Cena de cada uno: [{ uid, elementos }] de quien ha puesto plato ([] si
  // ninguno: «Cada uno la suya»); null si es de los dos.
  const porPersonaDe = (dia, momento) => {
    const cada = cadaUno(plan?.[dia]?.[momento])
    if (!cada) return null
    const miembros = hogar?.miembros ?? []
    const orden = [...miembros, ...Object.keys(cada).filter((uid) => !miembros.includes(uid))]
    return orden.map((uid) => ({ uid, elementos: deElementos(cada[uid] ?? [], dia, momento) }))
      .filter((p) => p.elementos.length)
  }
  const nombreDe = (uid) => hogar?.nombres?.[uid] ?? 'Sin nombre'
  // Texto de un hueco para compartir e imprimir.
  const textoDe = (dia, momento) => {
    const personas = porPersonaDe(dia, momento)
    if (!personas) return nombres(platosDe(dia, momento))
    if (!personas.length) return 'Cada uno la suya'
    return personas.map((p) => `${nombreDe(p.uid)}: ${nombres(p.elementos.map((x) => x.plato))}`).join(' · ')
  }
  const hoy = diaDeHoy()
  const fechaHoy = fechaLocal()
  const fechaAyer = sumarDias(fechaHoy, -1)
  // Platos dobles de hoy y, si no se marcó, de ayer: botón «Cocinado».
  const dobles = planHoy && congelador
    ? [...doblesDe(planHoy, congelador.congelados, fechaHoy),
      ...doblesDe(planes[semanaDe(fechaAyer, planes.ajustes)], congelador.congelados, fechaAyer).filter((d) => !d.hecho)]
      .filter((d) => porId.has(d.platoId))
    : []
  // Pulsar «Cocinado» pregunta cuántas raciones; pulsarlo hecho las quita.
  const cocinado = (d) => {
    if (d.hecho) {
      d.hechos.forEach((c) => quitarDelCongelador(c.id))
      return
    }
    setCocinando(d)
  }
  const congelar = (d, raciones) => {
    vibrar()
    for (let i = 0; i < raciones; i++) {
      anadirAlCongelador({
        platoId: d.platoId,
        nombre: porId.get(d.platoId).nombre,
        fecha: fechaHoy,
        origen: { fecha: d.fecha, dia: d.dia, momento: d.momento },
      })
    }
    setCocinando(null)
  }
  // Lo de mañana que sale del congelador (para sacarlo esta noche).
  const manana = diaDeFecha(sumarDias(fechaHoy, 1))
  const sacar = plan && congelador
    ? MOMENTOS.flatMap((m) => elementosDe(manana, m)).filter((x) => x.modo === 'congelador' && !x.falta)
    : []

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
    const vacia = DIAS.every((d) => MOMENTOS.every((m) =>
      !elementosDelHueco(plan[d.clave]?.[m]).length && !cadaUno(plan[d.clave]?.[m])))
    const nombreSemana = (s) => (s === 'semana' ? 'Semana 1' : 'Semana 2')
    // Activar: la semana de hoy sigue siendo la misma y la otra es la siguiente.
    const activarDos = () => {
      const lunes = lunesDe(fechaHoy)
      guardarAjustes({ dosSemanas: true, semana1Desde: planes.actual === 'semana' ? lunes : sumarDias(lunes, 7) })
      setVerSiguiente(true)
    }
    cuerpo = (
      <>
        {dos && (
          <div className="segm segm-dos segm-semana" role="group" aria-label="Qué semana ver">
            {[[false, 'Esta semana', planes.actual], [true, 'La siguiente', planes.siguiente]].map(([v, texto, s]) => (
              <button key={texto} type="button" className={verSiguiente === v ? 'segm-elegido' : ''}
                aria-pressed={verSiguiente === v} onClick={() => setVerSiguiente(v)}>
                {texto} · {s === 'semana' ? 1 : 2}
              </button>
            ))}
          </div>
        )}
        {viendoOtra && vacia && (
          <div className="vacio-blq">
            <Icono nombre="calendar_view_week" />
            <b>{nombreSemana(semanaVista)} vacía</b>
            <span>Empieza con una copia de esta semana y cambia lo que quieras, o rellénala desde cero.</span>
            <button type="button" className="boton pulsable" onClick={() => guardarSemana(semanaVista, planHoy)}>
              Copiar esta semana
            </button>
          </div>
        )}
        {!viendoOtra && <section className={`hoy ${hoyEntra ? 'hoy-entra' : ''}`} aria-label="Hoy">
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
                    {personas && personas.map(({ uid, elementos }) => (
                      <span key={uid} className="hoy-plato hoy-persona">
                        <Persona hogar={hogar} uid={uid} />
                        {elementos.map((x) => <NombreConForma key={x.plato.id} {...x} />)}
                      </span>
                    ))}
                    {!personas && (ps.length
                      ? elementosDe(hoy, m).map((x) => (
                        <span key={x.plato.id} className="hoy-plato"><NombreConForma {...x} /></span>
                      ))
                      : <span className="hoy-plato">Sin plato</span>)}
                    {ets.length > 0 && (
                      <span className="chips">
                        {ets.map((k) => <Etiqueta key={k} clave={k} />)}
                      </span>
                    )}
                  </span>
                </button>
                {dobles.filter((d) => d.fecha === fechaHoy && d.momento === m).map((d) => (
                  <BotonCocinado key={d.platoId} doble={d} alPulsar={() => cocinado(d)} />
                ))}
              </Fragment>
            )
          })}
          {dobles.filter((d) => d.fecha === fechaAyer).map((d) => (
            <div key={`${d.momento}-${d.platoId}`} className="hoy-ayer">
              <p>Ayer: <b>{porId.get(d.platoId).nombre}</b></p>
              <BotonCocinado doble={d} alPulsar={() => cocinado(d)} />
            </div>
          ))}
          {sacar.length > 0 && (
            <p className="hoy-sacar">
              <Icono nombre="ac_unit" />
              Mañana: {nombres(sacar.map((x) => x.plato))}, del congelador. Sacadlo esta noche.
            </p>
          )}
        </section>}

        <h2 className="seccion-t">{viendoOtra ? 'Toda la semana' : 'Resto de la semana'}</h2>
        <div className="tarjeta dias">
          {DIAS.filter((d) => viendoOtra || d.clave !== hoy).map((d) => (
            <div key={d.clave} className="fila-dia">
              <h3 className="fila-dia-nombre">{d.nombre}</h3>
              {MOMENTOS.map((m) => (
                <Hueco
                  key={m}
                  momento={m}
                  elementos={elementosDe(d.clave, m)}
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
          {dos
            ? `Se alternan dos semanas: esta es la ${nombreSemana(planes.actual)}.`
            : 'Se repite cada semana hasta que la cambies.'}
        </p>
        <div className="semana-opciones">
          {dos ? (
            <>
              <button type="button" className="enlace"
                onClick={() => guardarAjustes({ semana1Desde: sumarDias(planes.ajustes.semana1Desde, 7) })}>
                Esta es la {nombreSemana(planes.siguiente)}
              </button>
              <button type="button" className="enlace"
                onClick={() => { guardarAjustes({ dosSemanas: false, fija: planes.actual }); setVerSiguiente(false) }}>
                Volver a una semana
              </button>
            </>
          ) : (
            <button type="button" className="enlace" onClick={activarDos}>Alternar dos semanas</button>
          )}
        </div>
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
          <>
            <button
              type="button"
              className="icono-btn pulsable boton-congelador"
              onClick={alAbrirCongelador}
              aria-label={`Congelador: ${congelador?.congelados.length ?? 0}`}
            >
              <Icono nombre="ac_unit" />
              {congelador?.congelados.length > 0 && (
                <span className={`globo globo-frio ${congelador.faltan.length ? 'globo-falta' : ''}`}>
                  {congelador.congelados.length}
                </span>
              )}
            </button>
            <button
              type="button"
              className="icono-btn pulsable"
              onClick={() => setCompartiendo(true)}
              aria-label="Compartir o imprimir la semana"
            >
              <Icono nombre="share" />
            </button>
          </>
        )}
      />
      <main className="cuerpo">{cuerpo}</main>
      {compartiendo && (
        <HojaCompartir texto={textoSemana(textoDe)} alCerrar={() => setCompartiendo(false)} />
      )}
      {plan && platos && createPortal(<MenuImprimir textoDe={textoDe} />, document.body)}
      {cocinando && (
        <HojaCocinado plato={porId.get(cocinando.platoId)} alGuardar={(n) => congelar(cocinando, n)}
          alCerrar={() => setCocinando(null)} />
      )}
      {eligiendo && (
        <HojaElegir
          {...eligiendo}
          platos={platos}
          valor={plan?.[eligiendo.dia]?.[eligiendo.momento]}
          plan={plan}
          hogar={hogar}
          congelador={congelador}
          alGuardar={(valor) => {
            guardarHueco(eligiendo.dia, eligiendo.momento, valor, semanaVista)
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

// Nombre de un plato con su forma: copo si es del congelador (y «No queda»
// si no hay), «×2» si se cocina el doble.
function NombreConForma({ plato, modo, falta }) {
  return (
    <span className={`con-forma ${falta ? 'con-forma-falta' : ''}`}>
      {modo === 'congelador' && <Icono nombre="ac_unit" clase="icono-frio" />}
      <span className="con-forma-nombre">{plato.nombre}</span>
      {modo === 'doble' && <span className="ficha-doble" title="Doble: la mitad al congelador">×2</span>}
      {falta && (
        <span className="no-queda">
          <Icono nombre="error" />
          No queda
        </span>
      )}
    </span>
  )
}

// «Cocinado: la mitad al congelador»; pulsado, «La mitad está en el congelador» (otra vez, deshace).
function BotonCocinado({ doble, alPulsar }) {
  return (
    <button
      type="button"
      className={`boton-cocinado pulsable ${doble.hecho ? 'boton-cocinado-hecho' : ''}`}
      aria-pressed={!!doble.hecho}
      onClick={alPulsar}
    >
      <Icono nombre={doble.hecho ? 'check' : 'ac_unit'} />
      {doble.hecho
        ? `${doble.hechos.length} ${doble.hechos.length === 1 ? 'ración' : 'raciones'} en el congelador`
        : 'Cocinado: la mitad al congelador'}
    </button>
  )
}

// «Cocinado»: cuántas raciones (una por persona) van al congelador.
function HojaCocinado({ plato, alGuardar, alCerrar }) {
  const [n, setN] = useState(RACIONES_COMIDA)
  return (
    <Hoja
      titulo="¿Cuántas raciones al congelador?"
      alCerrar={alCerrar}
      pie={(
        <button type="button" className="boton pulsable" onClick={() => alGuardar(n)}>
          <Icono nombre="ac_unit" />
          Guardar {n} {n === 1 ? 'ración' : 'raciones'}
        </button>
      )}
    >
      <div className="fila-raciones hoja-texto">
        <span className="fila-nombre">{plato?.nombre}</span>
        <Raciones n={n} nombre={plato?.nombre ?? 'el plato'} min={1}
          alQuitar={() => setN((x) => x - 1)} alSumar={() => setN((x) => x + 1)} />
      </div>
      <p className="nota-texto hoja-texto">Una ración por persona: para los dos, {RACIONES_COMIDA}.</p>
    </Hoja>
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
// otro, sus platos (con su forma) y los iconos de sus etiquetas. En una comida
// o cena de cada uno, cada plato lleva la inicial de quien lo come.
function Hueco({ momento, elementos, personas, hogar, texto, alPulsar }) {
  const etiqueta = <span className="hueco-momento">{NOMBRE_MOMENTO[momento]}</span>
  const linea = (x, uid) => (
    <span key={`${uid ?? ''}-${x.plato.id}`} className={`hueco-linea ${x.falta ? 'hueco-falta' : ''}`}>
      {uid && <Persona hogar={hogar} uid={uid} />}
      {x.modo === 'congelador' && <Icono nombre="ac_unit" clase="icono-frio" />}
      <span className="hueco-nombre">{x.plato.nombre}</span>
      {x.modo === 'doble' && <span className="ficha-doble" title="Doble: la mitad al congelador">×2</span>}
      {x.falta
        ? (
          <span className="no-queda">
            <Icono nombre="error" />
            No queda
          </span>
        )
        : <IconosPlato plato={x.plato} />}
    </span>
  )
  if (personas) {
    return (
      <button type="button" className="hueco pulsable" onClick={alPulsar} aria-label={`${NOMBRE_MOMENTO[momento]}: ${texto}`}>
        {etiqueta}
        {personas.length === 0 && (
          <span className="hueco-linea">
            <span className="hueco-nombre hueco-libre">Cada uno la suya</span>
          </span>
        )}
        {personas.flatMap(({ uid, elementos: suyos }) => suyos.map((x) => linea(x, uid)))}
      </button>
    )
  }
  if (!elementos.length) {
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
      {elementos.map((x) => linea(x))}
    </button>
  )
}

// Hoja «Comida del lunes»: arriba lo que hay en el congelador (no va a la
// compra) y debajo el recetario para cocinar (solo platos de ese momento y
// los de «las dos»). Juntos: se marcan uno o dos (el primero es el
// entrante); cada plato para cocinar se hace «Solo este día» o «Doble». En
// la comida y en la cena se puede elegir «Cada uno la suya»: un plato por
// persona, o ninguno (p. ej. raciones sueltas del congelador).
function HojaElegir({ dia, momento, platos, valor, plan, hogar, congelador, alGuardar, alNuevo, alCerrar }) {
  const cadaAntes = cadaUno(valor)
  const miembros = hogar?.miembros ?? []
  const [texto, setTexto] = useState('')
  const [modo, setModo] = useState(cadaAntes ? 'cada' : 'juntos')
  const [elegidos, setElegidos] = useState(() => (cadaAntes ? [] : elementosDelHueco(valor)))
  const [cada, setCada] = useState(() => ({ ...(cadaAntes ?? {}) }))
  const [quien, setQuien] = useState(miembros[0] ?? null)
  const quienActivo = quien ?? miembros[0] ?? null
  const q = normalizar(texto)
  const delMomento = platos.filter((p) => p.tipo === momento || p.tipo === 'ambos').sort(porNombre)
  const visibles = q ? delMomento.filter((p) => normalizar(p.nombre).includes(q)) : delMomento
  const nombreDia = DIAS.find((d) => d.clave === dia).nombre.toLocaleLowerCase('es')
  const plural = momento === 'comida' ? 'comidas' : 'cenas'
  const hayAlgo = elementosDelHueco(valor).length > 0 || !!cadaAntes
  const nombreDe = (uid) => hogar?.nombres?.[uid] ?? 'Sin nombre'
  const porId = new Map(platos.map((p) => [p.id, p]))
  // Días en que ya se cocina cada plato (otros huecos; lo del congelador no
  // cuenta como repetir): «Ya está el lun, mié».
  const yaEsta = new Map()
  for (const d of DIAS) {
    for (const m of MOMENTOS) {
      if (d.clave === dia && m === momento) continue
      for (const e of elementosDelHueco(plan?.[d.clave]?.[m])) {
        if (modoDe(e) === 'congelador') continue
        const corto = d.nombre.slice(0, 3).toLocaleLowerCase('es')
        const dias = yaEsta.get(idDe(e)) ?? []
        if (!dias.includes(corto)) dias.push(corto)
        yaEsta.set(idDe(e), dias)
      }
    }
  }

  // Lo que hay en el congelador, por plato: cuántos y desde cuándo. No
  // cuentan los ya repartidos a otras comidas.
  const libres = new Map()
  for (const c of congelador?.congelados ?? []) {
    const para = congelador.para.get(c.id)
    if (!c.platoId || !porId.has(c.platoId) || (para && !(para.dia === dia && para.momento === momento))) continue
    const antes = libres.get(c.platoId)
    if (!antes) libres.set(c.platoId, { platoId: c.platoId, n: 1, fecha: c.fecha })
    else libres.set(c.platoId, { ...antes, n: antes.n + 1, fecha: c.fecha < antes.fecha ? c.fecha : antes.fecha })
  }
  const enCongelador = [...libres.values()]
    .filter((x) => !q || normalizar(porId.get(x.platoId).nombre).includes(q))
    .sort((a, b) => a.fecha.localeCompare(b.fecha))

  // Elementos de la persona activa o de los dos.
  const actuales = modo === 'cada' ? (cada[quienActivo] ?? []) : elegidos
  const elementoDe = (platoId) => actuales.find((e) => idDe(e) === platoId)
  const posicion = (platoId) => actuales.findIndex((e) => idDe(e) === platoId)

  // Tocar uno marcado (de la misma forma) lo quita; si no, lo pone con esa
  // forma. Con dos ya marcados, el nuevo sustituye al segundo. Cada uno: un
  // plato por persona.
  const alternar = (platoId, forma) => {
    const nuevo = conModo(platoId, forma)
    const cambiar = (antes) => {
      const i = antes.findIndex((e) => idDe(e) === platoId)
      const mismoTipo = i >= 0 && (modoDe(antes[i]) === 'congelador') === (forma === 'congelador')
      if (mismoTipo) return antes.filter((_, k) => k !== i)
      if (i >= 0) return antes.map((e, k) => (k === i ? nuevo : e))
      if (modo === 'cada') return [nuevo]
      return [...antes.slice(0, PLATOS_POR_HUECO - 1), nuevo]
    }
    if (modo === 'cada') {
      if (!quienActivo) return
      setCada((c) => ({ ...c, [quienActivo]: cambiar(c[quienActivo] ?? []) }))
    } else {
      setElegidos(cambiar)
    }
  }
  // «Solo este día» o «Doble» de un plato para cocinar ya marcado.
  const cambiarForma = (platoId, forma) => {
    const cambiar = (antes) => antes.map((e) => (idDe(e) === platoId ? conModo(platoId, forma) : e))
    if (modo === 'cada') setCada((c) => ({ ...c, [quienActivo]: cambiar(c[quienActivo] ?? []) }))
    else setElegidos(cambiar)
  }

  function hecho() {
    vibrar()
    if (modo === 'juntos') {
      alGuardar(elegidos)
      return
    }
    alGuardar({ cada: Object.fromEntries(Object.entries(cada).filter(([, lista]) => lista?.length)) })
  }

  const marca = (platoId, delCongelador) => {
    const e = elementoDe(platoId)
    if (!e || (modoDe(e) === 'congelador') !== delCongelador) return null
    if (modo === 'cada') return <Icono nombre="check" clase="marca-elegida" />
    return <span className="num-plato" aria-hidden="true">{posicion(platoId) + 1}</span>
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
        <div className="segm segm-dos segm-hoja" role="group" aria-label={`De quién es la ${momento}`}>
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
        {modo === 'cada' && miembros.length > 0 && (
          <div className="quien-sel" role="group" aria-label="De quién es el plato">
            {miembros.map((uid) => {
              const suyo = porId.get(idDe(cada[uid]?.[0]))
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
        {enCongelador.length > 0 && (
          <>
            <h3 className="hoja-seccion">
              <Icono nombre="ac_unit" clase="icono-frio" />
              En el congelador
            </h3>
            {enCongelador.map((x) => {
              const p = porId.get(x.platoId)
              const elegido = !!marca(x.platoId, true)
              return (
                <button
                  key={x.platoId}
                  type="button"
                  className={`fila fila-boton ${elegido ? 'fila-elegida' : ''}`}
                  aria-pressed={elegido}
                  onClick={() => alternar(x.platoId, 'congelador')}
                >
                  <span className="fila-txt">
                    <span className="fila-nombre">{p.nombre}</span>
                    <span className="fila-sec">
                      {x.n} {x.n === 1 ? 'ración' : 'raciones'} · Del {fechaCorta(x.fecha)} · <b className="texto-frio">No va a la compra</b>
                    </span>
                  </span>
                  {marca(x.platoId, true)}
                </button>
              )
            })}
            <h3 className="hoja-seccion">Para cocinar</h3>
          </>
        )}
        {visibles.map((p) => {
          const e = elementoDe(p.id)
          const elegido = !!marca(p.id, false)
          return (
            <Fragment key={p.id}>
              <button
                type="button"
                className={`fila fila-boton ${elegido ? 'fila-elegida' : ''}`}
                aria-pressed={elegido}
                onClick={() => alternar(p.id, p.dosDias ? 'doble' : 'solo')}
              >
                <span className="fila-txt">
                  <span className="fila-nombre">{p.nombre}</span>
                  {p.etiquetas?.length > 0 && (
                    <span className="chips">
                      {p.etiquetas.map((k) => <Etiqueta key={k} clave={k} />)}
                    </span>
                  )}
                  {yaEsta.has(p.id) && (
                    <span className="fila-sec ya-en-semana">Ya está el {yaEsta.get(p.id).join(', ')}</span>
                  )}
                </span>
                {marca(p.id, false)}
              </button>
              {elegido && (
                <div className="forma-cocinar">
                  <div className="segm segm-dos" role="group" aria-label={`Cómo se cocina ${p.nombre}`}>
                    {[['solo', 'Solo este día'], ['doble', 'Doble: mitad al congelador']].map(([f, nombre]) => (
                      <button
                        key={f}
                        type="button"
                        className={modoDe(e) === f ? 'segm-elegido' : ''}
                        aria-pressed={modoDe(e) === f}
                        onClick={() => cambiarForma(p.id, f)}
                      >
                        {nombre}
                      </button>
                    ))}
                  </div>
                  <p>
                    {modoDe(e) === 'doble'
                      ? 'Se cocina para dos días; en «Hoy» sale «Cocinado: la mitad al congelador».'
                      : 'Se cocina solo para este día.'}
                  </p>
                </div>
              )}
            </Fragment>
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
