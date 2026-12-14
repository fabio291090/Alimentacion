import { useEffect, useState } from 'react'

// Mantiene la pantalla encendida mientras `activa` y el componente sigue
// montado (Compra). El navegador la suelta al ocultar la app: al volver se
// pide otra vez. Si el móvil no lo deja, llama a `alFallar`.
export const PUEDE_ENCENDIDA = typeof navigator !== 'undefined' && 'wakeLock' in navigator

export default function usePantallaEncendida(activa, alFallar) {
  const [encendida, setEncendida] = useState(false)

  useEffect(() => {
    if (!activa || !PUEDE_ENCENDIDA) return undefined
    let cerrojo = null
    let vivo = true
    const pedir = async () => {
      if (document.visibilityState !== 'visible' || (cerrojo && !cerrojo.released)) return
      try {
        cerrojo = await navigator.wakeLock.request('screen')
        if (!vivo) {
          cerrojo.release()
          return
        }
        setEncendida(true)
        cerrojo.addEventListener('release', () => { if (vivo) setEncendida(false) })
      } catch {
        if (!vivo) return
        setEncendida(false)
        alFallar?.()
      }
    }
    pedir()
    document.addEventListener('visibilitychange', pedir)
    return () => {
      vivo = false
      document.removeEventListener('visibilitychange', pedir)
      cerrojo?.release().catch(() => {})
      setEncendida(false)
    }
  }, [activa]) // eslint-disable-line react-hooks/exhaustive-deps

  return encendida
}
