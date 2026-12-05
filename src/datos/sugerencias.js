// Ingredientes comunes para sugerir al escribir uno nuevo (con su sección de
// Mercadona, así no hay que elegirla) y etiquetas que se ponen solas al
// añadir un ingrediente a un plato.
import { INGREDIENTES_INICIALES } from './iniciales.js'
import { seccionNueva } from './secciones.js'
import { normalizar } from './texto.js'

const FRUTA = 'Fruta y verdura'
const PAN = 'Panadería y pastelería'
const HUEVOS = 'Huevos, leche y mantequilla'
const QUESOS = 'Charcutería y quesos'
const PESCADO = 'Marisco y pescado'
const CONGELADOS = 'Congelados'
const CONSERVAS = 'Conservas, caldos y cremas'
const SECOS = 'Arroz, legumbres y pasta'
const ESPECIAS = 'Aceite, especias y salsas'
const CEREALES = 'Cereales y galletas'
const YOGURES = 'Postres y yogures'

const MAS = {
  [FRUTA]: [
    'Albahaca', 'Eneldo', 'Perejil', 'Cilantro', 'Jengibre', 'Remolacha', 'Apio', 'Nabo',
    'Repollo', 'Coles de Bruselas', 'Lombarda', 'Canónigos', 'Escarola', 'Judías verdes',
    'Habas', 'Cebolla morada', 'Cebolleta', 'Tomate cherry', 'Manzana', 'Pera', 'Uva',
    'Fresas', 'Melón', 'Sandía', 'Granada', 'Mango', 'Piña', 'Lima',
  ],
  [SECOS]: [
    'Pasta integral', 'Arroz integral', 'Arroz basmati', 'Cuscús', 'Cuscús integral',
    'Bulgur', 'Trigo sarraceno', 'Pasta de garbanzos', 'Azukis', 'Alubias pintas',
    'Fideos', 'Soja texturizada fina',
  ],
  [QUESOS]: [
    'Tofu ahumado', 'Tofu sedoso', 'Tempeh', 'Seitán', 'Queso rallado', 'Queso parmesano',
    'Queso feta', 'Mozzarella', 'Queso de cabra', 'Requesón', 'Jamón cocido', 'Pavo en lonchas',
    'Panceta', 'Chorizo', 'Jamón serrano',
    // La app no tiene sección de carne: va con la charcutería.
    'Pollo', 'Pechuga de pollo', 'Pavo', 'Ternera', 'Carne picada', 'Cerdo', 'Lomo',
  ],
  [PESCADO]: [
    'Salmón', 'Merluza', 'Bacalao', 'Lubina', 'Dorada', 'Sardinas', 'Boquerones', 'Caballa fresca',
    'Atún fresco', 'Gallo', 'Rape', 'Sepia', 'Calamares', 'Gambas', 'Langostinos', 'Mejillones',
    'Almejas', 'Pulpo',
  ],
  [HUEVOS]: ['Claras de huevo', 'Leche', 'Mantequilla', 'Bebida de avena'],
  [CONGELADOS]: ['Espinacas congeladas', 'Edamame', 'Brócoli congelado', 'Merluza congelada', 'Salmón congelado'],
  [CONSERVAS]: [
    'Garbanzos cocidos', 'Lentejas cocidas', 'Alubias cocidas', 'Caldo de verduras',
    'Caldo de pescado', 'Aceitunas', 'Tomate frito', 'Mejillones en conserva', 'Berberechos',
    'Atún al natural', 'Salmón ahumado', 'Corazones de alcachofa',
  ],
  [ESPECIAS]: [
    'Pimienta negra', 'Orégano', 'Cúrcuma', 'Laurel', 'Tomillo', 'Romero', 'Comino molido',
    'Pimentón dulce', 'Pimentón picante', 'Vinagre', 'Mostaza', 'Tahini', 'Salsa pesto',
    'Levadura nutricional', 'Ajo en polvo', 'Nuez moscada', 'Mayonesa',
  ],
  [CEREALES]: ['Almendras', 'Pipas de calabaza', 'Sésamo', 'Piñones', 'Pasas', 'Dátiles', 'Copos de maíz'],
  [PAN]: ['Pan rallado', 'Pan de centeno', 'Masa de pizza', 'Pan de molde integral'],
  [YOGURES]: ['Yogur griego', 'Yogur de soja'],
  // Para que una lista pegada en Compra caiga en su sección.
  'Agua y refrescos': ['Agua', 'Agua con gas'],
  'Limpieza y hogar': [
    'Papel higiénico', 'Papel de cocina', 'Lavavajillas', 'Detergente', 'Suavizante', 'Lejía',
    'Friegasuelos', 'Bolsas de basura', 'Estropajos', 'Gel de ducha', 'Champú', 'Pasta de dientes',
    'Desodorante', 'Papel de aluminio', 'Papel de horno', 'Film transparente',
  ],
}

