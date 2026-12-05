// The fold commands and moving over folded things (interaction rules 4, R-EDIT-13, R-EDIT-14,
// R-EDIT-23, R-FMT-11).
import { parseModelJson, serializeModelJson } from '@ariadne-nsd/core';
import type { Content, Seq } from '@ariadne-nsd/core';
import { describe, expect, it } from 'vitest';

import {
  arm,
  branch,
  contentOf,
  ifBlock,
  proc,
  testEngine,
  whileBlock,
} from '../engine-test-support';
import type { TestEngine } from '../engine-test-support';
import { indexDoc } from '../model/doc-index';
import { selectBlock, selectFold, selectRange, selectedBlocks } from '../state/selection';
import { isFoldableSeq } from '../model/tree-targets';

const select = (engine: TestEngine, id: string): void => {
  engine.select(selectBlock(indexDoc(engine.content()), id));
};

const selected = (engine: TestEngine): ReadonlyArray<string> =>
  selectedBlocks(engine.session.index(), engine.session.state.selection);

const folded = (engine: TestEngine): ReadonlyArray<string> => engine.session.state.doc.view.folded;

const notice = (engine: TestEngine): unknown => engine.session.chrome().notice?.message;

const withFolds = (content: Content, folds: Seq['folds']): Content => {
  const [first, ...rest] = content.diagrams;
  return first === undefined
    ? content
    : { ...content, diagrams: [{ ...first, body: { ...first.body, folds } }, ...rest] };
};

const ifContent = contentOf([
  proc('b1'),
  ifBlock('b2', branch('r1', [proc('b3'), proc('b4')]), branch('r2', [proc('b5')])),
  proc('b6'),
]);

describe('what the fold notice names (interaction rules C1, T4)', () => {
  const message = (engine: TestEngine): unknown => engine.session.chrome().notice?.message;

  it('T-1802: acting on what is selected says only that it folded', () => {
    const engine = testEngine(ifContent);
    select(engine, 'b2');
    engine.run('view.fold.toggle');
    expect(message(engine)).toBe('notice.folded');
    engine.run('view.fold.toggle');
    engine.select({ kind: 'branchLabel', branch: 'r1' });
    engine.run('view.fold.toggle');
    expect(message(engine)).toBe('notice.folded');
    // The folded row that is selected is what unfolds.
    engine.select(selectRange(engine.session.index(), 'b3', 'b4'));
    engine.run('view.fold.toggle');
    expect(message(engine)).toBe('notice.unfolded');
  });

  it('T-1803: going up names the branch, the loop or the region it folded', () => {
    const branched = testEngine(ifContent);
    select(branched, 'b4');
    branched.run('view.fold.toggle');
    expect(message(branched)).toMatchObject({ key: 'notice.foldedBranch' });

    const looped = testEngine(contentOf([whileBlock('w', [proc('w1'), proc('w2')])]));
    select(looped, 'w1');
    looped.run('view.fold.toggle');
    expect(message(looped)).toBe('notice.foldedInside.while');

    const regional = testEngine(
      withFolds(ifContent, [{ id: 'f1', first: 'b1', last: 'b2', name: 'setup' }]),
    );
    select(regional, 'b1');
    regional.run('view.fold.toggle');
    expect(message(regional)).toEqual({ key: 'notice.foldedRegion', params: { name: 'setup' } });
  });
});

