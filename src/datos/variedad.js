// Resumen de variedad de la semana: sale de la semana, los platos (y sus
// etiquetas) y los ingredientes, como la lista de la compra (lista.js).
import { DIAS, ETIQUETAS, GRUPOS, MOMENTOS, idsDelHueco } from './catalogo.js'
import { FRUTA_TEMPORADA, OTRAS_FRUTAS } from './temporada.js'
import { normalizar } from './texto.js'

const SECCION_VERDURA = 'Fruta y verdura'
// Están en «Fruta y verdura» pero no cuentan como verdura (los huevos
// también están ahí en el Mercadona de Fabio).
const NO_VERDURA = [...new Set([...FRUTA_TEMPORADA.flat(), ...OTRAS_FRUTAS, 'Patata', 'Boniato', 'Huevo', 'Claras'])]
  .map(normalizar)

// «Limones» empieza por «limon»: se compara la primera palabra sin tildes.
function esVerdura(ing) {
  if (ing.seccion !== SECCION_VERDURA) return false
  const palabra = normalizar(ing.nombre).split(/\s+/)[0]
  return !NO_VERDURA.some((raiz) => palabra.startsWith(raiz))
}

const grupoDe = (clave) => ETIQUETAS[clave]?.grupo

// Devuelve { platos, verduras: [nombres], grupos: [{ clave, nombre, icono, veces, dias }] }.
// `platos` cuenta las comidas y cenas con algo puesto. Hay un grupo por
// grupo de etiqueta (Legumbre, Pescado…): `veces` cuenta cada comida o cena
// con alguna etiqueta del grupo (aunque la lleven sus dos platos) y `dias`
// son los índices de los días (0 = lunes) en que aparece.
export function calcularVariedad(plan, platos, ingredientes) {
  const platoPorId = new Map(platos.map((p) => [p.id, p]))
  const ingPorId = new Map(ingredientes.map((i) => [i.id, i]))
  const verduras = new Map()
  const grupos = GRUPOS.map((g) => ({ ...g, veces: 0, dias: [] }))
  const r = { platos: 0, verduras: [], grupos }

  DIAS.forEach(({ clave }, dia) => {
    for (const m of MOMENTOS) {
      const delHueco = idsDelHueco(plan[clave]?.[m]).map((id) => platoPorId.get(id)).filter(Boolean)
      if (!delHueco.length) continue
      r.platos++
      // Una comida con entrante y principal cuenta una vez por grupo.
      const delMomento = new Set(delHueco.flatMap((p) => (p.etiquetas ?? []).map(grupoDe)))
      for (const g of grupos) {
        if (!delMomento.has(g.clave)) continue
        g.veces++
        if (!g.dias.includes(dia)) g.dias.push(dia)
      }
      for (const plato of delHueco) {
        for (const { ingredienteId } of plato.ingredientes ?? []) {
          const ing = ingPorId.get(ingredienteId)
          if (ing && esVerdura(ing)) verduras.set(normalizar(ing.nombre), ing.nombre)
        }
      }
    }
  })

  r.verduras = [...verduras.values()].sort((a, b) => a.localeCompare(b, 'es'))
  return r
}
