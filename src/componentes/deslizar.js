// Deslizar a los lados para cambiar de pestaña, con la transición de la app
// Tareas: la pantalla sigue al dedo, al soltar sale por su lado y la nueva
// entra por el otro; si no llega, vuelve a su sitio.
// Cuenta si recorre MIN_X px, es claramente horizontal y dura menos de
// MAX_MS, o si es más lento pero llega a un tercio de la pantalla.
const MIN_X = 70
const PROPORCION = 1.7
const MAX_MS = 700
const PARTE_LENTA = 1 / 3
const EMPIEZA = 12      // px antes de decidir si va de lado
const BORDE = 24        // ahí empieza el gesto «atrás» del móvil
const SIGUE = 0.6       // cuánto sigue al dedo
const TOPE = 0.15       // cuánto, si por ese lado no hay pestaña
const SALE_X = 48       // px de más que recorre al salir
const ENTRA_X = 72
const MS_SALE = 90
const MS_ENTRA = 280
const MS_VUELVE = 220
const CURVA = 'cubic-bezier(0.2, 0, 0, 1)'

function enZonaExcluida(objetivo) {
  for (let el = objetivo; el && el !== document.body; el = el.parentElement) {
    if (el.matches?.('input, textarea, select, [contenteditable="true"], [role="slider"], dialog, [data-sin-gesto]')) return true
    const x = getComputedStyle(el).overflowX
    if ((x === 'auto' || x === 'scroll') && el.scrollWidth > el.clientWidth + 1) return true
  }
  return false
}

// zona: el elemento donde se desliza. Devuelve la función que lo quita.
// - piezas(): lo que se mueve de la pestaña visible (nunca algo que lleve
//   dentro un position: fixed, que se movería con ello).
// - cambiar(paso): 1 = siguiente, -1 = anterior. Tiene que pintar ya la
//   pestaña nueva (en React, con flushSync).
// - hay(paso): si por ese lado hay pestaña. bloqueado(objetivo): si no toca
//   deslizar (una hoja abierta…). quieto(): cambiar sin movimiento.
export function escucharDeslizar(zona, { piezas, cambiar, hay = () => true, bloqueado = () => false, quieto = () => false }) {
  let g = null         // { x, y, ms, lateral, els } mientras se toca
  let saliendo = 0
  const sinMovimiento = () => matchMedia('(prefers-reduced-motion: reduce)').matches || quieto()

  function poner(els, x, opacidad, transicion = '') {
    for (const el of els) {
      el.style.transition = transicion
      el.style.transform = x ? `translateX(${x}px)` : ''
      el.style.opacity = opacidad
    }
  }

  function volver(els) {
    if (!els?.length) return
    poner(els, 0, '', `transform ${MS_VUELVE}ms ${CURVA}, opacity ${MS_VUELVE}ms ${CURVA}`)
    setTimeout(() => {
      if (els !== g?.els) for (const el of els) el.style.transition = ''
    }, MS_VUELVE)
  }

  function salir(dx, els) {
    const paso = dx < 0 ? 1 : -1
    if (!els?.length) return cambiar(paso)
    poner(els, Math.sign(dx) * (Math.abs(dx) * SIGUE + SALE_X), '0', `transform ${MS_SALE}ms linear, opacity ${MS_SALE}ms linear`)
    saliendo = setTimeout(() => {
      saliendo = 0
      if (piezas()[0] !== els[0]) return poner(els, 0, '') // ya se cambió de otra forma
      cambiar(paso)
      const nuevas = piezas()
      if (nuevas[0] === els[0]) return volver(els)
      poner(els, 0, '')
      for (const el of nuevas) {
        el.animate([{ transform: `translateX(${paso * ENTRA_X}px)`, opacity: 0 }, {}], { duration: MS_ENTRA, easing: CURVA })
      }
    }, MS_SALE)
  }

  function alTocar(e) {
    if (saliendo) return
    if (g) alCancelar()
    const t = e.touches[0]
    if (e.touches.length !== 1 || t.clientX < BORDE || t.clientX > window.innerWidth - BORDE) return
    if (bloqueado(e.target) || enZonaExcluida(e.target)) return
    g = { x: t.clientX, y: t.clientY, ms: performance.now(), lateral: false, els: null }
  }

  function alMover(e) {
    if (!g) return
    if (e.touches.length !== 1) return alCancelar()
    const dx = e.touches[0].clientX - g.x
    const dy = e.touches[0].clientY - g.y
    if (!g.lateral) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < EMPIEZA) return
      if (Math.abs(dx) <= Math.abs(dy)) {
        g = null // va en vertical: es para desplazar la página
        return
      }
      g.lateral = true
      g.els = sinMovimiento() ? null : piezas()
    }
    // De lado, la página no se desplaza: si no, el navegador cortaría el gesto.
    if (e.cancelable) e.preventDefault()
    if (!g.els) return
    const parte = Math.min(Math.abs(dx) / zona.clientWidth, 1)
    if (hay(dx < 0 ? 1 : -1)) poner(g.els, dx * SIGUE, String(1 - parte * 0.6))
    else poner(g.els, dx * TOPE, '')
  }

  function alCancelar() {
    const els = g?.els
    g = null
    volver(els)
  }

  function alSoltar(e) {
    if (!g) return
    const t = e.changedTouches[0]
    const dx = t.clientX - g.x
    const dy = t.clientY - g.y
    const lejos = Math.abs(dx) >= zona.clientWidth * PARTE_LENTA
    const vale = g.lateral && Math.abs(dx) >= MIN_X && Math.abs(dx) >= Math.abs(dy) * PROPORCION &&
      (performance.now() - g.ms <= MAX_MS || lejos) && hay(dx < 0 ? 1 : -1)
    if (!vale) return alCancelar()
    const els = g.els
    g = null
    salir(dx, els)
  }

  zona.addEventListener('touchstart', alTocar, { passive: true })
  zona.addEventListener('touchmove', alMover, { passive: false })
  zona.addEventListener('touchend', alSoltar, { passive: true })
  zona.addEventListener('touchcancel', alCancelar, { passive: true })
  return () => {
    clearTimeout(saliendo)
    zona.removeEventListener('touchstart', alTocar)
    zona.removeEventListener('touchmove', alMover)
    zona.removeEventListener('touchend', alSoltar)
    zona.removeEventListener('touchcancel', alCancelar)
  }
}
