import { useEffect, useState } from 'react'
import Cabecera from '../componentes/Cabecera.jsx'
import Hoja from '../componentes/Hoja.jsx'
import Icono from '../componentes/Icono.jsx'
import { colorDeMiembro, inicialDe } from '../componentes/miembros.js'
import useContar from '../componentes/useContar.js'
import usePantallaEncendida, { PUEDE_ENCENDIDA } from '../componentes/usePantallaEncendida.js'
import { vibrar } from '../componentes/vibrar.js'
import {
  aprenderSeccion, apuntarExtra, capitalizar, escucharAlexa, escucharHogar, escucharPlanes, escucharRecientes, escucharSecciones, leerLista,
  leerTextoDeImagen, lineasDeCaptura, tomarImagenCompartida, escucharIngredientes, marcar, nuevaCompra,
  porSecciones, recientesLibres, seccionConocida, sugerirProductos, useDatos, useListaCompra, useSecciones, vaciarAlexa,
} from '../datos/index.js'

// Abre la app de Alexa (en Android); si no está instalada, su ficha en Play.
// Chrome solo abre apps con enlaces «navegables»: el de alexa.amazon.com lo
// acepta la app de Alexa (el de MAIN/LAUNCHER acababa siempre en Play).
const ALEXA = 'intent://alexa.amazon.com/spa/index.html#Intent;scheme=https;'
  + 'package=com.amazon.dee.app;S.browser_fallback_url='
  + encodeURIComponent('https://play.google.com/store/apps/details?id=com.amazon.dee.app') + ';end'
const esAndroid = /android/i.test(navigator.userAgent)

// Lo que falta por coger. Lo del carro no cuenta como «ya está en la lista».
const nombresPendientes = (cosas) => new Set(cosas.filter((c) => !c.marcado).map((c) => c.nombre))

