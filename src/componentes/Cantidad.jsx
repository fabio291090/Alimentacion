import { useState } from 'react'
import Hoja from './Hoja.jsx'
import Icono from './Icono.jsx'
import Tambor from './Tambor.jsx'
import {
  MAX_CANTIDAD,
  MEDIDAS,
  PASO_TAMBOR,
  RAPIDAS,
  leerCantidad,
  medidaDe,
  textoCantidad,
} from '../datos/index.js'

// Cantidad de un ingrediente en la fila de Editar plato: «− 2 +» para lo que
// va por unidades; una pastilla que abre la hoja para gramos, ml o texto libre.
// `alCambiar(texto, medida)`.
export function CantidadFila({ ingrediente, cantidad, alCambiar, alAbrir }) {
  const medida = medidaDe(ingrediente, cantidad)
  const leida = leerCantidad(cantidad)
  const nombre = ingrediente.nombre

  // Sin cantidad, el «− 0 +» solo si ya se sabe que va por unidades.
  const porUnidades = cantidad ? leida?.medida === 'u' && Number.isInteger(leida.n) : ingrediente.medida === 'u'
  if (medida === 'u' && porUnidades) {
    const n = leida?.n ?? 0
    return (
      <span className="raciones" role="group" aria-label={`Cantidad de ${nombre}`}>
        <button type="button" className="icono-btn pulsable raciones-menos" disabled={!n}
          onClick={() => alCambiar(textoCantidad(n - 1, 'u'), 'u')} aria-label={`Uno menos de ${nombre}`}>
          <Icono nombre="minus" />
        </button>
        <button type="button" className="boton-texto cant-n" onClick={alAbrir} aria-live="polite"
          aria-label={`${n || 'Sin'} ${n === 1 ? 'unidad' : 'unidades'}. Cambiar la cantidad de ${nombre}`}>
          {n}
        </button>
        <button type="button" className="icono-btn pulsable raciones-mas" disabled={n >= MAX_CANTIDAD.u}
          onClick={() => alCambiar(textoCantidad(n + 1, 'u'), 'u')} aria-label={`Uno más de ${nombre}`}>
          <Icono nombre="plus" />
        </button>
      </span>
    )
  }

  return (
    <button type="button" className={`cant-pildora pulsable ${cantidad ? '' : 'cant-pildora-vacia'}`}
      onClick={alAbrir} aria-label={`Cantidad de ${nombre}: ${cantidad || 'sin poner'}`}>
      {cantidad || (
        <>
          <Icono nombre="plus" />
          Cant.
        </>
      )}
    </button>
  )
}

// Hoja para elegir la cantidad: uds · g · ml arriba; «− n +» para unidades o
// el tambor para gramos y ml; botones rápidos; «Otra cantidad…» para escribir.
export function HojaCantidad({ ingrediente, cantidad, alListo, alCerrar }) {
  const [inicio] = useState(() => {
    const medida = medidaDe(ingrediente, cantidad)
    const leida = leerCantidad(cantidad)
    const encaja = leida && leida.medida === medida
    return { medida, n: encaja ? leida.n : null, libre: cantidad && !encaja ? cantidad : '' }
  })
  const [medida, setMedida] = useState(inicio.medida)
  const [n, setN] = useState(inicio.n)
  const [otra, setOtra] = useState(!!inicio.libre)
  const [texto, setTexto] = useState(inicio.libre)
  const max = MAX_CANTIDAD[medida]

  function poner(v) {
    setN(v > 0 ? Math.min(max, v) : null)
    setOtra(false)
    setTexto('')
  }

  function cambiarMedida(m) {
    setMedida(m)
    setN(null)
  }

  const listo = () => alListo(otra && texto.trim() ? texto.trim() : textoCantidad(n, medida), medida)

  return (
    <Hoja
      titulo={ingrediente.nombre}
      alCerrar={alCerrar}
      pie={(
        <>
          <button type="button" className="boton pulsable" onClick={listo}>
            <Icono nombre="check" />
            Listo
          </button>
          <button type="button" className="boton boton-sec pulsable" onClick={() => alListo('', medida)}>
            Sin cantidad
          </button>
        </>
      )}
    >
      <div className="segm hoja-segm" role="radiogroup" aria-label="Se cuenta en">
        {MEDIDAS.map(([m, txt]) => (
          <button key={m} type="button" role="radio" aria-checked={medida === m}
            className={medida === m ? 'segm-elegido' : ''} onClick={() => cambiarMedida(m)}>
            {txt}
          </button>
        ))}
      </div>

      {medida === 'u' ? (
        <div className="cant-grande">
          <button type="button" className="cant-redondo pulsable" disabled={!n} onClick={() => poner((n ?? 0) - 1)}
            aria-label="Uno menos">
            <Icono nombre="minus" />
          </button>
          <b className="cant-grande-v" aria-live="polite">{n ? textoCantidad(n, 'u') : 0}</b>
          <button type="button" className="cant-redondo pulsable" disabled={n >= max} onClick={() => poner((n ?? 0) + 1)}
            aria-label="Uno más">
            <Icono nombre="plus" />
          </button>
        </div>
      ) : (
        <Tambor n={n} max={max} paso={PASO_TAMBOR} unidad={medida}
          etiqueta={`Cantidad de ${ingrediente.nombre}`} alCambiar={poner} />
      )}

      <div className="cant-rapidas" role="group" aria-label="Cantidades habituales">
        {RAPIDAS[medida].map((v) => (
          <button key={v} type="button" aria-pressed={!otra && n === v} className="cant-rapida pulsable"
            onClick={() => poner(v)}>
            {textoCantidad(v, medida)}
          </button>
        ))}
      </div>

      {otra ? (
        <div className="campo hoja-texto cant-otra">
          <input
            id="cant-otra"
            autoComplete="off"
            autoFocus={!inicio.libre}
            placeholder=" "
            value={texto}
            enterKeyHint="done"
            onChange={(e) => setTexto(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && listo()}
          />
          <label htmlFor="cant-otra">Otra cantidad (un puñado, 2 latas…)</label>
        </div>
      ) : (
        <button type="button" className="boton-texto cant-otra-boton" onClick={() => setOtra(true)}>
          Otra cantidad…
        </button>
      )}
    </Hoja>
  )
}
