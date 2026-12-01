// Lo que no cambia: días, momentos, secciones de Mercadona y etiquetas.

export const DIAS = [
  { clave: 'lun', nombre: 'Lunes' },
  { clave: 'mar', nombre: 'Martes' },
  { clave: 'mie', nombre: 'Miércoles' },
  { clave: 'jue', nombre: 'Jueves' },
  { clave: 'vie', nombre: 'Viernes' },
  { clave: 'sab', nombre: 'Sábado' },
  { clave: 'dom', nombre: 'Domingo' },
]

export const MOMENTOS = ['comida', 'cena']

// Orden del recorrido por el súper (editable más adelante).
export const SECCIONES = [
  'Fruta y verdura',
  'Panadería y pastelería',
  'Huevos, leche y mantequilla',
  'Charcutería y quesos',
  'Marisco y pescado',
  'Congelados',
  'Conservas, caldos y cremas',
  'Arroz, legumbres y pasta',
  'Aceite, especias y salsas',
  'Cereales y galletas',
  'Postres y yogures',
  'Agua y refrescos',
  'Limpieza y hogar',
  'Otros',
]

// grupo: leg (legumbre), pes (pescado), hue (huevo), car (carne), ver (verdura),
// int (cereales). El orden es el de las fichas de «Editar plato».
export const ETIQUETAS = {
  legumbre: { nombre: 'Legumbre', grupo: 'leg', icono: 'grain' },
  tofu: { nombre: 'Tofu y soja', grupo: 'leg', icono: 'deployed_code' },
  pescadoAzul: { nombre: 'Pescado azul', grupo: 'pes', icono: 'set_meal' },
  pescadoBlanco: { nombre: 'Pescado blanco', grupo: 'pes', icono: 'set_meal' },
  huevo: { nombre: 'Huevo', grupo: 'hue', icono: 'egg' },
  carne: { nombre: 'Carne', grupo: 'car', icono: 'kebab_dining' },
  verdura: { nombre: 'Verdura', grupo: 'ver', icono: 'potted_plant' },
  crucifera: { nombre: 'Crucífera', grupo: 'ver', icono: 'eco' },
  hojaVerde: { nombre: 'Hoja verde', grupo: 'ver', icono: 'spa' },
  integral: { nombre: 'Integral', grupo: 'int', icono: 'bakery_dining' },
  arroz: { nombre: 'Arroz', grupo: 'int', icono: 'rice_bowl' },
  pasta: { nombre: 'Pasta', grupo: 'int', icono: 'dinner_dining' },
}

// Los 6 grupos de color, en orden (filtros de Platos y bloques de Editar plato).
export const GRUPOS = [
  { clave: 'leg', nombre: 'Legumbre', icono: 'grain' },
  { clave: 'pes', nombre: 'Pescado', icono: 'set_meal' },
  { clave: 'hue', nombre: 'Huevo', icono: 'egg' },
  { clave: 'car', nombre: 'Carne', icono: 'kebab_dining' },
  { clave: 'ver', nombre: 'Verdura', icono: 'eco' },
  { clave: 'int', nombre: 'Cereales', icono: 'bakery_dining' },
]

// Platos que caben en una comida o cena (único, o entrante y principal).
export const PLATOS_POR_HUECO = 2

// Un hueco guarda una lista de ids de plato. Los guardados antes eran un id
// suelto o null: se leen igual. Una cena de cada uno es
// { cada: { [uid]: [id] } } (puede estar vacía: «Cada uno la suya»).
export function idsDelHueco(valor) {
  if (Array.isArray(valor)) return valor.filter(Boolean)
  if (valor?.cada) return Object.values(valor.cada).flat().filter(Boolean)
  return typeof valor === 'string' && valor ? [valor] : []
}

// Platos de cada persona si es una cena de cada uno; si no, null.
export function cadaUno(valor) {
  return valor && typeof valor === 'object' && !Array.isArray(valor) && valor.cada ? valor.cada : null
}

// El hueco sin ese plato (al borrar un plato del recetario).
export function quitarDelHueco(valor, platoId) {
  const cada = cadaUno(valor)
  if (!cada) return idsDelHueco(valor).filter((id) => id !== platoId)
  return { cada: Object.fromEntries(Object.entries(cada).map(([uid, ids]) => [uid, ids.filter((id) => id !== platoId)])) }
}

// Clave del día de hoy (lun..dom).
export function diaDeHoy(fecha = new Date()) {
  return DIAS[(fecha.getDay() + 6) % 7].clave
}
