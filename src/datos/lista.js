// La lista de la compra no se guarda: sale de la semana, los platos y los
// ingredientes. En `compra` solo hay marcas (clave = ingredienteId) y extras.
import { DIAS, MOMENTOS, SECCIONES, idsParaCocinar } from './catalogo.js'
import { normalizar, porNombre } from './texto.js'

// Unidades que se pueden sumar entre sí: [unidad base, factor].
const UNIDADES = {
  '': ['', 1], ud: ['', 1], uds: ['', 1], unidad: ['', 1], unidades: ['', 1],
  g: ['g', 1], gr: ['g', 1], grs: ['g', 1], gramo: ['g', 1], gramos: ['g', 1],
  kg: ['g', 1000], kilo: ['g', 1000], kilos: ['g', 1000],
  ml: ['ml', 1], l: ['ml', 1000], litro: ['ml', 1000], litros: ['ml', 1000],
}

const redondear = (n) => String(Math.round(n * 100) / 100).replace('.', ',')

// Suma cantidades escritas a mano («4», «200 g», «1,5 kg»). Lo que no se
// entiende (o tiene otra unidad) se añade tal cual: «8 · 300 g · un puñado».
export function sumarCantidades(textos) {
  const sumas = new Map()
  const sueltos = []
  const nombres = new Map()
  for (const texto of textos) {
    const t = (texto ?? '').trim()
    if (!t) continue
    const m = t.match(/^(\d+(?:[.,]\d+)?)\s*(.*)$/)
    const unidad = m && normalizar(m[2]).replace(/\.$/, '')
    if (m && unidad in UNIDADES) {
      const [base, factor] = UNIDADES[unidad]
      sumas.set(base, (sumas.get(base) ?? 0) + Number(m[1].replace(',', '.')) * factor)
    } else if (m) {
      // Otra unidad («2 latas»): suma con las que se escriban igual.
      // Sin fijarse en el plural («1 lata» y «2 latas»); se escribe la forma
      // que salió primero.
      const clave = `x:${unidad.replace(/e?s$/, '')}`
      if (!nombres.has(clave)) nombres.set(clave, m[2].trim())
      sumas.set(clave, (sumas.get(clave) ?? 0) + Number(m[1].replace(',', '.')))
    } else if (!sueltos.includes(t)) sueltos.push(t)
  }
  const partes = [...sumas].map(([base, n]) => {
    if (base.startsWith('x:')) return `${redondear(n)} ${nombres.get(base)}`
    if (base === 'g' && n >= 1000) return `${redondear(n / 1000)} kg`
    if (base === 'ml' && n >= 1000) return `${redondear(n / 1000)} l`
    return base ? `${redondear(n)} ${base}` : redondear(n)
  })
  return [...partes, ...sueltos].join(' · ')
}

// Devuelve { cosas, enCasa }:
// - cosas: [{ clave, nombre, seccion, platos: [nombres], cantidad, extra, marcado, marcadoPor }]
//   (cantidad: la suma de lo que lleva cada plato cada vez que sale; '' si no hay)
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
    for (const { ingredienteId, cantidad } of plato.ingredientes ?? []) {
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
          cantidades: [],
          extra: false,
          marcado: !!marca?.marcado,
          marcadoPor: marca?.marcadoPor ?? null,
        })
      }
      cosas.get(ing.id).cantidades.push(cantidad)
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
      cantidad: '',
      extra: true,
      marcado: !!c.marcado,
      marcadoPor: c.marcadoPor ?? null,
    })
  }

  for (const c of cosas.values()) {
    if (!c.cantidades) continue
    c.cantidad = sumarCantidades(c.cantidades)
    delete c.cantidades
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