// Sin repetir (por nombre sin tildes); los de la lista de Fabio primero.
const vistos = new Set()
export const INGREDIENTES_SUGERIDOS = [
  ...INGREDIENTES_INICIALES,
  ...Object.entries(MAS).flatMap(([seccion, nombres]) =>
    nombres.map((nombre) => ({ nombre, seccion: seccionNueva(nombre, seccion), siempreEnCasa: false }))),
].filter((i) => {
  const k = normalizar(i.nombre)
  if (vistos.has(k)) return false
  vistos.add(k)
  return true
})

// Etiqueta según el comienzo del nombre (sin tildes). El primero que encaja
// gana, así «pasta de lentejas» va antes que «pasta».
const REGLAS = [
  [['pasta de lentejas', 'pasta de garbanzos'], ['legumbre', 'pasta']],
  [['lenteja', 'garbanzo', 'alubia', 'judion', 'azuki', 'hummus', 'habas', 'guisante'], ['legumbre']],
  [['tofu', 'soja texturizada', 'tempeh', 'edamame'], ['tofu']],
  [['salmon', 'sardin', 'caballa', 'atun', 'boqueron', 'anchoa', 'trucha', 'emperador', 'bonito'], ['pescadoAzul']],
  [['merluza', 'bacalao', 'lubina', 'dorada', 'gallo', 'rape', 'lenguado', 'abadejo', 'panga'], ['pescadoBlanco']],
  [['huevo', 'claras'], ['huevo']],
  [['pollo', 'pechuga', 'pavo', 'ternera', 'cerdo', 'lomo', 'carne', 'panceta', 'chorizo', 'jamon', 'cordero', 'bacon'], ['carne']],
  [['brocoli', 'coliflor', 'coles', 'col', 'kale', 'repollo', 'lombarda', 'romanesco'], ['crucifera']],
  [['espinaca', 'acelga', 'rucula', 'lechuga', 'canonigo', 'escarola'], ['hojaVerde']],
  [['arroz integral'], ['arroz', 'integral']],
  [['arroz', 'fideos de arroz'], ['arroz']],
  [['pasta integral'], ['pasta', 'integral']],
  [['pasta', 'fideos', 'macarron', 'espagueti', 'lasana'], ['pasta']],
  [['pan integral', 'panecillos integrales', 'tortillas integrales', 'pan de molde integral', 'cuscus integral',
    'avena', 'quinoa', 'bulgur', 'trigo sarraceno', 'pan de centeno'], ['integral']],
]

// Etiquetas que sugiere un ingrediente («Lentejas rojas» → ['legumbre']).
export function etiquetasDe(nombre) {
  const n = normalizar(nombre)
  for (const [prefijos, etiquetas] of REGLAS) {
    if (prefijos.some((p) => n === p || n.startsWith(`${p} `) || (p.length > 3 && n.startsWith(p)))) return etiquetas
  }
  return []
}
