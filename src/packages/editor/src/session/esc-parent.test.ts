// Esc selects the block holding the selection, one level out per press (UX M102). Where nothing
// holds it, Esc twice clears the selection as before (interaction rules 2).
import type { Block, FoldMark, Id } from '@ariadne-nsd/core';
import { describe, expect, it } from 'vitest';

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
import type { TestEngine } from '../engine-test-support';
import { indexDoc } from '../model/doc-index';
import { selectBlock, selectRange, selectedBlocks } from '../state/selection';

const select = (engine: TestEngine, id: Id): void => {
  engine.select(selectBlock(indexDoc(engine.content()), id));
};

const selected = (engine: TestEngine): ReadonlyArray<string> =>
  selectedBlocks(engine.session.index(), engine.session.state.selection);

const notice = (engine: TestEngine): unknown => engine.session.chrome().notice?.message;

/** A / While { If { B; C } else { D }; E } / F: the scene of the M102 mockup. */
const scene = (): TestEngine =>
  testEngine(
    contentOf([
      proc('a'),
      whileBlock('w', [
        ifBlock('i', branch('t', [proc('b'), proc('c')]), branch('f', [proc('d')])),
        proc('e'),
      ]),
      proc('z'),
    ]),
  );

describe('Esc: one level out (UX M102)', () => {
  it('T-2540 · UX M102: Esc goes out one level per press, then the whole body; then Esc twice clears', () => {
    const engine = scene();
    select(engine, 'c');
    engine.keys('Escape');
    expect(selected(engine)).toEqual(['i']);
    engine.keys('Escape');
    expect(selected(engine)).toEqual(['w']);
    engine.keys('Escape');
    expect(selected(engine)).toEqual(['a', 'w', 'z']);
    engine.keys('Escape');
    expect(selected(engine)).toEqual(['a', 'w', 'z']);
    expect(notice(engine)).toBe('notice.escAgain');
    engine.keys('Escape');
    expect(engine.session.state.selection).toBeNull();
    expect(notice(engine)).toBe('notice.selectionCleared');
  });

  it('T-2541 · UX M102: a branch label, the empty default cell and a range go to what holds them', () => {
    const engine = testEngine(
      contentOf([
        ifBlock('i', branch('t', [proc('b')]), branch('f', [proc('d')])),
        caseBlock('k', [arm('r1', '1', [proc('x')])], null),
        whileBlock('w', [proc('p'), proc('q')]),
      ]),
    );
    engine.select({ kind: 'branchLabel', branch: 't' });
    engine.keys('Escape');
    expect(selected(engine)).toEqual(['i']);
    engine.select({ kind: 'missingDefault', block: 'k' });
    engine.keys('Escape');
    expect(selected(engine)).toEqual(['k']);
    engine.select(selectRange(indexDoc(engine.content()), 'p', 'q'));
    engine.keys('Escape');
    expect(selected(engine)).toEqual(['w']);
  });

  it('T-2542 · UX M102: the Esc right after an Esc that ended text editing only tells', () => {
    const engine = scene();
    select(engine, 'c');
    engine.keys('Enter');
    expect(engine.session.state.editing).not.toBeNull();
    engine.session.commitEditing('c2');
    engine.session.noteEditEndedByEsc();
    engine.keys('Escape');
    expect(selected(engine)).toEqual(['c']);
    expect(notice(engine)).toBe('notice.escParentAgain');
    engine.keys('Escape');
    expect(selected(engine)).toEqual(['i']);
  });

  it('T-2543 · UX M102: another key in between counts Esc from the start', () => {
    const engine = scene();
    select(engine, 'z');
    engine.keys('Escape', 'Escape');
    expect(notice(engine)).toBe('notice.escAgain');
    engine.keys('k', 'Escape');
    expect(engine.session.state.selection).not.toBeNull();
    expect(selected(engine)).toEqual(['w']);
  });

  it('T-2544 · UX M102: the command selects the enclosing block, or tells there is none', () => {
    const engine = scene();
    select(engine, 'b');
    engine.run('select.parent');
    expect(selected(engine)).toEqual(['i']);
    select(engine, 'a');
    engine.run('select.parent');
    expect(selected(engine)).toEqual(['a', 'w', 'z']);
    engine.run('select.parent');
    expect(selected(engine)).toEqual(['a', 'w', 'z']);
    expect(notice(engine)).toBe('notice.noParent');
  });
});

describe('Esc at the top level (UX M102 Q3)', () => {
  const withHead = (blocks: ReadonlyArray<Block>): TestEngine => {
    const content = contentOf(blocks);
    return testEngine({
      ...content,
      diagrams: content.diagrams.map((d) => ({ ...d, head: { kind: 'event', text: 'main' } })),
    });
  };

  it('T-2547 · UX M102: out of the top level the whole body, then the header; from the header Esc twice clears', () => {
    const engine = withHead([proc('a'), whileBlock('w', [proc('b')])]);
    select(engine, 'b');
    engine.keys('Escape', 'Escape');
    expect(selected(engine)).toEqual(['a', 'w']);
    engine.keys('Escape');
    expect(engine.session.state.selection).toEqual({ kind: 'head', diagram: 'd1' });
    engine.keys('Escape');
    expect(notice(engine)).toBe('notice.escAgain');
    engine.keys('Escape');
    expect(engine.session.state.selection).toBeNull();
  });

  it('T-2548 · UX M102: a body of one block goes straight to the header', () => {
    const engine = withHead([proc('a')]);
    select(engine, 'a');
    engine.keys('Escape');
    expect(engine.session.state.selection).toEqual({ kind: 'head', diagram: 'd1' });
  });
});

describe('Esc in a fold region (UX M102)', () => {
  const fold = (id: Id, first: Id, last: Id): FoldMark => ({ id, first, last });
  const engineOn = (blocks: ReadonlyArray<Block>, folds: ReadonlyArray<FoldMark>): TestEngine => {
    const content = contentOf(blocks);
    return testEngine({
      ...content,
      diagrams: content.diagrams.map((diagram) => ({ ...diagram, body: { blocks, folds } })),
    });
  };

  it('T-2545 · UX M102: in an open fold region whose name band is shown, Esc selects the region', () => {
    const engine = engineOn([proc('a'), proc('b'), proc('c')], [fold('f', 'b', 'c')]);
    select(engine, 'c');
    engine.keys('Escape');
    expect(engine.session.state.selection).toEqual({ kind: 'fold', fold: 'f' });
  });
});
