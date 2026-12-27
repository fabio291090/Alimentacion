import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  // Firebase ocupa unos 650 kB; se descarga una vez y queda guardado en el móvil.
  build: { chunkSizeWarningLimit: 800 },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icono.svg', 'apple-touch-icon.png', 'fuentes/figtree-600.woff2'],
      manifest: {
        name: 'Menú semanal',
        short_name: 'Menú',
        description: 'Comidas y cenas de la semana y lista de la compra compartida.',
        lang: 'es',
        start_url: '/',
        display: 'standalone',
        // Sin theme_color: Android pinta con él la franja de abajo (atrás, inicio),
        // siempre igual. Así sigue al claro u oscuro del móvil. undefined, porque si
        // falta el plugin pone un verde. La de arriba sale del theme-color de index.html.
        theme_color: undefined,
        background_color: '#F6F5F1',
        // La pantalla de carga de Android pone el icono maskable sobre
        // background_color (crema, de antes del estilo Calma). El fondo del maskable
        // tiene que ser este mismo color: si cambia uno, cambia el otro.
        icons: [
          { src: 'icono-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icono-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icono-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
        // Mantener pulsado el icono: atajo a la lista (App.jsx lo lee).
        shortcuts: [{
          name: 'Lista de la compra',
          short_name: 'Compra',
          url: '/?pantalla=compra',
          icons: [{ src: 'icono-192.png', sizes: '192x192', type: 'image/png' }],
        }],
        // «Compartir» una captura con la app (la lista de Alexa): la recibe
        // public/compartir-sw.js.
        share_target: {
          action: '/compartir',
          method: 'POST',
          enctype: 'multipart/form-data',
          params: { files: [{ name: 'imagen', accept: ['image/*'] }] },
        },
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        // Letras e iconos de antes del estilo Calma: ya no se usan.
        globIgnores: ['fuentes/inter.woff2', 'fuentes/manrope.woff2', 'fuentes/iconos.woff2'],
        importScripts: ['compartir-sw.js'],
        // El lector de capturas (Tesseract) se baja de jsDelivr la primera
        // vez y se guarda para usarlo sin conexión.
        runtimeCaching: [{
          urlPattern: /^https:\/\/cdn\.jsdelivr\.net\//,
          handler: 'CacheFirst',
          options: {
            cacheName: 'lector-capturas',
            expiration: { maxEntries: 30, maxAgeSeconds: 60 * 60 * 24 * 180 },
            cacheableResponse: { statuses: [0, 200] },
          },
        }],
      },
    }),
  ],
})
