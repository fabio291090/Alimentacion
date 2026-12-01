// Hojas abiertas en el historial: cada hoja deja una entrada para que el
// botón Atrás la cierre en lugar de cambiar de pantalla o salir de la app.
// App.jsx pregunta primero aquí en cada `popstate` (alAtras).

const hojas = [] // [{ id, cerrar }], la última es la de arriba
let retirando = 0 // hojas cerrándose cuya entrada aún no se ha quitado
let tareas = [] // cambios de historial que esperan a que se quiten

export function abrirHoja(cerrar) {
  const id = crypto.randomUUID()
  window.history.pushState({ ...(window.history.state ?? {}), hoja: id }, '')
  hojas.push({ id, cerrar })
  return id
}

function terminar() {
  retirando--
  if (retirando) return
  const pendientes = tareas
  tareas = []
  pendientes.forEach((fn) => fn())
}

// La hoja se desmonta sin Atrás (su X, elegir, el velo…). En el siguiente
// turno se quita su entrada, para que Atrás no tenga que pulsarse dos veces;
// si `sigueAbierta()` (React la vuelve a montar en desarrollo), se repone.
export function soltarHoja(id, sigueAbierta) {
  const i = hojas.findIndex((h) => h.id === id)
  if (i < 0) return // ya la cerró Atrás
  const [hoja] = hojas.splice(i, 1)
  retirando++
  setTimeout(() => {
    if (sigueAbierta()) {
      hojas.push(hoja)
      terminar()
    } else if (window.history.state?.hoja === id) {
      window.history.back() // su popstate llega a alAtras y termina
    } else {
      terminar()
    }
  })
}

// true si este Atrás era de una hoja (y ya está atendido).
export function alAtras() {
  if (retirando) {
    terminar()
    return true
  }
  const arriba = hojas.pop()
  if (arriba) {
    arriba.cerrar()
    return true
  }
  return false
}

// Ejecuta un cambio de historial cuando no queda ninguna entrada de hoja por
// quitar (si no, ese back() desharía el cambio).
export function cuandoQuieto(fn) {
  if (retirando) tareas.push(fn)
  else fn()
}
