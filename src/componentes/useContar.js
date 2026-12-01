import { useEffect, useRef, useState } from 'react'

// Cifra que cuenta de 0 a su valor la primera vez que se pinta (curva de
// salida cúbica). Después, si el valor cambia, salta sin animar. La duración
// es la de las barras (--d-barra), que vale 0 con «reducir movimiento».
export default function useContar(valor) {
  const [mostrado, setMostrado] = useState(valor ?? 0)
  const contado = useRef(false)

  useEffect(() => {
    if (valor === undefined || valor === null) return undefined
    const raiz = getComputedStyle(document.documentElement)
    const duracion = parseFloat(raiz.getPropertyValue('--d-barra')) || 0
    if (contado.current || !duracion || !valor) {
      contado.current = true
      setMostrado(valor)
      return undefined
    }
    contado.current = true
    const inicio = performance.now()
    let marco
    const paso = (ahora) => {
      const p = Math.min(1, (ahora - inicio) / duracion)
      setMostrado(Math.round(valor * (1 - (1 - p) ** 3)))
      if (p < 1) marco = requestAnimationFrame(paso)
    }
    marco = requestAnimationFrame(paso)
    return () => cancelAnimationFrame(marco)
  }, [valor])

  return mostrado
}
