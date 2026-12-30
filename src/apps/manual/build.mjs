// Builds the user guide (DR-0020) into dist/: pages/en.html → dist/index.html (/manual/),
// pages/ko.html → dist/ko/index.html (/manual/ko/), pages/de.html → dist/de/index.html
// (/manual/de/), with the style, the pictures and the videos. The
// reference part comes from pages/ref-<lang>.html.
// The shortcut table comes from generated/keys-<lang>.html, which the app wrote
// (apps/web/manual-shots). Pictures and the table are refreshed with:
//   pnpm --filter @ariadne-nsd/web manual-shots
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';

const root = new URL('./', import.meta.url);
const dist = new URL('dist/', root);
const diaryAssets = new URL('../../../diary/assets/', root);

const pages = [
  { lang: 'en', out: 'index.html' },
  { lang: 'ko', out: 'ko/index.html' },
  { lang: 'de', out: 'de/index.html' },
];

await rm(dist, { recursive: true, force: true });
for (const folder of ['ko/', 'de/']) await mkdir(new URL(folder, dist), { recursive: true });
await cp(new URL('img/', root), new URL('img/', dist), { recursive: true });
// The videos (mp4 and their poster png) without the recording script and its README.
await cp(new URL('video/', root), new URL('video/', dist), {
  recursive: true,
  filter: (src) => !/\.(mjs|md)$/.test(src),
});
await cp(new URL('pages/style.css', root), new URL('style.css', dist));
await cp(new URL('pages/copy.js', root), new URL('copy.js', dist));
// The tab's icon (the small drawing) and the header's logos, as in the gallery and the tutorial (DR-0006).
await cp(new URL('2026-10-10-logo-aegean-lady-tiny.svg', diaryAssets), new URL('logo.svg', dist));
await cp(
  new URL('2026-12-12-logo-aegean-lady-rounded-min.svg', diaryAssets),
  new URL('logo-large.svg', dist),
);
await cp(
  new URL('2026-10-11-wordmark-n1-warm-grey.svg', diaryAssets),
  new URL('wordmark.svg', dist),
);

/** The pictures are taken at this scale (apps/web/playwright.manual.config.ts). */
const pictureScale = 2;

/** Gives every picture without a width the size it is shown at: a PNG's own size over its scale. */
async function withPictureSizes(html) {
  const sizes = new Map();
  for (const [, src] of html.matchAll(/<img\b[^>]*?\ssrc="(?:\.\.\/)?(img\/[^"]+\.png)"/g)) {
    // The width and height of a PNG are at bytes 16 and 20.
    const png = await readFile(new URL(src, root));
    sizes.set(src, [png.readUInt32BE(16) / pictureScale, png.readUInt32BE(20) / pictureScale]);
  }
  return html.replace(/<img\b[^>]*>/g, (tag) => {
    const src = /\ssrc="(?:\.\.\/)?(img\/[^"]+\.png)"/.exec(tag)?.[1];
    const size = src === undefined ? undefined : sizes.get(src);
    if (size === undefined || /\swidth="/.test(tag)) return tag;
    return tag.replace('<img', `<img width="${String(size[0])}" height="${String(size[1])}"`);
  });
}

for (const { lang, out } of pages) {
  const page = await readFile(new URL(`pages/${lang}.html`, root), 'utf8');
  const keys = await readFile(new URL(`generated/keys-${lang}.html`, root), 'utf8');
  const reference = await readFile(new URL(`pages/ref-${lang}.html`, root), 'utf8');
  for (const mark of ['<!-- keys -->', '<!-- reference -->']) {
    if (!page.includes(mark)) throw new Error(`pages/${lang}.html has no ${mark}`);
  }
  // The reference part lives in pages/ref-<lang>.html to keep each file short.
  const html = page.replace('<!-- reference -->', reference.trim()).replace('<!-- keys -->', keys);
  await writeFile(new URL(out, dist), await withPictureSizes(html));
}
process.stdout.write(
  'manual: dist/index.html (en), dist/ko/index.html (ko), dist/de/index.html (de)\n',
);
