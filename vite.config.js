import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico'],
      manifest: {
        name: 'TideCast Fishing',
        short_name: 'TideCast',
        description: 'Know when and where to fish — tides, weather, GPS & fish finder for Bahrain.',
        theme_color: '#060b17',
        background_color: '#060b17',
        display: 'standalone',
        orientation: 'portrait',
        scope: '/',
        start_url: '/',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/api\.open-meteo\.com/,
            handler: 'NetworkFirst',
            options: { cacheName: 'openmeteo-cache', expiration: { maxAgeSeconds: 1800 } },
          },
          {
            urlPattern: /^https:\/\/marine-api\.open-meteo\.com/,
            handler: 'NetworkFirst',
            options: { cacheName: 'marine-cache', expiration: { maxAgeSeconds: 1800 } },
          },
          {
            urlPattern: /^https:\/\/www\.worldtides\.info/,
            handler: 'NetworkFirst',
            options: { cacheName: 'tides-cache', expiration: { maxAgeSeconds: 86400 } },
          },
          {
            urlPattern: /^https:\/\/api\.opentopodata\.org/,
            handler: 'NetworkFirst',
            options: { cacheName: 'depth-cache', expiration: { maxAgeSeconds: 3600 } },
          },
          {
            urlPattern: /^https:\/\/{s}\.tile\.openstreetmap\.org/,
            handler: 'CacheFirst',
            options: { cacheName: 'osm-tiles', expiration: { maxEntries: 500, maxAgeSeconds: 604800 } },
          },
          {
            urlPattern: /^https:\/\/tiles\.openseamap\.org/,
            handler: 'CacheFirst',
            options: { cacheName: 'seamap-tiles', expiration: { maxEntries: 200, maxAgeSeconds: 604800 } },
          },
        ],
      },
    }),
  ],
});
