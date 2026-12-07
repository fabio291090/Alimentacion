// Cantidades orientativas para 4 raciones (lo que se suele cocinar), para
// rellenar las que faltan en los platos. Luego se revisan a mano.
// Número solo = unidades; «300 g», «400 ml»; o texto libre («1 cdta»).
import { normalizar } from './texto.js'

const TABLA = {
  // Legumbre seca y cocida
  lentejas: '300 g', 'lentejas rojas': '300 g', 'lentejas pardinas': '300 g',
  garbanzos: '300 g', alubias: '300 g', azukis: '300 g', edamame: '300 g',
  'lentejas cocidas': '800 g', 'garbanzos cocidos': '800 g', 'alubias cocidas': '800 g',
  'alubias blancas cocidas': '800 g', hummus: '300 g',
  // Cereales y pasta
  arroz: '320 g', pasta: '320 g', macarrones: '320 g', fideos: '320 g', 'fideos de arroz': '250 g',
  quinoa: '240 g', cuscus: '240 g', bulgur: '240 g', 'trigo sarraceno': '240 g',
  'soja texturizada': '150 g', avena: '160 g',
  // Pescado y marisco
  salmon: '600 g', merluza: '600 g', bacalao: '600 g', rape: '600 g', gallo: '600 g',
  lubina: '4', dorada: '4', sardinas: '800 g', boquerones: '600 g', caballa: '600 g',
  'atun fresco': '600 g', atun: '3', 'atun al natural': '3', 'atun en lata': '3',
  'sardinas en lata': '3', sardinillas: '3', mejillones: '1,5 kg', 'mejillones en conserva': '2',
  almejas: '500 g', berberechos: '2', gambas: '400 g', langostinos: '400 g', calamares: '600 g',
  sepia: '600 g', pulpo: '800 g', 'salmon ahumado': '200 g',
  // Proteína vegetal y carne
  tofu: '400 g', tempeh: '400 g', seitan: '400 g',
  pollo: '600 g', 'pechuga de pollo': '600 g', pavo: '600 g', ternera: '600 g', cerdo: '600 g',
  lomo: '600 g', 'carne picada': '500 g', chorizo: '100 g', panceta: '150 g',
  'jamon serrano': '100 g', 'jamon cocido': '100 g', 'pavo en lonchas': '100 g',
  // Huevos y lácteos (los huevos dependen del plato: ver huevosPara)
  'claras de huevo': '300 ml', 'nata para cocinar': '200 ml', leche: '500 ml',
  'bebida de soja': '500 ml', 'bebida de avena': '500 ml', mantequilla: '20 g',
  'queso rallado': '80 g', 'queso parmesano': '50 g', 'queso feta': '200 g', mozzarella: '125 g',
  'queso de cabra': '150 g', 'queso fresco batido': '250 g', requeson: '250 g',
  'yogur natural': '2', 'yogur griego': '2', 'yogur de soja': '2', kefir: '250 ml',
  // Verdura por unidades
  cebolla: '1', 'cebolla morada': '1', cebolleta: '2', 'pimiento rojo': '1', 'pimiento verde': '1',
  zanahoria: '2', calabacin: '2', berenjena: '2', puerro: '2', tomate: '4', pepino: '1',
  aguacate: '2', limon: '1', lima: '1', brocoli: '1', coliflor: '1', lechuga: '1', col: '1',
  repollo: '1', lombarda: '1', escarola: '1', boniato: '2', remolacha: '2', nabo: '1',
  alcachofas: '6',
  // Verdura a peso
  patatas: '800 g', calabaza: '800 g', espinacas: '300 g', 'espinacas congeladas': '400 g',
  acelgas: '500 g', kale: '200 g', rucula: '100 g', canonigos: '125 g', champinones: '400 g',
  setas: '400 g', 'mezcla de setas': '400 g', 'setas variadas': '400 g', 'judias verdes': '500 g',
  vainas: '500 g', guisantes: '300 g', habas: '400 g', 'tomate cherry': '250 g',
  'verdura variada congelada': '400 g', menestra: '400 g', 'brocoli congelado': '400 g',
  'coles de bruselas': '500 g', 'corazones de alcachofa': '1', 'pimiento asado': '200 g',
  'esparragos trigueros': '1 manojo', apio: '2 ramas', jengibre: '1 trozo', ajo: '2 dientes',
  perejil: '1 manojo', cilantro: '1 manojo', albahaca: '1 manojo', eneldo: '1 manojo',
  cebollino: '1 manojo',
  // Conservas, caldos y salsas
  'tomate triturado': '400 g', 'tomate frito': '200 g', 'caldo de verduras': '1 l',
  'caldo de pescado': '1 l', 'leche de coco ligera': '400 ml', aceitunas: '100 g',
  alcaparras: '1 cda', maiz: '150 g', 'salsa pesto': '1', gazpacho: '1 l',
  // Aceite, especias y condimentos
  aceite: '4 cdas', sal: '1 pizca', vinagre: '2 cdas', 'salsa de soja': '3 cdas', mostaza: '1 cda',
  tahini: '2 cdas', mayonesa: '2 cdas', 'levadura nutricional': '2 cdas', laurel: '2 hojas',
  pimenton: '1 cdta', comino: '1 cdta', curry: '1 cdta', curcuma: '1 cdta', canela: '1 cdta',
  'nuez moscada': '1 pizca', pimienta: '1 pizca', oregano: '1 cdta', romero: '1 cdta',
  tomillo: '1 cdta', 'ajo en polvo': '1 cdta',
  // Pan, frutos secos y fruta
  pan: '1', 'pan rallado': '50 g', 'tortillas integrales para wrap': '8', 'masa de pizza': '1',
  'panecillos integrales': '4', nueces: '50 g', almendras: '50 g', pinones: '30 g',
  sesamo: '1 cda', pasas: '40 g', 'pipas de calabaza': '30 g', 'semillas de chia': '2 cdas',
  manzana: '4', pera: '4', platano: '4', naranja: '4', mandarina: '8', kiwi: '4', caqui: '4',
  fresas: '500 g', arandanos: '125 g', uva: '500 g', mango: '1', pina: '1', melon: '1',
  sandia: '1', granada: '1', datiles: '8',
}

