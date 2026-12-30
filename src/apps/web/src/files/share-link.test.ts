// The share link's format (R-WEB-05, ADR-0043): round trip, the version prefix, and input from
// anyone: cut, changed, too long, or a small link that unpacks to too much. The percent-encoded
// `u` packing is what other AIs write from /llms.txt (R-WEB-10).

import { createDoc, parseModel, serializeModelJson } from '@ariadne-nsd/core';
import { describe, expect, it } from 'vitest';

import type { Deflate } from './share-link';
import {
  bracketHint,
  browserDeflate,
  fromBase64Url,
  isShareLink,
  maxShareLinkLength,
  maxUnpackedBytes,
  readShareLink,
  shareLinkPrefix,
  shareLinkUrl,
  toBase64Url,
  writeShareLink,
} from './share-link';

const deflate = browserDeflate();
const doc = createDoc();
const model = serializeModelJson(doc);

function mustDeflate(): Deflate {
  if (deflate === null) {
    throw new Error('Node has CompressionStream');
  }
  return deflate;
}

describe('share link format', () => {
  it('T-0910: reads back the name and the model it was written with, packed with deflate-raw', async () => {
    const fragment = await writeShareLink(model, 'Quicksort.ns.svg', deflate);
    expect(fragment.startsWith('ns1.d.')).toBe(true);
    expect(fragment).toMatch(/^ns1\.d\.[A-Za-z0-9_-]+$/);
    const read = await readShareLink(fragment, deflate);
    expect(read).toMatchObject({ ok: true, name: 'Quicksort.ns.svg' });
    if (!read.ok) {
      return;
    }
    const parsed = parseModel(read.model);
    expect(parsed.ok && serializeModelJson(parsed.value.doc)).toBe(model);
  });

  it('T-2554 · ADR-0057: a link made by version 1 of the format (with a For block) still opens, as a While', async () => {
    const oldModel = {
      format: 'ariadne-nsd',
      version: 1,
      settings: { textKind: 'plain', theme: 'default', headStyle: 'title', locale: 'en' },
      diagrams: [
        {
          id: 'd1',
          body: [
            {
              id: 'b1',
              kind: 'for',
              text: 'for i = 0 to n - 1',
              body: [{ id: 'b2', kind: 'process', text: 'x' }],
            },
          ],
        },
      ],
      view: { folded: [], opened: [], bands: true, resultSymbol: '←' },
    };
    const envelope = JSON.stringify({ name: 'old.ns.svg', model: oldModel });
    for (const fragment of [
      `${shareLinkPrefix}u.${encodeURIComponent(envelope)}`,
      await writeShareLink(JSON.stringify(oldModel), 'old.ns.svg', deflate),
    ]) {
      const read = await readShareLink(fragment, deflate);
      expect(read).toMatchObject({ ok: true, name: 'old.ns.svg' });
      if (!read.ok) {
        return;
      }
      const parsed = parseModel(read.model);
      expect(parsed.ok).toBe(true);
      const first = parsed.ok ? parsed.value.doc.content.diagrams[0]?.body.blocks[0] : undefined;
      expect(first).toMatchObject({ id: 'b1', kind: 'while', text: 'for i = 0 to n - 1' });
    }
  });

  it('T-4062 · R-WEB-05 · R-FMT-02: a link made by any earlier version of the format still opens, with comments shown', async () => {
    for (const version of [1, 2, 3, 4, 5]) {
      const oldModel = {
        format: 'ariadne-nsd',
        version,
        settings: { textKind: 'plain', theme: 'default', headStyle: 'title', locale: 'en' },
        diagrams: [{ id: 'd1', body: [{ id: 'b1', kind: 'process', text: 'x' }] }],
        view: { folded: [], opened: [], bands: true, resultSymbol: '←' },
      };
      const fragment = await writeShareLink(JSON.stringify(oldModel), 'old.ns.svg', deflate);
      const read = await readShareLink(fragment, deflate);
      const parsed = read.ok ? parseModel(read.model) : null;
      const opened = parsed?.ok === true ? parsed.value.doc : null;
      expect(opened?.view.comments, `version ${String(version)}`).toBe(true);
      expect(opened?.content.diagrams[0]?.body.blocks).toEqual([
        { id: 'b1', kind: 'process', text: 'x' },
      ]);
    }
  });

  it('T-0911: without CompressionStream, writes the JSON unpacked and still reads it back', async () => {
    const fragment = await writeShareLink(model, 'Plain.ns.svg', null);
    expect(fragment.startsWith('ns1.j.')).toBe(true);
    expect(await readShareLink(fragment, null)).toMatchObject({ ok: true, name: 'Plain.ns.svg' });
    expect(await readShareLink(fragment, deflate)).toMatchObject({ ok: true });
  });

  it('T-0912: is shorter packed than unpacked, and keeps non-Latin text', async () => {
    const packed = await writeShareLink(model, '정렬.ns.svg', deflate);
    const plain = await writeShareLink(model, '정렬.ns.svg', null);
    expect(packed.length).toBeLessThan(plain.length);
    expect(await readShareLink(packed, deflate)).toMatchObject({ name: '정렬.ns.svg' });
  });

  it('T-0913: tells a share link of another version from a fragment that is not a share link', async () => {
    expect(isShareLink('ns1.d.abc')).toBe(true);
    expect(isShareLink('ns2.x.abc')).toBe(true);
    expect(isShareLink('section-2')).toBe(false);
    expect(isShareLink('')).toBe(false);
    expect(await readShareLink('section-2', deflate)).toMatchObject({
      ok: false,
      reason: 'notShareLink',
    });
    expect(await readShareLink('ns2.d.abc', deflate)).toMatchObject({
      ok: false,
      reason: 'newerVersion',
    });
  });

  it('T-0914: refuses a link longer than the limit before unpacking it', async () => {
    const fragment = `${shareLinkPrefix}j.${'A'.repeat(maxShareLinkLength)}`;
    expect(await readShareLink(fragment, deflate)).toMatchObject({
      ok: false,
      reason: 'tooLarge',
    });
  });

  it('T-0915: stops unpacking as soon as the output passes the limit (zip bomb)', async () => {
    // A small packed input that unpacks to 4 MB; the limit here is 64 KB to keep the test quick.
    const bomb = await mustDeflate().compress(new Uint8Array(4 * 1024 * 1024));
    expect(bomb.length).toBeLessThan(16 * 1024);
    expect(await mustDeflate().decompress(bomb, 64 * 1024)).toBeNull();
    expect(await mustDeflate().decompress(bomb, 4 * 1024 * 1024)).toHaveLength(4 * 1024 * 1024);
  });

  it('T-0916: refuses a link that unpacks to more than the limit', async () => {
    const limits: number[] = [];
    const capped: Deflate = {
      compress: (bytes) => Promise.resolve(bytes),
      decompress: (_bytes, limit) => {
        limits.push(limit);
        return Promise.resolve(null);
      },
    };
    expect(await readShareLink(`${shareLinkPrefix}d.AAAA`, capped)).toMatchObject({
      ok: false,
      reason: 'tooLarge',
    });
    expect(limits).toEqual([maxUnpackedBytes]);
  });

  it('T-0917: says a cut or changed link is damaged', async () => {
    const fragment = await writeShareLink(model, 'Cut.ns.svg', deflate);
    const cases = [
      fragment.slice(0, Math.floor(fragment.length / 2)),
      `${fragment.slice(0, 10)}!${fragment.slice(11)}`,
      `${shareLinkPrefix}x.${fragment.slice(6)}`,
      `${shareLinkPrefix}d.`,
      `${shareLinkPrefix}d.A`,
    ];
    for (const damaged of cases) {
      expect(await readShareLink(damaged, deflate)).toMatchObject({
        ok: false,
        reason: 'damaged',
      });
    }
  });

  it('T-0918: says a link whose JSON is not the envelope of a name and a model is damaged', async () => {
    const pack = (value: string) =>
      `${shareLinkPrefix}j.${toBase64Url(new TextEncoder().encode(value))}`;
    for (const json of [
      'not json',
      '[1]',
      'null',
      '{"name":"a"}',
      '{"name":1,"model":{}}',
      '{"name":"a","model":{},"extra":1}',
    ]) {
      expect(await readShareLink(pack(json), deflate)).toMatchObject({
        ok: false,
        reason: 'damaged',
      });
    }
    // Bytes that are not UTF-8.
    const notUtf8 = `${shareLinkPrefix}j.${toBase64Url(new Uint8Array([0xff, 0xfe, 0x7b]))}`;
    expect(await readShareLink(notUtf8, deflate)).toMatchObject({ reason: 'damaged' });
  });

  it('T-0919: says a packed link cannot be opened by a browser without DecompressionStream', async () => {
    const fragment = await writeShareLink(model, 'Packed.ns.svg', deflate);
    expect(await readShareLink(fragment, null)).toMatchObject({
      ok: false,
      reason: 'unsupported',
    });
  });

  it('T-0920: says a link whose packed bytes do not unpack is damaged', async () => {
    const broken: Deflate = {
      compress: (bytes) => Promise.resolve(bytes),
      decompress: () => Promise.reject(new Error('invalid block type')),
    };
    expect(await readShareLink(`${shareLinkPrefix}d.AAAA`, broken)).toMatchObject({
      ok: false,
      reason: 'damaged',
    });
  });

  it('T-1138 · R-WEB-10 · UX LG2: reads a percent-encoded (u) link, as another AI writes it by hand', async () => {
    const envelope = JSON.stringify({
      name: '버블 정렬.ns.svg',
      model: JSON.parse(model) as unknown,
    });
    const read = await readShareLink(`${shareLinkPrefix}u.${encodeURIComponent(envelope)}`, null);
    expect(read).toMatchObject({ ok: true, name: '버블 정렬.ns.svg' });
    if (!read.ok) {
      return;
    }
    const parsed = parseModel(read.model);
    expect(parsed.ok && serializeModelJson(parsed.value.doc)).toBe(model);
    // As the browser hands it over (`location.hash`): letters left raw by hand, Korean encoded.
    const raw = envelope
      .replaceAll('"', '%22')
      .replaceAll(' ', '%20')
      .replace(/[^ -~]/gu, (character) => encodeURIComponent(character));
    expect(raw).toContain('{');
    expect(await readShareLink(`${shareLinkPrefix}u.${raw}`, null)).toMatchObject({
      ok: true,
      name: '버블 정렬.ns.svg',
    });
    // The app never writes it: Copy Share Link stays `d` (UX LG5).
    expect(await writeShareLink(model, 'a.ns.svg', deflate)).toMatch(/^ns1\.d\./);
  });

  it('T-1139 · R-WEB-10 · UX LG6: says why a u link does not open: bad percent-encoding, broken JSON, a missing bracket', async () => {
    const envelope = JSON.stringify({ name: 'a.ns.svg', model: JSON.parse(model) as unknown });
    const u = (text: string) => `${shareLinkPrefix}u.${text}`;
    expect(await readShareLink(u('%7B%22name%E0%A4%A'), null)).toMatchObject({
      ok: false,
      reason: 'damaged',
      detail: expect.stringContaining('not percent-encoded') as unknown,
    });
    expect(await readShareLink(u(encodeURIComponent(envelope.slice(0, -1))), null)).toMatchObject({
      ok: false,
      reason: 'damaged',
      detail: expect.stringMatching(/JSON does not read: .*; it has 6 "\{" but 5 "\}"$/) as unknown,
    });
    expect(await readShareLink(u(encodeURIComponent('[1')), null)).toMatchObject({
      detail: expect.stringMatching(/; it has 1 "\[" but 0 "\]"$/) as unknown,
    });
    expect(await readShareLink(u('%7B%22name%22%3A1%7D'), null)).toMatchObject({
      reason: 'damaged',
      detail: 'the link holds the keys name',
    });
    // Brackets inside strings, and escaped quotes, are not counted.
    expect(bracketHint('{"a":"}\\"{["')).toBe('; it has 1 "{" but 0 "}"');
    expect(bracketHint('{"a":[1]}')).toBe('');
  });

  it('T-1140 · R-WEB-10 · QA-21: a u link is held to the same length limit before it is decoded', async () => {
    const fragment = `${shareLinkPrefix}u.${'%20'.repeat(maxShareLinkLength / 3)}`;
    expect(await readShareLink(fragment, null)).toMatchObject({ ok: false, reason: 'tooLarge' });
  });

  it('T-0921: puts the fragment after the page address, without the query', () => {
    expect(shareLinkUrl({ origin: 'https://ariadnensd.com', pathname: '/' }, 'ns1.d.abc')).toBe(
      'https://ariadnensd.com/#ns1.d.abc',
    );
  });

  it('T-0922: base64url round trips any bytes and refuses other letters', () => {
    const bytes = new Uint8Array(70_000).map((_, index) => (index * 31) % 256);
    expect(fromBase64Url(toBase64Url(bytes))).toEqual(bytes);
    expect(toBase64Url(new Uint8Array([0xfb, 0xff]))).toBe('-_8');
    expect(fromBase64Url('-_8=')).toEqual(new Uint8Array([0xfb, 0xff]));
    expect(fromBase64Url('a+b/')).toBeNull();
    expect(fromBase64Url('abcde')).toBeNull();
    expect(fromBase64Url('')).toEqual(new Uint8Array());
  });
});
