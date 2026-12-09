import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      // autoUpdate: o service worker novo assume sozinho, sem pedir confirmação.
      registerType: 'autoUpdate',
      includeAssets: ['apple-touch-icon.png'],
      workbox: {
        // Precache dos samples do piano (instrumento padrão): funciona offline desde a
        // instalação. Por padrão o Workbox só inclui js/css/html, então listamos o mp3.
        globPatterns: ['**/*.{js,css,html,ico,png,svg}', 'samples/piano/*.mp3'],
        // Padrão é 2 MiB por arquivo; os samples maiores podem passar disso.
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        runtimeCaching: [
          {
            // Instrumentos futuros (violão, guitarra): baixam na primeira vez e ficam em cache.
            urlPattern: ({ url }) => url.pathname.startsWith('/samples/') && !url.pathname.startsWith('/samples/piano/'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'samples-instrumentos',
              cacheableResponse: { statuses: [0, 200] },
              expiration: { maxEntries: 200, maxAgeSeconds: 60 * 60 * 24 * 365 },
            },
          },
        ],
      },
      manifest: {
        name: 'Tônica',
        short_name: 'Tônica',
        description: 'Treino de ouvido e teoria musical',
        lang: 'pt-BR',
        display: 'standalone',
        background_color: '#f7f6fc',
        theme_color: '#7c5cff',
        icons: [
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
  test: {
    environment: 'node',
  },
});
