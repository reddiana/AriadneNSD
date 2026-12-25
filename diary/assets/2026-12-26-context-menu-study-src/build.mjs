// Builds ../2026-12-26-context-menu-study.html: the real editor (src/packages/editor, unchanged)
// with only its context menu replaced by menu.tsx, in one HTML file that opens from disk.
// Run from anywhere: node diary/assets/2026-12-26-context-menu-study-src/build.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const src = resolve(here, '../../../src');
const web = join(src, 'apps/web');
const require = createRequire(join(web, 'package.json'));
const { build } = await import(pathToFileURL(require.resolve('vite')).href);
const slash = (path) => path.replaceAll('\\', '/');
const editor = slash(join(src, 'packages/editor/src'));

const swapMenu = {
  name: 'swap-context-menu',
  enforce: 'pre',
  resolveId(source, importer) {
    return source === './context-menu' && slash(importer ?? '').endsWith('/ui/editor-app.tsx')
      ? slash(join(here, 'menu.tsx'))
      : null;
  },
};

const result = await build({
  configFile: false,
  root: here,
  logLevel: 'warn',
  plugins: [swapMenu],
  define: { 'process.env.NODE_ENV': '"production"' },
  oxc: { jsx: { runtime: 'automatic' } },
  resolve: {
    alias: [
      { find: /^@editor\//, replacement: `${editor}/` },
      { find: /^@ariadne-nsd\/core$/, replacement: slash(join(src, 'packages/core/src/index.ts')) },
      { find: /^@ariadne-nsd\/editor$/, replacement: `${editor}/index.ts` },
      { find: /^@web\//, replacement: `${slash(join(web, 'src'))}/` },
      { find: /^@ariadne-nsd\/fonts$/, replacement: slash(join(src, 'packages/fonts/src/index.ts')) },
      { find: /^@fonts\//, replacement: `${slash(join(src, 'packages/fonts'))}/` },
      { find: /^react(\/.*)?$/, replacement: `${slash(join(web, 'node_modules/react'))}$1` },
      { find: /^react-dom(\/.*)?$/, replacement: `${slash(join(web, 'node_modules/react-dom'))}$1` },
    ],
  },
  build: {
    write: false,
    modulePreload: false,
    assetsInlineLimit: 100_000_000,
    chunkSizeWarningLimit: 10_000,
    rolldownOptions: {
      input: join(here, 'main.tsx'),
      output: { format: 'iife', codeSplitting: false },
    },
  },
});
const outputs = (Array.isArray(result) ? result : [result]).flatMap((one) => one.output);
const js = outputs.find((one) => one.type === 'chunk').code.replaceAll('</script', '<\\/script');
const left = outputs.filter((one) => one.type === 'asset').map((one) => one.fileName);
if (left.length > 0) console.warn('not inlined:', left);
const page = readFileSync(join(here, 'page.html'), 'utf8').replace('<!--SCRIPT-->', () => `<script>${js}</script>`);
const out = resolve(here, '../2026-12-26-context-menu-study.html');
writeFileSync(out, page);
console.log(out, `${Math.round(page.length / 1024)} KB`);
