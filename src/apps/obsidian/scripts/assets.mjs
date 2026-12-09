// The fonts and the hb-subset wasm that main.js carries (04-obsidian-plugin 5, ADR-0062), as the
// virtual module `virtual:ariadne-nsd-assets`: the TTF and the wasm as base64 of raw deflate (the
// plugin inflates them on the first save), the screen WOFF2 as plain base64 (already compressed).
// The build (vite.config.ts) and the tests (vitest.config.ts) use the same plugin.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { constants, deflateRawSync } from 'node:zlib';

const fontsPackage = fileURLToPath(new URL('../../../packages/fonts/', import.meta.url));

/** Where the three files are. */
export function assetFiles() {
  const require = createRequire(`${fontsPackage}package.json`);
  return {
    ttf: `${fontsPackage}assets/ariadne-nsd-mono-regular.ttf`,
    subsetWasm: require.resolve('harfbuzzjs/dist/harfbuzz-subset.wasm'),
    screenWoff2: `${fontsPackage}assets/ariadne-nsd-mono-regular.woff2`,
  };
}

const deflated = (path) =>
  deflateRawSync(readFileSync(path), { level: constants.Z_BEST_COMPRESSION }).toString('base64');

/** The module's exports. */
export function assetValues() {
  const files = assetFiles();
  return {
    ttf: deflated(files.ttf),
    subsetWasm: deflated(files.subsetWasm),
    screenWoff2: readFileSync(files.screenWoff2).toString('base64'),
  };
}

/** The Vite (and Vitest) plugin that makes the module. */
export function embeddedAssets() {
  const id = 'virtual:ariadne-nsd-assets';
  return {
    name: 'ariadne-nsd-obsidian-assets',
    resolveId: (source) => (source === id ? `\0${id}` : null),
    load(loaded) {
      if (loaded !== `\0${id}`) {
        return null;
      }
      return Object.entries(assetValues())
        .map(([name, value]) => `export const ${name} = ${JSON.stringify(value)};`)
        .join('\n');
    },
  };
}
