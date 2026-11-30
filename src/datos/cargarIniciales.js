// Carga INGREDIENTES_INICIALES en el hogar con la sesión abierta.
// Se lanza una vez desde la consola del navegador con la app abierta:
//   await (await import('/src/datos/cargarIniciales.js')).cargarIngredientesIniciales()
// No duplica: se salta los que ya existen con el mismo nombre (sin tildes ni
// mayúsculas). Devuelve { anadidos, yaEstaban }.
import { escucharIngredientes, guardarIngrediente, normalizar } from './index.js'
import { INGREDIENTES_INICIALES } from './iniciales.js'

function leerUnaVez() {
  return new Promise((listo) => {
    let parar = null
    let hecho = false
    parar = escucharIngredientes((lista) => {
      if (hecho) return
      hecho = true
      listo(lista)
      queueMicrotask(() => parar?.())
    })
    if (hecho) parar()
  })
}

export async function cargarIngredientesIniciales() {
  const existentes = await leerUnaVez()
  const nombres = new Set(existentes.map((i) => normalizar(i.nombre)))
  const anadidos = []
  const yaEstaban = []
  for (const ing of INGREDIENTES_INICIALES) {
    const clave = normalizar(ing.nombre)
    if (nombres.has(clave)) {
      yaEstaban.push(ing.nombre)
      continue
    }
    nombres.add(clave)
    await guardarIngrediente({ id: crypto.randomUUID(), ...ing })
    anadidos.push(ing.nombre)
  }
  return { anadidos, yaEstaban }
}
