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
  'Bebé y cuidado personal',
  'Yogures y postres',
  'Café e infusiones',
  'Horno',
  'Limpieza y hogar',
  'Leche, cereales y galletas',
  'Bebidas',
  'Despensa',
  'Aceite y aperitivos',
  'Especias',
  'Congelados',
  'Fruta y verdura',
  'Pescadería',
  'Carne, charcutería y quesos',
  'Preparados y vegetal',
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

// Un hueco guarda una lista de platos. Cada elemento es "id" (para cocinar
// solo ese día), { id, modo: 'doble' } (se cocina el doble y la mitad va al
// congelador) o { id, modo: 'congelador' } (se come del congelador). Los
// guardados antes eran un id suelto o null: se leen igual. Una comida o cena de cada
// uno es { cada: { [uid]: [elementos] } } (vacía: «Cada uno la suya»).
export const MODOS = ['solo', 'doble', 'congelador']
export const idDe = (e) => (typeof e === 'string' ? e : e?.id)
export const modoDe = (e) => (e && typeof e === 'object' && MODOS.includes(e.modo) ? e.modo : 'solo')
export const conModo = (platoId, modo) => (modo === 'doble' || modo === 'congelador' ? { id: platoId, modo } : platoId)

// Todos los elementos de un hueco, también los de cada persona.
export function elementosDelHueco(valor) {
  if (Array.isArray(valor)) return valor.filter((e) => idDe(e))
  if (valor?.cada) return Object.values(valor.cada).flat().filter((e) => idDe(e))
  return typeof valor === 'string' && valor ? [valor] : []
}

export function idsDelHueco(valor) {
  return elementosDelHueco(valor).map(idDe)
}

// Los que hay que cocinar (para la compra): todos menos los del congelador.
export function idsParaCocinar(valor) {
  return elementosDelHueco(valor).filter((e) => modoDe(e) !== 'congelador').map(idDe)
}

// Platos de cada persona si es una comida o cena de cada uno; si no, null.
export function cadaUno(valor) {
  return valor && typeof valor === 'object' && !Array.isArray(valor) && valor.cada ? valor.cada : null
}

// El hueco sin ese plato (al borrar un plato del recetario).
export function quitarDelHueco(valor, platoId) {
  const cada = cadaUno(valor)
  const sin = (lista) => lista.filter((e) => idDe(e) !== platoId)
  if (!cada) return sin(elementosDelHueco(valor))
  return { cada: Object.fromEntries(Object.entries(cada).map(([uid, lista]) => [uid, sin(lista)])) }
}

// Fecha local «AAAA-MM-DD» (sin desfases de zona horaria).
export function fechaLocal(fecha = new Date()) {
  const d = new Date(fecha)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

// Suma días a una fecha «AAAA-MM-DD».
export function sumarDias(fecha, dias) {
  const [a, m, d] = fecha.split('-').map(Number)
  return fechaLocal(new Date(a, m - 1, d + dias))
}

// Clave del día (lun..dom) de una fecha «AAAA-MM-DD».
export function diaDeFecha(fecha) {
  const [a, m, d] = fecha.split('-').map(Number)
  return diaDeHoy(new Date(a, m - 1, d))
}

// Lunes de la semana de una fecha «AAAA-MM-DD».
export function lunesDe(fecha) {
  return sumarDias(fecha, -DIAS.findIndex((d) => d.clave === diaDeFecha(fecha)))
}

// Documento del plan que toca en una fecha: 'semana' (Semana 1) o 'semana2'.
// `ajustes` (plan/ajustes): { dosSemanas, semana1Desde: lunes de una Semana
// 1, fija: la que se queda con una sola semana }.
export function semanaDe(fecha, ajustes) {
  if (!ajustes?.dosSemanas || !ajustes.semana1Desde) return ajustes?.fija === 'semana2' ? 'semana2' : 'semana'
  const utc = (f) => {
    const [a, m, d] = f.split('-').map(Number)
    return Date.UTC(a, m - 1, d)
  }
  const semanas = Math.round((utc(lunesDe(fecha)) - utc(ajustes.semana1Desde)) / (7 * 864e5))
  return semanas % 2 === 0 ? 'semana' : 'semana2'
}

// Clave del día de hoy (lun..dom).
export function diaDeHoy(fecha = new Date()) {
  return DIAS[(fecha.getDay() + 6) % 7].clave
}
