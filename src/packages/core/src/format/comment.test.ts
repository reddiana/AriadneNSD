// Comments of blocks and diagrams in the model file: reading, writing, the version 6 migration
// (R-BLK-17, R-LAY-12, ADR-0069).
import { describe, expect, it } from 'vitest';

import { blockKinds } from '../model/block-kinds';
import type { Block } from '../model/types';
import { migrations } from './migrations';
import { currentFormatVersion, serializeModelJson } from './model-json';
import { parseModel, parseModelJson } from './parse-model';

type Json = Record<string, unknown>;

const process = (id: string, more: Json = {}): Json => ({ id, kind: 'process', text: id, ...more });

const oldView = { folded: [], opened: [], bands: false, resultSymbol: '=' };
const view = { folded: [], opened: [], bands: false, comments: true, resultSymbol: '=' };

const file = (version: number, diagrams: unknown[], theView: unknown): Json => ({
  format: 'ariadne-nsd',
  version,
  settings: { textKind: 'c', theme: 'default', headStyle: 'shape', locale: 'en' },
  diagrams,
  view: theView,
});

/** A document of each older version, with what that version was the first to have. */
const oldDiagrams: ReadonlyMap<number, unknown[]> = new Map<number, unknown[]>([
  [1, [{ id: 'd1', body: [{ id: 'b1', kind: 'for', text: 'i in xs', body: [process('b2')] }] }]],
  [2, [{ id: 'd1', body: [{ id: 'b1', kind: 'while', text: 'x', body: [process('b2')] }] }]],
  [
    3,
    [
      {
        id: 'd1',
        body: [
          {
            id: 'b1',
            kind: 'try',
            body: [process('b2')],
            catches: [{ id: 'r1', label: 'e', body: [process('b3')] }],
          },
        ],
      },
    ],
  ],
  [4, [{ id: 'd1', width: 200, body: [process('b1')] }]],
  [5, [{ id: 'd1', position: { x: 0, y: 8 }, width: 200, body: [process('b1')] }]],
]);

/** One block of each kind, each with a comment. */
const everyKind: ReadonlyArray<Json> = [
  process('b1'),
  {
    id: 'b2',
    kind: 'if',
    text: 'x',
    yes: { id: 'r1', body: [process('b3')] },
    no: { id: 'r2', body: [process('b4')] },
  },
  { id: 'b5', kind: 'case', text: 'k', arms: [{ id: 'r3', label: '1', body: [process('b6')] }] },
  { id: 'b7', kind: 'while', text: 'x', body: [process('b8')] },
  { id: 'b9', kind: 'doWhile', text: 'x', body: [process('b10')] },
  { id: 'b11', kind: 'endless', body: [process('b12')] },
  { id: 'b13', kind: 'exit', text: 'break' },
  {
    id: 'b14',
    kind: 'parallel',
    text: '',
    branches: [
      { id: 'r4', body: [process('b15')] },
      { id: 'r5', body: [process('b16')] },
    ],
  },
  {
    id: 'b17',
    kind: 'try',
    body: [process('b18')],
    catches: [{ id: 'r6', label: 'e', body: [process('b19')] }],
  },
  { id: 'b20', kind: 'call', target: { kind: 'named', name: 'f' }, args: '', result: '' },
].map(({ id, kind, ...rest }) => ({ id, kind, comment: `about ${String(id)}`, ...rest }));

function opened(input: unknown) {
  const read = parseModel(input);
  if (!read.ok) {
    throw new Error(`${read.reason}: ${read.detail}`);
  }
  return read.value.doc;
}

