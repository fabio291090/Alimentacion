// Ayudas para buscar y ordenar por nombre.

// Sin tildes ni mayúsculas: «Brócoli» y «brocoli» son lo mismo al buscar.
export function normalizar(texto) {
  return (texto ?? '').normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim()
}

export function porNombre(a, b) {
  return a.nombre.localeCompare(b.nombre, 'es')
}
