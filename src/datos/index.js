// Única puerta de datos para las pantallas.
// Con .env (VITE_FIREBASE_API_KEY) usa Firebase; sin él, el modo demo en memoria.
const fuente = import.meta.env.VITE_FIREBASE_API_KEY
  ? await import('./firebase.js')
  : await import('./demo.js')

export const {
  observarSesion,
  entrar,
  salir,
  escucharHogar,
  invitar,
  escucharPlatos,
  guardarPlato,
  borrarPlato,
  escucharIngredientes,
  guardarIngrediente,
  escucharPlan,
  guardarHueco,
  escucharCompra,
  marcar,
  anadirExtra,
  nuevaCompra,
} = fuente

export { DIAS, MOMENTOS, SECCIONES, ETIQUETAS, diaDeHoy } from './catalogo.js'
export { useDatos } from './useDatos.js'
export { normalizar, porNombre } from './texto.js'