export default function Compra({ alAbrirHogar, alIrA, alAbrirSecciones, tomarAnadir }) {
  // Con dos semanas que se alternan se elige para cuál es la compra.
  const planes = useDatos(escucharPlanes)
  const dos = !!planes?.ajustes?.dosSemanas
  const [cual, setCual] = useState('actual')
  const lista = useListaCompra(dos ? cual : 'actual')
  const secciones = useSecciones()
  const hogar = useDatos(escucharHogar)
  // 'anadir' | 'nueva' | 'vaciarAlexa' | { tipo: 'leyendo', imagen } | { tipo: 'importar', lineas } | null
  const [hoja, setHoja] = useState(null)
  // Enlace de la rutina que vacía la lista de Alexa (se guarda en Hogar).
  const enlaceAlexa = useDatos(escucharAlexa)?.vaciar
  // «Enviado a Alexa» un momento después de vaciarla.
  const [avisoAlexa, setAvisoAlexa] = useState(false)
  useEffect(() => {
    if (!avisoAlexa) return undefined
    const t = setTimeout(() => setAvisoAlexa(false), 2500)
    return () => clearTimeout(t)
  }, [avisoAlexa])
  // Una captura compartida desde otra app (Alexa) abre la importación.
  useEffect(() => {
    tomarImagenCompartida().then((imagen) => imagen && setHoja({ tipo: 'leyendo', imagen }))
  }, [])
  // Desde el + del widget: abre «Añadir a la compra». Con espera, para que la
  // hoja entre en el historial después de la pestaña y Atrás cierre solo la hoja.
  useEffect(() => {
    const t = setTimeout(() => tomarAnadir?.() && setHoja('anadir'))
    return () => clearTimeout(t)
  }, [tomarAnadir])
  // «Pantalla encendida» mientras se compra: se apaga al salir de Compra.
  const [quiereEncendida, setQuiereEncendida] = useState(false)
  // Aviso breve: 'si' al encenderla, 'no' si el móvil no lo deja.
  const [avisoEncendida, setAvisoEncendida] = useState(null)
  const encendida = usePantallaEncendida(quiereEncendida, () => {
    setQuiereEncendida(false)
    setAvisoEncendida('no')
  })
  useEffect(() => {
    if (!avisoEncendida) return undefined
    const t = setTimeout(() => setAvisoEncendida(null), 2500)
    return () => clearTimeout(t)
  }, [avisoEncendida])
  function cambiarEncendida() {
    vibrar()
    setAvisoEncendida(quiereEncendida ? null : 'si')
    setQuiereEncendida(!quiereEncendida)
  }
  // Clave de lo último marcado, para que la casilla salte una vez.
  const [recien, setRecien] = useState(null)
  // Clave de lo que se acaba de marcar mientras se aparta hacia el carro.
  const [saliendo, setSaliendo] = useState(null)

  function alMarcar(cosa) {
    const marcado = !cosa.marcado
    marcar(cosa.clave, marcado)
    if (marcado) {
      setRecien(cosa.clave)
      vibrar()
      const d = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--d-salir'))
      if (d > 0) setSaliendo(cosa.clave)
    }
  }

  // Al acabar de apartarse, pasa a «En el carro».
  useEffect(() => {
    if (!saliendo) return undefined
    const d = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--d-salir'))
    const t = setTimeout(() => setSaliendo(null), d)
    return () => clearTimeout(t)
  }, [saliendo])

  const cosas = lista?.cosas ?? []
  const enCarro = cosas.filter((c) => c.marcado)
  const pendientes = cosas.filter((c) => !c.marcado || c.clave === saliendo)
  const yaEnCarro = enCarro.filter((c) => c.clave !== saliendo)

  const fila = (c) => (
    <Cosa
      key={c.clave}
      cosa={c}
      hogar={hogar}
      salta={c.clave === recien}
      sale={c.clave === saliendo}
      alPulsar={() => alMarcar(c)}
    />
  )

  let cuerpo
  if (lista === undefined) {
    cuerpo = (
      <>
        <div className="bloque bloque-silueta" aria-busy="true">
          <div className="silueta silueta-cifra" />
          <div className="silueta silueta-barra" />
          <div className="silueta silueta-linea-peq" />
        </div>
        <div className="silueta silueta-anadir" />
        <div className="tarjeta seccion-arriba" aria-busy="true">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="fila">
              <div className="silueta silueta-casilla" />
              <div className="fila-txt silueta-lineas">
                <div className="silueta silueta-linea" />
                <div className="silueta silueta-linea-peq" />
              </div>
            </div>
          ))}
        </div>
      </>
    )
  } else if (cosas.length === 0) {
    cuerpo = (
      <div className="vacio-blq">
        <Icono nombre="shopping_cart" />
        <b>La lista sale de la semana</b>
        <span>Cuando pongas platos en la semana, aquí aparecerán sus ingredientes por secciones.</span>
        <button type="button" className="boton pulsable" onClick={() => alIrA('semana')}>
          <Icono nombre="calendar_view_week" />
          Montar la semana
        </button>
        <button type="button" className="boton boton-sec pulsable" onClick={() => setHoja('anadir')}>
          <Icono nombre="add" />
          Añadir algo suelto
        </button>
      </div>
    )
  } else {
    cuerpo = (
      <>
        <Progreso hechos={enCarro.length} total={cosas.length} />

        <div className="anadir-fila">
          <button type="button" className="anadir pulsable" onClick={() => setHoja('anadir')}>
            <Icono nombre="add" />
            Añadir algo más…
          </button>
          {esAndroid && (
            <a className="anadir anadir-alexa pulsable" href={ALEXA} aria-label="Abrir la lista en Alexa">Alexa</a>
          )}
        </div>

        {porSecciones(pendientes, secciones).map(({ seccion, cosas: delGrupo }) => (
          <section key={seccion} aria-label={seccion}>
            <h2 className="seccion-t seccion-t-num">
              <span>{seccion}</span>
              <span>{delGrupo.length}</span>
            </h2>
            <div className="tarjeta">{delGrupo.map(fila)}</div>
          </section>
        ))}

        {yaEnCarro.length > 0 && (
          <section aria-label="En el carro">
            <h2 className="seccion-t seccion-t-num">
              <span>En el carro</span>
              <span>{yaEnCarro.length}</span>
            </h2>
            <div className="tarjeta">{yaEnCarro.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')).map(fila)}</div>
          </section>
        )}

        {lista.enCasa.length > 0 && (
          <p className="nota-texto nota-casa">
            No se apuntan porque están siempre en casa: {lista.enCasa.join(', ').toLocaleLowerCase('es')}.
          </p>
        )}
        <button type="button" className="enlace secciones-enlace" onClick={alAbrirSecciones}>
          Cambiar secciones y productos
        </button>
      </>
    )
  }

  return (
    <>
      <Cabecera
        alAbrirHogar={alAbrirHogar}
        antetitulo={dos && cual === 'siguiente' ? 'Para la semana siguiente' : 'Para esta semana'}
        titulo="Compra"
        accion={(
          <>
            {cosas.length > 0 && (
              <button type="button" className="enlace pulsable" onClick={() => setHoja('nueva')}>
                <Icono nombre="restart_alt" />
                Nueva compra
              </button>
            )}
            {PUEDE_ENCENDIDA && (
              <button
                type="button"
                className={`icono-btn pulsable ${quiereEncendida ? 'icono-btn-activo' : ''}`}
                onClick={cambiarEncendida}
                aria-pressed={quiereEncendida}
                aria-label={quiereEncendida ? 'Dejar que la pantalla se apague' : 'Pantalla encendida mientras compras'}
                title="Pantalla encendida mientras compras"
              >
                <Icono nombre="light_mode" />
              </button>
            )}
          </>
        )}
      />
      <main className="cuerpo">
        {((avisoEncendida === 'si' && encendida) || avisoEncendida === 'no') && (
          <p className="aviso-encendida" role="status">
            <Icono nombre="light_mode" />
            {avisoEncendida === 'si'
              ? 'Pantalla encendida mientras compras'
              : 'Este móvil no deja mantener la pantalla encendida'}
          </p>
        )}
        {avisoAlexa && (
          <p className="aviso-encendida" role="status">
            <Icono nombre="check" />
            Enviado a Alexa: su lista se vaciará en unos segundos
          </p>
        )}
        {dos && (
          <div className="segm segm-dos segm-semana" role="group" aria-label="Compra para qué semana">
            {[['actual', 'Esta semana'], ['siguiente', 'La siguiente']].map(([v, texto]) => (
              <button key={v} type="button" className={cual === v ? 'segm-elegido' : ''}
                aria-pressed={cual === v} onClick={() => setCual(v)}>
                {texto}
              </button>
            ))}
          </div>
        )}
        {cuerpo}
      </main>

      {hoja === 'anadir' && (
        <HojaExtra
          cosas={cosas}
          alImportar={(lineas) => setHoja({ tipo: 'importar', lineas })}
          alFoto={(imagen) => setHoja({ tipo: 'leyendo', imagen })}
          alCerrar={() => setHoja(null)}
        />
      )}
      {hoja?.tipo === 'leyendo' && (
        <HojaLeyendo
          imagen={hoja.imagen}
          alLeer={(texto) => setHoja({ tipo: 'importar', lineas: lineasDeCaptura(texto), deFoto: true })}
          alCerrar={() => setHoja(null)}
        />
      )}
      {hoja?.tipo === 'importar' && (
        <HojaImportar
          lineas={hoja.lineas}
          deFoto={!!hoja.deFoto}
          enCompra={cosas}
          alCerrar={() => setHoja(null)}
          alAnadir={() => setHoja(enlaceAlexa ? 'vaciarAlexa' : null)}
        />
      )}
      {hoja === 'vaciarAlexa' && (
        <HojaVaciarAlexa
          enlace={enlaceAlexa}
          alCerrar={() => setHoja(null)}
          alEnviar={() => { setHoja(null); setAvisoAlexa(true) }}
        />
      )}
      {hoja === 'nueva' && (
        <Hoja
          titulo="¿Empezar una compra nueva?"
          alCerrar={() => setHoja(null)}
          pie={(
            <>
              <button type="button" className="boton pulsable" onClick={() => { nuevaCompra(); setHoja(null) }}>
                <Icono nombre="restart_alt" />
                Nueva compra
              </button>
              <button type="button" className="boton boton-sec pulsable" onClick={() => setHoja(null)}>Cancelar</button>
            </>
          )}
        >
          <p className="nota-texto hoja-texto">
            Se quitan todas las marcas y lo añadido a mano que ya está en el carro.
            Lo añadido a mano sin marcar se queda para la próxima.
          </p>
        </Hoja>
      )}
    </>
  )
}

