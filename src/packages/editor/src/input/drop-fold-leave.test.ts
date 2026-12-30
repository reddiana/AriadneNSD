// Dragging the edge blocks of a fold region out of it (interaction rules 7, M101 C2): dropped just
// outside the region (its name band or its bottom band) they keep their order and leave it, the
// region gets smaller, as one step of the move key out of the region does.
import type { Block, Box, Content, Doc, FoldMark } from '@ariadne-nsd/core';
import { layout } from '@ariadne-nsd/core';
import { describe, expect, it } from 'vitest';

import { runDrop } from '../commands/drop-command';
import { contentOf, proc, testEngine } from '../engine-test-support';
import { containerTreeOf } from '../model/container-tree';
import { indexDoc } from '../model/doc-index';
import type { Selection } from '../state/selection';
import { selectBlock, selectFold, selectRange } from '../state/selection';
import type { DragSource } from './drop';
import { betweenBand, findDrop } from './drop';

const dragging = (...blocks: ReadonlyArray<string>): DragSource => ({
  kind: 'blocks',
  target: { kind: 'blocks', first: blocks[0] ?? '', last: blocks.at(-1) ?? '' },
  blocks,
});
const draggingFold = (fold: string, ...blocks: ReadonlyArray<string>): DragSource => ({
  kind: 'blocks',
  target: { kind: 'fold', fold },
  blocks,
});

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
const docWith = (content: Content, bands = true): Doc => ({
  content,
  view: { folded: [], opened: [], bands, comments: true, resultSymbol: '←' },
});

const ids = ['pa', 'p0', 'p1', 'p2', 'pz'].map((id) => proc(id));

/** `pa`, then the region `f` over `p0..p2`, then `pz`. */
const plain = headed(ids, [{ id: 'f', first: 'p0', last: 'p2' }]);
/** The same with `f2` over `p1..p2` inside `f`. */
const sameEnd = headed(ids, [
  { id: 'f', first: 'p0', last: 'p2' },
  { id: 'f2', first: 'p1', last: 'p2' },
]);
/** The same with `f2` over `p0..p1` inside `f`. */
const sameStart = headed(ids, [
  { id: 'f', first: 'p0', last: 'p2' },
  { id: 'f2', first: 'p0', last: 'p1' },
]);

function placesOf(content: Content, bands = true) {
  const doc = docWith(content, bands);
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
  const onBand = (fold: string) => {
    const box = boxOf(fold);
    return { x: box.x + box.width / 2, y: box.y + 9 };
  };
  const atBottom = (fold: string) => {
    const box = boxOf(fold);
    return { x: box.x + box.width / 2, y: box.y + box.height - 2 };
  };
  return { boxOf, drop, onBand, atBottom };
}

/** The shape of `d1` after the engine did something: block ids and regions. */
function shapeOf(engine: ReturnType<typeof testEngine>) {
  const d1 = engine.content().diagrams[0];
  return {
    ids: d1?.body.blocks.map((b) => b.id) ?? [],
    folds: (d1?.body.folds ?? []).map((f) => `${f.id}:${f.first}-${f.last}`),
  };
}

/** What the drop does to `content`, with the keys' result of the same one step for comparison. */
function dropAndKey(
  content: Content,
  place: 'onBand' | 'atBottom',
  fold: string,
  source: DragSource,
  selection: (index: ReturnType<typeof indexDoc>) => Selection,
  key: 'edit.move.up' | 'edit.move.down',
) {
  const { drop, onBand, atBottom } = placesOf(content);
  const got = drop((place === 'onBand' ? onBand : atBottom)(fold), source);
  if (got === null) {
    throw new Error('no drop');
  }
  const dropped = testEngine(content);
  expect(runDrop(dropped.session, got.action)).toBe(true);
  const keyed = testEngine(content);
  keyed.select(selection(keyed.session.index()));
  keyed.run(key);
  return { dropped, keyed, got };
}

