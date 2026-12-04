// Lote y congelador, sin interfaz (docs/CONGELADOR_DATOS.md).
// Un documento del congelador es una ración para una persona (desde el
// 4-dic-2026; antes era una comida para los dos). Una comida juntos gasta
// RACIONES_COMIDA; en «Cada uno la suya», una por persona.
// { id, platoId, nombre, fecha: 'AAAA-MM-DD', origen: { fecha, dia, momento } | null }.
import { DIAS, MOMENTOS, cadaUno, diaDeFecha, elementosDelHueco, fechaLocal, idDe, modoDe, sumarDias } from './catalogo.js'

export const RACIONES_COMIDA = 2

const porFecha = (a, b) => (a.fecha ?? '').localeCompare(b.fecha ?? '')

// Platos «del congelador» de un día, en orden (comida antes que cena), con
// las raciones que gastan: [{ dia, momento, platoId, raciones }].
function delCongeladorEn(plan, dia) {
  return MOMENTOS.flatMap((momento) => {
    const valor = plan?.[dia]?.[momento]
    const cada = cadaUno(valor)
    const listas = cada ? Object.values(cada) : [elementosDelHueco(valor)]
    const porPlato = new Map()
    for (const lista of listas) {
      for (const e of lista ?? []) {
        if (modoDe(e) !== 'congelador') continue
        porPlato.set(idDe(e), (porPlato.get(idDe(e)) ?? 0) + (cada ? 1 : RACIONES_COMIDA))
      }
    }
    return [...porPlato].map(([platoId, raciones]) => ({ dia, momento, platoId, raciones }))
  })
}

// Reparte lo congelado entre los platos «del congelador» desde hoy hasta el
// domingo, lo más antiguo primero. Devuelve:
//   asignado: Map `${dia}.${momento}.${platoId}` → primer documento o null (no queda)
//   para: Map id de documento → { dia, momento }
//   faltan: [{ dia, momento, platoId, raciones, quedan }] (no hay bastantes)
export function repartir(plan, congelados, hoy = fechaLocal()) {
  const desde = DIAS.findIndex((d) => d.clave === diaDeFecha(hoy))
  const libres = [...congelados].sort(porFecha)
  const asignado = new Map()
  const para = new Map()
  const faltan = []
  for (const { clave } of DIAS.slice(desde)) {
    for (const h of delCongeladorEn(plan, clave)) {
      const tomados = []
      while (tomados.length < h.raciones) {
        const i = libres.findIndex((c) => c.platoId === h.platoId)
        if (i < 0) break
        tomados.push(libres.splice(i, 1)[0])
      }
      asignado.set(`${h.dia}.${h.momento}.${h.platoId}`, tomados[0] ?? null)
      for (const doc of tomados) para.set(doc.id, { dia: h.dia, momento: h.momento })
      if (tomados.length < h.raciones) faltan.push({ ...h, quedan: tomados.length })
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
      for (let n = 0; n < h.raciones; n++) {
        const i = quedan.findIndex((c) => c.platoId === h.platoId)
        if (i < 0) break
        borrar.push(quedan.splice(i, 1)[0].id)
      }
    }
  }
  return borrar
}

// Platos «doble» de un día con sus raciones de «Cocinado» si ya se pulsó.
// [{ dia, momento, platoId, fecha, hecho: primer documento | null, hechos: [documentos] }]
export function doblesDe(plan, congelados, fecha) {
  const dia = diaDeFecha(fecha)
  return MOMENTOS.flatMap((momento) => elementosDelHueco(plan?.[dia]?.[momento])
    .filter((e) => modoDe(e) === 'doble')
    .map((e) => {
      const platoId = idDe(e)
      const hechos = congelados.filter((c) => c.platoId === platoId && c.origen?.fecha === fecha
        && c.origen?.momento === momento)
      return { dia, momento, platoId, fecha, hecho: hechos[0] ?? null, hechos }
    }))
}
