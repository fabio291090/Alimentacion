// Platos que pidió Fabio (1-dic-2026), con los ingredientes que se suponen.
// En Platos sale una tarjeta para revisarlos: cada ingrediente viene marcado
// (`si`) o como posible sin marcar (`quiza`); se marcan y desmarcan antes de
// añadirlos. Un ingrediente que ya existe (mismo nombre sin tildes ni
// mayúsculas) se reutiliza; si no, se crea en su sección.

import { seccionNueva } from './secciones.js'

const FRUTA = 'Fruta y verdura'
const PAN = 'Panadería y pastelería'
const HUEVOS = 'Huevos, leche y mantequilla'
const QUESOS = 'Charcutería y quesos'
const CONSERVAS = 'Conservas, caldos y cremas'
const SECOS = 'Arroz, legumbres y pasta'
const ESPECIAS = 'Aceite, especias y salsas'
const CEREALES = 'Cereales y galletas'

// Nombre → sección (y si está siempre en casa) para crear los que falten.
const INGREDIENTES = {
  'Aceite de oliva virgen extra': [ESPECIAS, true],
  'Sal yodada': [ESPECIAS, true],
  Aceitunas: [CONSERVAS],
  Aguacate: [FRUTA],
  Ajo: [FRUTA],
  Albahaca: [FRUTA],
  Arroz: [SECOS],
  Atún: [CONSERVAS],
  'Caldo de verduras': [CONSERVAS],
  Calabacín: [FRUTA],
  Cebolla: [FRUTA],
  Cebollino: [FRUTA],
  Champiñones: [FRUTA],
  Garbanzos: [SECOS],
  Huevos: [HUEVOS],
  Limón: [FRUTA],
  Maíz: [CONSERVAS],
  Mayonesa: [ESPECIAS],
  'Nata para cocinar': [HUEVOS],
  'Pan integral': [PAN],
  Panceta: [QUESOS],
  Pasta: [SECOS],
  Patatas: [FRUTA],
  Pepino: [FRUTA],
  Perejil: [FRUTA],
  Pimentón: [ESPECIAS],
  'Pimienta negra': [ESPECIAS],
  'Pimiento rojo': [FRUTA],
  'Pimiento verde': [FRUTA],
  Piñones: [CEREALES],
  'Queso fresco batido': [QUESOS],
  'Queso parmesano': [QUESOS],
  Quinoa: [SECOS],
  'Salsa pesto': [ESPECIAS],
  Tomate: [FRUTA],
  'Tomate triturado': [CONSERVAS],
  Vainas: [FRUTA],
  Vinagre: [ESPECIAS],
  Zanahoria: [FRUTA],
}

const ACEITE = 'Aceite de oliva virgen extra'
const SAL = 'Sal yodada'

// [nombre, tipo, etiquetas, ingredientes marcados, posibles sin marcar]
const LISTA = [
  ['Vainas con patatas y zanahoria', 'ambos', ['verdura'],
    ['Vainas', 'Patatas', 'Zanahoria', ACEITE, SAL], ['Ajo', 'Pimentón', 'Huevos']],
  ['Revuelto de champiñones', 'cena', ['huevo', 'verdura'],
    ['Huevos', 'Champiñones', 'Ajo', ACEITE, SAL], ['Perejil', 'Cebolla']],
  ['Tortilla francesa', 'cena', ['huevo'],
    ['Huevos', ACEITE, SAL], ['Cebollino', 'Queso fresco batido']],
  ['Tortilla de patatas', 'ambos', ['huevo'],
    ['Huevos', 'Patatas', ACEITE, SAL], ['Cebolla']],
  ['Zarangollo', 'ambos', ['huevo', 'verdura'],
    ['Calabacín', 'Cebolla', 'Huevos', ACEITE, SAL], ['Patatas']],
  ['Arroz con pimiento verde y zanahoria', 'comida', ['arroz', 'verdura'],
    ['Arroz', 'Pimiento verde', 'Zanahoria', 'Cebolla', 'Ajo', 'Caldo de verduras', ACEITE, SAL],
    ['Pimentón', 'Tomate triturado']],
  ['Ensalada de garbanzos', 'comida', ['legumbre', 'verdura'],
    ['Garbanzos', 'Tomate', 'Pimiento rojo', 'Cebolla', 'Pepino', 'Vinagre', ACEITE, SAL],
    ['Atún', 'Huevos', 'Maíz', 'Aguacate']],
  ['Gazpacho', 'ambos', ['verdura'],
    ['Tomate', 'Pimiento verde', 'Pepino', 'Ajo', 'Vinagre', ACEITE, SAL], ['Cebolla', 'Pan integral']],
  ['Ensalada de quinoa', 'ambos', ['integral', 'verdura'],
    ['Quinoa', 'Tomate', 'Pepino', 'Pimiento rojo', 'Cebolla', 'Limón', ACEITE, SAL],
    ['Aguacate', 'Garbanzos', 'Maíz']],
  ['Ensalada de arroz', 'comida', ['arroz', 'pescadoAzul', 'verdura'],
    ['Arroz', 'Tomate', 'Maíz', 'Atún', 'Pimiento rojo', ACEITE, SAL],
    ['Huevos', 'Aceitunas', 'Zanahoria', 'Pepino']],
  ['Ensalada de pasta', 'comida', ['pasta', 'pescadoAzul'],
    ['Pasta', 'Tomate', 'Atún', 'Maíz', ACEITE, SAL],
    ['Huevos', 'Aceitunas', 'Pimiento rojo', 'Pepino']],
  ['Ensalada de patata', 'ambos', ['huevo', 'pescadoAzul'],
    ['Patatas', 'Huevos', 'Atún', 'Cebolla', 'Vinagre', ACEITE, SAL],
    ['Mayonesa', 'Aceitunas', 'Pimiento rojo', 'Tomate']],
  ['Pasta carbonara', 'comida', ['pasta', 'huevo', 'carne'],
    ['Pasta', 'Huevos', 'Panceta', 'Queso parmesano', 'Pimienta negra', SAL],
    ['Nata para cocinar', 'Cebolla', 'Ajo']],
  ['Huevos fritos', 'ambos', ['huevo'],
    ['Huevos', ACEITE, SAL], ['Patatas', 'Pan integral', 'Pimiento verde']],
  ['Pasta al pesto', 'comida', ['pasta'],
    ['Pasta', 'Albahaca', 'Piñones', 'Ajo', 'Queso parmesano', ACEITE, SAL], ['Salsa pesto']],
]

const ing = (nombre) => {
  const [seccion, siempreEnCasa = false] = INGREDIENTES[nombre]
  return { nombre, seccion: seccionNueva(nombre, seccion), siempreEnCasa }
}

export const PLATOS_PROPUESTOS = LISTA.map(([nombre, tipo, etiquetas, si, quiza]) => ({
  nombre,
  tipo,
  etiquetas,
  si: si.map(ing),
  quiza: quiza.map(ing),
}))
