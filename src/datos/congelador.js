// Lote y congelador, sin interfaz (docs/CONGELADOR_DATOS.md).
// Un documento del congelador es una comida para los dos:
// { id, platoId, nombre, fecha: 'AAAA-MM-DD', origen: { fecha, dia, momento } | null }.
import { DIAS, MOMENTOS, diaDeFecha, elementosDelHueco, fechaLocal, idDe, modoDe, sumarDias } from './catalogo.js'

const porFecha = (a, b) => (a.fecha ?? '').localeCompare(b.fecha ?? '')

// Platos «del congelador» de un día, en orden (comida antes que cena).
function delCongeladorEn(plan, dia) {
  return MOMENTOS.flatMap((momento) => elementosDelHueco(plan?.[dia]?.[momento])
    .filter((e) => modoDe(e) === 'congelador')
    .map((e) => ({ dia, momento, platoId: idDe(e) })))
}

// Reparte lo congelado entre los platos «del congelador» desde hoy hasta el
// domingo, lo más antiguo primero. Devuelve:
//   asignado: Map `${dia}.${momento}.${platoId}` → documento o null (no queda)
//   para: Map id de documento → { dia, momento }
//   faltan: [{ dia, momento, platoId }]
export function repartir(plan, congelados, hoy = fechaLocal()) {
  const desde = DIAS.findIndex((d) => d.clave === diaDeFecha(hoy))
  const libres = [...congelados].sort(porFecha)
  const asignado = new Map()
  const para = new Map()
  const faltan = []
  for (const { clave } of DIAS.slice(desde)) {
    for (const h of delCongeladorEn(plan, clave)) {
      const i = libres.findIndex((c) => c.platoId === h.platoId)
      const clave2 = `${h.dia}.${h.momento}.${h.platoId}`
      if (i < 0) {
        asignado.set(clave2, null)
        faltan.push(h)
        continue
      }
      const [doc] = libres.splice(i, 1)
      asignado.set(clave2, doc)
      para.set(doc.id, { dia: h.dia, momento: h.momento })
    }
  }
  return { asignado, para, faltan }
}

// Ids de los documentos que se comieron en los días después de `hasta`
// hasta `ayer` incluido (se borran solos). Lo más antiguo primero.
// `plan` puede ser una función fecha → plan (con dos semanas que se alternan).
export function consumidos(plan, congelados, hasta, ayer) {
  const quedan = [...congelados].sort(porFecha)
  const borrar = []
  for (let f = sumarDias(hasta, 1); f <= ayer; f = sumarDias(f, 1)) {
    const delDia = typeof plan === 'function' ? plan(f) : plan
    for (const h of delCongeladorEn(delDia, diaDeFecha(f))) {
      const i = quedan.findIndex((c) => c.platoId === h.platoId)
      if (i >= 0) borrar.push(quedan.splice(i, 1)[0].id)
    }
  }
  return borrar
}

// Platos «doble» de un día con su documento de «Cocinado» si ya se pulsó.
// [{ dia, momento, platoId, fecha, hecho: documento | null }]
export function doblesDe(plan, congelados, fecha) {
  const dia = diaDeFecha(fecha)
  return MOMENTOS.flatMap((momento) => elementosDelHueco(plan?.[dia]?.[momento])
    .filter((e) => modoDe(e) === 'doble')
    .map((e) => {
      const platoId = idDe(e)
      const hecho = congelados.find((c) => c.platoId === platoId && c.origen?.fecha === fecha
        && c.origen?.momento === momento) ?? null
      return { dia, momento, platoId, fecha, hecho }
    }))
}
