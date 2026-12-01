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

// grupo: leg (legumbre), pes (pescado y huevo), ver (verdura), int (integral).
export const ETIQUETAS = {
  legumbre: { nombre: 'Legumbre', grupo: 'leg', icono: 'grain' },
  pescadoAzul: { nombre: 'Pescado azul', grupo: 'pes', icono: 'set_meal' },
  pescadoBlanco: { nombre: 'Pescado blanco', grupo: 'pes', icono: 'set_meal' },
  huevo: { nombre: 'Huevo', grupo: 'pes', icono: 'egg' },
  crucifera: { nombre: 'Crucífera', grupo: 'ver', icono: 'eco' },
  hojaVerde: { nombre: 'Hoja verde', grupo: 'ver', icono: 'spa' },
  integral: { nombre: 'Integral', grupo: 'int', icono: 'bakery_dining' },
}

// Los 4 grupos de color, en orden (filtros de Platos).
export const GRUPOS = [
  { clave: 'leg', nombre: 'Legumbre', icono: 'grain' },
  { clave: 'pes', nombre: 'Pescado y huevo', icono: 'set_meal' },
  { clave: 'ver', nombre: 'Verdura', icono: 'eco' },
  { clave: 'int', nombre: 'Integral', icono: 'bakery_dining' },
]

// Clave del día de hoy (lun..dom).
export function diaDeHoy(fecha = new Date()) {
  return DIAS[(fecha.getDay() + 6) % 7].clave
}
