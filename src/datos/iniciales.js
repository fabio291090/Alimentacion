// Ingredientes con los que empieza el hogar (lista de Fabio, 30-nov-2026).
// Las secciones están escritas con las antiguas y pasan por seccionNueva()
// (secciones.js). «Siempre en casa» solo en
// aceite y sal; el resto se cambia desde la app si hace falta.
// Se cargan con cargarIngredientesIniciales() (cargarIniciales.js).

import { seccionNueva } from './secciones.js'

const FRUTA = 'Fruta y verdura'
const PAN = 'Panadería y pastelería'
const LACTEOS = 'Huevos, leche y mantequilla'
const QUESOS = 'Charcutería y quesos'
const CONGELADOS = 'Congelados'
const CONSERVAS = 'Conservas, caldos y cremas'
const LEGUMBRES = 'Arroz, legumbres y pasta'
const ESPECIAS = 'Aceite, especias y salsas'
const CEREALES = 'Cereales y galletas'
const YOGURES = 'Postres y yogures'

const POR_SECCION = {
  [FRUTA]: [
    'Espinacas', 'Calabaza', 'Brócoli', 'Coliflor', 'Cebolla', 'Tomate', 'Lechuga',
    'Patatas', 'Boniato', 'Champiñones', 'Setas', 'Vainas', 'Zanahoria',
    'Pimiento verde', 'Pimiento rojo', 'Calabacín', 'Puerro', 'Ajo', 'Berenjena',
    'Alcachofas', 'Acelgas', 'Kale', 'Col', 'Rúcula', 'Pepino', 'Aguacate',
    'Espárragos trigueros', 'Limón', 'Cebollino', 'Plátano', 'Arándanos', 'Caqui',
    'Mandarina', 'Naranja', 'Kiwi',
  ],
  [LEGUMBRES]: [
    'Lentejas', 'Lentejas rojas', 'Garbanzos', 'Alubias blancas', 'Alubias rojas',
    'Pasta', 'Pasta de lentejas', 'Quinoa', 'Arroz', 'Fideos de arroz',
    'Soja texturizada',
  ],
  [CEREALES]: [
    'Avena', 'Semillas de chía', 'Lino molido', 'Nueces', 'Café descafeinado',
  ],
  [LACTEOS]: ['Huevos', 'Nata para cocinar', 'Bebida de soja'],
  [QUESOS]: ['Tofu', 'Hummus', 'Queso fresco batido'],
  [YOGURES]: ['Kéfir', 'Yogur natural'],
  [CONGELADOS]: ['Verdura variada congelada', 'Mezcla de setas', 'Guisantes'],
  [CONSERVAS]: [
    'Atún', 'Sardinillas', 'Caballa', 'Tomate triturado', 'Maíz', 'Pimiento asado',
    'Alcaparras', 'Leche de coco ligera',
  ],
  [ESPECIAS]: [
    'Aceite de oliva virgen extra', 'Sal yodada', 'Comino', 'Pimentón', 'Curry',
    'Canela', 'Salsa de soja',
  ],
  [PAN]: ['Pan integral', 'Panecillos integrales', 'Tortillas integrales para wrap'],
}

const SIEMPRE_EN_CASA = new Set(['Aceite de oliva virgen extra', 'Sal yodada'])

export const INGREDIENTES_INICIALES = Object.entries(POR_SECCION).flatMap(
  ([seccion, nombres]) => nombres.map((nombre) => ({
    nombre,
    seccion: seccionNueva(nombre, seccion),
    siempreEnCasa: SIEMPRE_EN_CASA.has(nombre),
  })),
)
