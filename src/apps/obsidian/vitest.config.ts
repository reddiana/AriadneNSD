import { fileURLToPath } from 'node:url';

import { defineConfig } from 'vitest/config';

import { embeddedAssets } from './scripts/assets.mjs';

export default defineConfig({
  // The fonts and the wasm main.js carries, so the tests save with the real ones.
  plugins: [embeddedAssets()],
  resolve: {
    // Obsidian gives `obsidian` to the plugin at run time; the tests get a small stand-in.
    alias: { obsidian: fileURLToPath(new URL('./src/testing/fake-obsidian.ts', import.meta.url)) },
  },
  test: {
    // Pure tests run in Node. Tests that need a DOM pick happy-dom in their file.
    environment: 'node',
    globals: false,
    include: ['src/**/*.test.{ts,tsx}', 'scripts/*.test.ts'],
  },
});
