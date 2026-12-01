// Única puerta de datos para las pantallas.
// Con .env (VITE_FIREBASE_API_KEY) usa Firebase; sin él, el modo demo en memoria.
import { useDatos } from './useDatos.js'
import { calcularLista } from './lista.js'
import { calcularVariedad } from './variedad.js'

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

export {
  DIAS, MOMENTOS, SECCIONES, ETIQUETAS, GRUPOS, PLATOS_POR_HUECO, diaDeHoy, idsDelHueco,
} from './catalogo.js'
export { useDatos } from './useDatos.js'
export { normalizar, porNombre } from './texto.js'
export { calcularLista, porSecciones } from './lista.js'
export { ETIQUETAS_VARIEDAD } from './variedad.js'
export { MESES, FRUTA_TEMPORADA } from './temporada.js'

// Lista de la compra viva (semana + platos + ingredientes + marcas).
// undefined mientras falta algún dato.
export function useListaCompra() {
  const plan = useDatos(fuente.escucharPlan)
  const platos = useDatos(fuente.escucharPlatos)
  const ingredientes = useDatos(fuente.escucharIngredientes)
  const compra = useDatos(fuente.escucharCompra)
  if (!plan || !platos || !ingredientes || !compra) return undefined
  return calcularLista(plan, platos, ingredientes, compra)
}

// Resumen de variedad de la semana. undefined mientras falta algún dato.
export function useVariedad() {
  const plan = useDatos(fuente.escucharPlan)
  const platos = useDatos(fuente.escucharPlatos)
  const ingredientes = useDatos(fuente.escucharIngredientes)
  if (!plan || !platos || !ingredientes) return undefined
  return calcularVariedad(plan, platos, ingredientes)
}
