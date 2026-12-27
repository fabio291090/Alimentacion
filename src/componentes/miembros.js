// Color del círculo de cada miembro, por orden de llegada al hogar.
const COLORES = ['avatar-principal', 'avatar-otro']

export function colorDeMiembro(hogar, uid) {
  const i = Math.max(0, hogar?.miembros?.indexOf(uid) ?? 0)
  return COLORES[i % COLORES.length]
}

export function inicialDe(hogar, uid) {
  return (hogar?.nombres?.[uid] ?? '?').charAt(0)
}
