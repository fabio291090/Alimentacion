// Secciones de Mercadona: paso de las antiguas (hasta el 5-dic-2026, 14
// genéricas) a las del recorrido de Fabio (SECCIONES en catalogo.js).
// Las listas fijas (iniciales, sugeridos, propuestos) siguen escritas con
// las antiguas y pasan por seccionNueva(); lo guardado en el hogar se pasa
// una vez (migrarSecciones en firebase.js).
import { normalizar } from './texto.js'

export const SECCIONES_ANTIGUAS = [
  'Fruta y verdura', 'Panadería y pastelería', 'Huevos, leche y mantequilla', 'Charcutería y quesos',
  'Marisco y pescado', 'Congelados', 'Conservas, caldos y cremas', 'Arroz, legumbres y pasta',
  'Aceite, especias y salsas', 'Cereales y galletas', 'Postres y yogures', 'Agua y refrescos',
  'Limpieza y hogar', 'Otros',
]

const DIRECTO = {
  'Fruta y verdura': 'Fruta y verdura',
  'Panadería y pastelería': 'Horno',
  'Huevos, leche y mantequilla': 'Leche, cereales y galletas',
  'Charcutería y quesos': 'Carne, charcutería y quesos',
  'Marisco y pescado': 'Pescadería',
  Congelados: 'Congelados',
  'Conservas, caldos y cremas': 'Despensa',
  'Arroz, legumbres y pasta': 'Despensa',
  'Aceite, especias y salsas': 'Especias',
  'Cereales y galletas': 'Leche, cereales y galletas',
  'Postres y yogures': 'Yogures y postres',
  'Agua y refrescos': 'Bebidas',
  'Limpieza y hogar': 'Limpieza y hogar',
  Otros: 'Otros',
}

// Productos que cambian de sitio según el nombre (comienzo de una palabra,
// sin tildes). Solo se aplican a lo que venía de una sección antigua, salvo
// en «Congelados», que se queda donde está.
const POR_NOMBRE = [
  [['nuez moscada'], 'Especias'],
  [['huevo', 'claras'], 'Fruta y verdura'],
  [['mantequilla', 'nata'], 'Yogures y postres'],
  [['tofu', 'seitan', 'tempeh', 'hummus', 'hamburguesa vegetal', 'falafel'], 'Preparados y vegetal'],
  [['aceite', 'vinagre', 'patatas fritas', 'aperitivo', 'snack'], 'Aceite y aperitivos'],
  [['salsa', 'tomate frito', 'ketchup', 'mostaza', 'mayonesa', 'tahini', 'pesto'], 'Despensa'],
  [['nuez', 'nueces', 'almendra', 'anacardo', 'avellana', 'cacahuete', 'pistacho', 'pipas', 'semillas',
    'sesamo', 'pinones', 'pasas', 'datiles', 'lino', 'chia'], 'Despensa'],
  [['cafe', 'te ', 'infusion', 'manzanilla', 'poleo', 'rooibos'], 'Café e infusiones'],
  [['gel ', 'champu', 'pasta de dientes', 'dentifrico', 'desodorante', 'crema de manos', 'colonia',
    'panal', 'toallitas', 'compresas', 'cepillo', 'cuchillas', 'algodon', 'bastoncillos'], 'Bebé y cuidado personal'],
  [['sal ', 'sal yodada', 'azucar', 'harina', 'chocolate', 'cacao', 'galleta', 'cereales', 'avena'], 'Leche, cereales y galletas'],
]

function porNombre(nombre) {
  const n = `${normalizar(nombre)} `
  for (const [inicios, seccion] of POR_NOMBRE) {
    if (inicios.some((i) => n.startsWith(i) || n.includes(` ${i}`))) return seccion
  }
  return null
}

// Sección nueva para un producto. Si ya está en una sección que no es
// antigua (nueva o creada por Fabio), se respeta.
export function seccionNueva(nombre, seccion) {
  if (!seccion || !(seccion in DIRECTO)) return seccion || 'Otros'
  if (seccion === 'Congelados') return seccion
  return porNombre(nombre) ?? DIRECTO[seccion]
}
