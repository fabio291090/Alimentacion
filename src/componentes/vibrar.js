// Vibración corta al confirmar algo (guardar, marcar). Solo si el móvil la
// admite; la duración sale de tokens.css (--vibrar-ms).
export function vibrar() {
  if (!navigator.vibrate) return
  const ms = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--vibrar-ms')) || 10
  try {
    navigator.vibrate(ms)
  } catch {
    // Algunos navegadores la bloquean sin avisar: no pasa nada.
  }
}