describe('folding control blocks (R-EDIT-13)', () => {
  it('T-1097: fold: f on an If folds the branches that can fold; f again unfolds them', () => {
    const engine = testEngine(ifContent);
    select(engine, 'b2');
    engine.keys('f');
    // The false branch holds one process block: it stays open (UX Q20).
    expect(folded(engine)).toEqual(['r1']);
    expect(selected(engine)).toEqual(['b2']);
    expect(notice(engine)).toBe('notice.folded');
    // Folding is one undo step, and the document is unsaved (UX Q9a, ADR-0048).
    expect(engine.session.state.undo).toHaveLength(1);
    expect(engine.session.state.dirty).toBe(true);
    engine.keys('z', 'a');
    expect(folded(engine)).toEqual([]);
    expect(notice(engine)).toBe('notice.unfolded');
    expect(engine.session.state.undo).toHaveLength(2);
  });

  it('T-1098: fold: folding from a block in a branch folds that branch and selects its row', () => {
    const engine = testEngine(ifContent);
    select(engine, 'b4');
    engine.keys('z', 'c');
    expect(folded(engine)).toEqual(['r1']);
    expect(selected(engine)).toEqual(['b3', 'b4']);
    // The row is selected: folding it again unfolds it.
    engine.keys('z', 'a');
    expect(folded(engine)).toEqual([]);
    engine.keys('z', 'o');
    expect(notice(engine)).toBe('reason.nothingToUnfold');
  });

  it('T-1099: fold: a body of one simple block does not fold, one control block does', () => {
    expect(isFoldableSeq({ blocks: [proc('a')], folds: [] })).toBe(false);
    expect(isFoldableSeq({ blocks: [whileBlock('w', [proc('a')])], folds: [] })).toBe(true);
    const engine = testEngine(contentOf([whileBlock('b1', [proc('b2')])]));
    select(engine, 'b2');
    engine.keys('f');
    expect(folded(engine)).toEqual([]);
    expect(notice(engine)).toBe('reason.nothingToFold');
    select(engine, 'b1');
    engine.keys('f');
    expect(notice(engine)).toBe('reason.nothingToFold');
  });

  it('T-1100: fold: on a branch label f folds that branch; on a header nothing folds', () => {
    const engine = testEngine(ifContent);
    engine.select({ kind: 'branchLabel', branch: 'r1' });
    engine.keys('f');
    expect(folded(engine)).toEqual(['r1']);

    const headed = testEngine({
      ...ifContent,
      diagrams: ifContent.diagrams.map((d) => ({ ...d, head: { kind: 'method', text: 'main()' } })),
    });
    headed.select({ kind: 'head', diagram: 'd1' });
    headed.keys('f');
    expect(folded(headed)).toEqual([]);
    expect(notice(headed)).toBe('reason.notOnHead');
  });

  it('T-1101: fold: moving down passes a folded branch as one row', () => {
    const engine = testEngine(
      contentOf([proc('b1'), whileBlock('b2', [proc('b3'), proc('b4')]), proc('b5')]),
    );
    select(engine, 'b2');
    engine.keys('f');
    select(engine, 'b2');
    engine.keys('j');
    expect(selected(engine)).toEqual(['b3', 'b4']);
    engine.keys('j');
    expect(selected(engine)).toEqual(['b5']);
    engine.keys('k');
    expect(selected(engine)).toEqual(['b3', 'b4']);
  });

  it('T-2894: fold: a Try whose body is one fold region folds that region, as a While does', () => {
    const bodyWithWholeRegion: Seq = {
      blocks: [proc('b2'), proc('b3')],
      folds: [{ id: 'f2', first: 'b2', last: 'b3' }],
    };
    const tryEngine = testEngine(
      contentOf([
        {
          id: 'b1',
          kind: 'try',
          body: bodyWithWholeRegion,
          catches: [arm('c1', 'e', [proc('b4')])],
          finally: null,
        },
      ]),
    );
    const loopEngine = testEngine(
      contentOf([{ id: 'b1', kind: 'while', text: 'w', body: bodyWithWholeRegion }]),
    );
    for (const [kind, engine] of [
      ['try', tryEngine],
      ['while', loopEngine],
    ] as const) {
      select(engine, 'b1');
      engine.keys('f');
      // The region folds, not the row of the body: the folded cell shows the region's name.
      expect(folded(engine), kind).toEqual(['f2']);
      expect(selected(engine), kind).toEqual(['b1']);
      expect(notice(engine), kind).toBe('notice.folded');
      engine.keys('j');
      expect(engine.session.state.selection, kind).toEqual(selectFold('f2', []));
      // Folding the block again unfolds the region.
      select(engine, 'b1');
      engine.keys('f');
      expect(folded(engine), kind).toEqual([]);
      expect(notice(engine), kind).toBe('notice.unfolded');
    }
  });
});

