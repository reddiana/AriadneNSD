// Dropping on the empty space (M105): dragged blocks let go farther than the paper margin from
// every diagram are extracted into a new Method, as the key `m` does; a new block from the
// toolbar goes into a new Method of its own. The ghost of the new Method shows beside the pointer.
import type { Block, Call, Content, Doc, Head } from '@ariadne-nsd/core';
import { layout } from '@ariadne-nsd/core';
import { describe, expect, it } from 'vitest';

import { runDrop } from '../commands/drop-command';
import { dropLabelKey } from '../dom/canvas-drag';
import { overlayContent } from '../dom/overlay';
import type { TestEngine } from '../engine-test-support';
import { contentOf, empty, proc, testEngine, whileBlock } from '../engine-test-support';
import { containerTreeOf } from '../model/container-tree';
import { indexDoc } from '../model/doc-index';
import { selectBlock, selectedBlocks } from '../state/selection';
import type { DragSource } from './drop';
import { emptySpaceGap, findDrop, ghostMax, ghostOffset, isEmptySpace } from './drop';

/** Gives diagrams headers: `{ d1: ['event', 'tick'] }`. */
const withHeads = (
  content: Content,
  heads: Readonly<Record<string, readonly [Head['kind'], string]>>,
): Content => ({
  ...content,
  diagrams: content.diagrams.map((d) => {
    const head = heads[d.id];
    return head === undefined ? d : { ...d, head: { kind: head[0], text: head[1] } };
  }),
});

const call = (id: string, diagram: string): Call => ({
  id,
  kind: 'call',
  target: { kind: 'local', diagram },
  args: '',
  result: '',
  siteFolds: [],
});

// d1: Event "tick" { a, b }; d2: Method "sort(xs)" { c, loop w { d }, e }; d3: Method "show" { f }
const program = (): Content =>
  withHeads(
    contentOf(
      [proc('a'), call('k', 'd2')],
      [proc('c'), whileBlock('w', [proc('d')]), proc('e')],
      [proc('f')],
    ),
    { d1: ['event', 'tick'], d2: ['method', 'sort(xs)'], d3: ['method', 'show'] },
  );

const docOf = (content: Content): Doc => ({
  content,
  view: { folded: [], opened: [], bands: true, comments: true, resultSymbol: '←' },
});

const blocks = (...ids: ReadonlyArray<string>): DragSource => {
  const [first = '', last = first] = [ids[0], ids.at(-1)];
  return { kind: 'blocks', target: { kind: 'blocks', first, last }, blocks: ids };
};
const newProcess: DragSource = { kind: 'new', blockKind: 'process' };

function dropsOf(content: Content) {
  const doc = docOf(content);
  const result = layout(doc);
  const index = indexDoc(content);
  const box = (id: string) => {
    const found = result.diagrams.find((d) => d.id === id)?.box;
    if (found === undefined) {
      throw new Error(`no ${id}`);
    }
    return found;
  };
  const drop = (x: number, y: number, source: DragSource) =>
    findDrop(result, index, { x, y }, source, null, containerTreeOf(doc));
  return { result, box, drop };
}

const order = (engine: TestEngine): ReadonlyArray<string> =>
  engine.content().diagrams.map((d) => d.id);
const idsOf = (engine: TestEngine, owner: string): ReadonlyArray<string> =>
  engine.session
    .index()
    .seqs.get(owner)
    ?.seq.blocks.map((b) => b.id) ?? [];
const blockOf = (engine: TestEngine, id: string): Block | undefined =>
  engine.session.index().blocks.get(id)?.block;
const notice = (engine: TestEngine): unknown => engine.session.chrome().notice?.message;

