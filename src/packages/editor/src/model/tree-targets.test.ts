// What the commands act on, found in the container tree (ADR-0054, interaction rules "명령마다
// 받는 대상"). The rows of the two tables are compared cell by cell in `rules/table-targets`; here
// are the cases the tables' words do not name.
import type { Block, Content, FoldMark, Id, Seq } from '@ariadne-nsd/core';
import { describe, expect, it } from 'vitest';

import { arm, branch, caseBlock, contentOf, ifBlock, proc } from '../engine-test-support';
import { testEngine, whileBlock } from '../engine-test-support';
import type { TestEngine } from '../engine-test-support';
import { selectBlock, selectFold } from '../state/selection';
import { foldTargets } from './tree-targets';

const seq = (blocks: ReadonlyArray<Block>, folds: ReadonlyArray<FoldMark> = []): Seq => ({
  blocks,
  folds,
});
const region = (id: Id, first: Id, last = first): FoldMark => ({ id, first, last });

/** One headerless diagram `d1` with this body, and the Methods after it. */
const documentOf = (body: Seq, methods: Content['diagrams'] = []): Content => ({
  ...contentOf(),
  diagrams: [{ id: 'd1', head: null, body }, ...methods],
});

const foldsOf = (engine: TestEngine): ReadonlyArray<Id> =>
  [...engine.session.index().folds.keys()].sort();

const notice = (engine: TestEngine): unknown => engine.session.chrome().notice?.message;

describe('remove region goes up from what is selected (table 2)', () => {
  /** `f1` holds `b1` and the loop `w`, whose whole body is the region `f2`. */
  const loop = documentOf(
    seq(
      [
        proc('b1'),
        { id: 'w', kind: 'while', text: 'w', body: seq([proc('b2')], [region('f2', 'b2')]) },
      ],
      [region('f1', 'b1', 'w')],
    ),
  );

  it('T-2000 · R-EDIT-14: on a loop whose body is all one region, the region around the loop goes, not the one inside it', () => {
    const engine = testEngine(loop);
    engine.select(selectBlock(engine.session.index(), 'w'));
    engine.run('fold.remove');
    expect(foldsOf(engine)).toEqual(['f2']);
    // Nothing around the loop is left: the region inside it is not taken instead.
    engine.select(selectBlock(engine.session.index(), 'w'));
    engine.run('fold.remove');
    expect(foldsOf(engine)).toEqual(['f2']);
    expect(notice(engine)).toBe('reason.noFoldRegion');
    // From a block inside it, it is the smallest region around.
    engine.select(selectBlock(engine.session.index(), 'b2'));
    engine.run('fold.remove');
    expect(foldsOf(engine)).toEqual([]);
  });

  it('T-2001 · R-EDIT-14: on the label of a branch that is all one region, the region around the branch goes', () => {
    const engine = testEngine(
      documentOf(
        seq(
          [
            ifBlock(
              'i',
              { id: 'r1', body: seq([proc('b2'), proc('b3')], [region('f2', 'b2', 'b3')]) },
              branch('r2', [proc('b4')]),
            ),
          ],
          [region('f1', 'i')],
        ),
      ),
    );
    engine.select({ kind: 'branchLabel', branch: 'r1' });
    engine.run('fold.remove');
    expect(foldsOf(engine)).toEqual(['f2']);
  });
});

describe('the notice says what folded unless it is what was selected (UX FD13)', () => {
  const call: Block = {
    id: 'q',
    kind: 'call',
    target: { kind: 'local', diagram: 'd2' },
    args: '',
    result: '',
    siteFolds: [],
  };

  it('T-2002 · UX FD13: a branch label inside an opened call block folds that branch and just says so', () => {
    const engine = testEngine(
      documentOf(seq([call]), [
        {
          id: 'd2',
          head: { kind: 'method', text: 'm' },
          body: seq([
            ifBlock('i', branch('r1', [proc('b2'), proc('b3')]), branch('r2', [proc('b4')])),
          ]),
        },
      ]),
    );
    engine.session.setView({ ...engine.session.state.doc.view, opened: [['q']] });
    engine.select({ kind: 'peek', path: ['q'], anchor: 'i', focus: 'i', branch: 'r1' });
    engine.run('view.fold.close');
    expect(engine.session.state.doc.view.folded).toContain('q/r1');
    expect(notice(engine)).toBe('notice.folded');
  });
});

describe('moving sideways moves a branch (table 2)', () => {
  const twoArms = documentOf(
    seq([
      caseBlock(
        'c',
        [arm('r1', 'A', [proc('b2')]), arm('r2', 'B', [whileBlock('w', [proc('b4')])])],
        branch('r3', [proc('b5')]),
      ),
      proc('b6'),
    ]),
  );
  const armsOf = (engine: TestEngine): ReadonlyArray<Id> => {
    const block = engine.session.index().blocks.get('c')?.block;
    return block?.kind === 'case' ? block.arms.map((item) => item.id) : [];
  };

  it('T-0165 · R-EDIT-11: moving a block sideways moves the nearest branch holding it', () => {
    const engine = testEngine(twoArms);
    engine.select(selectBlock(engine.session.index(), 'b4'));
    engine.run('edit.move.left');
    expect(armsOf(engine)).toEqual(['r2', 'r1']);
    engine.select(selectBlock(engine.session.index(), 'b6'));
    engine.run('edit.move.left');
    expect(armsOf(engine)).toEqual(['r2', 'r1']);
    expect(notice(engine)).toBe('reason.notInBranch');
  });

  it('T-2003 · R-EDIT-11: from a fold region it goes up to the branch around it too', () => {
    const engine = testEngine(
      documentOf(
        seq([
          ifBlock(
            'i',
            { id: 'r1', body: seq([proc('b2'), proc('b3')], [region('f1', 'b2')]) },
            branch('r2', [proc('b4')]),
          ),
        ]),
      ),
    );
    engine.select(selectFold('f1', []));
    engine.run('edit.move.right');
    const block = engine.session.index().blocks.get('i')?.block;
    expect(block?.kind === 'if' ? [block.yes.id, block.no.id] : []).toEqual(['r2', 'r1']);
  });
});

describe('what folds is what is drawn (T4, ADR-0054)', () => {
  it('T-2004 · R-EDIT-16: of two regions of a call site with the same blocks only the drawn one folds', () => {
    // The site's `g1` ended at a block the Method no longer has, so it is now the same as `g2`.
    const call: Block = {
      id: 'q',
      kind: 'call',
      target: { kind: 'local', diagram: 'd2' },
      args: '',
      result: '',
      siteFolds: [
        { ...region('g1', 'b2', 'gone'), via: [] },
        { ...region('g2', 'b2'), via: [] },
      ],
    };
    const engine = testEngine(
      documentOf(seq([call]), [
        { id: 'd2', head: { kind: 'method', text: 'm' }, body: seq([proc('b2'), proc('b3')]) },
      ]),
    );
    engine.session.setView({ ...engine.session.state.doc.view, opened: [['q']] });
    const drawn = [...engine.session.shown().meanings.values()].flatMap((meaning) =>
      meaning.kind === 'fold' ? [meaning.fold] : [],
    );
    const targets = foldTargets(engine.session.tree(), engine.session.index(), {
      kind: 'peek',
      path: ['q'],
      anchor: 'b2',
      focus: 'b2',
    });
    const folds = targets.flatMap((target) =>
      target.items.flatMap((item) => (item.kind === 'fold' ? [item.fold] : [])),
    );
    expect(folds).toEqual(drawn);
    expect(folds).toHaveLength(1);
  });
});
