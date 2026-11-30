import { useState } from 'react'
import Cabecera from '../componentes/Cabecera.jsx'
import Hoja from '../componentes/Hoja.jsx'
import Icono from '../componentes/Icono.jsx'
import SiluetaFilas from '../componentes/SiluetaFilas.jsx'
import { colorDeMiembro, inicialDe } from '../componentes/miembros.js'
import {
  SECCIONES, anadirExtra, escucharHogar, escucharIngredientes, marcar, normalizar, nuevaCompra,
  porSecciones, useDatos, useListaCompra,
} from '../datos/index.js'

export default function Compra({ alAbrirHogar, alIrA }) {
  const lista = useListaCompra()
  const hogar = useDatos(escucharHogar)
  // 'anadir' | 'nueva' | null
  const [hoja, setHoja] = useState(null)
  // Clave de lo último marcado, para que la casilla salte una vez.
  const [recien, setRecien] = useState(null)

  function alMarcar(cosa) {
    const marcado = !cosa.marcado
    marcar(cosa.clave, marcado)
    if (marcado) {
      setRecien(cosa.clave)
      navigator.vibrate?.(10)
    }
  }

  const cosas = lista?.cosas ?? []
  const enCarro = cosas.filter((c) => c.marcado)
  const pendientes = cosas.filter((c) => !c.marcado)
  const pct = cosas.length ? Math.round((enCarro.length / cosas.length) * 100) : 0

  const fila = (c) => (
    <Cosa key={c.clave} cosa={c} hogar={hogar} salta={c.clave === recien} alPulsar={() => alMarcar(c)} />
  )

  let cuerpo
  if (lista === undefined) {
    cuerpo = (
      <>
        <div className="silueta silueta-progreso" aria-busy="true" />
        <SiluetaFilas n={6} />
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
        <div className="progreso">
          <p className="progreso-txt">
            <span><b>{enCarro.length} de {cosas.length}</b> en el carro</span>
            <span>{pct} %</span>
          </p>
          <div
            className="progreso-barra"
            role="progressbar"
            aria-label="En el carro"
            aria-valuemin={0}
            aria-valuemax={cosas.length}
            aria-valuenow={enCarro.length}
          >
            <i style={{ width: `${pct}%` }} />
          </div>
        </div>

        <button type="button" className="anadir pulsable" onClick={() => setHoja('anadir')}>
          <Icono nombre="add" />
          Añadir algo más…
        </button>

        {porSecciones(pendientes).map(({ seccion, cosas: delGrupo }) => (
          <section key={seccion} aria-label={seccion}>
            <h2 className="seccion-t seccion-t-num">
              <span>{seccion}</span>
              <span>{delGrupo.length}</span>
            </h2>
            <div className="tarjeta">{delGrupo.map(fila)}</div>
          </section>
        ))}

        {pendientes.length === 0 && (
          <p className="nota-linea nota-hecho">
            <Icono nombre="check" />
            Todo en el carro.
          </p>
        )}

        {enCarro.length > 0 && (
          <section aria-label="En el carro">
            <h2 className="seccion-t seccion-t-num">
              <span>En el carro</span>
              <span>{enCarro.length}</span>
            </h2>
            <div className="tarjeta">{enCarro.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')).map(fila)}</div>
          </section>
        )}

        {lista.enCasa.length > 0 && (
          <p className="nota-texto nota-casa">
            No se apuntan porque están siempre en casa: {lista.enCasa.join(', ').toLocaleLowerCase('es')}.
          </p>
        )}
      </>
    )
  }

  return (
    <>
      <Cabecera
        alAbrirHogar={alAbrirHogar}
        titulo="Compra"
        subtitulo="De la semana actual"
        accion={cosas.length > 0 && (
          <button type="button" className="enlace pulsable" onClick={() => setHoja('nueva')}>
            <Icono nombre="restart_alt" />
            Nueva compra
          </button>
        )}
      />
      <main className="cuerpo">{cuerpo}</main>

      {hoja === 'anadir' && <HojaExtra alCerrar={() => setHoja(null)} />}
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

// Una cosa de la lista: casilla, nombre, de qué platos viene y quién la marcó.
function Cosa({ cosa, hogar, salta, alPulsar }) {
  const origen = cosa.platos.length > 1
    ? `${cosa.platos.length} platos: ${cosa.platos.join(', ')}`
    : cosa.platos[0]
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={cosa.marcado}
      className={`fila fila-boton cosa pulsable ${cosa.marcado ? 'cosa-marcada' : ''}`}
      onClick={alPulsar}
    >
      <Icono
        nombre={cosa.marcado ? 'check_box' : 'check_box_outline_blank'}
        lleno={cosa.marcado}
        clase={`cosa-caja ${salta && cosa.marcado ? 'cosa-salta' : ''}`}
      />
      <span className="fila-txt">
        <span className="fila-nombre cosa-nombre">{cosa.nombre}</span>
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

// «Añadir algo más…»: nombre y sección. Si coincide con un ingrediente
// conocido, se usa su sección mientras no se elija otra a mano.
function HojaExtra({ alCerrar }) {
  const ingredientes = useDatos(escucharIngredientes)
  const [nombre, setNombre] = useState('')
  const [seccionElegida, setSeccionElegida] = useState('')
  const [aviso, setAviso] = useState('')

  const conocido = (ingredientes ?? []).find((i) => normalizar(i.nombre) === normalizar(nombre))
  const seccion = seccionElegida || conocido?.seccion || 'Otros'

  function listo(e) {
    e.preventDefault()
    const limpio = nombre.trim()
    if (!limpio) {
      setAviso('Escribe qué hay que comprar.')
      document.getElementById('nombre-extra')?.focus()
      return
    }
    // Si ya existe como ingrediente, se escribe igual que allí (con sus tildes).
    const bonito = conocido?.nombre ?? limpio.charAt(0).toLocaleUpperCase('es') + limpio.slice(1)
    anadirExtra({ nombre: bonito, seccion })
    alCerrar()
  }

  return (
    <Hoja
      titulo="Añadir a la compra"
      alCerrar={alCerrar}
      pie={(
        <>
          {aviso && <p className="aviso pie-aviso" role="alert">{aviso}</p>}
          <button type="submit" form="form-extra" className="boton pulsable">
            <Icono nombre="add" />
            Añadir
          </button>
        </>
      )}
    >
      <form id="form-extra" className="hoja-form" onSubmit={listo} noValidate>
        <div className="campo">
          <input
            id="nombre-extra"
            autoFocus
            autoComplete="off"
            placeholder=" "
            value={nombre}
            onChange={(e) => { setNombre(e.target.value); setAviso('') }}
          />
          <label htmlFor="nombre-extra">Qué hay que comprar</label>
        </div>
        <div className="campo">
          <select id="seccion-extra" value={seccion} onChange={(e) => setSeccionElegida(e.target.value)}>
            {SECCIONES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <label htmlFor="seccion-extra">Sección de Mercadona</label>
          <Icono nombre="expand_more" clase="campo-flecha" />
        </div>
      </form>
    </Hoja>
  )
}
