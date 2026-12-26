// Widening a range over folded things and from a fold region (R-EDIT-05, UX T2, UM2).
import type { Block, Content, FoldMark } from '@ariadne-nsd/core';
import { describe, expect, it } from 'vitest';

import type { TestEngine } from '../engine-test-support';
import { branch, contentOf, ifBlock, proc, testEngine, whileBlock } from '../engine-test-support';
import { selectBlock, selectedBlocks, selectFold } from '../state/selection';
import { extendBy, extendTo } from './extend-selection';

/** One diagram with these blocks and fold regions. */
const withFolds = (blocks: ReadonlyArray<Block>, ...folds: ReadonlyArray<FoldMark>): Content => {
  const content = contentOf(blocks);
  return {
    ...content,
    diagrams: content.diagrams.map((diagram) => ({ ...diagram, body: { blocks, folds } })),
  };
};

const letters = ['a', 'b', 'c', 'd', 'e'].map((id) => proc(id));
const region = { id: 'f1', first: 'b', last: 'c', name: 'pair' };

const select = (engine: TestEngine, id: string): void => {
  engine.select(selectBlock(engine.session.index(), id));
};
const selected = (engine: TestEngine): ReadonlyArray<string> =>
  selectedBlocks(engine.session.index(), engine.session.state.selection);

/** a, f1 [b, c], d, e, with f1 folded or not. */
const engineWith = (isFolded: boolean): TestEngine => {
  const engine = testEngine(withFolds(letters, region));
  if (isFolded) {
    engine.select(selectFold('f1', []));
    engine.run('view.fold.close');
  }
  return engine;
};

describe('widening a range over folded things (UX T2)', () => {
  it('T-3550 · BUG-29: Shift+Down and Shift+Up take a folded region whole, and so does deleting', () => {
    const engine = engineWith(true);
    select(engine, 'a');
    engine.keys('Shift+ArrowDown');
    expect(selected(engine)).toEqual(['a', 'b', 'c']);
    engine.keys('Shift+ArrowDown');
    expect(selected(engine)).toEqual(['a', 'b', 'c', 'd']);
    engine.keys('Shift+ArrowUp', 'Shift+ArrowUp');
    expect(selected(engine)).toEqual(['a']);
    engine.keys('Shift+ArrowDown', 'x');
    expect(engine.content().diagrams[0]?.body.blocks.map((block) => block.id)).toEqual(['d', 'e']);

    const upwards = engineWith(true);
    select(upwards, 'd');
    upwards.keys('v', 'k');
    expect(selected(upwards)).toEqual(['b', 'c', 'd']);
  });

  it('T-3551 · BUG-29: the outermost folded region counts, and an unfolded one is walked block by block', () => {
    const nested = testEngine(
      withFolds(letters, { id: 'f2', first: 'b', last: 'd' }, { id: 'f3', first: 'b', last: 'c' }),
    );
    for (const fold of ['f3', 'f2']) {
      nested.select(selectFold(fold, []));
      nested.run('view.fold.close');
    }
    select(nested, 'a');
    nested.keys('Shift+ArrowDown');
    expect(selected(nested)).toEqual(['a', 'b', 'c', 'd']);

    const open = engineWith(false);
    select(open, 'a');
    open.keys('Shift+ArrowDown');
    expect(selected(open)).toEqual(['a', 'b']);
  });

  it('T-3552: a folded loop body is one row: a range does not grow or shrink inside it', () => {
    const engine = testEngine(contentOf([whileBlock('w', [proc('p'), proc('q')]), proc('z')]));
    select(engine, 'w');
    engine.run('view.fold.close');
    engine.keys('ArrowDown');
    expect(selected(engine)).toEqual(['p', 'q']);
    for (const key of ['Shift+ArrowUp', 'Shift+ArrowDown']) {
      engine.keys(key);
      expect(selected(engine)).toEqual(['p', 'q']);
      expect(engine.session.chrome().notice?.message).toBe('notice.sameParentOnly');
    }
  });
});

