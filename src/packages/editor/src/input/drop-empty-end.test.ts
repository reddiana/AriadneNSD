// The end of a diagram body when its last block is an empty one, and how high the band under a
// diagram is (BUG-24, M99): the empty block stays and the drop goes after it, unless the body is
// just that empty block; the band is the paper margin, or the upper half of the gap to a diagram
// below.
import type { Block, Doc } from '@ariadne-nsd/core';
import { geometry, layout } from '@ariadne-nsd/core';
import { describe, expect, it } from 'vitest';

import { runDrop } from '../commands/drop-command';
import { contentOf, empty, proc, testEngine } from '../engine-test-support';
import { containerTreeOf } from '../model/container-tree';
import { indexDoc } from '../model/doc-index';
import { selectBlock } from '../state/selection';
import type { DragSource } from './drop';
import { bodyEndBand, endBandOf, findDrop } from './drop';
import { insertDrop, placeAt } from './drop-test-support';

const docOf = (...bodies: ReadonlyArray<ReadonlyArray<Block>>): Doc => ({
  content: contentOf(...bodies),
  view: { folded: [], opened: [], bands: true, resultSymbol: '←' },
});
const newProcess: DragSource = { kind: 'new', blockKind: 'process' };
const newIf: DragSource = { kind: 'new', blockKind: 'if' };

function placesOf(doc: Doc, id = 'd1') {
  const result = layout(doc);
  const index = indexDoc(doc.content);
  const diagram = result.diagrams.find((d) => d.id === id);
  if (diagram === undefined) {
    throw new Error(`no ${id}`);
  }
  const { body } = diagram;
  const bottom = body.y + body.height;
  const drop = (y: number, source: DragSource) =>
    findDrop(result, index, { x: body.x + 10, y }, source, null, containerTreeOf(doc));
  return { result, diagram, body, bottom, drop };
}

const bodyOf = (engine: ReturnType<typeof testEngine>): ReadonlyArray<Block> =>
  engine.content().diagrams[0]?.body.blocks ?? [];

describe('the end of a body whose last block is empty (BUG-24, M99 Q1)', () => {
  it('T-2479: under a diagram ending in an empty block the drop goes after it with a line, and the empty block stays', () => {
    const doc = docOf([proc('p0'), empty('e1')]);
    const { body, bottom, drop } = placesOf(doc);
    for (const kind of ['process', 'if'] as const) {
      const made = drop(bottom + 6, { kind: 'new', blockKind: kind });
      expect(made?.action).toEqual(insertDrop(kind, placeAt('e1', 'after', null, true)));
      expect(made?.mark).toEqual({ kind: 'line', x: body.x, y: bottom, width: body.width });
    }
    const engine = testEngine(doc.content);
    const made = drop(bottom + 6, newIf);
    if (made !== null) {
      runDrop(engine.session, made.action);
    }
    const blocks = bodyOf(engine);
    expect(blocks.map((b) => b.kind)).toEqual(['process', 'process', 'if']);
    expect(blocks[1]?.id).toBe('e1');
  });

  it('T-2480: on the empty block itself, and under a body that is only an empty block, the drop still takes its place', () => {
    const ending = placesOf(docOf([proc('p0'), empty('e1')]));
    const box = ending.result.boxes.get('e1');
    const onIt = ending.drop(ending.bottom - 4, newIf);
    expect(onIt?.action).toEqual(insertDrop('if', placeAt('e1', 'after')));
    expect(onIt?.mark).toEqual({ kind: 'outline', box });

    const blank = placesOf(docOf([empty('e1')]));
    const under = blank.drop(blank.bottom + 6, newIf);
    expect(under?.action).toEqual(insertDrop('if', placeAt('e1', 'after')));
    expect(under?.mark).toEqual({ kind: 'outline', box: blank.result.boxes.get('e1') });
  });

  it('T-2481: with nothing selected, a new control block and pasted blocks go after an empty last block (UX PS1)', async () => {
    const engine = testEngine(contentOf([proc('p0'), empty('e1')]));
    engine.select(null);
    engine.run('block.insert.if');
    expect(bodyOf(engine).map((b) => b.kind)).toEqual(['process', 'process', 'if']);
    expect(bodyOf(engine)[1]?.id).toBe('e1');

    const only = testEngine(contentOf([empty('e1')]));
    only.select(null);
    only.run('block.insert.if');
    expect(bodyOf(only).map((b) => b.kind)).toEqual(['if']);

    const pasting = testEngine(contentOf([proc('p0'), empty('e1')]));
    pasting.select(selectBlock(pasting.session.index(), 'p0'));
    pasting.run('edit.copy');
    await pasting.settle();
    pasting.select(null);
    pasting.run('edit.paste');
    await pasting.settle();
    expect(bodyOf(pasting).map((b) => (b.kind === 'process' ? b.text : b.kind))).toEqual([
      'p0',
      '',
      'p0',
    ]);
  });
});

describe('the band under a diagram (BUG-24, M99 Q2)', () => {
  it('T-2482: under the lowest diagram of a column the band is the whole paper margin', () => {
    expect(bodyEndBand).toBe(geometry['space.paper']);
    const doc = docOf([proc('p0'), empty('e1')]);
    const { result, diagram, bottom, drop } = placesOf(doc);
    expect(endBandOf(result, diagram)).toBe(bodyEndBand);
    expect(result.height).toBe(bottom + bodyEndBand);
    expect(drop(bottom + bodyEndBand, newProcess)?.action).toEqual(
      insertDrop('process', placeAt('e1', 'after', null, true)),
    );
    expect(drop(bottom + bodyEndBand + 1, newProcess)).toBeNull();
  });

  it('T-2483: between two diagrams the band is the upper half of the gap, and the lower half takes nothing', () => {
    const doc = docOf([proc('a1')], [proc('b1')]);
    const upper = placesOf(doc, 'd1');
    const lower = placesOf(doc, 'd2');
    const gap = lower.diagram.box.y - upper.bottom;
    expect(gap).toBe(geometry['space.diagram']);
    expect(endBandOf(upper.result, upper.diagram)).toBe(gap / 2);
    expect(upper.drop(upper.bottom + gap / 2, newProcess)?.action).toEqual(
      insertDrop('process', placeAt('a1', 'after')),
    );
    expect(upper.drop(upper.bottom + gap / 2 + 1, newProcess)).toBeNull();
    expect(endBandOf(lower.result, lower.diagram)).toBe(bodyEndBand);
  });
});
