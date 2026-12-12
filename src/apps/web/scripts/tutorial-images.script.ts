// The structogram tutorial's symbol pictures and links (/tutorial/): for each symbol and screen
// language, the diagram saved as the web app saves it (.ns.svg, header shape "title") and a share
// link that opens it on the site. `symbols.json` lists them for the tutorial's build. Run again
// when the symbols or the drawing change, then commit:
//   pnpm --filter @ariadne-nsd/web tutorial-images
import { mkdir, readdir, rm, writeFile } from 'node:fs/promises';

import { assembleSvgFile, locales, renderDoc, serializeModelJson } from '@ariadne-nsd/core';
import { tutorialSymbols } from '@ariadne-nsd/editor';
import { blockFont } from '@ariadne-nsd/fonts';
import { createNodeSubsetter, readFontFile } from '@ariadne-nsd/fonts/node';
import { it } from 'vitest';

import { siteAddress } from '../src/files/pasted-document';
import { browserDeflate, shareLinkUrl, writeShareLink } from '../src/files/share-link';

const outDir = new URL('../../tutorial/generated/', import.meta.url);

it('writes the tutorial symbol images and links', { timeout: 120_000 }, async () => {
  await mkdir(outDir, { recursive: true });
  for (const name of await readdir(outDir)) {
    await rm(new URL(name, outDir));
  }
  const subsetter = await createNodeSubsetter();
  const ttf = await readFontFile(blockFont.files.ttf);
  const site = new URL(siteAddress);
  const manifest = [];
  for (const symbol of tutorialSymbols) {
    const files: Record<string, string> = {};
    const links: Record<string, string> = {};
    const sizes: Record<string, { width: number; height: number }> = {};
    for (const locale of locales) {
      const doc = symbol.build({ headStyle: 'title', locale });
      const rendering = renderDoc(doc);
      const file = assembleSvgFile({
        doc,
        drawing: rendering.svg,
        fonts: [
          { family: blockFont.familyName, woff: subsetter.subsetToWoff(ttf, rendering.codePoints) },
        ],
      });
      const fileName = `${symbol.id}.${locale}.ns.svg`;
      await writeFile(new URL(fileName, outDir), file);
      const fragment = await writeShareLink(
        serializeModelJson(doc),
        `${symbol.id}.ns.svg`,
        browserDeflate(),
      );
      files[locale] = fileName;
      links[locale] = shareLinkUrl(site, fragment);
      sizes[locale] = { width: rendering.svg.width, height: rendering.svg.height };
    }
    manifest.push({ id: symbol.id, files, links, sizes });
  }
  await writeFile(new URL('symbols.json', outDir), `${JSON.stringify(manifest, null, 2)}\n`);
});
