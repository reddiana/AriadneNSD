// A diagram's set width in the model file: reading, writing, the version 4 migration (ADR-0065).
import { describe, expect, it } from 'vitest';

import { migrations } from './migrations';
import { currentFormatVersion, serializeModelJson } from './model-json';
import { parseModel } from './parse-model';

const file = (diagram: Record<string, unknown>, version = currentFormatVersion): unknown => ({
  format: 'ariadne-nsd',
  version,
  settings: { textKind: 'plain', theme: 'default', headStyle: 'shape', locale: 'en' },
  diagrams: [diagram],
  view: {
    folded: [],
    opened: [],
    bands: true,
    ...(version < 6 ? {} : { comments: true }),
    resultSymbol: '←',
  },
});

const body = [{ id: 'b1', kind: 'process', text: 'x' }];

describe('diagram width in the model file', () => {
  it('T-3102: 01-file-format 3.3: a set width reads into the model and is written between head and body', () => {
    const input = file({ id: 'd1', head: { kind: 'event', text: 'Main' }, width: 280, body });
    const read = parseModel(input);
    expect(read.ok).toBe(true);
    if (read.ok) {
      expect(read.value.doc.content.diagrams[0]?.width).toBe(280);
      const json = serializeModelJson(read.value.doc);
      expect(JSON.parse(json)).toEqual(input);
      expect(json.indexOf('"head"')).toBeLessThan(json.indexOf('"width"'));
      expect(json.indexOf('"width"')).toBeLessThan(json.indexOf('"body"'));
    }
  });

  it('T-3103: 01-file-format 3.3: without a width the key is left out and the model has none', () => {
    const input = file({ id: 'd1', body });
    const read = parseModel(input);
    expect(read.ok).toBe(true);
    if (read.ok) {
      expect('width' in (read.value.doc.content.diagrams[0] ?? {})).toBe(false);
      expect(JSON.parse(serializeModelJson(read.value.doc))).toEqual(input);
    }
  });

  it('T-3104: 01-file-format 3.3: a width that is not a positive integer is refused as damaged', () => {
    for (const width of [0, -1, 12.5, '120', null, true]) {
      expect(parseModel(file({ id: 'd1', width, body })), String(width)).toMatchObject({
        ok: false,
        reason: 'damaged',
      });
    }
  });

  it('T-3105: 01-file-format 5: the migration from version 3 to 4 changes only the version, and a version 3 file opens', () => {
    expect(currentFormatVersion).toBeGreaterThanOrEqual(4);
    const input = file({ id: 'd1', body }, 3);
    expect(migrations.get(3)?.(input)).toEqual({ ...(input as object), version: 4 });
    const read = parseModel(input);
    expect(read.ok).toBe(true);
    if (read.ok) {
      expect(JSON.parse(serializeModelJson(read.value.doc))).toEqual(file({ id: 'd1', body }));
    }
  });
});
