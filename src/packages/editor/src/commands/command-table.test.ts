// The table of commands (interaction rules "명령마다 받는 대상", C1; ADR-0054): what a command
// takes of the chain of a selection, what it goes up to, and what follows from the row: the kinds
// of selection the context menu shows it for, and saying where it applied. The rows are compared
// with the document in `rules/table-targets` and `rules/table-matrix`.
import type { Block, Content } from '@ariadne-nsd/core';
import { describe, expect, it } from 'vitest';

import { clipFromJson } from '../clipboard/clip-format';
import type { TestEngine } from '../engine-test-support';
import {
  arm,
  branch,
  caseBlock,
  contentOf,
  ifBlock,
  proc,
  testEngine,
} from '../engine-test-support';
import { chainOf } from '../model/tree-targets';
import { call } from '../rules/rules-fixture';
import type { Selection } from '../state/selection';
import { selectBlock } from '../state/selection';
import { blocksOf, contextOf, rows, takenBy } from './command-table';
import { regionToRemove } from './fold-commands';

const notice = (engine: TestEngine): unknown => engine.session.chrome().notice?.message ?? null;

const blockOf = (engine: TestEngine, id: string): Selection =>
  selectBlock(engine.session.index(), id);

/** The ids of the blocks of a branch, in order. */
const inBranch = (engine: TestEngine, id: string): ReadonlyArray<string> =>
  (engine.session.index().branches.get(id)?.branch.body.blocks ?? []).map((b) => b.id);

/** The branches of a Case, left to right. */
const armsOf = (engine: TestEngine, id: string): ReadonlyArray<string> => {
  const block = engine.session.index().blocks.get(id)?.block;
  return block?.kind === 'case' ? block.arms.map((a) => a.id) : [];
};

const parallel = (id: string, first: Block, second: Block): Block => ({
  id,
  kind: 'parallel',
  text: id,
  branches: [
    { id: `${id}a`, body: { blocks: [first], folds: [] } },
    { id: `${id}b`, body: { blocks: [second], folds: [] } },
  ],
});

describe('what a row takes of a chain (C1)', () => {
  // case k { 1: p1 p2 | 2: case inner { 1: q1 } (no default) }, then z.
  const content = (): Content =>
    contentOf([
      caseBlock(
        'k',
        [
          arm('a1', '1', [proc('p1'), proc('p2')]),
          arm('a2', '2', [caseBlock('inner', [arm('i1', '1', [proc('q1')])], null)]),
        ],
        null,
      ),
      proc('z'),
    ]);

  it('T-2112: a row that does not go up takes the selected thing only; one that goes up takes the nearest', () => {
    const engine = testEngine(content());
    const tree = engine.session.tree();
    const chain = (selection: Selection | null) => chainOf(tree, selection);
    // A block range: copy takes it, unwrap goes up to the Case around it.
    const blocks = chain(blockOf(engine, 'p1'));
    expect(takenBy(rows.copy, blocks)).toMatchObject({ kind: 'range', isSelected: true });
    expect(takenBy(rows.unwrap, blocks)).toMatchObject({ kind: 'block', isSelected: false });
    // A branch label is its branch, which is all its blocks.
    const label = takenBy(rows.wrap, chain({ kind: 'branchLabel', branch: 'a1' }));
    expect(label).toMatchObject({ kind: 'branch', isSelected: true });
    expect(label === null ? null : blocksOf(label.link)).toEqual({
      kind: 'blocks',
      first: 'p1',
      last: 'p2',
    });
    // The empty default cell stands for its Case: only a row that goes up takes anything.
    const cell = chain({ kind: 'missingDefault', block: 'inner' });
    expect(takenBy(rows.copy, cell)).toBeNull();
    expect(takenBy(rows.unwrap, cell)).toMatchObject({ kind: 'block', isSelected: false });
    expect(takenBy(rows.moveSideways, cell)).toMatchObject({ kind: 'branch', isSelected: false });
    // A header is its diagram. A move to the side takes it, but does not go up to one.
    expect(takenBy(rows.moveSideways, chain({ kind: 'head', diagram: 'd1' }))).toMatchObject({
      kind: 'diagram',
      isSelected: true,
    });
    expect(takenBy(rows.moveSideways, chain(blockOf(engine, 'z')))).toBeNull();
    expect(takenBy(rows.copy, chain(null))).toBeNull();
  });

  it('T-2116: the kinds of selection a row can apply to follow from what it takes and goes up to', () => {
    const sorted = (kinds: ReadonlyArray<string>): ReadonlyArray<string> => [...kinds].sort();
    expect(sorted(contextOf(rows.copy, true))).toEqual(
      sorted(['blocks', 'branchLabel', 'head', 'fold', 'peek']),
    );
    // Not inside an opened call block, unless the command also acts there (C5).
    expect(sorted(contextOf(rows.cut, false))).toEqual(sorted(['blocks', 'branchLabel', 'fold']));
    expect(sorted(contextOf(rows.moveVertical, false))).toEqual(sorted(['blocks', 'head', 'fold']));
    // Going up, everything that has something around it; a header has nothing.
    expect(sorted(contextOf(rows.unwrap, false))).toEqual(
      sorted(['blocks', 'branchLabel', 'fold', 'missingDefault']),
    );
    expect(sorted(contextOf(rows.removeFold, true))).toEqual(
      sorted(['blocks', 'branchLabel', 'fold', 'missingDefault', 'peek']),
    );
    expect(sorted(contextOf(rows.moveSideways, false))).toEqual(
      sorted(['blocks', 'branchLabel', 'head', 'fold', 'missingDefault']),
    );
  });
});

