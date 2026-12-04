// Captura compartida con la app desde otra (galería, Alexa): el service
// worker (public/compartir-sw.js) la deja en la caché «compartido» y abre
// la app con ?compartido=1. Se recoge una vez y se borra.
const CACHE = 'compartido'
const CLAVE = '/compartido-imagen'

export async function tomarImagenCompartida() {
  if (!('caches' in window)) return null
  try {
    const cache = await caches.open(CACHE)
    const respuesta = await cache.match(CLAVE)
    if (!respuesta) return null
    const imagen = await respuesta.blob()
    await cache.delete(CLAVE)
    return imagen
  } catch {
    return null
  }
}

// La app se abrió desde «Compartir»: quita ?compartido=1 de la dirección.
export function vieneDeCompartir() {
  const url = new URL(window.location.href)
  if (!url.searchParams.has('compartido')) return false
  url.searchParams.delete('compartido')
  window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash)
  return true
}