// Bloque de arriba: cuántas cosas van en el carro, con la cifra que cuenta.
function Progreso({ hechos, total }) {
  const cifra = useContar(hechos)
  const pct = Math.round((hechos / total) * 100)
  if (hechos === total) {
    return (
      <div className="bloque bloque-hecho">
        <Icono nombre="check" clase="bloque-hecho-ico" />
        <p className="bloque-hecho-txt">
          <b>Todo en el carro</b>
          <span>{total} {total === 1 ? 'cosa' : 'cosas'}. Buen trabajo.</span>
        </p>
      </div>
    )
  }
  return (
    <div className="bloque">
      <p className="bloque-cifras">
        <span className="cifra-grande">{cifra}</span>
        <span className="bloque-de">de {total} en el carro</span>
        <span className="bloque-pct">{pct} %</span>
      </p>
      <div
        className="progreso-barra barra-gruesa"
        role="progressbar"
        aria-label="En el carro"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={hechos}
      >
        <i style={{ width: `${pct}%` }} />
      </div>
      <p className="bloque-resto">Faltan {total - hechos}</p>
    </div>
  )
}

// Una cosa de la lista: casilla, nombre, de qué plato viene y quién la marcó.
function Cosa({ cosa, hogar, salta, sale, alPulsar }) {
  const origen = cosa.platos.length > 1
    ? `${cosa.platos[0]} y ${cosa.platos.length - 1} más`
    : cosa.platos[0]
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={cosa.marcado}
      className={`fila fila-boton cosa pulsable ${cosa.marcado ? 'cosa-marcada' : ''} ${sale ? 'cosa-sale' : ''}`}
      onClick={alPulsar}
    >
      <span className={`casilla ${salta && cosa.marcado ? 'cosa-salta' : ''}`}>
        {cosa.marcado && <Icono nombre="check" />}
      </span>
      <span className="fila-txt">
        <span className="fila-nombre cosa-nombre">
          {cosa.nombre}
          {cosa.cantidad && <span className="cosa-cantidad"> · {cosa.cantidad}</span>}
        </span>
        {cosa.extra
          ? <span className="ficha-mano">añadido a mano</span>
          : <span className="cosa-origen">{origen}</span>}
      </span>
      {cosa.marcado && cosa.marcadoPor && (
        <span
          className={`avatar avatar-quien ${colorDeMiembro(hogar, cosa.marcadoPor)}`}
          title={`Lo marcó ${hogar?.nombres?.[cosa.marcadoPor] ?? ''}`}
        >
          {inicialDe(hogar, cosa.marcadoPor)}
        </span>
      )}
    </button>
  )
}

