import { useEffect, useRef } from 'react'
import { abrirHoja, soltarHoja } from './historial.js'

// Hoja que sube desde abajo sobre un velo oscuro.
// Se cierra tocando el velo, con Escape o con el botón Atrás del móvil. `pie` va fijo debajo (botones).
export default function Hoja({ titulo, alCerrar, pie, children }) {
  const hoja = useRef(null)
  const cerrar = useRef(alCerrar)
  const entrada = useRef(null) // id de su entrada en el historial
  const montada = useRef(false)

  useEffect(() => {
    cerrar.current = alCerrar
  })

  useEffect(() => {
    const antes = document.activeElement
    // Si nada de dentro pidió el foco (autoFocus), se lo lleva la hoja.
    if (!hoja.current.contains(document.activeElement)) hoja.current.focus()
    const tecla = (e) => e.key === 'Escape' && cerrar.current()
    document.addEventListener('keydown', tecla)
    montada.current = true
    if (!entrada.current) entrada.current = abrirHoja(() => cerrar.current())
    return () => {
      montada.current = false
      soltarHoja(entrada.current, () => montada.current)
      document.removeEventListener('keydown', tecla)
      antes?.focus?.()
    }
  }, [])

  return (
    <>
      <div className="velo" onClick={alCerrar} />
      <section className="hoja" role="dialog" aria-modal="true" aria-label={titulo} tabIndex={-1} ref={hoja}>
        <div className="hoja-asa" aria-hidden="true" />
        <h2 className="hoja-titulo">{titulo}</h2>
        <div className="hoja-cuerpo">{children}</div>
        {pie && <div className="pie">{pie}</div>}
      </section>
    </>
  )
}
