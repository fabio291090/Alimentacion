// Fruta de temporada del Levante (Murcia, Valencia y Alicante), por mes.
// Orientativa: datos fijos, no se guardan en Firestore.

export const MESES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
]

// Índice 0 = enero.
export const FRUTA_TEMPORADA = [
  ['Naranja', 'Mandarina', 'Limón', 'Pomelo', 'Kiwi', 'Chirimoya', 'Aguacate', 'Manzana', 'Pera'],
  ['Naranja', 'Mandarina', 'Limón', 'Pomelo', 'Kiwi', 'Aguacate', 'Fresa', 'Manzana', 'Pera'],
  ['Naranja', 'Limón', 'Pomelo', 'Kiwi', 'Aguacate', 'Fresa'],
  ['Naranja', 'Limón', 'Fresa', 'Níspero', 'Aguacate'],
  ['Naranja', 'Limón', 'Fresa', 'Níspero', 'Cereza', 'Albaricoque'],
  ['Limón', 'Níspero', 'Cereza', 'Albaricoque', 'Melocotón', 'Nectarina', 'Paraguayo', 'Ciruela', 'Sandía', 'Melón'],
  ['Limón', 'Albaricoque', 'Melocotón', 'Nectarina', 'Paraguayo', 'Ciruela', 'Sandía', 'Melón', 'Higo'],
  ['Melocotón', 'Nectarina', 'Paraguayo', 'Ciruela', 'Sandía', 'Melón', 'Higo', 'Uva', 'Pera'],
  ['Melocotón', 'Melón', 'Higo', 'Uva', 'Granada', 'Pera', 'Manzana'],
  ['Limón', 'Mandarina', 'Granada', 'Caqui', 'Uva', 'Chirimoya', 'Manzana', 'Pera', 'Membrillo'],
  ['Naranja', 'Mandarina', 'Limón', 'Granada', 'Caqui', 'Chirimoya', 'Kiwi', 'Aguacate', 'Manzana', 'Pera'],
  ['Naranja', 'Mandarina', 'Limón', 'Pomelo', 'Granada', 'Caqui', 'Chirimoya', 'Kiwi', 'Aguacate', 'Manzana', 'Pera'],
]

// Frutas que no son de aquí pero se compran (para no contarlas como verdura).
export const OTRAS_FRUTAS = [
  'Plátano', 'Arándanos', 'Frambuesa', 'Mora', 'Fresón', 'Mango', 'Piña', 'Papaya', 'Coco', 'Lima',
]
