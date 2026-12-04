// Convertir texto (una lista pegada o leída de una captura) en cosas para
// la compra, con su sección de Mercadona.
import { INGREDIENTES_SUGERIDOS } from './sugerencias.js'
import { capitalizar, normalizar } from './texto.js'

// Una línea sin viñetas, casillas ni números delante
// («• Leche», «- [ ] pan», «2. Tomates» → «Leche», «pan», «Tomates»).
export function limpiarLinea(linea) {
  return linea.replace(/^[\s•·*\-–—☐☑✓✔]*(\[[ xX]?\])?\s*(\d+[.)]\s+)?/u, '').trim()
}

// Para comparar sin fijarse en el plural: «Cebollas» = «cebolla».
const canon = (nombre) => normalizar(nombre).split(' ').map((p) => (p.length > 3 ? p.replace(/s$/, '') : p)).join(' ')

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
// que ya está en la lista (`enLista`: nombres de lo que ya hay).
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
