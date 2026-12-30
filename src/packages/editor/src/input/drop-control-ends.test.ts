// Dropping where the ends of several sequences meet at one bottom line (interaction rules 7, UX
// DE2, M98): the last block of a branch or loop body and the If, Case, While or For around it
// share their bottom. Each end takes a band from the bottom up, the outermost lowest, so a drop
// can go after a control block that ends a branch or a loop body (BUG-23).
import type { Block, Box, Doc } from '@ariadne-nsd/core';
import { layout } from '@ariadne-nsd/core';
import { describe, expect, it } from 'vitest';

import { runDrop } from '../commands/drop-command';
import {
  branch,
  contentOf,
  empty,
  ifBlock,
  proc,
  testEngine,
  whileBlock,
} from '../engine-test-support';
import { containerTreeOf } from '../model/container-tree';
import { indexDoc } from '../model/doc-index';
import type { DragSource } from './drop';
import { betweenBand, endLineStep, findDrop } from './drop';
import { insertDrop, placeAt, putDrop } from './drop-test-support';

const newIf: DragSource = { kind: 'new', blockKind: 'if' };
const newProcess: DragSource = { kind: 'new', blockKind: 'process' };

const docOf = (blocks: ReadonlyArray<Block>): Doc => ({
  content: contentOf(blocks),
  view: { folded: [], opened: [], bands: true, comments: true, resultSymbol: '←' },
});

function placesOf(doc: Doc) {
  const result = layout(doc);
  const index = indexDoc(doc.content);
  const boxOf = (id: string): Box => {
    const box = result.boxes.get(id);
    if (box === undefined) {
      throw new Error(`no box ${id}`);
    }
    return box;
  };
  const drop = (point: { x: number; y: number }, source: DragSource) =>
    findDrop(result, index, point, source, null, containerTreeOf(doc));
  return { boxOf, drop };
}

const bottomOf = (box: Box): number => box.y + box.height;
const lineUnder = (box: Box, lift = 0) => ({
  kind: 'line',
  x: box.x,
  y: bottomOf(box) - lift,
  width: box.width,
});

/** M98 scene 1: a While whose body ends with an If (true `ml`, false empty), then `pz`. */
const ifLast = docOf([
  whileBlock('w', [
    proc('p1'),
    ifBlock('i', branch('t', [proc('ml')]), branch('f', [empty('e0')])),
  ]),
  proc('pz'),
]);

/** M98 scene 3: the If's true branch ends with another If `n`. */
const nested = docOf([
  whileBlock('w', [
    proc('p1'),
    ifBlock(
      'o',
      branch('ot', [ifBlock('n', branch('nt', [proc('ml')]), branch('nf', [empty('e1')]))]),
      branch('of', [empty('e2')]),
    ),
  ]),
  proc('pz'),
]);

/** M98 scene 4: a top-level If whose true branch ends with a While. */
const whileLast = docOf([
  ifBlock(
    'i',
    branch('t', [proc('p1'), whileBlock('w', [proc('a'), proc('b')])]),
    branch('f', [empty('e0')]),
  ),
  proc('pz'),
]);