describe('fold regions (R-EDIT-14, R-EDIT-23)', () => {
  const content = contentOf([proc('b1', 'one'), proc('b2', 'two'), proc('b3', 'three')]);

  it('T-1102: fold region: zf makes a region, folds it and asks its name; Enter keeps the default name', () => {
    const engine = testEngine(content);
    engine.select(selectRange(indexDoc(content), 'b1', 'b2'));
    engine.keys('z', 'f');
    const region = engine.content().diagrams[0]?.body.folds[0];
    expect(region).toEqual({ id: 'f1', first: 'b1', last: 'b2' });
    expect(folded(engine)).toEqual(['f1']);
    expect(engine.session.state.selection).toEqual(selectFold('f1', []));
    const editing = engine.session.state.editing;
    expect(editing?.field).toEqual({ kind: 'fold', fold: 'f1' });
    expect(editing?.text).toBe('one and 1 more');
    expect(notice(engine)).toBe('notice.foldMade');
    engine.session.commitEditing('one and 1 more');
    expect(engine.content().diagrams[0]?.body.folds[0]?.name).toBeUndefined();
    expect(engine.session.state.undo).toHaveLength(1);
  });

  it('T-1103: fold region: a name typed when it is made joins the same undo step', () => {
    const engine = testEngine(content);
    select(engine, 'b3');
    engine.keys('F');
    engine.session.commitEditing('end');
    expect(engine.content().diagrams[0]?.body.folds[0]?.name).toBe('end');
    expect(engine.session.state.undo).toHaveLength(1);
    engine.keys('u');
    expect(engine.content().diagrams[0]?.body.folds).toEqual([]);
  });

  it('T-1104: fold region: the name is edited later with the text edit command; empty brings the default back', () => {
    const engine = testEngine(
      withFolds(content, [{ id: 'f1', first: 'b2', last: 'b3', name: 'n' }]),
    );
    engine.select(selectFold('f1', []));
    expect(engine.session.chrome().selection).toEqual({
      key: 'selection.fold',
      params: { name: 'n' },
    });
    engine.keys('Enter');
    expect(engine.session.state.editing?.text).toBe('n');
    engine.session.commitEditing('');
    expect(engine.content().diagrams[0]?.body.folds[0]?.name).toBeUndefined();
    expect(engine.session.foldName('f1')).toBe('two and 1 more');
  });

  it('T-1105: fold region: same range again is refused; zd removes the smallest region holding the selection', () => {
    const engine = testEngine(
      withFolds(content, [
        { id: 'f1', first: 'b1', last: 'b3', name: 'all' },
        { id: 'f2', first: 'b2', last: 'b3', name: 'end' },
      ]),
    );
    engine.select(selectFold('f2', []));
    engine.keys('z', 'f');
    expect(notice(engine)).toBe('reason.foldExists');
    select(engine, 'b3');
    engine.keys('z', 'd');
    expect(engine.content().diagrams[0]?.body.folds.map((fold) => fold.id)).toEqual(['f1']);
    expect(notice(engine)).toEqual({ key: 'notice.foldRemoved', params: { name: 'end' } });
    engine.select(selectFold('f1', []));
    engine.keys('Ctrl+Shift+F');
    expect(engine.content().diagrams[0]?.body.folds).toEqual([]);
    expect(selected(engine)).toEqual(['b1', 'b2', 'b3']);
    engine.keys('z', 'd');
    expect(notice(engine)).toBe('reason.noFoldRegion');
  });

  it('T-1106: fold region: folding a block in a region folds the region; a folded region counts as one', () => {
    const engine = testEngine(withFolds(content, [{ id: 'f1', first: 'b1', last: 'b2' }]));
    select(engine, 'b2');
    engine.keys('f');
    expect(folded(engine)).toEqual(['f1']);
    expect(engine.session.state.selection).toEqual(selectFold('f1', []));
    engine.keys('j');
    expect(selected(engine)).toEqual(['b3']);
    engine.keys('k');
    expect(engine.session.state.selection).toEqual(selectFold('f1', []));
    // A folded region moves, goes and is copied whole.
    engine.keys('x');
    expect(engine.content().diagrams[0]?.body.blocks.map((b) => b.id)).toEqual(['b3']);
  });

  it('T-1107: fold region: Up from the first block of an unfolded region selects its name band', () => {
    const engine = testEngine(withFolds(content, [{ id: 'f1', first: 'b2', last: 'b3' }]));
    select(engine, 'b2');
    engine.keys('k');
    expect(engine.session.state.selection).toEqual(selectFold('f1', []));
    engine.keys('k');
    expect(selected(engine)).toEqual(['b1']);
    // Without name bands the region is not drawn, so the keys do not stop on it.
    engine.run('view.bands');
    expect(engine.session.state.doc.view.bands).toBe(false);
    select(engine, 'b2');
    engine.keys('k');
    expect(selected(engine)).toEqual(['b1']);
  });

  it('T-1642 · UX FM1: with the name bands off, one move leaves a region and trades places; with them on it takes two', () => {
    const blocks = contentOf([proc('b1'), proc('b2'), proc('b3')]);
    const order = (engine: TestEngine): ReadonlyArray<string> =>
      engine.content().diagrams[0]?.body.blocks.map((block) => block.id) ?? [];
    const folds = [{ id: 'f1', first: 'b1', last: 'b2' }];
    const shown = testEngine(withFolds(blocks, folds));
    select(shown, 'b2');
    shown.run('edit.move.down');
    expect(order(shown)).toEqual(['b1', 'b2', 'b3']);
    const hidden = testEngine(withFolds(blocks, folds));
    hidden.run('view.bands');
    select(hidden, 'b2');
    hidden.run('edit.move.down');
    expect(order(hidden)).toEqual(['b1', 'b3', 'b2']);
    expect(selected(hidden)).toEqual(['b2']);
  });

  it('T-1108: fold region: unfolding a selected region without name bands selects its blocks', () => {
    const engine = testEngine(withFolds(content, [{ id: 'f1', first: 'b1', last: 'b2' }]));
    engine.run('view.bands');
    engine.select(selectRange(indexDoc(engine.content()), 'b1', 'b2'));
    engine.keys('f');
    expect(engine.session.state.selection).toEqual(selectFold('f1', []));
    engine.keys('f');
    expect(selected(engine)).toEqual(['b1', 'b2']);
  });
});