describe('a move to the side says which branch it moved (C1, UX TG7)', () => {
  const twoArms = (): Content =>
    contentOf([
      caseBlock(
        'k',
        [arm('a1', 'one', [proc('p1')]), arm('a2', 'two', [proc('p2')])],
        branch('o', [proc('p3')]),
      ),
    ]);

  it('T-2113 · UX TG7: from a block inside a branch the branch moves and the status bar names it; from its label it says nothing', () => {
    const engine = testEngine(twoArms());
    engine.select(blockOf(engine, 'p1'));
    engine.run('edit.move.right');
    expect(armsOf(engine, 'k')).toEqual(['a2', 'a1']);
    expect(notice(engine)).toEqual({ key: 'notice.movedBranch', params: { label: 'one' } });
    // The blocks stay selected.
    expect(engine.session.state.selection).toMatchObject({ kind: 'blocks', anchor: 'p1' });

    const onLabel = testEngine(twoArms());
    onLabel.select({ kind: 'branchLabel', branch: 'a1' });
    onLabel.run('edit.move.right');
    expect(armsOf(onLabel, 'k')).toEqual(['a2', 'a1']);
    expect(notice(onLabel)).toBeNull();
  });

  it('T-2117 · UX TG7: a branch of a parallel block has no label to name; the note of a swapped If stays', () => {
    const engine = testEngine(contentOf([parallel('par', proc('x1'), proc('x2'))]));
    engine.select(blockOf(engine, 'x1'));
    engine.run('edit.move.right');
    expect(notice(engine)).toBe('notice.movedUnlabeledBranch.parallel');

    const swapped = testEngine(
      contentOf([ifBlock('i', branch('y', [proc('p1')]), branch('n', [proc('p2')]))]),
    );
    swapped.select(blockOf(swapped, 'p1'));
    swapped.run('edit.move.right');
    expect(notice(swapped)).toBe('notice.checkCondition');
  });

  it('T-2118 · UX TG7: outside a branch the move to the side is not available, and says why', () => {
    const engine = testEngine(contentOf([proc('b1'), proc('b2')]));
    engine.select(blockOf(engine, 'b1'));
    const spec = engine.registry.list().find((item) => item.id === 'edit.move.left');
    expect(spec?.when(engine.registry.context())).toBe('reason.notInBranch');
    const before = engine.content();
    engine.run('edit.move.left');
    expect(engine.content()).toBe(before);
    expect(notice(engine)).toBe('reason.notInBranch');
  });

  it('T-2114 · UX TG7: from the empty default cell the branch holding its Case moves; a Case in no branch refuses', () => {
    const engine = testEngine(
      contentOf([
        caseBlock(
          'k',
          [
            arm('a1', 'one', [caseBlock('inner', [arm('i1', '1', [proc('q1')])], null)]),
            arm('a2', 'two', [proc('p2')]),
          ],
          null,
        ),
      ]),
    );
    engine.select({ kind: 'missingDefault', block: 'inner' });
    engine.run('edit.move.right');
    expect(armsOf(engine, 'k')).toEqual(['a2', 'a1']);
    expect(notice(engine)).toEqual({ key: 'notice.movedBranch', params: { label: 'one' } });
    expect(engine.session.state.selection).toEqual({ kind: 'missingDefault', block: 'inner' });

    // The outer Case is in no branch.
    engine.select({ kind: 'missingDefault', block: 'k' });
    const before = engine.content();
    engine.run('edit.move.right');
    expect(engine.content()).toBe(before);
    expect(notice(engine)).toBe('reason.notInBranch');
  });
});

