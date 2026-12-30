// M124를 다시 만든다: node diary/assets/2026-12-30-block-comments-study.mjs (저장소 맨 위에서, src/에 pnpm install 뒤)
// 틀은 M118에서 가져왔다. 앱의 core를 그대로 묶되, 주석 줄(id가 `c:`로 시작하는 처리 블록)의 높이만 낮춘다.
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const name = `${root}diary/assets/2026-12-30-block-comments-study`;
const require = createRequire(`${root}src/skills/ariadne-nsd/package.json`);
const { build } = await import(pathToFileURL(require.resolve('vite')).href);

const from = `kind: 'process',
        text,
        width: Math.max(blockMinWidth, text.width + 2 * padX),
        height: text.height + 2 * padY,`;
let patched = 0;
const commentStrip = {
  name: 'comment-strip',
  enforce: 'pre',
  transform(code, id) {
    if (!/core\/src\/layout\/layout\.ts$/.test(id)) return null;
    const lf = code.replaceAll('\r\n', '\n');
    if (lf.split(from).length !== 2) throw new Error('layout.ts의 처리 블록 높이를 찾지 못함');
    patched += 1;
    return { code: lf.replace(from, from.replace('+ 2 * padY', "+ (block.id.startsWith('c:') ? 4 : 2 * padY)")), map: null };
  },
};
const built = await build({
  configFile: false,
  logLevel: 'warn',
  plugins: [commentStrip],
  resolve: { alias: { '@ariadne-nsd/core': `${root}src/packages/core/src/index.ts` } },
  build: { write: false, lib: { entry: `${name}.src.mjs`, formats: ['iife'], name: 'M124' } },
});
if (patched !== 1) throw new Error(`layout.ts를 ${patched}번 고침`);
const chunk = (Array.isArray(built) ? built[0] : built).output.find((o) => o.type === 'chunk');
const font = readFileSync(`${root}src/packages/fonts/assets/ariadne-nsd-mono-regular.woff2`).toString('base64');
const html = readFileSync(`${name}.template.html`, 'utf8')
  .replace('@@FONT@@', () => font)
  .replace('@@SCRIPT@@', () => chunk.code.replaceAll('</script', '<\\/script'));
writeFileSync(`${name}.html`, html);
console.log(`${(html.length / 1024).toFixed(0)} KB`);
