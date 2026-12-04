// Única puerta de datos para las pantallas.
// Con .env (VITE_FIREBASE_API_KEY) usa Firebase; sin él, el modo demo en memoria.
import { useDatos } from './useDatos.js'
import { calcularLista } from './lista.js'
import { calcularVariedad } from './variedad.js'
import { repartir } from './congelador.js'
import { GOOGLE_CLIENT_ID } from './google.js'
import { capitalizar, normalizar } from './texto.js'

const fuente = import.meta.env.VITE_FIREBASE_API_KEY
  ? await import('./firebase.js')
  : await import('./demo.js')

export const {
  observarSesion,
  entrar,
  entrarConToken,
  salir,
  escucharHogar,
  invitar,
  escucharPlatos,
  borrarPlato,
  escucharIngredientes,
  escucharPlan,
  guardarHueco,
  escucharCompra,
  marcar,
  nuevaCompra,
  escucharCongelador,
  anadirAlCongelador,
  quitarDelCongelador,
} = fuente

// Los nombres de platos, ingredientes y extras se guardan siempre con la
// primera letra en mayúscula.
export const guardarPlato = (plato) => fuente.guardarPlato({ ...plato, nombre: capitalizar(plato.nombre) })
export const guardarIngrediente = (ing) =>
  fuente.guardarIngrediente({ ...ing, nombre: capitalizar(ing.nombre) })
export const anadirExtra = (extra) => fuente.anadirExtra({ ...extra, nombre: capitalizar(extra.nombre) })

// Añade los platos propuestos revisados: `lista` = [{ nombre, tipo, etiquetas,
// ingredientes: [{ nombre, seccion, siempreEnCasa }] }]. Reutiliza los
// ingredientes que ya existen (`existentes`) por su nombre sin tildes.
export async function anadirPlatos(lista, existentes) {
  const porNombre = new Map(existentes.map((i) => [normalizar(i.nombre), i.id]))
  for (const p of lista) {
    const ingredientes = []
    for (const ing of p.ingredientes) {
      const clave = normalizar(ing.nombre)
      let ingId = porNombre.get(clave)
      if (!ingId) {
        ingId = crypto.randomUUID()
        porNombre.set(clave, ingId)
        await guardarIngrediente({ id: ingId, ...ing })
      }
      ingredientes.push({ ingredienteId: ingId, nota: '' })
    }
    await guardarPlato({ id: crypto.randomUUID(), nombre: p.nombre, tipo: p.tipo, etiquetas: p.etiquetas, ingredientes })
  }
}

export {
  DIAS, MOMENTOS, SECCIONES, ETIQUETAS, GRUPOS, PLATOS_POR_HUECO, cadaUno, diaDeHoy, idsDelHueco,
  idDe, modoDe, conModo, elementosDelHueco, fechaLocal, sumarDias, diaDeFecha,
} from './catalogo.js'
export { useDatos } from './useDatos.js'
export { prepararGoogle, pintarBotonGoogle } from './google.js'

// Selector de Google en la página solo con Firebase y con el id de cliente.
export const conSelectorGoogle = !!(GOOGLE_CLIENT_ID && import.meta.env.VITE_FIREBASE_API_KEY)
export { capitalizar, fechaCorta, normalizar, porNombre } from './texto.js'
export { PLATOS_PROPUESTOS } from './propuestos.js'
export { INGREDIENTES_SUGERIDOS, etiquetasDe } from './sugerencias.js'
export { RECETARIO } from './recetario.js'
export { calcularLista, porSecciones } from './lista.js'
export { MESES, FRUTA_TEMPORADA, VERDURA_TEMPORADA } from './temporada.js'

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

// Congelador con el reparto de la semana (desde hoy). undefined mientras
// falta algún dato. { congelados, asignado, para, faltan }
export function useCongelador() {
  const plan = useDatos(fuente.escucharPlan)
  const congelados = useDatos(fuente.escucharCongelador)
  if (!plan || !congelados) return undefined
  return { congelados, ...repartir(plan, congelados) }
}
export { doblesDe } from './congelador.js'

// Resumen de variedad de la semana. undefined mientras falta algún dato.
export function useVariedad() {
  const plan = useDatos(fuente.escucharPlan)
  const platos = useDatos(fuente.escucharPlatos)
  const ingredientes = useDatos(fuente.escucharIngredientes)
  if (!plan || !platos || !ingredientes) return undefined
  return calcularVariedad(plan, platos, ingredientes)
}
