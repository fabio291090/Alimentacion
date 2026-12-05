// La lista de la compra no se guarda: sale de la semana, los platos y los
// ingredientes. En `compra` solo hay marcas (clave = ingredienteId) y extras.
import { DIAS, MOMENTOS, SECCIONES, idsParaCocinar } from './catalogo.js'
import { porNombre } from './texto.js'

// Devuelve { cosas, enCasa }:
// - cosas: [{ clave, nombre, seccion, platos: [nombres], extra, marcado, marcadoPor }]
// - enCasa: nombres de los ingredientes «siempre en casa» de la semana.
export function calcularLista(plan, platos, ingredientes, compra) {
  const platoPorId = new Map(platos.map((p) => [p.id, p]))
  const ingPorId = new Map(ingredientes.map((i) => [i.id, i]))
  const marcas = new Map(compra.map((c) => [c.clave, c]))
  const cosas = new Map()
  const enCasa = new Set()

  // Todos los platos de la semana (un hueco puede tener dos).
  const platosSemana = DIAS.flatMap(({ clave }) => MOMENTOS.flatMap((m) => idsParaCocinar(plan[clave]?.[m])))
    .map((id) => platoPorId.get(id))
    .filter(Boolean)

  for (const plato of platosSemana) {
    for (const { ingredienteId } of plato.ingredientes ?? []) {
      const ing = ingPorId.get(ingredienteId)
      if (!ing) continue
      if (ing.siempreEnCasa) {
        enCasa.add(ing.nombre)
        continue
      }
      if (!cosas.has(ing.id)) {
        const marca = marcas.get(ing.id)
        cosas.set(ing.id, {
          clave: ing.id,
          nombre: ing.nombre,
          seccion: ing.seccion,
          platos: [],
          extra: false,
          marcado: !!marca?.marcado,
          marcadoPor: marca?.marcadoPor ?? null,
        })
      }
      const lista = cosas.get(ing.id).platos
      if (!lista.includes(plato.nombre)) lista.push(plato.nombre)
    }
  }

  for (const c of compra) {
    if (!c.extra) continue
    cosas.set(c.clave, {
      clave: c.clave,
      nombre: c.nombre,
      seccion: c.seccion,
      platos: [],
      extra: true,
      marcado: !!c.marcado,
      marcadoPor: c.marcadoPor ?? null,
    })
  }

  return { cosas: [...cosas.values()], enCasa: [...enCasa].sort((a, b) => a.localeCompare(b, 'es')) }
}

// Agrupa por sección de Mercadona en el orden del recorrido (`orden`, las
// del hogar). Una sección desconocida (o vacía) va a «Otros».
export function porSecciones(cosas, orden = SECCIONES) {
  const grupos = new Map([...orden, 'Otros'].map((s) => [s, []]))
  for (const c of cosas) (grupos.get(c.seccion) ?? grupos.get('Otros')).push(c)
  return [...grupos]
    .filter(([, lista]) => lista.length)
    .map(([seccion, lista]) => ({ seccion, cosas: lista.sort(porNombre) }))
}