describe('comments in the model file', () => {
  it('T-4020 · R-FMT-02 · R-LAY-12: a file of every older version opens with comments shown and none written', () => {
    expect([...oldDiagrams.keys()]).toEqual(
      Array.from({ length: currentFormatVersion - 1 }, (_, index) => index + 1),
    );
    for (const [version, diagrams] of oldDiagrams) {
      const doc = opened(file(version, diagrams, oldView));
      expect(doc.view, `version ${String(version)}`).toEqual(view);
      expect(serializeModelJson(doc), `version ${String(version)}`).not.toContain('"comment"');
    }
  });

  it('T-4021 · R-FMT-02: opening and saving a version 5 file changes the version and adds view.comments, nothing else', () => {
    const input = file(5, oldDiagrams.get(5) ?? [], oldView);
    expect(JSON.parse(serializeModelJson(opened(input)))).toEqual({
      ...input,
      version: 6,
      view: { ...oldView, comments: true },
    });
  });

  it('T-4022 · R-FMT-06: the migration from version 5 to 6 leaves a broken view for the reader to refuse', () => {
    const migrate = migrations.get(5);
    const diagrams = oldDiagrams.get(5) ?? [];
    for (const broken of [undefined, null, 'view', 3, []]) {
      const input = file(5, diagrams, broken);
      expect(() => migrate?.(input), JSON.stringify(broken)).not.toThrow();
      expect(parseModel(input), JSON.stringify(broken)).toMatchObject({
        ok: false,
        reason: 'damaged',
      });
    }
  });

  it('T-4023 · R-BLK-17: a comment of every block kind and of a diagram is read, and written after the kind and the header', () => {
    expect(new Set(everyKind.map((block) => block.kind))).toEqual(new Set(blockKinds));
    const diagram = {
      id: 'd1',
      head: { kind: 'method', text: 'f(x)' },
      comment: 'first line\n\n  // third, "quoted"',
      position: { x: 0, y: 0 },
      width: 400,
      body: everyKind,
    };
    const input = file(currentFormatVersion, [diagram], { ...view, comments: false });
    const doc = opened(input);
    const read = doc.content.diagrams[0];
    expect(read?.comment).toBe(diagram.comment);
    expect(read?.body.blocks.map((block: Block) => block.comment)).toEqual(
      everyKind.map((block) => `about ${String(block.id)}`),
    );
    expect(doc.view.comments).toBe(false);
    // The text, not only the value: the order of the keys is part of the format.
    const written = serializeModelJson(doc);
    expect(JSON.stringify(JSON.parse(written))).toBe(JSON.stringify(input));
    expect(serializeModelJson(opened(JSON.parse(written)))).toBe(written);
  });

  it('T-4024 · R-FMT-06: an empty comment, a comment of another type or in another place, and a view without comments are refused as damaged', () => {
    const one = (diagram: Json, theView: Json = view): string =>
      JSON.stringify(file(currentFormatVersion, [{ id: 'd1', ...diagram }], theView));
    const body = [process('b1')];
    const withoutComments = oldView;
    const damaged: ReadonlyArray<readonly [string, string]> = [
      ['empty on a block', one({ body: [process('b1', { comment: '' })] })],
      ['number on a block', one({ body: [process('b1', { comment: 1 })] })],
      ['null on a block', one({ body: [process('b1', { comment: null })] })],
      ['empty on a diagram', one({ comment: '', body })],
      ['list on a diagram', one({ comment: ['a'], body })],
      ['on the header', one({ head: { kind: 'event', text: 'e', comment: 'a' }, body })],
      [
        'on a fold region',
        one({ body, folds: [{ id: 'f1', first: 'b1', last: 'b1', comment: 'a' }] }),
      ],
      [
        'on a branch',
        one({
          body: [
            {
              id: 'b1',
              kind: 'if',
              text: '',
              yes: { id: 'r1', comment: 'a', body: [process('b2')] },
              no: { id: 'r2', body: [process('b3')] },
            },
          ],
        }),
      ],
      ['no view.comments', one({ body }, withoutComments)],
      ['view.comments not a boolean', one({ body }, { ...view, comments: 'yes' })],
    ];
    expect(parseModelJson(one({ comment: 'a', body })).ok).toBe(true);
    for (const [what, json] of damaged) {
      expect(parseModelJson(json), what).toMatchObject({ ok: false, reason: 'damaged' });
    }
  });
});
