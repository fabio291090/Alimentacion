// Se carga dentro del service worker de la PWA (workbox.importScripts en
// vite.config.js). Recibe la imagen que se comparte con la app desde
// Android (share_target del manifiesto), la guarda en la caché
// «compartido» y abre la app; Compra la recoge (src/datos/compartir.js).
self.addEventListener('fetch', (evento) => {
  const url = new URL(evento.request.url)
  if (evento.request.method !== 'POST' || url.pathname !== '/compartir') return
  evento.respondWith((async () => {
    try {
      const datos = await evento.request.formData()
      const imagen = datos.get('imagen')
      if (imagen) {
        const cache = await caches.open('compartido')
        await cache.put('/compartido-imagen', new Response(imagen, { headers: { 'Content-Type': imagen.type } }))
      }
    } catch (error) {
      console.error('No se pudo recibir la imagen compartida', error)
    }
    return Response.redirect('/?compartido=1', 303)
  })())
})
