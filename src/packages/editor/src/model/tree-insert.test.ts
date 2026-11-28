// Where inserted and pasted blocks go (interaction rules "삽입 위치", C2, T1, T4): one place for
// the keys and a drop, found in the container tree (ADR-0054). The rows of the table are compared
// with the editor cell by cell in `rules/table-positions`.
import type { Block, Content, Doc, FoldMark, Id, Seq, Side, View } from '@ariadne-nsd/core';
import { insertBlock, layout } from '@ariadne-nsd/core';
import { describe, expect, it } from 'vitest';

import { runDrop } from '../commands/drop-command';
import { contentOf, empty, proc, testEngine } from '../engine-test-support';
import type { TestEngine } from '../engine-test-support';
import { betweenBand, findDrop } from '../input/drop';
import { selectBlock, selectFold, selectRange } from '../state/selection';
import { containerTreeOf } from './container-tree';
import { indexDoc } from './doc-index';
import { placeBeside, spotOf } from './tree-place';

const seq = (blocks: ReadonlyArray<Block>, folds: ReadonlyArray<FoldMark> = []): Seq => ({
  blocks,
  folds,
});
const region = (id: Id, first: Id, last = first): FoldMark => ({ id, first, last });

/** One headerless diagram `d1` with this body. */
const documentOf = (body: Seq): Content => ({
  ...contentOf([]),
  diagrams: [{ id: 'd1', head: null, body }],
});
const docOf = (content: Content, view: Partial<View> = {}): Doc => ({
  content,
  view: { folded: [], opened: [], bands: true, resultSymbol: '←', ...view },
});

const idsOf = (content: Content): ReadonlyArray<Id> =>
  content.diagrams[0]?.body.blocks.map((block) => block.id) ?? [];
/** The fold regions of the body as `id:first-last`, in id order. */
const foldsOf = (content: Content): ReadonlyArray<string> =>
  (content.diagrams[0]?.body.folds ?? [])
    .map((fold) => `${fold.id}:${fold.first}-${fold.last}`)
    .sort();
const regionsOf = (engine: TestEngine): ReadonlyArray<string> => foldsOf(engine.content());

describe('beside a fold region is outside it and inside the ones around it (T1)', () => {
  it('T-0147: 01-model 4.3 (UX MD1): a block inserted next to a whole selected fold stays outside', () => {
    const content = documentOf(
      seq([proc('b1'), proc('b2'), proc('b3')], [region('f1', 'b1', 'b2')]),
    );
    const tree = containerTreeOf(docOf(content));
    const place = placeBeside(tree, { kind: 'fold', fold: 'f1' }, 'after');
    expect(place).toEqual({ to: 'b2', side: 'after', inside: null, besideEmpty: true });
    const result = place === null ? null : insertBlock(content, { ...place, kind: 'process' });
    const made = result?.ok === true ? result.content : content;
    expect(idsOf(made)).toEqual(['b1', 'b2', 'b4', 'b3']);
    expect(foldsOf(made)).toEqual(['f1:b1-b2']);
  });

  // f1 = pa..p1 holds f2 = p1: both end at p1.
  const nested = documentOf(
    seq([proc('pa'), proc('p1'), proc('pz')], [region('f1', 'pa', 'p1'), region('f2', 'p1')]),
  );

  it('T-2005 · UX U10: with a region selected whose end a region around it shares, the keys insert and paste inside that one, as a drop does', async () => {
    const wanted = (made: Id): ReadonlyArray<string> => [`f1:pa-${made}`, 'f2:p1-p1'];

    const keys = testEngine(nested);
    keys.select(selectFold('f2', []));
    keys.run('block.insert.process');
    keys.session.commitEditing('new');
    expect(regionsOf(keys)).toEqual(wanted(idsOf(keys.content())[2] ?? ''));

    const pasted = testEngine(nested);
    pasted.select(selectBlock(pasted.session.index(), 'pz'));
    pasted.run('edit.copy');
    await pasted.settle();
    pasted.select(selectFold('f2', []));
    pasted.run('edit.paste');
    await pasted.settle();
    expect(regionsOf(pasted)).toEqual(wanted(idsOf(pasted.content())[2] ?? ''));

    const dropped = testEngine(nested);
    const drawn = layout(dropped.session.state.doc);
    const box = drawn.boxes.get('f2') ?? { x: 0, y: 0, width: 0, height: 0 };
    const drop = findDrop(
      drawn,
      dropped.session.index(),
      { x: box.x + box.width / 2, y: box.y + box.height - betweenBand / 2 },
      { kind: 'new', blockKind: 'process' },
      null,
      dropped.session.tree(),
    );
    expect(drop?.action).toMatchObject({ to: 'p1', side: 'after', inside: 'f1' });
    if (drop !== null) {
      runDrop(dropped.session, drop.action);
    }
    expect(idsOf(dropped.content())).toHaveLength(4);
    expect(regionsOf(dropped)).toEqual(wanted(idsOf(dropped.content())[2] ?? ''));
  });

  it('T-2006 · UX U10: above a region whose start a region around it shares, the block is inside that one', () => {
    const engine = testEngine(
      documentOf(
        seq([proc('pa'), proc('p1'), proc('pz')], [region('f1', 'p1', 'pz'), region('f2', 'p1')]),
      ),
    );
    engine.select(selectFold('f2', []));
    engine.run('block.insertBefore.process');
    const made = idsOf(engine.content())[1] ?? '';
    expect(regionsOf(engine)).toEqual([`f1:${made}-pz`, 'f2:p1-p1']);
  });
});

