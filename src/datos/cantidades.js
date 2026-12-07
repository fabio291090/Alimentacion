// Cantidad de un ingrediente en un plato. Se guarda como texto («2», «150 g»,
// «200 ml» o lo que se escriba a mano) para que la compra la sume con
// `sumarCantidades` (lista.js). Cada ingrediente recuerda su `medida`.
import { normalizar } from './texto.js'

export const MEDIDAS = [
  ['u', 'uds'],
  ['g', 'g'],
  ['ml', 'ml'],
]

// Tambor de gramos y mililitros: de 10 en 10 hasta 2 kg o 2 l.
export const PASO_TAMBOR = 10
export const MAX_CANTIDAD = { u: 20, g: 2000, ml: 2000 }

// Botones rápidos de la hoja.
export const RAPIDAS = {
  u: [1, 2, 3, 4, 5, 6, 8, 10],
  g: [50, 100, 150, 200, 250, 400, 500, 1000],
  ml: [50, 100, 200, 250, 400, 500, 750, 1000],
}

// Palabra → [medida, factor].
const UNIDADES = {
  '': ['u', 1], ud: ['u', 1], uds: ['u', 1], unidad: ['u', 1], unidades: ['u', 1],
  g: ['g', 1], gr: ['g', 1], grs: ['g', 1], gramo: ['g', 1], gramos: ['g', 1],
  kg: ['g', 1000], kilo: ['g', 1000], kilos: ['g', 1000],
  ml: ['ml', 1], l: ['ml', 1000], litro: ['ml', 1000], litros: ['ml', 1000],
}

// «1,5 kg» → { medida: 'g', n: 1500 }. null si no se entiende («un puñado»).
export function leerCantidad(texto) {
  const m = (texto ?? '').trim().match(/^(\d+(?:[.,]\d+)?)\s*(.*)$/)
  if (!m) return null
  const unidad = UNIDADES[normalizar(m[2]).replace(/\.$/, '')]
  if (!unidad) return null
  const n = Number(m[1].replace(',', '.')) * unidad[1]
  return { medida: unidad[0], n: unidad[0] === 'u' ? n : Math.round(n) }
}

const decimal = (n) => String(Math.round(n * 100) / 100).replace('.', ',')

// (1500, 'g') → «1,5 kg»; (2, 'u') → «2»; sin cantidad → ''.
export function textoCantidad(n, medida) {
  if (!n) return ''
  if (medida === 'u') return decimal(n)
  const [base, grande] = medida === 'g' ? ['g', 'kg'] : ['ml', 'l']
  return n >= 1000 ? `${decimal(n / 1000)} ${grande}` : `${n} ${base}`
}

// La medida guardada en el ingrediente; si no tiene, la de su cantidad; si
// tampoco, unidades.
export function medidaDe(ingrediente, cantidad) {
  return ingrediente?.medida ?? leerCantidad(cantidad)?.medida ?? 'u'
}
