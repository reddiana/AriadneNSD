// The Try block in the model file: reading, writing, the version 3 migration (R-BLK-16).
import { describe, expect, it } from 'vitest';

import { migrations } from './migrations';
import { currentFormatVersion, serializeModelJson } from './model-json';
import { parseModel } from './parse-model';

const process = (id: string, text = ''): unknown => ({ id, kind: 'process', text });

const file = (body: unknown[], version = 3): Record<string, unknown> => ({
  format: 'ariadne-nsd',
  version,
  settings: { textKind: 'plain', theme: 'default', headStyle: 'shape', locale: 'en' },
  diagrams: [{ id: 'd1', body }],
  view: { folded: [], opened: [], bands: true, resultSymbol: '←' },
});

const full = {
  id: 'b1',
  kind: 'try',
  body: [process('b2', 'a')],
  catches: [
    { id: 'r1', label: 'IOException e', body: [process('b3')] },
    { id: 'r2', label: '', body: [process('b4')] },
  ],
  finally: { id: 'r3', body: [process('b5')] },
};

describe('Try in the model file', () => {
  it('T-2769 · R-BLK-16: the current format version is 3', () => {
    expect(currentFormatVersion).toBe(3);
  });

  it('T-2770 · R-BLK-16: a Try with catches and a finally parses and serializes to the same JSON', () => {
    const input = file([full]);
    const read = parseModel(input);
    expect(read.ok).toBe(true);
    if (read.ok) {
      expect(JSON.parse(serializeModelJson(read.value.doc))).toEqual(input);
      expect(read.value.doc.content.diagrams[0]?.body.blocks[0]).toMatchObject({
        kind: 'try',
        finally: { id: 'r3' },
      });
    }
  });

  it('T-2771 · R-BLK-16: a Try without a finally leaves it out and reads back as none', () => {
    const plain = { id: full.id, kind: full.kind, body: full.body, catches: full.catches };
    const input = file([plain]);
    const read = parseModel(input);
    expect(read.ok).toBe(true);
    if (read.ok) {
      expect(read.value.doc.content.diagrams[0]?.body.blocks[0]).toMatchObject({ finally: null });
      expect(JSON.parse(serializeModelJson(read.value.doc))).toEqual(input);
    }
  });

  it('T-2772 · R-BLK-16: wrong shapes of a Try are refused', () => {
    const broken = [
      { ...full, catches: [] },
      { ...full, text: 'x' },
      { ...full, catches: [{ id: 'r1', body: [process('b3')] }] },
      { ...full, finally: [] },
      { ...full, body: undefined },
    ];
    for (const block of broken) {
      expect(parseModel(file([block])), JSON.stringify(block)).toMatchObject({
        ok: false,
        reason: 'damaged',
      });
    }
  });

  it('T-2773 · R-BLK-16: the migration from version 2 to 3 changes only the version', () => {
    const input = file([process('b1', 'x')], 2);
    const migrate = migrations.get(2);
    expect(migrate?.(input)).toEqual({ ...input, version: 3 });
    const read = parseModel(input);
    expect(read.ok).toBe(true);
    if (read.ok) {
      expect(JSON.parse(serializeModelJson(read.value.doc))).toEqual({ ...input, version: 3 });
    }
  });

  it('T-2774 · R-BLK-16: version 1 files go through both migrations', () => {
    const read = parseModel(
      file([{ id: 'b1', kind: 'for', text: 'for i', body: [process('b2')] }], 1),
    );
    expect(read.ok).toBe(true);
    expect(parseModel(file([process('b1')], 4))).toMatchObject({
      ok: false,
      reason: 'newerVersion',
    });
  });
});
