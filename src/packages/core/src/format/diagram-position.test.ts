// A diagram's place in the model file: reading, writing, the version 5 migration (ADR-0066).
import { describe, expect, it } from 'vitest';

import { migrations } from './migrations';
import { currentFormatVersion, serializeModelJson } from './model-json';
import { parseModel } from './parse-model';

const file = (diagrams: unknown[], version = currentFormatVersion): unknown => ({
  format: 'ariadne-nsd',
  version,
  settings: { textKind: 'plain', theme: 'default', headStyle: 'shape', locale: 'en' },
  diagrams,
  view: {
    folded: [],
    opened: [],
    bands: true,
    ...(version < 6 ? {} : { comments: true }),
    resultSymbol: '←',
  },
});

const body = [{ id: 'b1', kind: 'process', text: 'x' }];

describe('diagram position in the model file', () => {
  it('T-3150: 01-file-format 3.3: a place reads into the model and is written between head and width', () => {
    const input = file([
      {
        id: 'd1',
        head: { kind: 'event', text: 'Main' },
        position: { x: 10, y: 20 },
        width: 280,
        body,
      },
    ]);
    const read = parseModel(input);
    expect(read.ok).toBe(true);
    if (read.ok) {
      expect(read.value.doc.content.diagrams[0]?.position).toEqual({ x: 10, y: 20 });
      const text = serializeModelJson(read.value.doc);
      expect(text.indexOf('"head"')).toBeLessThan(text.indexOf('"position"'));
      expect(text.indexOf('"position"')).toBeLessThan(text.indexOf('"width"'));
      expect(JSON.parse(text)).toEqual(input);
    }
  });

  it('T-3151: 01-file-format 3.3: without a place the key is left out', () => {
    const input = file([{ id: 'd1', body }]);
    const read = parseModel(input);
    expect(read.ok).toBe(true);
    if (read.ok) {
      expect('position' in (read.value.doc.content.diagrams[0] ?? {})).toBe(false);
      expect(serializeModelJson(read.value.doc)).not.toContain('position');
    }
  });

  it('T-3152: 01-file-format 3.3: a place that is not x and y, non-negative whole numbers, is damaged', () => {
    for (const position of [
      {},
      { x: 1 },
      { x: 1, y: 2, z: 3 },
      { x: -1, y: 0 },
      { x: 0, y: 1.5 },
      { x: '1', y: 0 },
      null,
      [1, 2],
    ]) {
      const read = parseModel(file([{ id: 'd1', position, body }]));
      expect(read, JSON.stringify(position)).toMatchObject({ ok: false, reason: 'damaged' });
    }
  });

  it('T-3153: 01-file-format 5: the migration from version 4 to 5 changes only the version, and a version 4 file opens', () => {
    expect(currentFormatVersion).toBeGreaterThanOrEqual(5);
    const input = file([{ id: 'd1', body }], 4);
    expect(migrations.get(4)?.(input)).toEqual({ ...(input as object), version: 5 });
    const read = parseModel(input);
    expect(read.ok).toBe(true);
    if (read.ok) {
      expect(JSON.parse(serializeModelJson(read.value.doc))).toEqual(file([{ id: 'd1', body }]));
    }
  });
});
