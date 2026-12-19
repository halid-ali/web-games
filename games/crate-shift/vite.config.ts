import { defineConfig, type Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { DEFAULT_THEME, THEMES, themeCss } from './src/theme.ts';

const DEFAULT_BG = THEMES[DEFAULT_THEME].ui.bg;

/**
 * Declares the UI colors of every theme in src/theme.ts as CSS custom properties in
 * index.html. Done at build time so the first paint already has the default colors.
 */
function themeStyles(): Plugin {
  return {
    name: 'crate-shift-theme-css',
    transformIndexHtml: () => [
      { tag: 'style', attrs: { id: 'theme' }, children: themeCss(), injectTo: 'head-prepend' },
    ],
  };
}

export default defineConfig({
  // Relative paths so the same build works on GitHub Pages, any sub-path and inside Capacitor.
  base: './',
  build: { target: 'es2022', chunkSizeWarningLimit: 2000 },
  plugins: [
    themeStyles(),
    VitePWA({
      registerType: 'autoUpdate',
      // Icons are generated from public/icon.svg, see pwa-assets.config.ts.
      pwaAssets: { config: true },
      manifest: {
        name: 'Crate Shift',
        short_name: 'Crate Shift',
        description: 'Push every crate onto a goal.',
        theme_color: DEFAULT_BG,
        background_color: DEFAULT_BG,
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
