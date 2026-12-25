// Builds the Obsidian plugin into dist/: main.js (one CommonJS file with core, editor, React, and
// the fonts and the hb-subset wasm as base64, virtual:ariadne-nsd-assets), manifest.json and
// styles.css: the three files a GitHub Release carries (04-obsidian-plugin 6, ADR-0062).
import { copyFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import type { Plugin } from 'vite';
import { defineConfig } from 'vite';

import { embeddedAssets } from './scripts/assets.mjs';
import { licenseComment } from './scripts/licenses.mjs';

const here = (path: string): string => fileURLToPath(new URL(path, import.meta.url));

/** Puts manifest.json and styles.css next to main.js. */
function releaseFiles(): Plugin {
  return {
    name: 'ariadne-nsd-obsidian-release-files',
    closeBundle() {
      mkdirSync(here('dist'), { recursive: true });
      for (const file of ['manifest.json', 'styles.css']) {
        copyFileSync(here(file), here(`dist/${file}`));
      }
    },
  };
}

/** Puts the licenses of the bundled software and font at the top of main.js, after minifying. */
function licenses(): Plugin {
  return {
    name: 'ariadne-nsd-obsidian-licenses',
    enforce: 'post',
    generateBundle(_options, bundle) {
      for (const file of Object.values(bundle)) {
        if (file.type === 'chunk') {
          file.code = licenseComment() + file.code;
        }
      }
    },
  };
}

/** Obsidian gives these to the plugin at run time; they are not bundled. */
const external = ['obsidian', 'electron', /^@codemirror\//, /^@lezer\//];

export default defineConfig({
  plugins: [embeddedAssets(), licenses(), releaseFiles()],
  logLevel: 'warn',
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
  build: {
    outDir: here('dist'),
    emptyOutDir: true,
    target: 'es2022',
    minify: true,
    sourcemap: false,
    lib: {
      entry: here('src/main.ts'),
      formats: ['cjs'],
      fileName: () => 'main.js',
    },
    rolldownOptions: {
      external,
      checks: { bundlerTimings: false },
      output: { exports: 'default', codeSplitting: false },
    },
  },
});
