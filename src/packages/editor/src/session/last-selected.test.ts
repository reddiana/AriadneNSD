// Where a move key starts after the selection was cleared (interaction rules, UX UM2).
import type { Content } from '@ariadne-nsd/core';
import { describe, expect, it } from 'vitest';

import { branch, contentOf, ifBlock, proc, testEngine, whileBlock } from '../engine-test-support';
import type { Selection } from '../state/selection';
import { selectBlock, selectedBlocks, selectFold } from '../state/selection';

/** d1: a, b1 { yes: e | no: f }, f1 [x, y], c1 → d2. d2: Method "m" { p, q }. */
const sample = (): Content => {
  const base = contentOf(
    [
      proc('a'),
      ifBlock('b1', branch('r1', [proc('e')]), branch('r2', [proc('f')])),
      proc('x'),
      proc('y'),
      {
        id: 'c1',
        kind: 'call',
        target: { kind: 'local', diagram: 'd2' },
        args: '',
        result: '',
        siteFolds: [],
      },
    ],
    [proc('p'), proc('q')],
  );
  const [d1, d2] = base.diagrams;
  if (d1 === undefined || d2 === undefined) {
    throw new Error('no diagrams');
  }
  return {
    ...base,
    diagrams: [
      { ...d1, body: { ...d1.body, folds: [{ id: 'f1', first: 'x', last: 'y', name: 'pair' }] } },
      { ...d2, head: { kind: 'method', text: 'm' } },
    ],
  };
};

describe('a move key after clearing the selection', () => {
  it('T-3558 · R-EDIT-03: a branch label, a fold region and a block shown in an opened call are selected again', () => {
    const cases: ReadonlyArray<Selection> = [
      { kind: 'branchLabel', branch: 'r2' },
      selectFold('f1', []),
      { kind: 'peek', path: ['c1'], anchor: 'q', focus: 'q' },
      { kind: 'head', diagram: 'd2' },
    ];
    for (const selection of cases) {
      const engine = testEngine(sample());
      engine.select(selectBlock(engine.session.index(), 'c1'));
      engine.keys('f');
      engine.select(selectBlock(engine.session.index(), 'a'));
      engine.select(null);
      engine.select(selection);
      engine.select(null);
      expect(engine.session.state.selection).toBeNull();
      engine.keys('j');
      expect(engine.session.state.selection).toEqual(selection);
    }
  });

  it('T-3559: with nothing selected, a block goes into the diagram of the label or region cleared last', () => {
    const content = contentOf(
      [proc('a')],
      [whileBlock('w', [ifBlock('b1', branch('r1', [proc('e')]), branch('r2', [proc('f')]))])],
    );
    const engine = testEngine(content);
    engine.select({ kind: 'branchLabel', branch: 'r1' });
    engine.select(null);
    engine.keys('o');
    expect(engine.content().diagrams.map((d) => d.body.blocks.length)).toEqual([1, 2]);
  });

  it('T-3579 · R-EDIT-03: a region that is no longer drawn is its blocks, or what they are folded into', () => {
    const bands = testEngine(sample());
    bands.select(selectFold('f1', []));
    bands.select(null);
    bands.run('view.bands');
    bands.keys('j');
    expect(selectedBlocks(bands.session.index(), bands.session.state.selection)).toEqual([
      'x',
      'y',
    ]);

    const base = sample();
    const [d1, d2] = base.diagrams;
    if (d1 === undefined || d2 === undefined) {
      throw new Error('no diagrams');
    }
    const outer = { id: 'f9', first: 'b1', last: 'y', name: '' };
    const nested = testEngine({
      ...base,
      diagrams: [{ ...d1, body: { ...d1.body, folds: [outer, ...d1.body.folds] } }, d2],
    });
    nested.select(selectFold('f9', []));
    nested.run('view.fold.close');
    nested.session.history('undo');
    nested.select(selectFold('f1', []));
    nested.select(null);
    nested.session.history('redo');
    nested.select(null);
    nested.keys('j');
    expect(nested.session.state.selection).toEqual(selectFold('f9', []));
  });
});
