// The zip of "Export All to Files" and "Import from Files…" (R-WEB-09, UX BS4).

import { zipSync } from 'fflate';
import { describe, expect, it } from 'vitest';

import { isZip, unzipTexts, zipTexts } from './zip';

describe('zip of browser documents', () => {
  it('T-0958 · UX BS4: packs texts and unpacks the same texts', async () => {
    const entries = [
      { name: 'Merge Sort.ns.svg', text: '<svg>병합</svg>' },
      { name: 'b.ns.svg', text: '<svg/>' },
    ];
    const bytes = await zipTexts(entries);
    expect(isZip(bytes)).toBe(true);
    expect(await unzipTexts(bytes, () => true)).toEqual(entries);
  });

  it('T-0959 · UX BS4: unpacks only the files it accepts, without their folders', async () => {
    const bytes = zipSync({
      'docs/': new Uint8Array(),
      'docs/a.ns.svg': new TextEncoder().encode('A'),
      'notes.txt': new TextEncoder().encode('N'),
    });
    expect(await unzipTexts(bytes, (name) => name.endsWith('.ns.svg'))).toEqual([
      { name: 'a.ns.svg', text: 'A' },
    ]);
  });

  it('T-3729 · QA-21: does not unpack more than the limit, whatever size a file says', async () => {
    const bytes = zipSync({ 'a.ns.svg': new Uint8Array(600), 'b.ns.svg': new Uint8Array(600) });
    const accept = (name: string): boolean => name.endsWith('.ns.svg');
    expect(await unzipTexts(bytes, accept, 1200)).toHaveLength(2);
    await expect(unzipTexts(bytes, accept, 1199)).rejects.toThrow('more than 1199 bytes');
    // Files that are not accepted do not count.
    expect(await unzipTexts(bytes, (name) => name === 'a.ns.svg', 600)).toHaveLength(1);
    // A directory that says 1 byte for each file: no more than that comes out.
    const lying = bytes.slice();
    const view = new DataView(lying.buffer);
    for (let at = 0; at + 4 <= lying.length; at += 1) {
      if (view.getUint32(at, true) === 0x02014b50) {
        view.setUint32(at + 24, 1, true);
      }
    }
    const read = await unzipTexts(lying, accept, 2).catch(() => []);
    expect(read.every((entry) => entry.text.length <= 1)).toBe(true);
  });

  it('T-0960: tells a zip from other bytes', () => {
    expect(isZip(new TextEncoder().encode('<svg/>'))).toBe(false);
  });
});
