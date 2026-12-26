// The left and right edges of a branch label mean "a new branch beside it" (interaction rules 7,
// M101 Q1): the same place as selecting the label and inserting before or after it by key.
import type { Box, Id, LayoutResult, NewBlockKind } from '@ariadne-nsd/core';
import { layout } from '@ariadne-nsd/core';
import { describe, expect, it } from 'vitest';

import { runDrop } from '../commands/drop-command';
import type { TestEngine } from '../engine-test-support';
import {
  arm,
  branch,
  caseBlock,
  contentOf,
  ifBlock,
  proc,
  testEngine,
  whileBlock,
} from '../engine-test-support';
import { seqOutline } from '../rules/rules-fixture';
import type { DragSource, Drop } from './drop';
import { findDrop, labelEdgeMax, labelEdgeMin } from './drop';

const newBlock = (blockKind: NewBlockKind): DragSource => ({ kind: 'new', blockKind });

const blocksOf = (...blocks: ReadonlyArray<Id>): DragSource => ({
  kind: 'blocks',
  target: { kind: 'blocks', first: blocks[0] ?? '', last: blocks.at(-1) ?? '' },
  blocks,
});

/** A Case `c1` with two arms (1 · 2) and a default, then `z`. */
const caseEngine = (): TestEngine =>
  testEngine(
    contentOf([
      caseBlock(
        'c1',
        [arm('a1', '1', [proc('p1')]), arm('a2', '2', [proc('p2')])],
        branch('o1', [proc('p3')]),
      ),
      proc('z'),
    ]),
  );

/** The same with a long label on the second branch. */
const longEngine = (): TestEngine =>
  testEngine(
    contentOf([
      caseBlock(
        'c1',
        [arm('a1', '1', [proc('p1')]), arm('a2', 'much longer label text here', [proc('p2')])],
        branch('o1', [proc('p3')]),
      ),
    ]),
  );

const ifEngine = (): TestEngine =>
  testEngine(
    contentOf([ifBlock('i1', branch('y', [proc('py')]), branch('n', [proc('pn')])), proc('z')]),
  );

const parallelEngine = (): TestEngine =>
  testEngine(
    contentOf([
      {
        id: 't1',
        kind: 'parallel',
        text: '',
        branches: [branch('q1', [proc('pa')]), branch('q2', [proc('pb')])],
      },
      proc('z'),
    ]),
  );

const drawnOf = (engine: TestEngine): LayoutResult => layout(engine.session.state.doc);

function labelBox(drawn: LayoutResult, branchId: Id): Box {
  const found = drawn.regions.find((r) => r.kind === 'branchLabel' && r.branchId === branchId);
  if (found === undefined) {
    throw new Error('no such label');
  }
  return found.box;
}

/** What a drop would do on a branch label, `dx` from its left edge. */
function onLabel(engine: TestEngine, branchId: Id, dx: number, source: DragSource): Drop | null {
  const drawn = drawnOf(engine);
  const box = labelBox(drawn, branchId);
  const point = { x: box.x + dx, y: box.y + box.height / 2 };
  return findDrop(drawn, engine.session.index(), point, source, null, engine.session.tree());
}

const leftOf = (engine: TestEngine, branchId: Id, source: DragSource) =>
  onLabel(engine, branchId, 2, source);

const rightOf = (engine: TestEngine, branchId: Id, source: DragSource) =>
  onLabel(engine, branchId, labelBox(drawnOf(engine), branchId).width - 2, source);

const middleOf = (engine: TestEngine, branchId: Id, source: DragSource) =>
  onLabel(engine, branchId, labelBox(drawnOf(engine), branchId).width / 2, source);

function drop(drop: Drop | null, engine: TestEngine): void {
  if (drop === null) {
    throw new Error('nothing to drop');
  }
  runDrop(engine.session, drop.action);
}

const outline = (engine: TestEngine): string =>
  seqOutline(engine.content().diagrams[0]?.body ?? { blocks: [], folds: [] });