// «Una cosa»: al escribir salen sugerencias (un toque las apunta); vacío, lo
// último apuntado. La sección sale sola y, si se elige otra, se recuerda.
// «Añadir a la compra»: una cosa con su sección, pegar una lista o leer una
// captura (la lista de Alexa). Las dos últimas pasan por HojaImportar.
function HojaExtra({ cosas, alImportar, alFoto, alCerrar }) {
  const ingredientes = useDatos(escucharIngredientes) ?? []
  const aprendidas = useDatos(escucharSecciones)
  const recientes = useDatos(escucharRecientes) ?? []
  const secciones = useSecciones()
  // 'una' | 'lista' | 'foto'
  const [modo, setModo] = useState('una')
  const [pegado, setPegado] = useState('')
  const [nombre, setNombre] = useState('')
  const [seccionElegida, setSeccionElegida] = useState('')
  const [aviso, setAviso] = useState('')
  // Lo último apuntado con un toque (la hoja sigue abierta para seguir).
  const [apuntado, setApuntado] = useState('')

  const enLista = nombresPendientes(cosas)
  const sugeridos = sugerirProductos(nombre, ingredientes, recientes, enLista)
  const ultimos = recientesLibres(recientes, enLista)
  // Una sección borrada del recorrido cuenta como desconocida.
  const seccionDe = (n) => {
    const s = seccionConocida(n, ingredientes, aprendidas)
    return secciones.includes(s) ? s : 'Otros'
  }
  const seccion = seccionElegida || seccionDe(nombre)

  // Con un toque, desde las sugerencias o lo último apuntado.
  function apuntar(elegido) {
    vibrar()
    apuntarExtra({ nombre: elegido, seccion: seccionElegida || seccionDe(elegido) }, cosas)
    if (seccionElegida && seccionElegida !== seccionDe(elegido)) aprenderSeccion(elegido, seccionElegida)
    setNombre('')
    setSeccionElegida('')
    setAviso('')
    setApuntado(elegido)
    document.getElementById('nombre-extra')?.focus()
  }

  function listo(e) {
    e.preventDefault()
    if (modo === 'lista') {
      const lineas = pegado.split(/\r?\n/).filter((l) => l.trim())
      if (!lineas.length) {
        setAviso('Pega la lista: una cosa por línea.')
        return
      }
      alImportar(lineas)
      return
    }
    const limpio = nombre.trim()
    if (!limpio) {
      setAviso('Escribe qué hay que comprar.')
      document.getElementById('nombre-extra')?.focus()
      return
    }
    // Lo mismo que al pegar una lista: nombre de los conocidos y sin repetir.
    const [cosa] = leerLista([limpio], ingredientes, aprendidas, enLista)
    if (!cosa) {
      setAviso(`«${limpio}» ya está en la lista.`)
      return
    }
    if (seccionElegida && seccionElegida !== seccionDe(cosa.nombre)) aprenderSeccion(cosa.nombre, seccionElegida)
    apuntarExtra({ nombre: cosa.nombre, seccion }, cosas)
    alCerrar()
  }

  return (
    <Hoja
      titulo="Añadir a la compra"
      alCerrar={alCerrar}
      pie={modo !== 'foto' && (
        <>
          {aviso && <p className="aviso pie-aviso" role="alert">{aviso}</p>}
          <button type="submit" form="form-extra" className="boton pulsable">
            <Icono nombre={modo === 'lista' ? 'check' : 'add'} />
            {modo === 'lista' ? 'Revisar' : 'Añadir'}
          </button>
        </>
      )}
    >
      <form id="form-extra" className="hoja-form" onSubmit={listo} noValidate>
        <div className="segm segm-semana" role="group" aria-label="Qué añadir">
          {[['una', 'Una cosa'], ['lista', 'Pegar lista'], ['foto', 'Captura']].map(([v, texto]) => (
            <button key={v} type="button" className={modo === v ? 'segm-elegido' : ''}
              aria-pressed={modo === v} onClick={() => { setModo(v); setAviso('') }}>
              {texto}
            </button>
          ))}
        </div>
        {modo === 'foto' && (
          <>
            <p className="nota-texto">
              Haz una captura de la lista de Alexa y elígela aquí. También puedes compartir la captura
              directamente con esta app desde la galería. Se lee en el móvil: la imagen no sale de él.
            </p>
            <label className="boton pulsable boton-archivo">
              <Icono nombre="add" />
              Elegir captura
              <input type="file" accept="image/*" hidden onChange={(e) => e.target.files[0] && alFoto(e.target.files[0])} />
            </label>
          </>
        )}
        {modo === 'lista' && (
          <>
            <div className="campo">
              <textarea
                id="pegado-extra"
                autoFocus
                rows={6}
                placeholder=" "
                value={pegado}
                onChange={(e) => { setPegado(e.target.value); setAviso('') }}
              />
              <label htmlFor="pegado-extra">Una cosa por línea</label>
            </div>
            <p className="nota-texto">
              Copia la lista de la compra de la app de Alexa (o de una nota) y pégala aquí. Luego la
              revisas antes de añadirla.
            </p>
          </>
        )}
        {modo === 'una' && (
          <>
        <div className="campo">
          <input
            id="nombre-extra"
            autoFocus
            autoComplete="off"
            placeholder=" "
            value={nombre}
            autoCapitalize="sentences"
            onChange={(e) => { setNombre(capitalizar(e.target.value)); setAviso(''); setApuntado('') }}
          />
          <label htmlFor="nombre-extra">Qué hay que comprar</label>
        </div>
        {apuntado && (
          <p className="aviso-encendida" role="status">
            <Icono nombre="check" />
            {apuntado}, en la lista
          </p>
        )}
        {!nombre.trim() && ultimos.length > 0 && (
          <>
            <h3 className="etq-grupo-t">Lo último que apuntasteis</h3>
            <div className="chips chips-ultimos">
              {ultimos.map((r) => (
                <button key={r.nombre} type="button" className="ing-prop pulsable" onClick={() => apuntar(r.nombre)}>
                  <Icono nombre="add" />
                  {r.nombre}
                </button>
              ))}
            </div>
          </>
        )}
        {sugeridos.length > 0 && (
          <div className="tarjeta sugeridos-compra">
            {sugeridos.map((s) => (
              <button key={s.nombre} type="button" className="fila fila-boton pulsable" disabled={s.ya}
                onClick={() => apuntar(s.nombre)}>
                <span className="fila-txt">
                  <span className="fila-nombre">{s.nombre}</span>
                  <span className="fila-sec">{s.ya ? 'Ya está en la lista' : seccionElegida || seccionDe(s.nombre)}</span>
                </span>
                <Icono nombre={s.ya ? 'check' : 'add'} />
              </button>
            ))}
          </div>
        )}
        {nombre.trim() && <div className="campo">
          <select id="seccion-extra" value={seccion} onChange={(e) => setSeccionElegida(e.target.value)}>
            {secciones.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <label htmlFor="seccion-extra">Sección de Mercadona</label>
          <Icono nombre="expand_more" clase="campo-flecha" />
        </div>}
          </>
        )}
      </form>
    </Hoja>
  )
}

// Lee la captura con el lector de texto del móvil (tarda unos segundos; la
// primera vez descarga el lector).
function HojaLeyendo({ imagen, alLeer, alCerrar }) {
  const [avance, setAvance] = useState(0)
  const [error, setError] = useState('')
  useEffect(() => {
    let vivo = true
    leerTextoDeImagen(imagen, (p) => vivo && setAvance(p))
      .then((texto) => vivo && alLeer(texto))
      .catch((e) => {
        console.error('No se pudo leer la captura', e)
        if (vivo) setError(navigator.onLine
          ? 'No se pudo leer la captura. Prueba otra vez o pega la lista.'
          : 'La primera vez hace falta conexión para descargar el lector.')
      })
    return () => { vivo = false }
    // Solo al abrir: `alLeer` cambia en cada pintado.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [imagen])
  return (
    <Hoja titulo="Leyendo la captura" alCerrar={alCerrar}>
      {error
        ? <p className="aviso hoja-texto" role="alert">{error}</p>
        : (
          <div className="hoja-texto">
            <div className="progreso-barra"><i style={{ width: `${Math.round(avance * 100)}%` }} /></div>
            <p className="nota-texto">Buscando los productos… {Math.round(avance * 100)} %</p>
          </div>
        )}
    </Hoja>
  )
}

// Revisar lo leído o pegado antes de añadirlo: se puede quitar cada cosa y
// elegir o cambiar su sección. Lo que no tiene sección se pregunta, y la
// que se elige se recuerda en el hogar para la próxima vez.
function HojaImportar({ lineas, deFoto, enCompra, alCerrar, alAnadir }) {
  const ingredientes = useDatos(escucharIngredientes)
  const aprendidas = useDatos(escucharSecciones)
  const listaSecciones = useSecciones()
  // Lo aprendido se guarda al pulsar «Añadir», cuando la hoja ya se cierra.
  const cosas = ingredientes && aprendidas ? leerLista(lineas, ingredientes, aprendidas, nombresPendientes(enCompra)) : null
  const [quitadas, setQuitadas] = useState(() => new Set())
  const [secciones, setSecciones] = useState({})
  const [aviso, setAviso] = useState('')
  const elegidas = (cosas ?? []).filter((c) => !quitadas.has(c.nombre))
  const seccionDe = (c) => secciones[c.nombre] ?? c.seccion ?? ''

  function alternar(nombre) {
    setAviso('')
    setQuitadas((q) => {
      const n = new Set(q)
      if (n.has(nombre)) n.delete(nombre)
      else n.add(nombre)
      return n
    })
  }

  function anadir() {
    const sin = elegidas.find((c) => !seccionDe(c))
    if (sin) {
      setAviso(`Elige la sección de «${sin.nombre}» o quítalo.`)
      return
    }
    vibrar()
    for (const c of elegidas) {
      const seccion = seccionDe(c)
      if (seccion !== c.seccion) aprenderSeccion(c.nombre, seccion)
      apuntarExtra({ nombre: c.nombre, seccion }, enCompra)
    }
    alAnadir()
  }

  return (
    <Hoja
      titulo="Revisar antes de añadir"
      alCerrar={alCerrar}
      pie={cosas?.length > 0 && (
        <>
          {aviso && <p className="aviso pie-aviso" role="alert">{aviso}</p>}
          <button type="button" className="boton pulsable" onClick={anadir} disabled={!elegidas.length}>
            <Icono nombre="add" />
            Añadir {elegidas.length}
          </button>
        </>
      )}
    >
      {!cosas && <p className="nota-texto hoja-texto">Cargando…</p>}
      {cosas?.length === 0 && (
        <p className="nota-texto hoja-texto">
          {deFoto && !lineas.length
            ? 'No se ha encontrado ningún producto en la captura.'
            : 'Todo eso ya está en la lista de la compra.'}
        </p>
      )}
      {cosas?.length > 0 && (
        <p className="nota-texto hoja-texto">
          {deFoto ? 'Revisa que se ha leído bien. ' : ''}Lo que ya estaba sin comprar no sale. Quita lo que
          no quieras y elige la sección de lo nuevo: se recordará.
        </p>
      )}
      {cosas?.map((c) => {
        const dentro = !quitadas.has(c.nombre)
        const seccion = seccionDe(c)
        return (
          <div key={c.nombre} className={`importar-fila ${dentro ? '' : 'importar-fuera'}`}>
            <button type="button" role="checkbox" aria-checked={dentro} className="importar-cab pulsable"
              onClick={() => alternar(c.nombre)}>
              <span className={`casilla ${dentro ? 'casilla-on' : ''}`}>{dentro && <Icono nombre="check" />}</span>
              <span className="fila-nombre">{c.nombre}</span>
            </button>
            {dentro && (
              <select
                className={`importar-seccion ${seccion ? '' : 'importar-falta'}`}
                aria-label={`Sección de ${c.nombre}`}
                value={seccion}
                onChange={(e) => { setSecciones((s) => ({ ...s, [c.nombre]: e.target.value })); setAviso('') }}
              >
                <option value="" disabled>¿Sección?</option>
                {listaSecciones.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            )}
          </div>
        )
      })}
    </Hoja>
  )
}

// Tras importar: vaciar la lista de Alexa con su rutina, para que allí solo
// quede lo que se diga a partir de ahora.
function HojaVaciarAlexa({ enlace, alCerrar, alEnviar }) {
  const [estado, setEstado] = useState(null) // null | 'enviando' | 'error'

  async function vaciar() {
    vibrar()
    setEstado('enviando')
    try {
      await vaciarAlexa(enlace)
      alEnviar()
    } catch (e) {
      console.error('No se pudo lanzar la rutina de Alexa', e)
      setEstado('error')
    }
  }

  return (
    <Hoja
      titulo="¿Vaciar la lista de Alexa?"
      alCerrar={alCerrar}
      pie={(
        <>
          {estado === 'error' && (
            <p className="aviso pie-aviso" role="alert">
              No se pudo avisar a Alexa. Comprueba la conexión y prueba otra vez.
            </p>
          )}
          <button type="button" className="boton pulsable" onClick={vaciar} disabled={estado === 'enviando'}>
            <Icono nombre="delete" />
            {estado === 'enviando' ? 'Enviando…' : 'Vaciar Alexa'}
          </button>
          <button type="button" className="boton boton-sec pulsable" onClick={alCerrar}>Ahora no</button>
        </>
      )}
    >
      <p className="nota-texto hoja-texto">
        Ya está todo aquí. Si vacías la lista de Alexa, allí solo quedará lo que digas a partir de ahora
        y no tendrás que tachar en los dos sitios.
      </p>
    </Hoja>
  )
}