describe('widening from a fold region (UX UM2)', () => {
  it('T-3553 · R-EDIT-05: Shift+arrow keys take the whole region and the block beside it', () => {
    for (const isFolded of [true, false]) {
      const down = engineWith(isFolded);
      down.select(selectFold('f1', []));
      down.keys('Shift+ArrowDown');
      expect(selected(down)).toEqual(['b', 'c', 'd']);
      expect(down.session.state.selection?.kind).toBe('blocks');

      const up = engineWith(isFolded);
      up.select(selectFold('f1', []));
      up.keys('Shift+ArrowUp');
      expect(selected(up)).toEqual(['a', 'b', 'c']);
    }
  });

  it('T-3554 · R-EDIT-05: narrowing back to a folded region selects the region', () => {
    const engine = engineWith(true);
    engine.select(selectFold('f1', []));
    engine.keys('Shift+ArrowDown', 'Shift+ArrowUp');
    expect(engine.session.state.selection).toEqual(selectFold('f1', []));
  });

  it('T-3555 · R-EDIT-05: v starts on a region, and j k widen it', () => {
    const engine = engineWith(true);
    engine.select(selectFold('f1', []));
    engine.keys('v');
    expect(engine.session.state.mode).toBe('visual');
    engine.keys('j');
    expect(selected(engine)).toEqual(['b', 'c', 'd']);
    engine.keys('k');
    expect(engine.session.state.mode).toBe('visual');
    engine.keys('k');
    expect(selected(engine)).toEqual(['a', 'b', 'c']);
  });

  it('T-3556 · R-EDIT-05: the two regions side by side join in one range that folds as an outer region', () => {
    const engine = testEngine(withFolds(letters, region, { id: 'f4', first: 'd', last: 'e' }));
    engine.select(selectFold('f4', []));
    engine.run('view.fold.close');
    engine.select(selectFold('f1', []));
    engine.keys('Shift+ArrowDown');
    expect(selected(engine)).toEqual(['b', 'c', 'd', 'e']);
    engine.run('fold.make');
    expect(engine.content().diagrams[0]?.body.folds).toHaveLength(3);
  });

  it('T-3557 · R-EDIT-05: inside an opened call block a region of that place widens the same way', () => {
    const base = contentOf(
      [
        {
          id: 'c1',
          kind: 'call',
          target: { kind: 'local', diagram: 'd2' },
          args: '',
          result: '',
          siteFolds: [],
        },
      ],
      letters,
    );
    const [d1, d2] = base.diagrams;
    if (d1 === undefined || d2 === undefined) {
      throw new Error('no diagrams');
    }
    const engine = testEngine({
      ...base,
      diagrams: [
        d1,
        { ...d2, head: { kind: 'method', text: 'm' }, body: { ...d2.body, folds: [region] } },
      ],
    });
    select(engine, 'c1');
    engine.keys('f');
    const site = [...engine.session.index().siteFolds.keys()][0] ?? '';
    engine.select(selectFold(site, ['c1']));
    engine.keys('Shift+ArrowDown');
    expect(engine.session.state.selection).toEqual({
      kind: 'peek',
      path: ['c1'],
      anchor: 'b',
      focus: 'd',
      anchorFold: site,
    });
    engine.keys('Shift+ArrowUp');
    expect(engine.session.state.selection).toEqual(selectFold(site, ['c1']));
  });

  it('T-3576 · BUG-29: ending the range on a folded region selects the region, not a block hidden in it', () => {
    for (const key of ['v', 'Escape']) {
      const engine = engineWith(true);
      select(engine, 'a');
      engine.keys('v', 'j', key);
      expect(engine.session.state.mode).toBe('normal');
      expect(engine.session.state.selection).toEqual(selectFold('f1', []));
      engine.keys('x');
      expect(engine.content().diagrams[0]?.body.blocks.map((block) => block.id)).toEqual([
        'a',
        'd',
        'e',
      ]);
    }
  });

  it('T-3577 · R-EDIT-05: a range from an unfolded region always holds all of it', () => {
    const wide = { id: 'f1', first: 'b', last: 'd', name: '' };
    const engine = testEngine(withFolds(letters, wide));
    engine.select(selectFold('f1', []));
    engine.keys('Shift+ArrowDown');
    expect(selected(engine)).toEqual(['b', 'c', 'd', 'e']);
    engine.keys('Shift+ArrowUp');
    expect(engine.session.state.selection).toEqual(selectFold('f1', []));
    engine.keys('Shift+ArrowUp');
    expect(selected(engine)).toEqual(['a', 'b', 'c', 'd']);
    engine.keys('Shift+ArrowDown', 'Shift+ArrowDown');
    expect(selected(engine)).toEqual(['b', 'c', 'd', 'e']);
    // The other way round, by Shift+click.
    const { session } = engine;
    const other = extendTo(
      session.tree(),
      session.state.selection,
      selectBlock(session.index(), 'a'),
    );
    expect(selectedBlocks(session.index(), other)).toEqual(['a', 'b', 'c', 'd']);
  });

  it('T-3578 · R-EDIT-05: Shift+click holds both when one is inside the other', () => {
    const wide = { id: 'f1', first: 'b', last: 'd', name: '' };
    const engine = testEngine(withFolds(letters, wide));
    const { session } = engine;
    const at = (id: string) => selectBlock(session.index(), id);
    const fold = selectFold('f1', []);
    // From a block in the region to its band, and from the band to a block in it.
    for (const id of ['b', 'c', 'd']) {
      expect(extendTo(session.tree(), at(id), fold)).toEqual(fold);
      expect(extendTo(session.tree(), fold, at(id))).toEqual(fold);
    }
    const all = extendTo(session.tree(), extendTo(session.tree(), at('a'), at('c')), fold);
    expect(selectedBlocks(session.index(), all)).toEqual(['a', 'b', 'c', 'd']);
  });
});

