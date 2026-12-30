// What is selected after an undo or redo that folds something over the selection (BUG-54): a
// selection names what is drawn, or the next edit would change a block that is not on the screen.
import type { Block, FoldMark, Id } from '@ariadne-nsd/core';
import { describe, expect, it } from 'vitest';

import { branch, contentOf, ifBlock, proc, testEngine, whileBlock } from '../engine-test-support';
import type { TestEngine } from '../engine-test-support';
import type { Selection } from '../state/selection';
import { selectBlock, selectedBlocks, selectRange } from '../state/selection';

const engineOn = (blocks: ReadonlyArray<Block>, folds: ReadonlyArray<FoldMark>): TestEngine => {
  const content = contentOf(blocks);
  return testEngine({
    ...content,
    diagrams: content.diagrams.map((diagram) => ({ ...diagram, body: { blocks, folds } })),
  });
};

const setFolded = (engine: TestEngine, folded: ReadonlyArray<Id>): void => {
  engine.session.setView({ ...engine.session.state.doc.view, folded });
};

/** Folds `folded`, unfolds it, selects and undoes the unfolding. */
const afterUndo = (
  engine: TestEngine,
  folded: ReadonlyArray<Id>,
  selection: (engine: TestEngine) => Selection,
): Selection | null => {
  setFolded(engine, folded);
  setFolded(engine, []);
  engine.select(selection(engine));
  engine.session.history('undo');
  expect(engine.session.state.doc.view.folded).toEqual(folded);
  return engine.session.state.selection;
};

const abcd = [proc('a'), proc('b'), proc('c'), proc('d')];
const bc: FoldMark = { id: 'f', first: 'b', last: 'c' };

describe('the selection after undo and redo of a fold', () => {
  it('T-3967 · BUG-54: a block in a region that is folded again becomes the folded cell', () => {
    const selection = afterUndo(engineOn(abcd, [bc]), ['f'], (e) =>
      selectBlock(e.session.index(), 'c'),
    );
    expect(selection).toEqual({ kind: 'fold', fold: 'f' });
  });

  it('T-3968 · BUG-54: redo of a fold does the same', () => {
    const engine = engineOn(abcd, [bc]);
    setFolded(engine, ['f']);
    engine.session.history('undo');
    engine.select(selectBlock(engine.session.index(), 'b'));
    engine.session.history('redo');
    expect(engine.session.state.selection).toEqual({ kind: 'fold', fold: 'f' });
  });

  it('T-3969 · BUG-54: a range that ends inside the folded region holds all of the region', () => {
    for (const [anchor, focus] of [
      ['a', 'b'],
      ['b', 'a'],
    ] as const) {
      const engine = engineOn(abcd, [bc]);
      const selection = afterUndo(engine, ['f'], (e) =>
        selectRange(e.session.index(), anchor, focus),
      );
      expect(selectedBlocks(engine.session.index(), selection)).toEqual(['a', 'b', 'c']);
    }
  });

  it('T-3970 · BUG-54: a block or a branch label in a folded loop body becomes the row of the body', () => {
    const blocks = [
      whileBlock('w', [ifBlock('i', branch('y', [proc('p')], 'yes'), branch('n', [proc('q')]))]),
    ];
    for (const select of [
      (e: TestEngine) => selectBlock(e.session.index(), 'p'),
      (): Selection => ({ kind: 'branchLabel', branch: 'y' }),
    ]) {
      const engine = engineOn(blocks, []);
      const selection = afterUndo(engine, ['w'], select);
      expect(selectedBlocks(engine.session.index(), selection)).toEqual(['i']);
    }
  });

  it('T-3971 · UX Q19: a selection that stays on the screen stays as it is', () => {
    for (const make of [
      (e: TestEngine) => selectBlock(e.session.index(), 'd'),
      (e: TestEngine) => selectRange(e.session.index(), 'd', 'a'),
    ]) {
      const engine = engineOn(abcd, [bc]);
      const before = make(engine);
      expect(afterUndo(engine, ['f'], () => before)).toEqual(before);
    }
  });
});