describe('the file keeps folds as shown (R-FMT-11)', () => {
  it('T-1109: fold: the folded state and the names are saved and open as they were', () => {
    const engine = testEngine(ifContent);
    engine.select(selectRange(indexDoc(ifContent), 'b1', 'b2'));
    engine.keys('z', 'f');
    engine.session.commitEditing('start');
    select(engine, 'b4');
    engine.keys('f');
    const json = serializeModelJson(engine.session.state.doc);
    const opened = parseModelJson(json);
    expect(opened.ok).toBe(true);
    if (opened.ok) {
      expect(opened.value.doc.view.folded).toEqual(['r1', 'f1']);
      expect(opened.value.doc.content.diagrams[0]?.body.folds[0]?.name).toBe('start');
    }
  });
});

describe('folding and unfolding are undo steps (UX Q9a, ADR-0048)', () => {
  it('T-1426: fold undo: u unfolds what f folded and U folds it again; back where it was saved, the document is unchanged', () => {
    const engine = testEngine(ifContent);
    select(engine, 'b2');
    engine.keys('f');
    expect(folded(engine)).toEqual(['r1']);
    engine.keys('u');
    expect(folded(engine)).toEqual([]);
    expect(engine.session.state.dirty).toBe(false);
    // The selection stays where it is still drawn (UX Q19).
    expect(selected(engine)).toEqual(['b2']);
    engine.keys('U');
    expect(folded(engine)).toEqual(['r1']);
    expect(engine.session.state.dirty).toBe(true);
  });

  it('T-1427: fold undo: an edit after folding is undone first, keeping the fold; the next undo unfolds', () => {
    const engine = testEngine(ifContent);
    select(engine, 'b2');
    engine.keys('f');
    select(engine, 'b6');
    engine.keys('x');
    expect(engine.content().diagrams[0]?.body.blocks).toHaveLength(2);
    engine.keys('u');
    expect(engine.content().diagrams[0]?.body.blocks).toHaveLength(3);
    expect(folded(engine)).toEqual(['r1']);
    engine.keys('u');
    expect(folded(engine)).toEqual([]);
  });

  it('T-1428: fold undo: a fold region made and folded at once goes away unfolded in one undo step', () => {
    const engine = testEngine(ifContent);
    engine.select(selectRange(indexDoc(ifContent), 'b1', 'b2'));
    engine.keys('z', 'f');
    engine.session.commitEditing('start');
    expect(folded(engine)).toEqual(['f1']);
    engine.keys('u');
    expect(engine.content().diagrams[0]?.body.folds).toEqual([]);
    expect(folded(engine)).toEqual([]);
    expect(engine.session.state.undo).toHaveLength(0);
  });

  it('T-1429 · UX UN2: fold undo: showing and hiding the name bands is one undo step, undone and redone on its own', () => {
    const engine = testEngine(ifContent);
    select(engine, 'b2');
    engine.keys('f');
    engine.session.runCommand('view.bands');
    expect(engine.session.state.doc.view.bands).toBe(false);
    expect(engine.session.state.undo).toHaveLength(2);
    engine.keys('u');
    expect(engine.session.state.doc.view.bands).toBe(true);
    expect(folded(engine)).toEqual(['r1']);
    engine.keys('u');
    expect(folded(engine)).toEqual([]);
    engine.session.runCommand('edit.redo');
    engine.session.runCommand('edit.redo');
    expect(folded(engine)).toEqual(['r1']);
    expect(engine.session.state.doc.view.bands).toBe(false);
  });

  it('T-1430: fold undo: folding while view only is no undo step and leaves the document as saved', () => {
    const engine = testEngine(ifContent);
    engine.session.setReadOnly(true);
    select(engine, 'b2');
    engine.keys('f');
    expect(folded(engine)).toEqual(['r1']);
    expect(engine.session.state.undo).toHaveLength(0);
    expect(engine.session.state.dirty).toBe(false);
  });

  it('T-1431: fold undo: a fold after an undo empties the redo', () => {
    const engine = testEngine(ifContent);
    select(engine, 'b6');
    engine.keys('x');
    engine.keys('u');
    expect(engine.session.state.redo).toHaveLength(1);
    select(engine, 'b2');
    engine.keys('f');
    expect(engine.session.state.redo).toHaveLength(0);
  });
});