describe('a branch label shown inside an opened call block is its branch (T1, UX TG7)', () => {
  // main: call b9 -> helper. helper: if b4 { r1: h1 h2 | r2: h3 }. Ids a clip can carry.
  const opened = (): TestEngine => {
    const base = contentOf(
      [call('b9', 'd2')],
      [
        ifBlock(
          'b4',
          branch('r1', [proc('b1', 'h1'), proc('b2', 'h2')]),
          branch('r2', [proc('b3', 'h3')]),
        ),
      ],
    );
    const engine = testEngine({
      ...base,
      diagrams: base.diagrams.map((diagram) =>
        diagram.id === 'd2' ? { ...diagram, head: { kind: 'method', text: 'helper' } } : diagram,
      ),
    });
    engine.session.setView({ ...engine.session.state.doc.view, opened: [['b9']] });
    engine.select({ kind: 'peek', path: ['b9'], anchor: 'b4', focus: 'b4', branch: 'r1' });
    return engine;
  };

  it('T-2115 · UX TG7: copy takes the blocks of the branch, and a fold region made there holds them', async () => {
    const engine = opened();
    expect(engine.session.state.selection).toMatchObject({ kind: 'peek', branch: 'r1' });
    engine.run('edit.copy');
    await engine.settle();
    const json = engine.clipboard.data.json;
    const clip = json === null ? null : clipFromJson(json);
    expect(clip?.blocks.map((b) => (b.kind === 'process' ? b.text : b.kind))).toEqual(['h1', 'h2']);

    engine.run('fold.make');
    engine.session.cancelEditing();
    const made = engine.session.index().blocks.get('b9')?.block;
    const folds = made?.kind === 'call' ? made.siteFolds : [];
    expect(folds.map((fold) => [fold.first, fold.last])).toEqual([['b1', 'b2']]);
    expect(inBranch(engine, 'r1')).toEqual(['b1', 'b2']);
  });

  /** The fold regions of the call site of `b9`. */
  const siteFolds = (engine: TestEngine): ReadonlyArray<string> => {
    const made = engine.session.index().blocks.get('b9')?.block;
    return made?.kind === 'call' ? made.siteFolds.map((fold) => fold.id) : [];
  };

  /**
   * What is folded. The entry that only says "this call site has folding of its own" (it ends
   * with the path separator, ADR-0046) folds nothing and is left out.
   */
  const foldedOf = (engine: TestEngine): ReadonlyArray<string> =>
    engine.session.state.doc.view.folded.filter((entry) => !entry.endsWith('/'));

  it('T-2208: interaction rules 4: a fold region made on a folded branch shown inside an opened call block opens the branch, so the region shows and its name opens', () => {
    // From the folded row: folding the branch selects its row, all its blocks.
    const onRow = opened();
    onRow.run('view.fold.toggle');
    expect(foldedOf(onRow)).toEqual(['b9/r1']);
    expect(onRow.session.state.selection).toMatchObject({
      kind: 'peek',
      anchor: 'b1',
      focus: 'b2',
    });
    onRow.run('fold.make');
    const [made] = siteFolds(onRow);
    expect(made).toBeDefined();
    // The branch opened and the new region is folded in its place, selected, its name open.
    expect(foldedOf(onRow)).toEqual([made]);
    expect(onRow.session.state.selection).toEqual({ kind: 'fold', fold: made, path: ['b9'] });
    expect(onRow.session.state.editing?.field).toEqual({ kind: 'fold', fold: made, path: ['b9'] });

    // From the label of the folded branch.
    const onLabel = opened();
    onLabel.run('view.fold.toggle');
    onLabel.select({ kind: 'peek', path: ['b9'], anchor: 'b4', focus: 'b4', branch: 'r1' });
    expect(onLabel.session.state.selection).toMatchObject({ kind: 'peek', branch: 'r1' });
    onLabel.run('fold.make');
    const [fromLabel] = siteFolds(onLabel);
    expect(foldedOf(onLabel)).toEqual([fromLabel]);
    expect(onLabel.session.state.selection).toEqual({
      kind: 'fold',
      fold: fromLabel,
      path: ['b9'],
    });
  });

  it('T-2209 · R-EDIT-16: a fold region of the Method named inside an opened call block is not removed there', () => {
    const engine = opened();
    const { session } = engine;
    // A region no call site holds: only the Method could have it.
    expect(
      regionToRemove(session.tree(), session.index(), { kind: 'fold', fold: 'f9', path: ['b9'] }),
    ).toEqual({ reason: 'reason.methodFoldHere' });
    // A region of this call site is removed there.
    engine.run('fold.make');
    session.cancelEditing();
    const [made] = siteFolds(engine);
    expect(
      regionToRemove(session.tree(), session.index(), {
        kind: 'fold',
        fold: made ?? '',
        path: ['b9'],
      }),
    ).toEqual({ fold: made });
  });
});