describe('BUG-23: dropping where ends meet at one bottom (interaction rules 7, M98)', () => {
  it('T-2473 · BUG-23: under the last block of a branch, the lowest band is after the If, the next after the block', () => {
    const { boxOf, drop } = placesOf(ifLast);
    const ml = boxOf('ml');
    const x = ml.x + ml.width / 2;
    const bottom = bottomOf(ml);
    expect(bottom).toBe(bottomOf(boxOf('i')));
    for (const y of [bottom, bottom - 1, bottom - betweenBand + 1]) {
      const asNew = drop({ x, y }, newIf);
      expect(asNew?.action).toEqual(insertDrop('if', placeAt('i', 'after')));
      expect(asNew?.mark).toEqual(lineUnder(boxOf('i')));
      expect(asNew?.wraps).toBeNull();
    }
    for (const y of [bottom - betweenBand, bottom - 2 * betweenBand + 1]) {
      const asNew = drop({ x, y }, newIf);
      expect(asNew?.action).toEqual(insertDrop('if', placeAt('ml', 'after')));
      expect(asNew?.mark).toEqual(lineUnder(ml, endLineStep));
    }
    // Above the two bands the block still wraps, and its top band is before it.
    expect(drop({ x, y: bottom - 2 * betweenBand - 1 }, newIf)?.wraps).toBe('if');
    expect(drop({ x, y: ml.y + 1 }, newIf)?.action).toEqual(
      insertDrop('if', placeAt('ml', 'before')),
    );
  });

  it('T-2474 · BUG-23: under an empty block the lowest band is after the If; the rest still replaces the empty block', () => {
    const { boxOf, drop } = placesOf(ifLast);
    const e0 = boxOf('e0');
    const x = e0.x + e0.width / 2;
    const bottom = bottomOf(e0);
    expect(drop({ x, y: bottom - 2 }, newProcess)?.action).toEqual(
      insertDrop('process', placeAt('i', 'after')),
    );
    const onEmpty = drop({ x, y: bottom - betweenBand - 1 }, newProcess);
    expect(onEmpty?.mark).toEqual({ kind: 'outline', box: e0 });
  });

  it('T-2484 · BUG-25: on an empty block where two ends meet only the bottom band is after the innermost one; its middle replaces it', () => {
    const { boxOf, drop } = placesOf(nested);
    const e1 = boxOf('e1');
    const x = e1.x + e1.width / 2;
    const bottom = bottomOf(e1);
    expect(bottom).toBe(bottomOf(boxOf('o')));
    const low = drop({ x, y: bottom - 1 }, newProcess);
    expect(low?.action).toEqual(insertDrop('process', placeAt('n', 'after')));
    expect(low?.mark).toEqual(lineUnder(boxOf('n')));
    for (const y of [bottom - betweenBand - 1, e1.y + e1.height / 2 + 4, e1.y + 2]) {
      const on = drop({ x, y }, newProcess);
      expect(on?.action).toEqual(insertDrop('process', placeAt('e1', 'after')));
      expect(on?.mark).toEqual({ kind: 'outline', box: e1 });
    }
  });

  it('T-2475 · BUG-23: where three ends meet, each band from the bottom up is one end further in', () => {
    const { boxOf, drop } = placesOf(nested);
    const ml = boxOf('ml');
    const x = ml.x + ml.width / 2;
    const bottom = bottomOf(ml);
    const at = (level: number) => drop({ x, y: bottom - level * betweenBand - 1 }, newIf);
    expect(at(0)?.action).toEqual(insertDrop('if', placeAt('o', 'after')));
    expect(at(0)?.mark).toEqual(lineUnder(boxOf('o')));
    expect(at(1)?.action).toEqual(insertDrop('if', placeAt('n', 'after')));
    expect(at(1)?.mark).toEqual(lineUnder(boxOf('n'), endLineStep));
    expect(at(2)?.action).toEqual(insertDrop('if', placeAt('ml', 'after')));
    expect(at(2)?.mark).toEqual(lineUnder(ml, 2 * endLineStep));
  });

  it('T-2476 · BUG-23: a top-level block is left out: under a While ending a top-level If the lowest band is after the While', () => {
    const { boxOf, drop } = placesOf(whileLast);
    const b = boxOf('b');
    const x = b.x + b.width / 2;
    const bottom = bottomOf(b);
    expect(bottom).toBe(bottomOf(boxOf('i')));
    expect(drop({ x, y: bottom - 1 }, newIf)?.action).toEqual(
      insertDrop('if', placeAt('w', 'after')),
    );
    expect(drop({ x, y: bottom - betweenBand - 1 }, newIf)?.action).toEqual(
      insertDrop('if', placeAt('b', 'after')),
    );
  });

  it('T-2477 · BUG-23: a block with no control block ending at its bottom keeps its one bottom band', () => {
    const { boxOf, drop } = placesOf(ifLast);
    const p1 = boxOf('p1');
    const x = p1.x + p1.width / 2;
    expect(drop({ x, y: bottomOf(p1) - 1 }, newIf)?.action).toEqual(
      insertDrop('if', placeAt('p1', 'after')),
    );
    expect(drop({ x, y: bottomOf(p1) - betweenBand - 1 }, newIf)?.wraps).toBe('if');
  });

  it('T-2478 · BUG-23: a dragged block dropped after the If ending a loop body moves there in one step', () => {
    const { boxOf, drop } = placesOf(ifLast);
    const dragged: DragSource = {
      kind: 'blocks',
      target: { kind: 'blocks', first: 'p1', last: 'p1' },
      blocks: ['p1'],
    };
    const ml = boxOf('ml');
    const found = drop({ x: ml.x + 4, y: bottomOf(ml) - 2 }, dragged);
    expect(found?.action).toEqual(putDrop(dragged, placeAt('i', 'after')));
    const engine = testEngine(ifLast.content);
    if (found === null) {
      throw new Error('no drop');
    }
    expect(runDrop(engine.session, found.action)).toBe(true);
    const w = engine.content().diagrams[0]?.body.blocks[0];
    expect(w?.kind === 'while' ? w.body.blocks.map((b) => b.id) : []).toEqual(['i', 'p1']);
  });
});
