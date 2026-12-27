// Color de la app: lo elige cada uno en Hogar › Color y se recuerda en su
// móvil. Los valores están en src/estilos/tokens.css ([data-acento]).
export const ACENTOS = [
  ['oliva', 'Oliva'],
  ['bosque', 'Bosque'],
  ['mar', 'Mar'],
  ['azul', 'Azul'],
  ['indigo', 'Índigo'],
  ['violeta', 'Violeta'],
  ['ciruela', 'Ciruela'],
  ['grafito', 'Grafito'],
]
const CLAVE = 'alimentacion.acento'

export function leerAcento() {
  let guardado = null
  try {
    guardado = localStorage.getItem(CLAVE)
  } catch { /* sin almacenamiento: el de siempre */ }
  return ACENTOS.some(([id]) => id === guardado) ? guardado : ACENTOS[0][0]
}

export function aplicarAcento(id = leerAcento()) {
  document.documentElement.dataset.acento = id
}

export function elegirAcento(id) {
  try {
    localStorage.setItem(CLAVE, id)
  } catch { /* solo dura hasta cerrar la app */ }
  aplicarAcento(id)
}
