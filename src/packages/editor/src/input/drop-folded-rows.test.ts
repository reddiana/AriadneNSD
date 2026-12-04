// A drop on a folded row (interaction rules 7, M101 Q2): the upper half is the start of what is
// folded, the lower half its end, the places the keys use with the row selected. What is put there
// shows: the body or branch is unfolded in the same undo step, for the keys as for the drop.
import type { Box, Id, LayoutResult, NewBlockKind } from '@ariadne-nsd/core';
import { layout } from '@ariadne-nsd/core';
import { describe, expect, it } from 'vitest';

import { runDrop } from '../commands/drop-command';
import type { TestEngine } from '../engine-test-support';
import {
  branch,
  contentOf,
  ifBlock,
  proc,
  empty,
  testEngine,
  whileBlock,
} from '../engine-test-support';
import { indexDoc } from '../model/doc-index';
import { id, rulesEngine, seqOutline } from '../rules/rules-fixture';
import { selectRange } from '../state/selection';
import type { DragSource, Drop } from './drop';
import { findDrop } from './drop';

const newBlock = (blockKind: NewBlockKind): DragSource => ({ kind: 'new', blockKind });

const blocksOf = (...blocks: ReadonlyArray<Id>): DragSource => ({
  kind: 'blocks',
  target: { kind: 'blocks', first: blocks[0] ?? '', last: blocks.at(-1) ?? '' },
  blocks,
});

/** `A`, a While `w` over `B C` and `Z`, with the body of `w` folded. */
function whileEngine(blocks = [proc('B'), proc('C')], folded = ['w']): TestEngine {
  const engine = testEngine(contentOf([proc('A'), whileBlock('w', blocks), proc('Z')]));
  engine.session.setView({ ...engine.session.state.doc.view, folded });
  return engine;
}

/** An If `i` whose true branch `y` is folded, then `Z`. */
function ifEngine(): TestEngine {
  const engine = testEngine(
    contentOf([
      ifBlock('i', branch('y', [proc('B'), proc('C')]), branch('n', [proc('D')])),
      proc('Z'),
    ]),
  );
  engine.session.setView({ ...engine.session.state.doc.view, folded: ['y'] });
  return engine;
}

const drawnOf = (engine: TestEngine): LayoutResult => layout(engine.session.state.doc);

function rowBox(engine: TestEngine, owner: Id): Box {
  const found = drawnOf(engine).regions.find((r) => r.kind === 'foldedSeq' && r.owner === owner);
  if (found === undefined) {
    throw new Error('no such row');
  }
  return found.box;
}

/** What a drop would do on a row: its upper half (`before`) or its lower half. */
function onRow(engine: TestEngine, owner: Id, half: 'before' | 'after', source: DragSource) {
  const box = rowBox(engine, owner);
  const point = {
    x: box.x + box.width / 2,
    y: half === 'before' ? box.y + 2 : box.y + box.height - 2,
  };
  return findDrop(
    drawnOf(engine),
    engine.session.index(),
    point,
    source,
    null,
    engine.session.tree(),
  );
}

function drop(found: Drop | null, engine: TestEngine): void {
  if (found === null) {
    throw new Error('nothing to drop');
  }
  runDrop(engine.session, found.action);
}

const outline = (engine: TestEngine): string =>
  seqOutline(engine.content().diagrams[0]?.body ?? { blocks: [], folds: [] });

const stateOf = (engine: TestEngine): string =>
  JSON.stringify([engine.content(), engine.session.state.doc.view]);

const undoSteps = (engine: TestEngine): number => engine.session.state.undo.length;

/** The keys: the row selected, then a command. */
function selectRow(engine: TestEngine, first: Id, last: Id): void {
  engine.select(selectRange(indexDoc(engine.content()), first, last));
}

