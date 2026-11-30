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
      includeAssets: ['icono.svg', 'apple-touch-icon.png', 'fuentes/*.woff2'],
      manifest: {
        name: 'Menú semanal',
        short_name: 'Menú',
        description: 'Comidas y cenas de la semana y lista de la compra compartida.',
        lang: 'es',
        start_url: '/',
        display: 'standalone',
        theme_color: '#1F2A44',
        background_color: '#F6F5F1',
        icons: [
          { src: 'icono-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icono-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icono-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
      },
    }),
  ],
})