describe('the empty space (M105 Q1)', () => {
  it('T-2600: farther than the paper margin from every diagram, dragged blocks are extracted, also beyond the picture', () => {
    const { result, box, drop } = dropsOf(program());
    const last = box('d3');
    const below = { x: last.x + 10, y: last.y + last.height + emptySpaceGap + 1 };
    const beyond = { x: result.width + 200, y: result.height + 200 };
    for (const point of [below, beyond]) {
      expect(drop(point.x, point.y, blocks('w'))?.action).toEqual({
        kind: 'extract',
        target: { kind: 'blocks', first: 'w', last: 'w' },
      });
    }
  });

  it('T-2601: within the paper margin of a diagram, on no zone, nothing can be dropped as before', () => {
    const { result, box, drop } = dropsOf(program());
    const method = box('d2');
    // Beside a diagram, above its header, and just past the margin on the same line.
    expect(drop(method.x + method.width + emptySpaceGap, method.y + 30, blocks('w'))).toBeNull();
    expect(drop(method.x + 20, method.y - emptySpaceGap, blocks('w'))).toBeNull();
    expect(isEmptySpace(result, { x: method.x + 20, y: method.y - emptySpaceGap })).toBe(false);
    expect(isEmptySpace(result, { x: method.x + 20, y: method.y - emptySpaceGap - 1 })).toBe(true);
  });

  it('T-2602: the drop shows a ghost of the new Method beside the pointer, no larger than its limits', () => {
    const { result, drop } = dropsOf(program());
    const at = { x: result.width + 100, y: 40 };
    const made = drop(at.x, at.y, blocks('w'));
    const loop = result.boxes.get('w');
    expect(made?.mark).toMatchObject({ kind: 'ghost' });
    if (made?.mark.kind !== 'ghost' || loop === undefined) {
      throw new Error('no ghost');
    }
    const { box, head } = made.mark;
    expect(box.x).toBe(at.x + ghostOffset.x);
    expect(box.y).toBe(at.y + ghostOffset.y);
    expect(box.width).toBe(Math.min(loop.width, ghostMax.width));
    expect(box.height).toBe(head + Math.min(loop.height, ghostMax.height));
    expect(made.wraps).toBeNull();
  });

  it('T-2603: a new block from the toolbar on the empty space makes a new Method of its own (M105 Q5)', () => {
    const { result, drop } = dropsOf(program());
    const made = drop(result.width + 100, 40, { kind: 'new', blockKind: 'if' });
    expect(made?.action).toEqual({ kind: 'newMethod', blockKind: 'if' });
    expect(made?.mark.kind).toBe('ghost');
  });

  it('T-2604: the cursor label on the empty space says what the drop does: extract or a new Method, and nothing without a drop', () => {
    const { result, drop } = dropsOf(program());
    expect(dropLabelKey(drop(result.width + 100, 40, blocks('w')))).toBe('drag.extract');
    expect(dropLabelKey(drop(result.width + 100, 40, newProcess))).toBe('drag.newMethod');
    expect(dropLabelKey(null)).toBeNull();
  });

  it('T-2605: the overlay draws the ghost as a dashed box with a dashed line under its header', () => {
    const engine = testEngine(program());
    const { session } = engine;
    const { layout: shown } = session.state;
    const made = findDrop(
      shown,
      session.index(),
      { x: shown.width + 100, y: 40 },
      blocks('w'),
      null,
      session.tree(),
    );
    const svg = overlayContent({
      layout: shown,
      index: session.index(),
      selection: null,
      hover: null,
      drop: made,
      dragged: ['w'],
      paper: '#fff',
    });
    expect(svg.match(/stroke-dasharray="6 4"/g)).toHaveLength(2);
  });
});