describe('a drop on a folded row (M101 Q2)', () => {
  it('T-2525: the upper half is the start of the folded blocks, the lower half the end', () => {
    const engine = whileEngine();
    expect(onRow(engine, 'w', 'before', newBlock('process'))?.action).toMatchObject({
      kind: 'put',
      spot: { kind: 'place', place: { to: 'B', side: 'before' } },
    });
    expect(onRow(engine, 'w', 'after', newBlock('process'))?.action).toMatchObject({
      kind: 'put',
      spot: { kind: 'place', place: { to: 'C', side: 'after' } },
    });
    const branches = ifEngine();
    expect(onRow(branches, 'y', 'before', newBlock('exit'))?.action).toMatchObject({
      spot: { kind: 'place', place: { to: 'B', side: 'before' } },
    });
  });

  it('T-2526: it is drawn as a line on the top or bottom edge of the row, no wrapping', () => {
    const engine = whileEngine();
    const box = rowBox(engine, 'w');
    for (const kind of ['process', 'while', 'if'] as const) {
      const up = onRow(engine, 'w', 'before', newBlock(kind));
      expect(up?.mark).toEqual({ kind: 'line', x: box.x, y: box.y, width: box.width });
      expect(up?.wraps).toBeNull();
      expect(onRow(engine, 'w', 'after', newBlock(kind))?.mark).toEqual({
        kind: 'line',
        x: box.x,
        y: box.y + box.height,
        width: box.width,
      });
    }
  });

  it('T-2527: a new block goes in and the body is unfolded, selected, its field open, one undo step', () => {
    const engine = whileEngine();
    const steps = undoSteps(engine);
    const before = stateOf(engine);
    drop(onRow(engine, 'w', 'after', newBlock('process')), engine);
    expect(outline(engine)).toBe('A while(w)[B C ∅] Z');
    expect(engine.session.state.doc.view.folded).toEqual([]);
    expect(engine.session.state.selection?.kind).toBe('blocks');
    expect(engine.session.state.editing).not.toBeNull();
    expect(undoSteps(engine)).toBe(steps + 1);
    engine.run('edit.undo');
    expect(stateOf(engine)).toBe(before);
    expect(engine.session.state.doc.view.folded).toEqual(['w']);
  });

  it('T-2528: the same as selecting the row and inserting by key, for every icon', () => {
    for (const kind of ['process', 'exit', 'if', 'case', 'while', 'parallel'] as const) {
      for (const side of ['before', 'after'] as const) {
        const dropped = whileEngine();
        drop(onRow(dropped, 'w', side, newBlock(kind)), dropped);
        const keyed = whileEngine();
        selectRow(keyed, 'B', 'C');
        keyed.run(side === 'before' ? `block.insertBefore.${kind}` : `block.insert.${kind}`);
        expect(stateOf(dropped), `${kind} ${side}`).toBe(stateOf(keyed));
        expect(keyed.session.state.doc.view.folded).toEqual([]);
      }
    }
  });

  it('T-2529: inserting by key on a folded row unfolds it, undone in one step', () => {
    const engine = whileEngine();
    const before = stateOf(engine);
    const steps = undoSteps(engine);
    selectRow(engine, 'B', 'C');
    engine.run('block.insertBefore.exit');
    expect(outline(engine)).toBe('A while(w)[exit() B C] Z');
    expect(engine.session.state.doc.view.folded).toEqual([]);
    expect(undoSteps(engine)).toBe(steps + 1);
    engine.run('edit.undo');
    expect(stateOf(engine)).toBe(before);
  });

  it('T-2530: pasting by key on a folded row unfolds it too', async () => {
    const engine = whileEngine();
    engine.select(selectRange(indexDoc(engine.content()), 'Z', 'Z'));
    engine.run('edit.copy');
    await engine.settle();
    selectRow(engine, 'B', 'C');
    const steps = undoSteps(engine);
    engine.run('edit.paste');
    await engine.settle();
    expect(outline(engine)).toBe('A while(w)[B C Z] Z');
    expect(engine.session.state.doc.view.folded).toEqual([]);
    expect(undoSteps(engine)).toBe(steps + 1);
  });

  it('T-2531: dragged blocks are moved in at that end and the body is unfolded', () => {
    const start = whileEngine();
    const steps = undoSteps(start);
    drop(onRow(start, 'w', 'before', blocksOf('Z')), start);
    expect(outline(start)).toBe('A while(w)[Z B C]');
    expect(start.session.state.doc.view.folded).toEqual([]);
    expect(start.session.state.selection).toMatchObject({ kind: 'blocks', anchor: 'Z' });
    expect(undoSteps(start)).toBe(steps + 1);

    const end = whileEngine();
    drop(onRow(end, 'w', 'after', blocksOf('A')), end);
    expect(outline(end)).toBe('while(w)[B C A] Z');
    expect(end.session.state.doc.view.folded).toEqual([]);
  });

  it('T-2532: a folded branch is unfolded the same way, the other branch stays as it is', () => {
    const engine = ifEngine();
    engine.session.setView({
      ...engine.session.state.doc.view,
      folded: ['y', 'n'],
    });
    drop(onRow(engine, 'y', 'after', newBlock('process')), engine);
    expect(engine.session.state.doc.view.folded).toEqual(['n']);
    expect(outline(engine)).toBe('if(c)[B C ∅ | D] Z');
  });

  it('T-2533: the folded row is not dropped on itself, nor into what is dragged', () => {
    const own = whileEngine();
    expect(onRow(own, 'w', 'before', blocksOf('B', 'C'))).toBeNull();
    expect(onRow(own, 'w', 'after', blocksOf('B', 'C'))).toBeNull();
    // The While holding the folded row is dragged: the row is inside it.
    expect(onRow(own, 'w', 'after', blocksOf('w'))).toBeNull();
    const nested = testEngine(
      contentOf([whileBlock('outer', [proc('A'), whileBlock('inner', [proc('B')])])]),
    );
    nested.session.setView({ ...nested.session.state.doc.view, folded: ['inner'] });
    expect(onRow(nested, 'inner', 'before', blocksOf('outer'))).toBeNull();
    expect(onRow(nested, 'inner', 'before', blocksOf('A'))).not.toBeNull();
  });

  it('T-2534: a folded row of an opened call block still takes no drop (C5)', () => {
    const engine = rulesEngine();
    engine.session.setView({ ...engine.session.state.doc.view, folded: [id('hw')] });
    const drawn = drawnOf(engine);
    const rows = drawn.regions.filter((r) => r.kind === 'foldedSeq' && r.owner.includes('/'));
    expect(rows.length).toBeGreaterThan(0);
    for (const row of rows) {
      const point = { x: row.box.x + row.box.width / 2, y: row.box.y + 2 };
      expect(
        findDrop(
          drawn,
          engine.session.index(),
          point,
          newBlock('process'),
          null,
          engine.session.tree(),
        ),
      ).toBeNull();
    }
  });

  it('T-2535: a body of one empty block is as the keys have it: a process block stays beside it, any other takes its place', () => {
    for (const kind of ['process', 'exit', 'while'] as const) {
      const dropped = whileEngine([empty('E')]);
      drop(onRow(dropped, 'w', 'after', newBlock(kind)), dropped);
      const keyed = whileEngine([empty('E')]);
      selectRow(keyed, 'E', 'E');
      keyed.run(`block.insert.${kind}`);
      expect(stateOf(dropped), kind).toBe(stateOf(keyed));
    }
    const engine = whileEngine([empty('E')]);
    drop(onRow(engine, 'w', 'after', newBlock('process')), engine);
    expect(outline(engine)).toBe('A while(w)[∅ ∅] Z');
  });

  it('T-2536: a folded region cell is still beside the region, and nothing is unfolded', () => {
    const content = contentOf([proc('a'), proc('b'), proc('c'), proc('d')]);
    const [d1] = content.diagrams;
    if (d1 === undefined) {
      throw new Error('no d1');
    }
    const engine = testEngine({
      ...content,
      diagrams: [{ ...d1, body: { ...d1.body, folds: [{ id: 'f', first: 'b', last: 'c' }] } }],
    });
    engine.session.setView({ ...engine.session.state.doc.view, folded: ['f'] });
    const cell = drawnOf(engine).regions.find((r) => r.kind === 'fold');
    if (cell === undefined) {
      throw new Error('no cell');
    }
    const found = findDrop(
      drawnOf(engine),
      engine.session.index(),
      { x: cell.box.x + cell.box.width / 2, y: cell.box.y + 2 },
      newBlock('process'),
      null,
      engine.session.tree(),
    );
    expect(found?.action).toMatchObject({
      spot: { kind: 'place', place: { to: 'b', side: 'before' } },
    });
    drop(found, engine);
    expect(engine.session.state.doc.view.folded).toEqual(['f']);
  });
});
