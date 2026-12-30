// The limits on what a document may draw (01-model 3): counted before anything is laid out.
import { describe, expect, it } from 'vitest';

import { parseModel } from '../format/parse-model';
import type { Block, Content, Diagram, View } from '../model/types';
import { contentSize, isOpenedWithinLimits, maxDrawnSize } from './drawn-size';

const settings = { textKind: 'plain', theme: 'default', headStyle: 'shape', locale: 'en' } as const;
const closed: View = { folded: [], opened: [], bands: true, comments: true, resultSymbol: '←' };
const process = (id: string, text = ''): Block => ({ id, kind: 'process', text });
const call = (id: string, diagram: string): Extract<Block, { kind: 'call' }> => ({
  id,
  kind: 'call',
  target: { kind: 'local', diagram },
  args: '',
  result: '',
  siteFolds: [],
});
const diagram = (id: string, name: string, blocks: ReadonlyArray<Block>): Diagram => ({
  id,
  head: { kind: 'method', text: name },
  body: { blocks, folds: [] },
});
const range = (count: number): number[] => Array.from({ length: count }, (_, index) => index);

/** `calls` calls of a Method with `blocks` blocks. */
function callsOf(calls: number, blocks: number): Content {
  return {
    settings,
    diagrams: [
      diagram(
        'd1',
        '',
        range(calls).map((at) => call(`b${String(at + 1)}`, 'd2')),
      ),
      diagram(
        'd2',
        '',
        range(blocks).map((at) => process(`b${String(calls + at + 1)}`)),
      ),
    ],
  };
}

describe('the drawn size', () => {
  it('T-3723: 01-model 3: counts blocks, regions and text, the called name in every call', () => {
    const one: Content = {
      settings,
      diagrams: [
        {
          id: 'd1',
          head: null,
          body: {
            blocks: [process('b1', 'x'.repeat(200))],
            folds: [{ id: 'f1', first: 'b1', last: 'b1' }],
          },
        },
      ],
    };
    // The diagram, the block with its text, and the region called by the same text.
    expect(contentSize(one)).toBe(1 + 3 + 1 + 3);
    const called: Content = {
      settings,
      diagrams: [
        diagram('d1', '', [call('b1', 'd2'), call('b2', 'd2')]),
        diagram('d2', 'n'.repeat(1000), [process('b3')]),
      ],
    };
    expect(contentSize(called)).toBe(1 + 2 * (1 + 10) + (1 + 10) + 1);
  });

  it('T-3724: 01-model 3: opened calls count their Method each time it is shown', () => {
    const opened = (count: number): View => ({
      ...closed,
      opened: range(count).map((at) => [`b${String(at + 1)}`]),
    });
    expect(isOpenedWithinLimits(callsOf(150, 100), opened(150))).toBe(true);
    expect(isOpenedWithinLimits(callsOf(300, 100), opened(300))).toBe(false);
    expect(isOpenedWithinLimits(callsOf(300, 100), opened(100))).toBe(true);
  });

  it('T-3725: 01-model 3: opened calls nest at most 200 deep, the regions of a call site included', () => {
    const recursive: Content = { settings, diagrams: [diagram('d1', '', [call('b1', 'd1')])] };
    const opened = (depth: number): View => ({
      ...closed,
      opened: range(depth).map((at) => range(at + 1).map(() => 'b1')),
    });
    expect(isOpenedWithinLimits(recursive, opened(200))).toBe(true);
    expect(isOpenedWithinLimits(recursive, opened(201))).toBe(false);

    const { settings: same, diagrams } = callsOf(1, 500);
    const withSite = (folds: number): Content => ({
      settings: same,
      diagrams: diagrams.map((each) =>
        each.id === 'd1'
          ? diagram('d1', '', [
              {
                ...call('b1', 'd2'),
                siteFolds: range(folds).map((at) => ({
                  id: `f${String(at + 1)}`,
                  via: [],
                  first: 'b2',
                  last: `b${String(at + 3)}`,
                  name: '',
                })),
              },
            ])
          : each,
      ),
    });
    expect(isOpenedWithinLimits(withSite(199), opened(1))).toBe(true);
    expect(isOpenedWithinLimits(withSite(200), opened(1))).toBe(false);
  });
});

describe('reading a model past the limits', () => {
  const json = (diagrams: unknown, opened: unknown = []): unknown => ({
    format: 'ariadne-nsd',
    version: 6,
    settings,
    diagrams,
    view: { ...closed, opened },
  });
  const flat = (from: number, blocks: ReadonlyArray<unknown>): unknown =>
    blocks.length === 0 ? [{ id: `b${String(from)}`, kind: 'process', text: '' }] : blocks;

  it('T-3726 · QA-21: opened calls past the limit are read as closed, and the content is kept', () => {
    const calls = 200;
    const model = (blocks: number): unknown =>
      json(
        [
          {
            id: 'd1',
            body: range(calls).map((at) => ({
              id: `b${String(at + 1)}`,
              kind: 'call',
              target: { kind: 'local', diagram: 'd2' },
              args: '',
              result: '',
            })),
          },
          {
            id: 'd2',
            head: { kind: 'method', text: 'm()' },
            body: range(blocks).map((at) => ({
              id: `b${String(calls + at + 1)}`,
              kind: 'process',
              text: '',
            })),
          },
        ],
        range(calls).map((at) => [`b${String(at + 1)}`]),
      );
    const small = parseModel(model(10));
    expect(small.ok && small.value.doc.view.opened.length).toBe(calls);
    const large = parseModel(model(200));
    expect(large.ok && large.value.doc.view.opened).toEqual([]);
    expect(large.ok && contentSize(large.value.doc.content)).toBeLessThan(maxDrawnSize);
  });

  it('T-3727 · QA-21: blocks nested past the limit are damaged, at any depth and version', () => {
    const nested = (depth: number): unknown => {
      let body: unknown = flat(depth + 1, []);
      for (const at of range(depth)) {
        body = [{ id: `b${String(at + 1)}`, kind: 'while', text: '', body }];
      }
      return [{ id: 'd1', body }];
    };
    expect(parseModel(json(nested(200))).ok).toBe(true);
    for (const depth of [201, 1000, 100_000]) {
      for (const version of [1, 5]) {
        const model = { ...(json(nested(depth)) as object), version };
        expect(parseModel(model)).toMatchObject({ ok: false, reason: 'damaged' });
      }
    }
  });

  it('T-3728: 01-file-format 3.3: ids, widths and positions past their largest value are damaged', () => {
    const one = (fields: object, id = 'b1'): unknown =>
      json([{ id: 'd1', ...fields, body: [{ id, kind: 'process', text: '' }] }]);
    expect(parseModel(one({ width: 1_000_000, position: { x: 1_000_000, y: 0 } })).ok).toBe(true);
    expect(parseModel(one({}, 'b999999999999999')).ok).toBe(true);
    for (const wrong of [
      one({ width: 1_000_001 }),
      one({ width: 1e300 }),
      one({ position: { x: 0, y: 1_000_001 } }),
      one({}, 'b1000000000000000'),
      one({}, `b${'9'.repeat(400)}`),
    ]) {
      expect(parseModel(wrong)).toMatchObject({ ok: false, reason: 'damaged' });
    }
  });
});
