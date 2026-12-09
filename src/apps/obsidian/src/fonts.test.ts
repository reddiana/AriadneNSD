import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { assetFiles } from '../scripts/assets.mjs';
import { createSaveFonts, fromBase64, inflateRaw } from './fonts';
import { screenWoff2, subsetWasm, ttf } from 'virtual:ariadne-nsd-assets';

describe('the fonts inside main.js (ADR-0062)', () => {
  it('T-2577: the packed TTF, wasm and WOFF2 unpack to the very files of the fonts package', async () => {
    const files = assetFiles();
    expect(await inflateRaw(fromBase64(ttf))).toEqual(new Uint8Array(readFileSync(files.ttf)));
    expect(await inflateRaw(fromBase64(subsetWasm))).toEqual(
      new Uint8Array(readFileSync(files.subsetWasm)),
    );
    expect(fromBase64(screenWoff2)).toEqual(new Uint8Array(readFileSync(files.screenWoff2)));
    // Inflating the packed TTF takes about 4 s, near vitest's 5 s default.
  }, 30_000);

  it('T-2578: saving gets a working subsetter, made once', async () => {
    const fonts = createSaveFonts();
    const first = await fonts();
    expect(await fonts()).toBe(first);
    expect(first.ttf.length).toBeGreaterThan(100_000);
    const subset = first.subsetter.subsetTtf(first.ttf, [0x41, 0xac00]);
    expect(subset.length).toBeGreaterThan(0);
    expect(subset.length).toBeLessThan(first.ttf.length / 10);
  });
});
