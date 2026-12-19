import { defineConfig, type Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { THEME, cssVariables } from './src/theme.ts';

/**
 * Declares the UI colors from src/theme.ts as CSS custom properties in index.html.
 * Done at build time (not at runtime) so the first paint already has the right colors.
 */
function themeCss(): Plugin {
  return {
    name: 'crate-shift-theme-css',
    transformIndexHtml: () => [
      { tag: 'style', attrs: { id: 'theme' }, children: cssVariables(), injectTo: 'head-prepend' },
    ],
  };
}

export default defineConfig({
  // Relative paths so the same build works on GitHub Pages, any sub-path and inside Capacitor.
  base: './',
  build: { target: 'es2022', chunkSizeWarningLimit: 2000 },
  plugins: [
    themeCss(),
    VitePWA({
      registerType: 'autoUpdate',
      // Icons are generated from public/icon.svg, see pwa-assets.config.ts.
      pwaAssets: { config: true },
      manifest: {
        name: 'Crate Shift',
        short_name: 'Crate Shift',
        description: 'Push every crate onto a goal.',
        theme_color: THEME.ui.bg,
        background_color: THEME.ui.bg,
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
