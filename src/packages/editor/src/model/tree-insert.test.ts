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
  view: { folded: [], opened: [], bands: true, comments: true, resultSymbol: '←', ...view },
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

  it('T-2005 · UX TG1: with a region selected whose end a region around it shares, the keys insert and paste inside that one, as a drop does', async () => {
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
    expect(drop?.action).toMatchObject({
      spot: { place: { to: 'p1', side: 'after', inside: 'f1' } },
    });
    if (drop !== null) {
      runDrop(dropped.session, drop.action);
    }
    expect(idsOf(dropped.content())).toHaveLength(4);
    expect(regionsOf(dropped)).toEqual(wanted(idsOf(dropped.content())[2] ?? ''));
  });

  it('T-2006 · UX TG1: above a region whose start a region around it shares, the block is inside that one', () => {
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

describe('a fold region of one empty block is not an empty block (T1)', () => {
  // f1 is the empty block e1 alone, between p0 and p2.
  const body = seq([proc('p0'), empty('e1'), proc('p2')], [region('f1', 'e1')]);
  const outside = (content: Content): void => {
    const ids = idsOf(content);
    expect(ids).toHaveLength(4);
    expect(ids.indexOf('e1')).toBe(1);
    expect(foldsOf(content)).toEqual(['f1:e1-e1']);
  };

  it('T-2010 · UX TG1: with such a region selected, a control block, a pasted block and a process block go outside it and the empty block stays', async () => {
    for (const command of ['block.insert.while', 'block.insert.process']) {
      const engine = testEngine(documentOf(body));
      engine.select(selectFold('f1', []));
      engine.run(command);
      outside(engine.content());
    }
    const pasted = testEngine(documentOf(body));
    pasted.select(selectBlock(pasted.session.index(), 'p0'));
    pasted.run('edit.copy');
    await pasted.settle();
    pasted.select(selectFold('f1', []));
    pasted.run('edit.paste');
    await pasted.settle();
    outside(pasted.content());
  });

  it('T-2011 · UX DF1: a drop on the edge of a region that is, begins or ends with an empty block goes beside it, not in its place', () => {
    const longer = seq([...body.blocks, proc('p3')], body.folds);
    const sources = [
      { kind: 'new', blockKind: 'while' },
      { kind: 'new', blockKind: 'process' },
      { kind: 'blocks', target: { kind: 'blocks', first: 'p3', last: 'p3' }, blocks: ['p3'] },
    ] as const;
    // The lines drawn: over the name band (before), in the bottom band (after, outside) and in
    // the band above it (the region's inside end).
    const edges = [
      { name: 'before', y: (top: number) => top + 3 },
      { name: 'after', y: (_: number, bottom: number) => bottom - betweenBand / 2 },
      { name: 'inside', y: (_: number, bottom: number) => bottom - betweenBand - 4 },
    ];
    for (const source of sources) {
      for (const edge of edges) {
        const engine = testEngine(documentOf(longer));
        const drawn = layout(engine.session.state.doc);
        const box = drawn.boxes.get('f1') ?? { x: 0, y: 0, width: 0, height: 0 };
        const drop = findDrop(
          drawn,
          engine.session.index(),
          { x: box.x + box.width / 2, y: edge.y(box.y, box.y + box.height) },
          source,
          null,
          engine.session.tree(),
        );
        expect(drop?.mark.kind, edge.name).toBe('line');
        if (drop !== null) {
          expect(runDrop(engine.session, drop.action), `${edge.name} ${source.kind}`).toBe(true);
        }
        // The empty block is still there, in the region.
        expect(idsOf(engine.content()), `${edge.name} ${source.kind}`).toContain('e1');
        const [fold] = foldsOf(engine.content());
        expect(fold?.startsWith('f1:e1-'), `${edge.name} ${fold ?? ''}`).toBe(true);
        expect(fold === 'f1:e1-e1', `${edge.name} ${fold ?? ''}`).toBe(edge.name !== 'inside');
      }
    }
  });
});

describe('a region that is not drawn (T4)', () => {
  it('T-2007 · UX TG2: a block inserted next to its end block is held as that block is; a block moved past that end leaves it', () => {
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
    // Below a header: the very start, outside the region there; an empty first block stays when
    // there are other blocks (UX DE3: as at the end), and goes only when it is alone.
    expect(at({ kind: 'head', diagram: 'd1' })).toEqual({
      kind: 'place',
      isBeside: false,
      place: { to: 'b1', side: 'before', inside: null, besideEmpty: true },
    });
    expect(at({ kind: 'head', diagram: 'd1' }, 'before')).toEqual({
      kind: 'nowhere',
      reason: 'aboveHead',
    });
    // The empty edge of two or more blocks stays; the blocks are beside the range.
    expect(at(selectRange(index, 'b1', 'b2'), 'before')).toMatchObject({
      place: { to: 'b1', side: 'before', inside: 'f1', besideEmpty: true },
    });
    expect(at({ kind: 'branchLabel', branch: 'r1' })).toEqual({
      kind: 'newBranch',
      branch: 'r1',
      side: 'after',
    });
    expect(at({ kind: 'missingDefault', block: 'k' })).toEqual({
      kind: 'defaultCell',
      block: 'k',
    });
    expect(at({ kind: 'peek', path: ['q'], anchor: 'm', focus: 'm' })).toEqual({
      kind: 'nowhere',
      reason: 'nothing',
    });
  });

  /** `b1`, `b2` in the region `f1`, then `b3`. */
  const beforeRegion = documentOf(
    seq([proc('b1'), proc('b2'), proc('b3')], [region('f1', 'b1', 'b2')]),
  );
  const dragged = (id: Id) =>
    ({ kind: 'blocks', target: { kind: 'blocks', first: id, last: id }, blocks: [id] }) as const;

  it('T-2009: blocks dropped right where they are, in the drawn container they are in, stay there', () => {
    const engine = testEngine(beforeRegion);
    const before = engine.content();
    // After the region, outside it: where `b3` is.
    const beside = placeBeside(engine.session.tree(), { kind: 'fold', fold: 'f1' }, 'after');
    expect(beside).toEqual({ to: 'b2', side: 'after', inside: null, besideEmpty: true });
    const isRun = runDrop(engine.session, {
      kind: 'put',
      source: dragged('b3'),
      spot: { kind: 'place', place: { to: 'b2', side: 'after', inside: null, besideEmpty: true } },
    });
    expect(isRun).toBe(false);
    expect(engine.content()).toBe(before);
    // Inside the region, after its first block: where `b2` is.
    expect(
      runDrop(engine.session, {
        kind: 'put',
        source: dragged('b2'),
        spot: {
          kind: 'place',
          place: { to: 'b1', side: 'after', inside: 'f1', besideEmpty: false },
        },
      }),
    ).toBe(false);
    expect(engine.session.state.undo).toHaveLength(0);
  });

  it('T-2210 · UX TG5: a block dropped on the empty block right before it takes its place, as on the empty block right after it', () => {
    const drop = (blocks: ReadonlyArray<Block>, block: Id, on: Id) => {
      const engine = testEngine(documentOf(seq(blocks)));
      const drawn = layout(engine.session.state.doc);
      const box = drawn.boxes.get(on) ?? { x: 0, y: 0, width: 0, height: 0 };
      const found = findDrop(
        drawn,
        engine.session.index(),
        { x: box.x + box.width / 2, y: box.y + box.height / 2 },
        dragged(block),
        null,
        engine.session.tree(),
      );
      // The outline says the empty block is replaced.
      expect(found?.mark.kind, on).toBe('outline');
      const isRun = found === null ? false : runDrop(engine.session, found.action);
      return { isRun, ids: idsOf(engine.content()), undo: engine.session.state.undo.length };
    };
    expect(drop([empty('e1'), proc('b2')], 'b2', 'e1')).toEqual({
      isRun: true,
      ids: ['b2'],
      undo: 1,
    });
    expect(drop([proc('b1'), empty('e2')], 'b1', 'e2')).toEqual({
      isRun: true,
      ids: ['b1'],
      undo: 1,
    });
    // With a block between them too.
    expect(drop([empty('e1'), proc('b2'), proc('b3')], 'b3', 'e1')).toEqual({
      isRun: true,
      ids: ['b3', 'b2'],
      undo: 1,
    });
  });

  it('T-2107: a drop before or after an element names the place the keys name with that element selected (C2)', () => {
    // `b1`, the region `f1` over `b2`..`b3` holding the region `f2` over `b3`, then `b4`.
    const content = documentOf(
      seq(
        [proc('b1'), proc('b2'), proc('b3'), proc('b4')],
        [region('f1', 'b2', 'b3'), region('f2', 'b3')],
      ),
    );
    const engine = testEngine(content);
    const drawn = layout(engine.session.state.doc);
    const index = engine.session.index();
    const tree = engine.session.tree();
    const source = { kind: 'new', blockKind: 'exit' } as const;
    const spotAt = (x: number, y: number) =>
      findDrop(drawn, index, { x, y }, source, null, tree)?.action;
    const keys = (selection: Parameters<typeof spotOf>[1], side: Side) => {
      const spot = spotOf(tree, selection, side, null);
      return spot.kind === 'place' ? { kind: 'place', place: spot.place } : spot;
    };
    for (const id of ['b1', 'b2', 'b4']) {
      const box = drawn.boxes.get(id) ?? { x: 0, y: 0, width: 0, height: 0 };
      const middle = box.x + box.width / 2;
      expect(spotAt(middle, box.y + 2), `above ${id}`).toEqual({
        kind: 'put',
        source,
        spot: keys(selectBlock(index, id), 'before'),
      });
      expect(spotAt(middle, box.y + box.height - 2), `below ${id}`).toEqual({
        kind: 'put',
        source,
        spot: keys(selectBlock(index, id), 'after'),
      });
    }
    for (const fold of ['f1', 'f2']) {
      const box = drawn.boxes.get(fold) ?? { x: 0, y: 0, width: 0, height: 0 };
      const middle = box.x + box.width / 2;
      // Its name band is before it, the bottom band inside its box after it: both outside (T1).
      // The very bottom edge is the region's own border, not the box of a region inside it.
      expect(spotAt(middle, box.y + 3), `before ${fold}`).toEqual({
        kind: 'put',
        source,
        spot: keys(selectFold(fold, []), 'before'),
      });
      expect(spotAt(middle, box.y + box.height - 1), `after ${fold}`).toEqual({
        kind: 'put',
        source,
        spot: keys(selectFold(fold, []), 'after'),
      });
    }
  });

  it('T-2100 · UX TG5: a block right after a drawn fold region, dropped at its inside end, goes into the region', () => {
    const engine = testEngine(beforeRegion);
    const isRun = runDrop(engine.session, {
      kind: 'put',
      source: dragged('b3'),
      spot: { kind: 'place', place: { to: 'b2', side: 'after', inside: 'f1', besideEmpty: true } },
    });
    expect(isRun).toBe(true);
    expect(idsOf(engine.content())).toEqual(['b1', 'b2', 'b3']);
    expect(regionsOf(engine)).toEqual(['f1:b1-b3']);
    expect(engine.session.state.undo).toHaveLength(1);
    expect(engine.session.state.selection).toMatchObject({ anchor: 'b3', focus: 'b3' });
  });

  it('T-2101 · UX TG5: the last block of a drawn fold region, dropped before the block after the region, leaves the region', () => {
    const engine = testEngine(beforeRegion);
    const isRun = runDrop(engine.session, {
      kind: 'put',
      source: dragged('b2'),
      spot: {
        kind: 'place',
        place: { to: 'b3', side: 'before', inside: null, besideEmpty: false },
      },
    });
    expect(isRun).toBe(true);
    expect(idsOf(engine.content())).toEqual(['b1', 'b2', 'b3']);
    expect(regionsOf(engine)).toEqual(['f1:b1-b1']);
  });

  it('T-2102 · UX TG5: with the name bands off the region is not drawn, so the same drops change nothing (T4)', () => {
    const engine = testEngine(beforeRegion);
    engine.session.setView({ ...engine.session.state.doc.view, bands: false });
    const before = engine.content();
    const steps = engine.session.state.undo.length;
    expect(
      runDrop(engine.session, {
        kind: 'put',
        source: dragged('b3'),
        spot: {
          kind: 'place',
          place: { to: 'b2', side: 'after', inside: 'f1', besideEmpty: false },
        },
      }),
    ).toBe(false);
    expect(
      runDrop(engine.session, {
        kind: 'put',
        source: dragged('b2'),
        spot: {
          kind: 'place',
          place: { to: 'b3', side: 'before', inside: null, besideEmpty: false },
        },
      }),
    ).toBe(false);
    expect(engine.content()).toBe(before);
    expect(engine.session.state.undo).toHaveLength(steps);
  });
});