describe('extracting by a drop on the empty space (M105 Q3, Q4)', () => {
  const extract = (engine: TestEngine, source: DragSource): void => {
    runDrop(engine.session, {
      kind: 'extract',
      target: source.kind === 'blocks' ? source.target : { kind: 'blocks', first: '', last: '' },
    });
  };

  it('T-2606: the blocks go into a new Method right after their Method, a call block stays, and its name opens as for m', () => {
    const engine = testEngine(program());
    extract(engine, blocks('w'));
    expect(order(engine)).toEqual(['d1', 'd2', 'd4', 'd3']);
    expect(idsOf(engine, 'd4')).toEqual(['w']);
    const [, left] = idsOf(engine, 'd2');
    expect(left === undefined ? undefined : blockOf(engine, left)).toMatchObject({
      kind: 'call',
      target: { diagram: 'd4' },
    });
    expect(engine.session.state.editing).toMatchObject({
      field: { kind: 'head', diagram: 'd4' },
      text: 'Method 1',
      caret: 'selectAll',
    });
    expect(notice(engine)).toEqual({ key: 'notice.extracted', params: { count: 1 } });
  });

  it('T-2607: after the name the call block is selected, and one undo puts the blocks back', () => {
    const engine = testEngine(program());
    const before = engine.content();
    extract(engine, blocks('c', 'w'));
    engine.session.commitEditing('prepare(xs)');
    const [left] = idsOf(engine, 'd2');
    expect(selectedBlocks(engine.session.index(), engine.session.state.selection)).toEqual([left]);
    expect(engine.session.state.undo).toHaveLength(1);
    engine.keys('u');
    expect(engine.content()).toBe(before);
  });

  it('T-2608: from an Event or a diagram without a header the new Method goes after the last Method, with no list to choose from', () => {
    const fromEvent = testEngine(program());
    extract(fromEvent, blocks('a'));
    expect(order(fromEvent)).toEqual(['d1', 'd2', 'd3', 'd4']);
    expect(fromEvent.session.state.editing).toMatchObject({ field: { kind: 'head' } });

    const headless = testEngine(
      withHeads(contentOf([proc('a'), proc('b')], [proc('c')]), { d2: ['method', 'f'] }),
    );
    extract(headless, blocks('a'));
    expect(headless.session.state.editing).toMatchObject({
      field: { kind: 'head', diagram: 'd3' },
    });
    expect(idsOf(headless, 'd3')).toEqual(['a']);
  });

  it('T-2609: a dragged fold region is extracted with its name as the Method name, as for m', () => {
    const content = program();
    const folded: Content = {
      ...content,
      diagrams: content.diagrams.map((d) =>
        d.id === 'd2'
          ? {
              ...d,
              body: { ...d.body, folds: [{ id: 'g', first: 'c', last: 'w', name: 'prepare' }] },
            }
          : d,
      ),
    };
    const engine = testEngine(folded);
    runDrop(engine.session, { kind: 'extract', target: { kind: 'fold', fold: 'g' } });
    expect(engine.content().diagrams.find((d) => d.id === 'd4')?.head).toEqual({
      kind: 'method',
      text: 'prepare',
    });
    expect(idsOf(engine, 'd4')).toEqual(['c', 'w']);
  });
});

describe('a new block dropped on the empty space (M105 Q5)', () => {
  it('T-2610: a control block goes into a new Method at the end of the Methods, and its name opens', () => {
    const engine = testEngine(program());
    engine.select(selectBlock(engine.session.index(), 'c'));
    runDrop(engine.session, { kind: 'newMethod', blockKind: 'if' });
    expect(order(engine)).toEqual(['d1', 'd2', 'd3', 'd4']);
    const [made] = idsOf(engine, 'd4');
    expect(made === undefined ? undefined : blockOf(engine, made)?.kind).toBe('if');
    expect(engine.session.state.editing).toMatchObject({
      field: { kind: 'head', diagram: 'd4' },
      text: 'Method 1',
    });
  });

  it('T-2611: a process block leaves the new Method its empty block; closing the name selects the block and says nothing more', () => {
    const engine = testEngine(program());
    const before = engine.content();
    runDrop(engine.session, { kind: 'newMethod', blockKind: 'process' });
    const [made] = idsOf(engine, 'd4');
    expect(made === undefined ? undefined : blockOf(engine, made)).toMatchObject({
      kind: 'process',
      text: '',
    });
    engine.session.commitEditing('log(x)');
    expect(selectedBlocks(engine.session.index(), engine.session.state.selection)).toEqual([made]);
    expect(notice(engine)).toBeUndefined();
    expect(engine.session.state.undo).toHaveLength(1);
    engine.keys('u');
    expect(engine.content()).toBe(before);
  });

  it('T-2612: in a document of Events only the new Method is the first Method', () => {
    const engine = testEngine(withHeads(contentOf([empty('z')]), { d1: ['event', 'tick'] }));
    runDrop(engine.session, { kind: 'newMethod', blockKind: 'while' });
    expect(engine.content().diagrams.map((d) => d.head?.kind)).toEqual(['event', 'method']);
  });
});