describe('a region that is not drawn (T4)', () => {
  it('T-2007 · UX U11: a block inserted next to its end block is held as that block is; a block moved past that end leaves it', () => {
    const engine = testEngine(
      documentOf(seq([proc('b1'), proc('b2'), proc('b3')], [region('f1', 'b1', 'b2')])),
    );
    engine.run('view.bands');
    engine.select(selectBlock(engine.session.index(), 'b2'));
    engine.run('block.insert.process');
    engine.session.commitEditing('new');
    const made = idsOf(engine.content())[2] ?? '';
    expect(regionsOf(engine)).toEqual([`f1:b1-${made}`]);
    engine.select(selectBlock(engine.session.index(), made));
    engine.run('edit.move.down');
    expect(idsOf(engine.content())).toEqual(['b1', 'b2', 'b3', made]);
    expect(regionsOf(engine)).toEqual(['f1:b1-b2']);
  });
});

describe('the table of places (C2)', () => {
  const content = documentOf(seq([empty('b1'), proc('b2'), proc('b3')], [region('f1', 'b1')]));
  const tree = containerTreeOf(docOf(content));
  const index = indexDoc(content);
  const at = (selection: Parameters<typeof spotOf>[1], side: Side = 'after') =>
    spotOf(tree, selection, side, 'd1');

  it('T-2008: each selection and side gives one place, a new branch, the default cell, or none', () => {
    expect(at(null)).toEqual({
      kind: 'place',
      isBeside: true,
      place: { to: 'b3', side: 'after', inside: null, besideEmpty: false },
    });
    expect(spotOf(tree, null, 'after', null)).toEqual({ kind: 'nowhere', reason: 'nothing' });
    // Below a header: the very start, outside the region there; an empty first block goes.
    expect(at({ kind: 'head', diagram: 'd1' })).toEqual({
      kind: 'place',
      isBeside: false,
      place: { to: 'b1', side: 'after', inside: null, besideEmpty: false },
    });
    expect(at({ kind: 'head', diagram: 'd1' }, 'before')).toEqual({
      kind: 'nowhere',
      reason: 'aboveHead',
    });
    // The empty edge of two or more blocks stays; the blocks are beside the range.
    expect(at(selectRange(index, 'b1', 'b2'), 'before')).toMatchObject({
      place: { to: 'b1', side: 'before', inside: 'f1', besideEmpty: true },
    });
    expect(at({ kind: 'branchLabel', branch: 'r1' })).toEqual({ kind: 'newBranch', branch: 'r1' });
    expect(at({ kind: 'missingDefault', block: 'k' })).toEqual({
      kind: 'defaultCell',
      block: 'k',
    });
    expect(at({ kind: 'peek', path: ['q'], anchor: 'm', focus: 'm' })).toEqual({
      kind: 'nowhere',
      reason: 'nothing',
    });
  });

  it('T-2009: blocks dropped right where they are stay there, even at the inside end of the region before them', () => {
    const engine = testEngine(
      documentOf(seq([proc('b1'), proc('b2'), proc('b3')], [region('f1', 'b1', 'b2')])),
    );
    const before = engine.content();
    const isRun = runDrop(engine.session, {
      kind: 'move',
      target: { kind: 'blocks', first: 'b3', last: 'b3' },
      to: 'b2',
      side: 'after',
      inside: 'f1',
    });
    expect(isRun).toBe(false);
    expect(engine.content()).toBe(before);
  });
});