// a; while w1 { c; d }; if b1 { yes: e | no: f }
const plain = testEngine(
  contentOf(
    [
      proc('a'),
      whileBlock('w1', [proc('c'), proc('d')]),
      ifBlock('b1', branch('r1', [proc('e')]), branch('r2', [proc('f')])),
    ],
    [proc('z')],
  ),
);
const index = plain.session.index();
const tree = plain.session.tree();

describe('widening a range under one parent (R-EDIT-05)', () => {
  it('T-0264 · R-EDIT-05 (ADR-0008): Shift+click deeper widens to the nearest common sequence', () => {
    const widened = extendTo(tree, selectBlock(index, 'a'), selectBlock(index, 'c'));
    expect(selectedBlocks(index, widened)).toEqual(['a', 'w1']);
    const across = extendTo(tree, selectBlock(index, 'e'), selectBlock(index, 'f'));
    expect(selectedBlocks(index, across)).toEqual(['b1']);
  });

  it('T-0265 · R-EDIT-05: Shift+click in another diagram selects only that block', () => {
    expect(extendTo(tree, selectBlock(index, 'a'), selectBlock(index, 'z'))).toEqual(
      selectBlock(index, 'z'),
    );
  });

  it('T-0266 · R-EDIT-05: Shift+Down stays under one parent', () => {
    const one = extendBy(tree, selectBlock(index, 'c'), 'down');
    expect(selectedBlocks(index, one)).toEqual(['c', 'd']);
    expect(extendBy(tree, one, 'down')).toBeNull();
    expect(selectedBlocks(index, extendBy(tree, selectBlock(index, 'w1'), 'up'))).toEqual([
      'a',
      'w1',
    ]);
  });

  it('T-0679 · R-EDIT-05: Shift+click from a selection that is not a block range selects only that block', () => {
    expect(extendTo(tree, null, selectBlock(index, 'c'))).toEqual(selectBlock(index, 'c'));
    expect(extendTo(tree, { kind: 'branchLabel', branch: 'r1' }, selectBlock(index, 'c'))).toEqual(
      selectBlock(index, 'c'),
    );
    const gone = {
      kind: 'blocks',
      seq: { owner: 'd1', slot: 'body' },
      anchor: 'x',
      focus: 'x',
    } as const;
    expect(extendTo(tree, gone, selectBlock(index, 'c'))).toEqual(selectBlock(index, 'c'));
    expect(extendBy(tree, { kind: 'head', diagram: 'd1' }, 'down')).toBeNull();
  });
});
