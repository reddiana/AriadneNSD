// What is selected after a delete or a cut (interaction rules C3) when what comes next is not
// drawn: folded into a region (T2), or gone with its diagram.
import type { Block, Content, FoldMark, Id } from '@ariadne-nsd/core';
import { describe, expect, it } from 'vitest';

import { contentOf, empty, proc, testEngine, whileBlock } from '../engine-test-support';
import type { TestEngine } from '../engine-test-support';
import { indexDoc } from '../model/doc-index';
import { selectBlock, selectedBlocks } from '../state/selection';

const fold = (id: Id, first: Id, last: Id): FoldMark => ({ id, first, last });

/** One diagram of these blocks with these regions, `folded` of them folded. */
const engineOn = (
  blocks: ReadonlyArray<Block>,
  folds: ReadonlyArray<FoldMark>,
  folded: ReadonlyArray<Id> = folds.map((mark) => mark.id),
): TestEngine => {
  const content = contentOf(blocks);
  const engine = testEngine({
    ...content,
    diagrams: content.diagrams.map((diagram) => ({ ...diagram, body: { blocks, folds } })),
  });
  engine.session.setView({ ...engine.session.state.doc.view, folded });
  return engine;
};

const select = (engine: TestEngine, id: Id): void => {
  engine.select(selectBlock(indexDoc(engine.content()), id));
};

const bodyIds = (engine: TestEngine, at = 0): ReadonlyArray<Id> =>
  engine.content().diagrams[at]?.body.blocks.map((block) => block.id) ?? [];

const abcd = [proc('a'), proc('b'), proc('c'), proc('d')];
const bc = [fold('f', 'b', 'c')];

describe('BUG-21: a delete next to a folded region selects the folded cell', () => {
  const beforeIt = (command: string): void => {
    const engine = engineOn(abcd, bc);
    select(engine, 'a');
    engine.run(command);
    expect(bodyIds(engine)).toEqual(['b', 'c', 'd']);
    expect(engine.session.state.selection).toEqual({ kind: 'fold', fold: 'f' });
  };

  it('T-2426 · BUG-21: a delete before a folded region selects the region', () => {
    beforeIt('edit.delete');
  });

  it('T-2427 · BUG-21: a cut before a folded region selects the region', () => {
    beforeIt('edit.cut');
  });

  it('T-2428 · BUG-21: the last block after a folded region selects the region', () => {
    const engine = engineOn(abcd, bc);
    select(engine, 'd');
    engine.run('edit.delete');
    expect(engine.session.state.selection).toEqual({ kind: 'fold', fold: 'f' });
  });

  it('T-2429 · BUG-21: of nested folded regions the outermost is selected', () => {
    const engine = engineOn(abcd, [fold('o', 'b', 'd'), fold('f', 'b', 'c')]);
    select(engine, 'a');
    engine.run('edit.delete');
    expect(engine.session.state.selection).toEqual({ kind: 'fold', fold: 'o' });
  });

  it('T-2430 · BUG-21: a region left drawn open still selects the block in it', () => {
    const engine = engineOn(abcd, bc, []);
    select(engine, 'a');
    engine.run('edit.delete');
    expect(selectedBlocks(engine.session.index(), engine.session.state.selection)).toEqual(['b']);
  });

  it('T-2431 · BUG-21: unwrapping with nothing coming out selects the region next to it', () => {
    const engine = engineOn([whileBlock('w', [empty('e')]), proc('b'), proc('c')], bc);
    select(engine, 'w');
    engine.run('block.unwrap');
    expect(engine.session.state.selection).toEqual({ kind: 'fold', fold: 'f' });
  });

  it('T-2432 · BUG-21: deleting a side diagram selects the region that starts the next one', () => {
    const base = contentOf([proc('a')], [proc('b'), proc('c'), proc('d')]);
    const content: Content = {
      ...base,
      diagrams: base.diagrams.map((diagram, i) =>
        i === 0
          ? { ...diagram, head: { kind: 'event', text: 'x' } }
          : { ...diagram, body: { ...diagram.body, folds: bc } },
      ),
    };
    const engine = testEngine(content);
    engine.session.setView({ ...engine.session.state.doc.view, folded: ['f'] });
    engine.select({ kind: 'head', diagram: 'd1' });
    engine.run('diagram.delete');
    expect(engine.session.state.selection).toEqual({ kind: 'fold', fold: 'f' });
  });
});

describe('BUG-22: a delete that leaves a headerless diagram blank', () => {
  const removesIt = (command: string): void => {
    const engine = testEngine(contentOf([proc('a'), empty('e')], [proc('z')]));
    select(engine, 'a');
    engine.run(command);
    expect(engine.logs).toEqual([]);
    expect(engine.content().diagrams.map((diagram) => diagram.id)).toEqual(['d2']);
  };

  it('T-2433 · BUG-22: a delete removes the blank diagram instead of failing', () => {
    removesIt('edit.delete');
  });

  it('T-2434 · BUG-22: a cut removes the blank diagram instead of failing', () => {
    removesIt('edit.cut');
  });

  it('T-2435 · BUG-22: the header of the diagram beside it is selected', () => {
    const base = contentOf([proc('a'), empty('e')], [proc('z')]);
    const engine = testEngine({
      ...base,
      diagrams: base.diagrams.map((diagram, i) =>
        i === 1 ? { ...diagram, head: { kind: 'event', text: 'x' } } : diagram,
      ),
    });
    select(engine, 'a');
    engine.run('edit.delete');
    expect(engine.session.state.selection).toEqual({ kind: 'head', diagram: 'd2' });
  });

  it('T-2436 · BUG-22: without a header its first block is selected, the one before at the end', () => {
    for (const bodies of [
      [[proc('a'), empty('e')], [proc('z')]],
      [[proc('z')], [empty('e'), proc('a')]],
      // The only block of its diagram, with no empty block beside it.
      [[proc('a')], [proc('z')]],
    ]) {
      const engine = testEngine(contentOf(...bodies));
      select(engine, 'a');
      engine.run('edit.delete');
      expect(engine.content().diagrams).toHaveLength(1);
      expect(selectedBlocks(engine.session.index(), engine.session.state.selection)).toEqual(['z']);
    }
  });

  it('T-2437 · BUG-22: unwrapping with nothing coming out removes the diagram too', () => {
    const engine = testEngine(contentOf([whileBlock('w', [empty('e')]), empty('f')], [proc('z')]));
    select(engine, 'w');
    engine.run('block.unwrap');
    expect(engine.logs).toEqual([]);
    expect(selectedBlocks(engine.session.index(), engine.session.state.selection)).toEqual(['z']);
  });
});

describe('BUG-22: unwrapping the only block of a headerless diagram', () => {
  it('T-2438 · BUG-22: when the diagram goes, the one beside it is selected', () => {
    for (const id of ['e', 'w']) {
      const engine = testEngine(contentOf([whileBlock('w', [empty('e')])], [proc('z')]));
      select(engine, id);
      engine.run('block.unwrap');
      expect(engine.content().diagrams.map((diagram) => diagram.id)).toEqual(['d2']);
      expect(selectedBlocks(engine.session.index(), engine.session.state.selection)).toEqual(['z']);
    }
  });
});