/** What the keys do: the label selected, then the insert command before or after it. */
function byKey(engine: TestEngine, branchId: Id, kind: NewBlockKind, side: 'before' | 'after') {
  engine.select({ kind: 'branchLabel', branch: branchId });
  engine.run(side === 'before' ? `block.insertBefore.${kind}` : `block.insert.${kind}`);
  return JSON.stringify(engine.content());
}

const undoSteps = (engine: TestEngine): number => engine.session.state.undo.length;

describe('the edges of a branch label (M101 Q1)', () => {
  it('T-2510: an edge is a quarter of the label, at least 8px and at most 16px', () => {
    expect(labelEdgeMin).toBe(8);
    expect(labelEdgeMax).toBe(16);
    const engine = longEngine();
    const drawn = drawnOf(engine);
    for (const branchId of ['a1', 'a2']) {
      const box = labelBox(drawn, branchId);
      const edge = Math.min(16, Math.max(8, box.width / 4));
      const at = (dx: number) => onLabel(engine, branchId, dx, newBlock('process'));
      const isNewBranch = (d: Drop | null) =>
        d?.action.kind === 'put' && d.action.spot.kind === 'newBranch';
      expect(at(edge - 0.5)?.mark.kind).toBe('bar');
      expect(at(edge + 0.5)?.mark.kind).toBe('outline');
      expect(at(box.width - edge + 0.5)?.mark.kind).toBe('bar');
      expect(at(box.width - edge - 0.5)?.mark.kind).toBe('outline');
      expect(isNewBranch(at(edge - 0.5))).toBe(true);
    }
    // 52px: a quarter is 13px; 180px: the most, 16px.
    expect(labelBox(drawn, 'a1').width).toBe(52);
    expect(labelBox(drawn, 'a2').width).toBe(180);
  });

  it('T-2511: the middle stays what it was: the new branch on the right, or a control block wrapping', () => {
    const engine = caseEngine();
    expect(middleOf(engine, 'a1', newBlock('process'))?.action).toMatchObject({
      kind: 'put',
      spot: { kind: 'newBranch', branch: 'a1', side: 'after' },
    });
    expect(middleOf(engine, 'a1', newBlock('while'))?.action).toEqual({
      kind: 'wrap',
      target: { kind: 'blocks', first: 'p1', last: 'p1' },
      blockKind: 'while',
    });
  });

  it('T-2512: the left edge is before the branch, the right edge after it, for every icon', () => {
    for (const kind of [
      'process',
      'exit',
      'if',
      'case',
      'while',
      'doWhile',
      'endless',
      'parallel',
    ] as const) {
      expect(leftOf(caseEngine(), 'a2', newBlock(kind))?.action).toMatchObject({
        kind: 'put',
        spot: { kind: 'newBranch', branch: 'a2', side: 'before' },
      });
      const right = rightOf(caseEngine(), 'a2', newBlock(kind));
      expect(right?.action).toMatchObject({
        kind: 'put',
        spot: { kind: 'newBranch', branch: 'a2', side: 'after' },
      });
      // A control block is not wrapped on the edge.
      expect(right?.wraps).toBeNull();
    }
  });

  it('T-2513 · R-EDIT-11: dropping an icon on an edge is the key before or after the label', () => {
    for (const kind of ['process', 'exit', 'if', 'case', 'while', 'parallel'] as const) {
      for (const side of ['before', 'after'] as const) {
        const keyed = caseEngine();
        const dropped = caseEngine();
        const at = side === 'before' ? leftOf : rightOf;
        drop(at(dropped, 'a1', newBlock(kind)), dropped);
        expect(JSON.stringify(dropped.content()), `${kind} ${side}`).toBe(
          byKey(keyed, 'a1', kind, side),
        );
      }
    }
  });

  it('T-3562 · R-EDIT-11: after a drop on an edge the same field is open as after the key', () => {
    for (const kind of ['process', 'exit', 'if', 'case', 'while', 'parallel'] as const) {
      const keyed = caseEngine();
      const dropped = caseEngine();
      byKey(keyed, 'a1', kind, 'after');
      drop(rightOf(dropped, 'a1', newBlock(kind)), dropped);
      const { editing, selection } = dropped.session.state;
      expect(editing?.field.kind, kind).toBe('branchLabel');
      expect(editing?.field).toEqual(keyed.session.state.editing?.field);
      expect(selection).toEqual(keyed.session.state.selection);
    }
  });

  it('T-2514: a control block goes into the new branch, it does not wrap anything', () => {
    const engine = caseEngine();
    drop(rightOf(engine, 'a1', newBlock('while')), engine);
    expect(outline(engine)).toBe('case(k)[1: p1 | 3: while()[∅] | 2: p2 | default: p3] z');
  });

  it('T-2515: dragged blocks move into the new branch on that side, in one undo step', () => {
    const left = caseEngine();
    const steps = undoSteps(left);
    drop(leftOf(left, 'a1', blocksOf('z')), left);
    expect(outline(left)).toBe('case(k)[3: z | 1: p1 | 2: p2 | default: p3]');
    expect(undoSteps(left)).toBe(steps + 1);
    expect(left.session.state.selection).toMatchObject({ kind: 'blocks', anchor: 'z' });

    const right = caseEngine();
    drop(rightOf(right, 'a2', blocksOf('z')), right);
    expect(outline(right)).toBe('case(k)[1: p1 | 2: p2 | 3: z | default: p3]');
  });

  it('T-2516: a range dragged to an edge goes in as a whole', () => {
    const engine = testEngine(
      contentOf([
        caseBlock('c1', [arm('a1', '1', [proc('p1')])], branch('o1', [proc('p3')])),
        proc('x'),
        proc('y'),
      ]),
    );
    drop(rightOf(engine, 'a1', blocksOf('x', 'y')), engine);
    expect(outline(engine)).toBe('case(k)[1: p1 | 2: x y | default: p3]');
  });

  it('T-2517: the right edge of the default puts the new branch to its left, and says so', () => {
    const engine = caseEngine();
    const right = rightOf(engine, 'o1', newBlock('process'));
    expect(right?.action).toMatchObject({
      spot: { kind: 'newBranch', branch: 'o1', side: 'after' },
    });
    drop(right, engine);
    expect(outline(engine)).toBe('case(k)[1: p1 | 2: p2 | 3: ∅ | default: p3] z');
    expect(engine.session.chrome().notice?.message).toBe('notice.defaultStaysLast.case');
    // The left edge is the same place, without the notice.
    const other = caseEngine();
    drop(leftOf(other, 'o1', newBlock('process')), other);
    expect(outline(other)).toBe(outline(engine));
    expect(other.session.chrome().notice?.message).not.toBe('notice.defaultStaysLast.case');
  });

  it('T-2518: on an If either edge makes it a Case, and says so', () => {
    for (const at of [leftOf, rightOf]) {
      const engine = ifEngine();
      drop(at(engine, 'y', newBlock('process')), engine);
      expect(outline(engine)).toBe('case(c)[1: py | 2: ∅ | default: pn] z');
      expect(engine.session.chrome().notice?.message).toBe('notice.convertedIfToCase');
      expect(engine.session.state.undo).toHaveLength(1);
    }
    const engine = ifEngine();
    drop(rightOf(engine, 'n', blocksOf('z')), engine);
    expect(outline(engine)).toBe('case(c)[1: py | 2: z | default: pn]');
  });

  it('T-2519: a parallel block gets a branch on either side of a branch', () => {
    const left = parallelEngine();
    drop(leftOf(left, 'q1', newBlock('process')), left);
    expect(outline(left)).toBe('parallel()[∅ | pa | pb] z');
    const right = parallelEngine();
    drop(rightOf(right, 'q1', blocksOf('z')), right);
    expect(outline(right)).toBe('parallel()[pa | z | pb]');
  });

  it('T-2520: a block cannot be dropped beside a branch of itself or of a block it holds', () => {
    const own = ifEngine();
    expect(leftOf(own, 'y', blocksOf('i1'))).toBeNull();
    expect(rightOf(own, 'n', blocksOf('i1'))).toBeNull();
    const inner = testEngine(
      contentOf([whileBlock('w1', [caseBlock('c1', [arm('a1', '1', [proc('p1')])], null)])]),
    );
    expect(rightOf(inner, 'a1', blocksOf('w1'))).toBeNull();
    // A block of the branch itself can go beside it.
    expect(rightOf(inner, 'a1', blocksOf('p1'))).not.toBeNull();
  });

  it('T-2521: the empty default cell is one place, with no edges', () => {
    const engine = testEngine(contentOf([caseBlock('c1', [arm('a1', '1', [proc('p1')])], null)]));
    const drawn = drawnOf(engine);
    const cell = drawn.regions.find((r) => r.kind === 'missingDefault');
    if (cell === undefined) {
      throw new Error('no default cell');
    }
    for (const x of [
      cell.box.x + 2,
      cell.box.x + cell.box.width / 2,
      cell.box.x + cell.box.width - 2,
    ]) {
      const found = findDrop(
        drawn,
        engine.session.index(),
        { x, y: cell.box.y + cell.box.height / 2 },
        newBlock('process'),
        null,
        engine.session.tree(),
      );
      expect(found?.action).toMatchObject({
        kind: 'put',
        spot: { kind: 'defaultCell', block: 'c1' },
      });
    }
  });

  it('T-2522: the line is upright at the edge the new branch is made at, over label and column', () => {
    const engine = caseEngine();
    const drawn = drawnOf(engine);
    const column = (id: Id): Box => drawn.boxes.get(id) ?? { x: 0, y: 0, width: 0, height: 0 };
    const label = (id: Id): Box => labelBox(drawn, id);
    const height = (id: Id): number => column(id).y + column(id).height - label(id).y;
    expect(leftOf(engine, 'a1', newBlock('process'))?.mark).toEqual({
      kind: 'bar',
      x: label('a1').x,
      y: label('a1').y,
      height: height('a1'),
    });
    expect(rightOf(engine, 'a1', newBlock('process'))?.mark).toEqual({
      kind: 'bar',
      x: label('a1').x + label('a1').width,
      y: label('a1').y,
      height: height('a1'),
    });
    // The new branch comes before the default, whichever edge.
    for (const at of [leftOf, rightOf]) {
      expect(at(engine, 'o1', newBlock('exit'))?.mark).toMatchObject({
        kind: 'bar',
        x: label('o1').x,
      });
    }
    // On an If it is between the two branches.
    const ifs = ifEngine();
    const ifDrawn = drawnOf(ifs);
    for (const [at, branchId] of [
      [leftOf, 'y'],
      [rightOf, 'n'],
    ] as const) {
      expect(at(ifs, branchId, newBlock('exit'))?.mark).toMatchObject({
        kind: 'bar',
        x: labelBox(ifDrawn, 'y').x + labelBox(ifDrawn, 'y').width,
      });
    }
  });

  it('T-2523: the top band of the block still means before the block, whatever the x', () => {
    const engine = caseEngine();
    const drawn = drawnOf(engine);
    const box = labelBox(drawn, 'a1');
    const block = drawn.boxes.get('c1');
    if (block === undefined) {
      throw new Error('no Case box');
    }
    const found = findDrop(
      drawn,
      engine.session.index(),
      { x: box.x + 2, y: block.y + 2 },
      newBlock('process'),
      null,
      engine.session.tree(),
    );
    expect(found?.action).toMatchObject({
      kind: 'put',
      spot: { kind: 'place', place: { to: 'c1', side: 'before' } },
    });
  });
});
