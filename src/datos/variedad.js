// Resumen de variedad de la semana: sale de la semana, los platos (y sus
// etiquetas) y los ingredientes, como la lista de la compra (lista.js).
import { DIAS, MOMENTOS, SECCIONES, idsDelHueco } from './catalogo.js'
import { FRUTA_TEMPORADA, OTRAS_FRUTAS } from './temporada.js'
import { normalizar } from './texto.js'

const SECCION_VERDURA = SECCIONES[0] // «Fruta y verdura»
// Están en «Fruta y verdura» pero no cuentan como verdura.
const NO_VERDURA = [...new Set([...FRUTA_TEMPORADA.flat(), ...OTRAS_FRUTAS, 'Patata', 'Boniato'])]
  .map(normalizar)

// «Limones» empieza por «limon»: se compara la primera palabra sin tildes.
function esVerdura(ing) {
  if (ing.seccion !== SECCION_VERDURA) return false
  const palabra = normalizar(ing.nombre).split(/\s+/)[0]
  return !NO_VERDURA.some((raiz) => palabra.startsWith(raiz))
}

// Etiquetas que se cuentan por veces.
export const ETIQUETAS_VARIEDAD = ['legumbre', 'pescadoAzul', 'integral']

// Devuelve { platos, verduras: [nombres], legumbre: { veces, dias }, pescadoAzul, integral }.
// `platos` cuenta las comidas y cenas con algo puesto.
// Los días son nombres cortos («Lun») en orden y sin repetir; `veces` cuenta
// cada comida o cena con esa etiqueta (aunque la lleven sus dos platos).
export function calcularVariedad(plan, platos, ingredientes) {
  const platoPorId = new Map(platos.map((p) => [p.id, p]))
  const ingPorId = new Map(ingredientes.map((i) => [i.id, i]))
  const verduras = new Map()
  const r = { platos: 0, verduras: [] }
  for (const e of ETIQUETAS_VARIEDAD) r[e] = { veces: 0, dias: [] }

  for (const { clave, nombre } of DIAS) {
    const corto = nombre.slice(0, 3)
    for (const m of MOMENTOS) {
      const delHueco = idsDelHueco(plan[clave]?.[m]).map((id) => platoPorId.get(id)).filter(Boolean)
      if (!delHueco.length) continue
      r.platos++
      // Una comida con entrante y principal cuenta una vez por etiqueta.
      for (const e of ETIQUETAS_VARIEDAD) {
        if (!delHueco.some((p) => p.etiquetas?.includes(e))) continue
        r[e].veces++
        if (!r[e].dias.includes(corto)) r[e].dias.push(corto)
      }
      for (const plato of delHueco) {
        for (const { ingredienteId } of plato.ingredientes ?? []) {
          const ing = ingPorId.get(ingredienteId)
          if (ing && esVerdura(ing)) verduras.set(normalizar(ing.nombre), ing.nombre)
        }
      }
    }
  }

  r.verduras = [...verduras.values()].sort((a, b) => a.localeCompare(b, 'es'))
  return r
}
