// Convertir texto (una lista pegada o leída de una captura) en cosas para
// la compra, con su sección de Mercadona.
import { INGREDIENTES_SUGERIDOS } from './sugerencias.js'
import { capitalizar, normalizar } from './texto.js'

// Una línea sin viñetas, casillas ni números delante
// («• Leche», «- [ ] pan», «2. Tomates» → «Leche», «pan», «Tomates»).
export function limpiarLinea(linea) {
  return linea.replace(/^[\s•·*\-–—☐☑✓✔]*(\[[ xX]?\])?\s*(\d+[.)]\s+)?/u, '').trim()
}

// Para comparar sin fijarse en el plural: «Cebollas» = «cebolla»,
// «limones» = «limón», «nueces» = «nuez». El resultado no se enseña.
const raiz = (p) => (p.length > 3 ? p.replace(/s$/, '').replace(/e$/, '').replace(/z$/, 'c') : p)
export const canon = (nombre) => normalizar(nombre).split(/\s+/).map(raiz).join(' ')

// Sección de un nombre: la de un ingrediente que se llama igual, la que se
// aprendió en el hogar (`aprendidas`: nombre sin tildes → sección), la de
// los sugeridos, o null si no se sabe.
export function seccionConocida(nombre, ingredientes, aprendidas) {
  const clave = canon(nombre)
  return ingredientes.find((i) => canon(i.nombre) === clave)?.seccion
    ?? Object.entries(aprendidas ?? {}).find(([k]) => canon(k) === clave)?.[1]
    ?? INGREDIENTES_SUGERIDOS.find((i) => canon(i.nombre) === clave)?.seccion
    ?? null
}

// Líneas → [{ nombre, seccion | null }], sin repetir ni volver a poner lo
// que ya está sin comprar (`enLista`: nombres de lo pendiente; lo que ya
// está en el carro no cuenta: si se pide otra vez, hace falta otra vez).
export function leerLista(lineas, ingredientes, aprendidas, enLista = new Set()) {
  const vistos = new Set([...enLista].map(canon))
  const cosas = []
  for (const linea of lineas) {
    const nombre = limpiarLinea(linea)
    const clave = canon(nombre)
    if (!clave || vistos.has(clave)) continue
    vistos.add(clave)
    const conocido = ingredientes.find((i) => canon(i.nombre) === clave)
      ?? INGREDIENTES_SUGERIDOS.find((i) => canon(i.nombre) === clave)
    cosas.push({
      nombre: conocido?.nombre ?? capitalizar(nombre),
      seccion: seccionConocida(nombre, ingredientes, aprendidas),
    })
  }
  return cosas
}

// Al escribir en «Añadir a la compra»: productos que encajan, primero el que
// se llama igual, luego los que empiezan igual y, dentro, los apuntados hace poco y los del hogar.
// Devuelve [{ nombre, ya }]; `ya`: está en la lista sin comprar (`enLista`).
export function sugerirProductos(texto, ingredientes, recientes, enLista, cuantos = 5) {
  const q = normalizar(texto)
  if (!q) return []
  const pendientes = new Set([...enLista].map(canon))
  const vistos = new Set()
  const encajan = []
  for (const { nombre } of [...recientes, ...ingredientes, ...INGREDIENTES_SUGERIDOS]) {
    const clave = canon(nombre)
    if (vistos.has(clave) || !normalizar(nombre).includes(q)) continue
    vistos.add(clave)
    encajan.push({ nombre, ya: pendientes.has(clave) })
  }
  // 0: es justo eso; 1: empieza igual; 2: lo lleva dentro.
  const orden = ({ nombre }) => {
    if (canon(nombre) === canon(q)) return 0
    return normalizar(nombre).startsWith(q) ? 1 : 2
  }
  return encajan.sort((a, b) => orden(a) - orden(b)).slice(0, cuantos)
}

// Lo último apuntado a mano que ahora no está pendiente, lo más nuevo primero.
export function recientesLibres(recientes, enLista, cuantos = 8) {
  const pendientes = new Set([...enLista].map(canon))
  return recientes.filter((r) => !pendientes.has(canon(r.nombre))).slice(0, cuantos)
}