describe('dragging a region’s edge blocks out of it (M101 C2)', () => {
  it('T-2497: the first block dropped on the name band, the last block on the bottom band, leave the region and keep their order', () => {
    const first = dropAndKey(
      plain,
      'onBand',
      'f',
      dragging('p0'),
      (i) => selectBlock(i, 'p0'),
      'edit.move.up',
    );
    expect(shapeOf(first.dropped)).toEqual({
      ids: ['pa', 'p0', 'p1', 'p2', 'pz'],
      folds: ['f:p1-p2'],
    });
    expect(shapeOf(first.dropped)).toEqual(shapeOf(first.keyed));
    expect(first.got.mark.kind).toBe('line');
    const last = dropAndKey(
      plain,
      'atBottom',
      'f',
      dragging('p2'),
      (i) => selectBlock(i, 'p2'),
      'edit.move.down',
    );
    expect(shapeOf(last.dropped)).toEqual({
      ids: ['pa', 'p0', 'p1', 'p2', 'pz'],
      folds: ['f:p0-p1'],
    });
    expect(shapeOf(last.dropped)).toEqual(shapeOf(last.keyed));
  });

  it('T-2498: a range at the edge leaves too, and what was dragged is selected after one undo step', () => {
    const { dropped, keyed } = dropAndKey(
      plain,
      'onBand',
      'f',
      dragging('p0', 'p1'),
      (i) => selectRange(i, 'p0', 'p1'),
      'edit.move.up',
    );
    expect(shapeOf(dropped)).toEqual({ ids: ['pa', 'p0', 'p1', 'p2', 'pz'], folds: ['f:p2-p2'] });
    expect(shapeOf(dropped)).toEqual(shapeOf(keyed));
    expect(dropped.session.state.undo).toHaveLength(1);
    expect(dropped.session.state.selection).toEqual(
      selectRange(dropped.session.index(), 'p0', 'p1'),
    );
    dropped.run('edit.undo');
    expect(shapeOf(dropped)).toEqual({ ids: ['pa', 'p0', 'p1', 'p2', 'pz'], folds: ['f:p0-p2'] });
  });

  it('T-2499: a region dragged out of the region around it at its edge goes out whole', () => {
    const out = dropAndKey(
      sameStart,
      'onBand',
      'f',
      draggingFold('f2', 'p0', 'p1'),
      () => selectFold('f2', []),
      'edit.move.up',
    );
    expect(shapeOf(out.dropped)).toEqual(shapeOf(out.keyed));
    expect(shapeOf(out.dropped).folds).toEqual(['f:p2-p2', 'f2:p0-p1']);
    expect(out.dropped.session.state.selection).toEqual({ kind: 'fold', fold: 'f2' });
    const end = dropAndKey(
      sameEnd,
      'atBottom',
      'f',
      draggingFold('f2', 'p1', 'p2'),
      () => selectFold('f2', []),
      'edit.move.down',
    );
    expect(shapeOf(end.dropped)).toEqual(shapeOf(end.keyed));
  });

  it('T-2500: where regions end together the innermost one is left first, the outer one by its own bottom band', () => {
    const inner = dropAndKey(
      sameEnd,
      'atBottom',
      'f2',
      dragging('p2'),
      (i) => selectBlock(i, 'p2'),
      'edit.move.down',
    );
    expect(shapeOf(inner.dropped).folds).toEqual(['f:p0-p2', 'f2:p1-p1']);
    expect(shapeOf(inner.dropped)).toEqual(shapeOf(inner.keyed));
    // Under the inner region's box, in the outer one's bottom band: out of both, as two key steps.
    const outer = dropAndKey(
      sameEnd,
      'atBottom',
      'f',
      dragging('p2'),
      (i) => selectBlock(i, 'p2'),
      'edit.move.down',
    );
    outer.keyed.run('edit.move.down');
    expect(shapeOf(outer.dropped).folds).toEqual(['f:p0-p1', 'f2:p1-p1']);
    expect(shapeOf(outer.dropped)).toEqual(shapeOf(outer.keyed));
  });

  it('T-2501: what changes nothing stays refused: the whole region, or all of its blocks, dragged beside it', () => {
    const { drop, onBand, atBottom } = placesOf(plain);
    expect(drop(onBand('f'), draggingFold('f', 'p0', 'p1', 'p2'))).toBeNull();
    expect(drop(atBottom('f'), draggingFold('f', 'p0', 'p1', 'p2'))).toBeNull();
    expect(drop(onBand('f'), dragging('p0', 'p1', 'p2'))).toBeNull();
    expect(drop(atBottom('f'), dragging('p0', 'p1', 'p2'))).toBeNull();
    // Blocks not at its edge: a move beside the edge block, as before.
    expect(drop(onBand('f'), dragging('p1'))?.action).toMatchObject({
      spot: { place: { to: 'p0', side: 'before' } },
    });
    // Without the name band the region is not there: the top of its first block is next to it.
    const bare = placesOf(plain, false);
    const p0 = bare.boxOf('p0');
    expect(
      bare.drop({ x: p0.x + p0.width / 2, y: p0.y + betweenBand / 2 }, dragging('p0')),
    ).toBeNull();
  });

  it('T-2502: blocks reaching into the region over its edge leave it too, in the same order', () => {
    const start = dropAndKey(
      plain,
      'onBand',
      'f',
      dragging('pa', 'p0'),
      (i) => selectRange(i, 'pa', 'p0'),
      'edit.move.up',
    );
    expect(shapeOf(start.dropped)).toEqual({
      ids: ['pa', 'p0', 'p1', 'p2', 'pz'],
      folds: ['f:p1-p2'],
    });
    expect(start.dropped.session.state.undo).toHaveLength(1);
    const end = dropAndKey(
      plain,
      'atBottom',
      'f',
      dragging('p2', 'pz'),
      (i) => selectRange(i, 'p2', 'pz'),
      'edit.move.down',
    );
    expect(shapeOf(end.dropped)).toEqual({
      ids: ['pa', 'p0', 'p1', 'p2', 'pz'],
      folds: ['f:p0-p1'],
    });
    // Over the start of an inner region, they stay in the outer one.
    const inner = dropAndKey(
      sameEnd,
      'onBand',
      'f2',
      dragging('p0', 'p1'),
      (i) => selectRange(i, 'p0', 'p1'),
      'edit.move.up',
    );
    expect(shapeOf(inner.dropped).folds).toEqual(['f:p0-p2', 'f2:p2-p2']);
  });
});
