// Dropping where an open fold region ends at the bottom of control blocks (interaction rules 7,
// UX DE2, M101 C1): the region's two edges join the stack of ends, one band each, the outermost
// (after the region) lowest, so the place after the last block of the control block's body stays
// reachable.
import type { Block, Box, Content, Doc, FoldMark, View } from '@ariadne-nsd/core';
import { layout } from '@ariadne-nsd/core';
import { describe, expect, it } from 'vitest';

import { branch, contentOf, empty, ifBlock, proc, whileBlock } from '../engine-test-support';
import { containerTreeOf } from '../model/container-tree';
import { indexDoc } from '../model/doc-index';
import type { DragSource } from './drop';
import { betweenBand, endLineStep, findDrop, foldInsideEndGap, foldOutsideGap } from './drop';
import { insertDrop, placeAt } from './drop-test-support';

const newIf: DragSource = { kind: 'new', blockKind: 'if' };
const newProcess: DragSource = { kind: 'new', blockKind: 'process' };

/** Diagram `d1` with an Event header, so the body's ends are not the region's. */
const headed = (blocks: ReadonlyArray<Block>, folds: ReadonlyArray<FoldMark>): Content => {
  const content = contentOf(blocks);
  const [d1] = content.diagrams;
  if (d1 === undefined) {
    throw new Error('no d1');
  }
  return {
    ...content,
    diagrams: [{ ...d1, head: { kind: 'event', text: 'start' }, body: { blocks, folds } }],
  };
};
const docWith = (content: Content, view: Partial<View> = {}): Doc => ({
  content,
  view: { folded: [], opened: [], bands: true, comments: true, resultSymbol: '←', ...view },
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
const middleX = (box: Box): number => box.x + box.width / 2;

/** M101 C1: the region `f1` (`a1`..`w`) ends with a While whose last block `x` ends there too. */
const whileEnds = headed(
  [proc('a0'), proc('a1'), whileBlock('w', [proc('x')])],
  [{ id: 'f1', first: 'a1', last: 'w' }],
);

describe('a fold region ends with a control block (M101 C1)', () => {
  it('T-2492: under the last block, from the bottom up: after the region, the region’s inside end, after the block', () => {
    const { boxOf, drop } = placesOf(docWith(whileEnds));
    const f1 = boxOf('f1');
    const x = boxOf('x');
    const bottom = bottomOf(x);
    expect(bottom).toBe(bottomOf(f1));
    expect(bottom).toBe(bottomOf(boxOf('w')));
    const at = (y: number) => drop({ x: middleX(x), y }, newIf);
    for (const y of [bottom, bottom - 1, bottom - betweenBand + 1]) {
      const got = at(y);
      expect(got?.action).toEqual(insertDrop('if', placeAt('w', 'after', null, true)));
      expect(got?.mark).toEqual({
        kind: 'line',
        x: f1.x,
        y: bottom + foldOutsideGap,
        width: f1.width,
      });
    }
    for (const y of [bottom - betweenBand, bottom - 2 * betweenBand + 1]) {
      const got = at(y);
      expect(got?.action).toEqual(insertDrop('if', placeAt('w', 'after', 'f1', true)));
      expect(got?.mark).toEqual({
        kind: 'line',
        x: f1.x + 3,
        y: bottom - foldInsideEndGap,
        width: f1.width - 6,
      });
    }
    for (const y of [bottom - 2 * betweenBand, bottom - 3 * betweenBand + 1]) {
      const got = at(y);
      expect(got?.action).toEqual(insertDrop('if', placeAt('x', 'after')));
      expect(got?.mark).toEqual({
        kind: 'line',
        x: x.x,
        y: bottom - 2 * endLineStep,
        width: x.width,
      });
    }
    // Above the three bands the block still wraps, and its top band is before it.
    expect(at(bottom - 3 * betweenBand)?.wraps).toBe('if');
    expect(at(x.y + 1)?.action).toEqual(insertDrop('if', placeAt('x', 'before')));
  });

  it('T-2493: control blocks between the last block and the region’s last block each take a band, innermost first', () => {
    const doc = docWith(
      headed(
        [
          proc('a0'),
          proc('a1'),
          whileBlock('w', [ifBlock('i', branch('t', [proc('x')]), branch('e', [proc('y')]))]),
        ],
        [{ id: 'f1', first: 'a1', last: 'w' }],
      ),
    );
    const { boxOf, drop } = placesOf(doc);
    const x = boxOf('x');
    const bottom = bottomOf(x);
    expect(bottom).toBe(bottomOf(boxOf('i')));
    const at = (y: number) => drop({ x: middleX(x), y }, newProcess)?.action;
    // Only three bands fit above the block's top band: the outermost (after the region) is lost.
    expect(at(bottom - 1)).toEqual(insertDrop('process', placeAt('w', 'after', 'f1', true)));
    expect(at(bottom - betweenBand - 1)).toEqual(insertDrop('process', placeAt('i', 'after')));
    expect(at(bottom - 2 * betweenBand - 1)).toEqual(insertDrop('process', placeAt('x', 'after')));
  });

  it('T-2494: what is not a control block ending with the region keeps its edges as before', () => {
    // A region ending with a process block, a Do-While (it has a band under its body), an empty block.
    const doWhile: Block = {
      id: 'w',
      kind: 'doWhile',
      text: 'c',
      body: { blocks: [proc('x')], folds: [] },
    };
    for (const [last, lastId] of [
      [proc('w'), 'w'],
      [doWhile, 'w'],
      [whileBlock('w', [empty('x')]), 'x'],
    ] as const) {
      const doc = docWith(
        headed([proc('a0'), proc('a1'), last], [{ id: 'f1', first: 'a1', last: 'w' }]),
      );
      const { boxOf, drop } = placesOf(doc);
      const f1 = boxOf('f1');
      const bottom = bottomOf(f1);
      const probe = boxOf(lastId === 'w' ? 'w' : 'x');
      const after = drop({ x: middleX(probe), y: bottom - 1 }, newProcess);
      expect(after?.action, lastId).toEqual(
        insertDrop('process', placeAt('w', 'after', null, true)),
      );
      const inside = drop({ x: middleX(probe), y: bottom - betweenBand - 1 }, newProcess);
      expect(inside?.action, lastId).toEqual(
        insertDrop('process', placeAt('w', 'after', 'f1', true)),
      );
    }
  });

  it('T-2495: with the name band off the region is not there: only the block’s own ends remain', () => {
    const { boxOf, drop } = placesOf(docWith(whileEnds, { bands: false }));
    const x = boxOf('x');
    const bottom = bottomOf(x);
    for (const y of [bottom - 1, bottom - betweenBand - 1]) {
      const got = drop({ x: middleX(x), y }, newProcess);
      expect(got?.action).toEqual(insertDrop('process', placeAt('x', 'after')));
    }
  });

  it('T-2496: regions ending at the same block: the innermost one’s edges are in the stack', () => {
    const doc = docWith(
      headed(
        [proc('a0'), proc('a1'), whileBlock('w', [proc('x')])],
        [
          { id: 'f1', first: 'a0', last: 'w' },
          { id: 'f2', first: 'a1', last: 'w' },
        ],
      ),
    );
    const { boxOf, drop } = placesOf(doc);
    const x = boxOf('x');
    const bottom = bottomOf(x);
    const at = (y: number) => drop({ x: middleX(x), y }, newProcess)?.action;
    expect(at(bottom - 1)).toEqual(insertDrop('process', placeAt('w', 'after', 'f1', true)));
    expect(at(bottom - betweenBand - 1)).toEqual(
      insertDrop('process', placeAt('w', 'after', 'f2', true)),
    );
  });
});
