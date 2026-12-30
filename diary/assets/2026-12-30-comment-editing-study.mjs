// M128을 다시 만든다: node diary/assets/2026-12-30-comment-editing-study.mjs (저장소 맨 위에서, src/에 pnpm install 뒤)
// 틀은 M124에서 가져왔다. 주석을 그리는 코드가 앱의 core에 들어온 뒤라 core를 고치지 않고 그대로 묶는다.
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const name = `${root}diary/assets/2026-12-30-comment-editing-study`;
const require = createRequire(`${root}src/skills/ariadne-nsd/package.json`);
const { build } = await import(pathToFileURL(require.resolve('vite')).href);
const built = await build({
  configFile: false,
  logLevel: 'warn',
  resolve: { alias: { '@ariadne-nsd/core': `${root}src/packages/core/src/index.ts` } },
  build: { write: false, lib: { entry: `${name}.src.mjs`, formats: ['iife'], name: 'M128' } },
});
const chunk = (Array.isArray(built) ? built[0] : built).output.find((o) => o.type === 'chunk');
const font = readFileSync(`${root}src/packages/fonts/assets/ariadne-nsd-mono-regular.woff2`).toString('base64');
const html = readFileSync(`${name}.template.html`, 'utf8')
  .replace('@@FONT@@', () => font)
  .replace('@@SCRIPT@@', () => chunk.code.replaceAll('</script', '<\\/script'));
writeFileSync(`${name}.html`, html);
console.log(`${(html.length / 1024).toFixed(0)} KB`);
