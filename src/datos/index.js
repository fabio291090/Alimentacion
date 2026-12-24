// Única puerta de datos para las pantallas.
// Con .env (VITE_FIREBASE_API_KEY) usa Firebase; sin él, el modo demo en memoria.
import { useDatos } from './useDatos.js'
import { calcularLista } from './lista.js'
import { calcularVariedad } from './variedad.js'
import { repartir } from './congelador.js'
import { SECCIONES, fechaLocal, semanaDe, sumarDias } from './catalogo.js'
import { GOOGLE_CLIENT_ID } from './google.js'
import { capitalizar, normalizar } from './texto.js'
import { cantidadSugerida, proponerCantidades } from './cantidadesSugeridas.js'
import { leerCantidad } from './cantidades.js'
import { canon } from './compraTexto.js'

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
  guardarHueco,
  guardarSemana,
  guardarAjustes,
  escucharCompra,
  marcar,
  nuevaCompra,
  escucharCongelador,
  escucharSecciones,
  aprenderSeccion,
  guardarRecorrido,
  moverSeccion,
  cambiarSeccionExtra,
  anadirAlCongelador,
  quitarDelCongelador,
  escucharCongeladorNahia,
  anadirParaNahia,
  editarDeNahia,
  quitarDeNahia,
  escucharAlexa,
  guardarAlexa,
} = fuente

// Lanza la rutina de Alexa que vacía su lista de la compra abriendo su
// enlace (URL Routine Trigger de virtualsmarthome.xyz u otro parecido).
// La respuesta no se puede leer desde otra web: basta con que llegue.
// Falla sin conexión.
export async function vaciarAlexa(enlace) {
  await fetch(enlace, { mode: 'no-cors', cache: 'no-store' })
}

// Los nombres de platos, ingredientes y extras se guardan siempre con la
// primera letra en mayúscula.
export const guardarPlato = (plato) => fuente.guardarPlato({ ...plato, nombre: capitalizar(plato.nombre) })
export const guardarIngrediente = (ing) =>
  fuente.guardarIngrediente({ ...ing, nombre: capitalizar(ing.nombre) })

// Apunta algo a mano en la compra y lo recuerda para «Lo último que
// apuntasteis». `cosas`: la lista de ahora. Si ya estaba apuntado a mano y en
// el carro, se vuelve a poner pendiente en vez de repetirlo. Lo del menú que
// ya está en el carro no se toca: sale aparte, como añadido a mano.
export async function apuntarExtra({ nombre, seccion }, cosas) {
  const bonito = capitalizar(nombre)
  const clave = canon(bonito)
  fuente.recordarReciente(clave, bonito)
  const enCarro = cosas.find((c) => c.extra && c.marcado && canon(c.nombre) === clave)
  if (enCarro) {
    if (enCarro.seccion !== seccion) fuente.cambiarSeccionExtra(enCarro.clave, seccion)
    await fuente.marcar(enCarro.clave, false)
  } else {
    await fuente.anadirExtra({ nombre: bonito, seccion })
  }
}

// Lo apuntado a mano, lo más nuevo primero: [{ nombre, fecha }].
export const escucharRecientes = (aviso) => fuente.escucharRecientes((r) =>
  aviso(Object.values(r).sort((a, b) => b.fecha - a.fecha)))

// Añade los platos propuestos revisados: `lista` = [{ nombre, tipo, etiquetas,
// ingredientes: [{ nombre, seccion, siempreEnCasa }] }]. Reutiliza los
// ingredientes que ya existen (`existentes`) por su nombre sin tildes.
// Cada ingrediente lleva una cantidad orientativa para 4 raciones.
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
        const medida = leerCantidad(cantidadSugerida(ing))?.medida
        await guardarIngrediente({ id: ingId, ...ing, ...(medida && { medida }) })
      }
      ingredientes.push({ ingredienteId: ingId, nota: '', cantidad: cantidadSugerida(ing, p.nombre) })
    }
    await guardarPlato({ id: crypto.randomUUID(), nombre: p.nombre, tipo: p.tipo, etiquetas: p.etiquetas, ingredientes })
  }
}

// Pone las cantidades de `proponerCantidades` (solo las que estaban vacías) y
// apunta cómo se cuenta cada ingrediente que aún no lo tenía.
export { proponerCantidades }
export async function ponerCantidadesSugeridas(propuesta, ingredientes) {
  const porId = new Map(ingredientes.map((i) => [i.id, i]))
  const medidas = new Map()
  for (const { plato, cambios } of propuesta) {
    const nueva = new Map(cambios.map((c) => [c.ingredienteId, c.cantidad]))
    await guardarPlato({
      ...plato,
      ingredientes: plato.ingredientes.map((i) =>
        !i.cantidad?.trim() && nueva.has(i.ingredienteId) ? { ...i, cantidad: nueva.get(i.ingredienteId) } : i),
    })
    for (const c of cambios) {
      const medida = leerCantidad(c.cantidad)?.medida
      if (medida && !porId.get(c.ingredienteId)?.medida && !medidas.has(c.ingredienteId)) medidas.set(c.ingredienteId, medida)
    }
  }
  for (const [id, medida] of medidas) await guardarIngrediente({ ...porId.get(id), medida })
}

