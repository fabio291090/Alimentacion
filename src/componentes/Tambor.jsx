import { useLayoutEffect, useRef } from 'react'

// Columna que gira arriba y abajo y se encaja en un número, como el selector
// de peso de Google Fit. `n` null = sin cantidad (la primera fila, «–»).
// Un valor que no cae en el paso (125) se respeta hasta que se gira.
export default function Tambor({ n, max, paso, unidad, etiqueta, alCambiar }) {
  const caja = useRef(null)
  const total = Math.floor(max / paso)
  const elegido = Math.min(total, Math.round((n ?? 0) / paso))

  const altoFila = () => caja.current.querySelector('.tambor-fila')?.offsetHeight || 1

  // Coloca la columna en el valor de fuera (al abrir o al tocar un botón rápido).
  useLayoutEffect(() => {
    const alto = altoFila()
    if (Math.round(caja.current.scrollTop / alto) !== elegido) caja.current.scrollTop = elegido * alto
  }, [elegido])

  function alGirar() {
    const k = Math.min(total, Math.max(0, Math.round(caja.current.scrollTop / altoFila())))
    if (k !== elegido) alCambiar(k * paso || null)
  }

  function alPulsarTecla(e) {
    const paso1 = { ArrowDown: 1, ArrowUp: -1 }[e.key]
    if (!paso1) return
    e.preventDefault()
    const k = Math.min(total, Math.max(0, elegido + paso1))
    alCambiar(k * paso || null)
  }

  function alTocar(e) {
    const k = e.target.closest('[data-k]')?.dataset.k
    if (k !== undefined) alCambiar(Number(k) * paso || null)
  }

  const filas = []
  for (let k = 0; k <= total; k++) {
    filas.push(
      <div key={k} data-k={k} className={`tambor-fila ${k === elegido ? 'tambor-elegida' : ''}`}>
        {k === 0 ? '–' : k * paso}
      </div>,
    )
  }

  return (
    <div className="tambor-marco">
      <div className="tambor-ventana">
        <div
          ref={caja}
          className="tambor"
          role="slider"
          tabIndex={0}
          aria-label={etiqueta}
          aria-valuemin={0}
          aria-valuemax={max}
          aria-valuenow={n ?? 0}
          aria-valuetext={n ? `${n} ${unidad}` : 'Sin cantidad'}
          onScroll={alGirar}
          onKeyDown={alPulsarTecla}
          onClick={alTocar}
        >
          <div className="tambor-tira" aria-hidden="true">{filas}</div>
        </div>
      </div>
      <span className="tambor-unidad" aria-hidden="true">{unidad}</span>
    </div>
  )
}