// Si no está en la tabla, por su sección.
const POR_SECCION = {
  'Fruta y verdura': '2',
  'Marisco y pescado': '600 g',
  'Arroz, legumbres y pasta': '320 g',
  Congelados: '400 g',
  'Conservas, caldos y cremas': '1',
  'Aceite, especias y salsas': '1 cdta',
  'Charcutería y quesos': '200 g',
  'Cereales y galletas': '50 g',
  'Postres y yogures': '4',
}

const LEGUMBRE_CEREAL = /^(lentejas|garbanzos|alubias|azukis|arroz|pasta|macarrones|fideos|quinoa|cuscus|bulgur)/

function huevosPara(plato) {
  if (/huevo duro|carbonara/.test(plato)) return '4'
  if (/revuelto/.test(plato)) return '6'
  if (/tortilla|shakshuka|huevos rotos|huevos fritos/.test(plato)) return '8'
  return '4'
}

// «Cebollas» → cebolla, «Limones» → limon: prueba también sin el plural de
// la primera palabra.
function variantes(nombre) {
  const [primera, ...resto] = nombre.split(' ')
  const cola = resto.length ? ` ${resto.join(' ')}` : ''
  return [nombre, primera.replace(/s$/, '') + cola, primera.replace(/es$/, '') + cola]
}

// La clave más larga de la tabla que coincide con el nombre o con su principio.
function buscar(nombre) {
  let mejor = null
  for (const v of variantes(nombre)) {
    for (const clave of Object.keys(TABLA)) {
      if ((v === clave || v.startsWith(`${clave} `)) && (!mejor || clave.length > mejor.length)) mejor = clave
    }
  }
  return mejor && TABLA[mejor]
}

// Cantidad orientativa de `ingrediente` ({ nombre, seccion }) en el plato de
// nombre `nombrePlato`, para 4 raciones.
export function cantidadSugerida(ingrediente, nombrePlato = '') {
  const nombre = normalizar(ingrediente.nombre)
  const plato = normalizar(nombrePlato)
  if (/^huevos?$/.test(nombre)) return huevosPara(plato)
  let c = buscar(nombre) ?? POR_SECCION[ingrediente.seccion] ?? '1'
  // En ensalada o hummus, menos legumbre y cereal; en crema, más verdura.
  if (/ensalada|hummus/.test(plato) && LEGUMBRE_CEREAL.test(nombre)) {
    c = { '300 g': '200 g', '320 g': '200 g', '240 g': '160 g', '800 g': '400 g' }[c] ?? c
  }
  if (/^crema/.test(plato)) c = { calabaza: '1 kg', calabacin: '4', puerro: '3' }[variantes(nombre)[1]] ?? c
  return c
}

// Platos con ingredientes sin cantidad y lo que se les pondría:
// [{ plato, cambios: [{ ingredienteId, nombre, cantidad }] }].
export function proponerCantidades(platos, ingredientes) {
  const porId = new Map(ingredientes.map((i) => [i.id, i]))
  return platos
    .map((plato) => ({
      plato,
      cambios: (plato.ingredientes ?? [])
        .filter((i) => !i.cantidad?.trim() && porId.has(i.ingredienteId))
        .map((i) => {
          const ing = porId.get(i.ingredienteId)
          return { ingredienteId: ing.id, nombre: ing.nombre, cantidad: cantidadSugerida(ing, plato.nombre) }
        }),
    }))
    .filter((p) => p.cambios.length)
}
