import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['packages/*/src/**/*.test.ts', 'games/*/{src,tools}/**/*.test.ts'],
    environment: 'node',
    // Process CSS so `?raw` imports return the file (the theme test scans style.css).
    css: { include: [/\.css(?:\?|$)/] },
  },
});
