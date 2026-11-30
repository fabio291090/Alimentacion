// Única puerta de datos para las pantallas.
// Para pasar a Firebase (fase 1.2) se cambia solo la línea de './demo.js'.
export {
  observarSesion,
  entrar,
  salir,
  escucharHogar,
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
} from './demo.js'

export { DIAS, MOMENTOS, SECCIONES, ETIQUETAS, diaDeHoy } from './catalogo.js'
export { useDatos } from './useDatos.js'
