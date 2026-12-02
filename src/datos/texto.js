// Ayudas para buscar y ordenar por nombre.

// Sin tildes ni mayúsculas: «Brócoli» y «brocoli» son lo mismo al buscar.
export function normalizar(texto) {
  return (texto ?? '').normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim()
}

export function porNombre(a, b) {
  return a.nombre.localeCompare(b.nombre, 'es')
}

// Primera letra en mayúscula («crema de calabacín» → «Crema de calabacín»).
// Se usa al escribir y al guardar nombres de platos, ingredientes y extras.
export function capitalizar(texto) {
  if (!texto) return texto ?? ''
  return texto.charAt(0).toLocaleUpperCase('es') + texto.slice(1)
}

// «18 nov» a partir de «AAAA-MM-DD».
export function fechaCorta(fecha) {
  const [a, m, d] = fecha.split('-').map(Number)
  return new Date(a, m - 1, d).toLocaleDateString('es', { day: 'numeric', month: 'short' }).replace('.', '')
}