export {
  DIAS, MOMENTOS, SECCIONES, ETIQUETAS, GRUPOS, PLATOS_POR_HUECO, cadaUno, diaDeHoy, idsDelHueco,
  idDe, modoDe, conModo, elementosDelHueco, fechaLocal, sumarDias, diaDeFecha, semanaDe, lunesDe,
} from './catalogo.js'
export { useDatos } from './useDatos.js'
export { prepararGoogle, pintarBotonGoogle } from './google.js'

// Selector de Google en la página solo con Firebase y con el id de cliente.
export const conSelectorGoogle = !!(GOOGLE_CLIENT_ID && import.meta.env.VITE_FIREBASE_API_KEY)
export { capitalizar, fechaCorta, normalizar, porNombre } from './texto.js'
export { PLATOS_PROPUESTOS } from './propuestos.js'
export { INGREDIENTES_SUGERIDOS, etiquetasDe } from './sugerencias.js'
export { RECETARIO } from './recetario.js'
export { canon, leerLista, limpiarLinea, recientesLibres, seccionConocida, sugerirProductos } from './compraTexto.js'
export { leerTextoDeImagen, lineasDeCaptura } from './leerImagen.js'
export { tomarImagenCompartida, vieneDeCompartir } from './compartir.js'
export { calcularLista, porSecciones } from './lista.js'
export { MAX_CANTIDAD, MEDIDAS, PASO_TAMBOR, RAPIDAS, leerCantidad, medidaDe, textoCantidad } from './cantidades.js'
export { MESES, FRUTA_TEMPORADA, VERDURA_TEMPORADA } from './temporada.js'

// Secciones del recorrido del hogar, en orden, con «Otros» siempre al final.
// Mientras no llegan (o si el hogar no tiene las suyas), las de SECCIONES.
export const escucharRecorrido = (aviso) => fuente.escucharRecorrido((lista) => {
  const propias = (lista ?? SECCIONES).filter((s) => s !== 'Otros')
  aviso([...propias, 'Otros'])
})
export function useSecciones() {
  return useDatos(escucharRecorrido) ?? SECCIONES
}

// Las dos semanas y cuál toca: { ajustes, semana, semana2, actual,
// siguiente } (actual y siguiente: 'semana' o 'semana2'; iguales con una
// sola semana).
export function escucharPlanes(aviso) {
  const v = {}
  const emitir = () => {
    if (!v.ajustes || !v.semana || !v.semana2) return
    const hoy = fechaLocal()
    aviso({ ...v, actual: semanaDe(hoy, v.ajustes), siguiente: semanaDe(sumarDias(hoy, 7), v.ajustes) })
  }
  const quitar = [
    fuente.escucharAjustes((a) => { v.ajustes = a; emitir() }),
    fuente.escucharSemana('semana', (p) => { v.semana = p; emitir() }),
    fuente.escucharSemana('semana2', (p) => { v.semana2 = p; emitir() }),
  ]
  return () => quitar.forEach((q) => q())
}
// La semana que toca hoy.
export const escucharPlan = (aviso) => escucharPlanes((p) => aviso(p[p.actual]))

// Lista de la compra viva (semana + platos + ingredientes + marcas).
// `cual`: 'actual' o 'siguiente'. undefined mientras falta algún dato.
export function useListaCompra(cual = 'actual') {
  const planes = useDatos(escucharPlanes)
  const plan = planes?.[planes[cual]]
  const platos = useDatos(fuente.escucharPlatos)
  const ingredientes = useDatos(fuente.escucharIngredientes)
  const compra = useDatos(fuente.escucharCompra)
  if (!plan || !platos || !ingredientes || !compra) return undefined
  return calcularLista(plan, platos, ingredientes, compra)
}

// Congelador con el reparto de la semana (desde hoy). undefined mientras
// falta algún dato. { congelados, asignado, para, faltan }
export function useCongelador() {
  const plan = useDatos(escucharPlan)
  const congelados = useDatos(fuente.escucharCongelador)
  if (!plan || !congelados) return undefined
  return { congelados, ...repartir(plan, congelados) }
}
export { doblesDe, RACIONES_COMIDA } from './congelador.js'

// Resumen de variedad de la semana. undefined mientras falta algún dato.
export function useVariedad() {
  const plan = useDatos(escucharPlan)
  const platos = useDatos(fuente.escucharPlatos)
  const ingredientes = useDatos(fuente.escucharIngredientes)
  if (!plan || !platos || !ingredientes) return undefined
  return calcularVariedad(plan, platos, ingredientes)
}
