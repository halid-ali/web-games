import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

const THEME = '#26215C';

export default defineConfig({
  // Relative paths so the same build works on GitHub Pages, any sub-path and inside Capacitor.
  base: './',
  build: { target: 'es2022', chunkSizeWarningLimit: 2000 },
  plugins: [
    VitePWA({
      registerType: 'autoUpdate',
      // Icons are generated from public/icon.svg, see pwa-assets.config.ts.
      pwaAssets: { config: true },
      manifest: {
        name: 'Crate Shift',
        short_name: 'Crate Shift',
        description: 'Push every crate onto a goal.',
        theme_color: THEME,
        background_color: THEME,
        display: 'standalone',
        orientation: 'portrait',
        start_url: './',
        scope: './',
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,webmanifest}'],
        // The Phaser bundle is larger than Workbox's default 2 MiB limit.
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
      },
    }),
  ],
});
