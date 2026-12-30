// The Try block in the editor (R-BLK-16, ADR-0058): hit testing of its bands, selection and
// keys, label editing, insert and wrap, catches as branches, the finally branch, menus.
import type { Box, Catch, Content, Try } from '@ariadne-nsd/core';
import { layout } from '@ariadne-nsd/core';
import { describe, expect, it } from 'vitest';

import { blockKinds, toolbarKinds } from './block-kind-ui';
import { viewCommands } from './ui/command-view';
import { fieldBox } from './dom/field-place';
import { findDrop } from './input/drop';
import { hitTest, selectionOfHit } from './input/hit-test';
import { containerTreeOf } from './model/container-tree';
import { indexDoc } from './model/doc-index';
import { shownIndexOf } from './model/shown-index';
import { navigate } from './navigation/navigate';
import {
  arm,
  branch,
  caseBlock,
  contentOf,
  docOf,
  proc,
  seq,
  testEngine,
} from './engine-test-support';
import { selectBlock } from './state/selection';
import { toolbarBlockKinds } from './ui/command-ids';

const selectOnly = (engine: ReturnType<typeof testEngine>, id: string): void => {
  engine.select(selectBlock(engine.session.index(), id));
};

const caught = (id: string, label: string, ids: ReadonlyArray<string>): Catch => ({
  id,
  label,
  body: seq(ids.map((one) => proc(one))),
});

/** t1: try { p1 } catch IOException e { p2 } catch (empty) { p3 } [finally { p4 }] */
function tryBlock(withFinally: boolean): Try {
  return {
    id: 't1',
    kind: 'try',
    body: seq([proc('p1')]),
    catches: [caught('c1', 'IOException e', ['p2']), caught('c2', '', ['p3'])],
    finally: withFinally ? { id: 'f1', body: seq([proc('p4')]) } : null,
  };
}

const sample = (withFinally = true): Content =>
  contentOf([proc('a0'), tryBlock(withFinally), proc('z9')]);

const need = <T>(value: T | undefined): T => {
  if (value === undefined) {
    throw new Error('missing');
  }
  return value;
};

const at = (box: Box) => ({ x: box.x + box.width / 2, y: box.y + box.height / 2 });

describe('the Try block: hit testing and selection (R-BLK-16)', () => {
  const doc = docOf(sample());
  const result = layout(doc);
  const index = indexDoc(doc.content);
  const shown = shownIndexOf(containerTreeOf(doc));
  const node = result.nodes.find((n) => n.kind === 'try');
  if (node?.kind !== 'try') {
    throw new Error('no try node');
  }
  const pick = (box: Box) => {
    const hit = hitTest(result, index, at(box));
    return hit === null ? null : selectionOfHit(shown, index, hit);
  };

  it('T-2850 · R-BLK-16: the try band and the left strip select the Try block', () => {
    const tryBand = need(node.bands[0]).box;
    expect(hitTest(result, index, at(tryBand))).toMatchObject({
      kind: 'block',
      block: 't1',
      isHead: true,
    });
    // The strip beside a body, below the bands' rows.
    const body = need(result.boxes.get('p2'));
    const onStrip = { x: node.strip.x + node.strip.width / 2, y: body.y + body.height / 2 };
    expect(hitTest(result, index, onStrip)).toMatchObject({ kind: 'block', block: 't1' });
    expect(pick(tryBand)).toMatchObject({ kind: 'blocks', focus: 't1' });
  });

  it('T-2851 · R-BLK-16: a catch band selects that catch, the finally band the finally branch', () => {
    const [, first, second, last] = node.bands;
    expect(hitTest(result, index, at(need(first).box))).toMatchObject({
      kind: 'branchLabel',
      branch: 'c1',
    });
    expect(pick(need(first).box)).toEqual({ kind: 'branchLabel', branch: 'c1' });
    expect(pick(need(second).box)).toEqual({ kind: 'branchLabel', branch: 'c2' });
    expect(pick(need(last).box)).toEqual({ kind: 'branchLabel', branch: 'f1' });
  });

  it('T-2852 · R-BLK-16: a body block of a Try is hit as its own block', () => {
    expect(hitTest(result, index, at(need(result.boxes.get('p3'))))).toMatchObject({
      kind: 'block',
      block: 'p3',
    });
  });

  it('T-2853 · R-BLK-16: the inline editor of a catch label covers the place after the word catch', () => {
    const band = node.bands[1];
    expect(fieldBox(result, { kind: 'branchLabel', branch: 'c1' })).toEqual(band?.labelBox);
  });

  it('T-2854 · R-BLK-16: branches count from the first catch (the Try body is no branch)', () => {
    expect([...index.branches.keys()]).toEqual(['c1', 'c2', 'f1']);
    expect(index.branches.get('c1')?.column).toBe(0);
    expect(index.branches.get('f1')?.column).toBe(2);
    expect(index.branches.get('f1')?.isDefault).toBe(true);
  });

  it('T-2855 · R-BLK-16: dropping on a body block of a Try works like dropping in any branch', () => {
    const drop = findDrop(
      result,
      index,
      at(need(result.boxes.get('p3'))),
      { kind: 'new', blockKind: 'while' },
      null,
      containerTreeOf(doc),
    );
    expect(drop).not.toBeNull();
    const first = findDrop(
      result,
      index,
      { x: need(result.boxes.get('p1')).x + 4, y: need(result.boxes.get('p1')).y + 1 },
      { kind: 'new', blockKind: 'while' },
      null,
      containerTreeOf(doc),
    );
    expect(first).not.toBeNull();
  });
});

describe('the Try block: keyboard navigation (R-BLK-16)', () => {
  const index = indexDoc(sample());
  const down = (selection: Parameters<typeof navigate>[1]) =>
    navigate(index, selection, null, { kind: 'step', direction: 'down' });
  const up = (selection: Parameters<typeof navigate>[1]) =>
    navigate(index, selection, null, { kind: 'step', direction: 'up' });
  const step = (selection: Parameters<typeof navigate>[1], direction: 'left' | 'right') =>
    navigate(index, selection, null, { kind: 'step', direction });
  const block = (id: string) => selectBlock(index, id);
  const label = (id: string) => ({ kind: 'branchLabel', branch: id }) as const;

  it('T-2856 · R-BLK-16: down from the end of a body goes to the next band, and from a band into its body', () => {
    const through = (from: string): string => {
      const result = down(block(from));
      if (result.kind !== 'select') {
        return 'stay';
      }
      const sel = result.selection;
      return sel.kind === 'branchLabel'
        ? `label ${sel.branch}`
        : `block ${(sel as { focus: string }).focus}`;
    };
    expect(through('p1')).toBe('label c1');
    expect(through('p2')).toBe('label c2');
    expect(through('p3')).toBe('label f1');
    expect(through('p4')).toBe('block z9');
    expect(down(label('c1'))).toMatchObject({ selection: block('p2') });
    expect(down(label('f1'))).toMatchObject({ selection: block('p4') });
  });

  it('T-2857 · R-BLK-16: up from the first block of a body goes to its band, and from a band to the end of the body above', () => {
    expect(up(block('p3'))).toMatchObject({ selection: label('c2') });
    expect(up(label('c2'))).toMatchObject({ selection: block('p2') });
    expect(up(label('c1'))).toMatchObject({ selection: block('p1') });
    // From the first block of the try body: the Try itself, as for a loop.
    expect(up(block('p1'))).toMatchObject({ selection: block('t1') });
    // Coming up from below the Try lands at the bottom of its last body.
    expect(up(block('z9'))).toMatchObject({ selection: block('p4') });
  });

  it('T-2858 · R-BLK-16: left from a body or a band selects the Try; the bodies are not columns', () => {
    expect(step(block('p3'), 'left')).toMatchObject({ selection: block('t1') });
    expect(step(label('c2'), 'left')).toMatchObject({ selection: block('t1') });
    expect(step(label('c1'), 'right').kind).toBe('stay');
    // Ctrl+Right does not hop sideways between the bodies of a Try: it goes on down, as Down does.
    expect(
      navigate(index, block('p2'), null, { kind: 'branch', direction: 'right' }),
    ).toMatchObject({ selection: label('c2') });
  });
});

describe('the Try block: text (R-BLK-16)', () => {
  it('T-2859 · R-BLK-16: the text edit of a selected Try edits the first catch label', () => {
    const engine = testEngine(sample());
    selectOnly(engine, 't1');
    engine.run('edit.text');
    expect(engine.session.state.editing?.field).toEqual({ kind: 'branchLabel', branch: 'c1' });
    expect(engine.session.state.editing?.text).toBe('IOException e');
  });

  it('T-2860 · R-BLK-16: a catch label opens with Shift+L, and the empty label is kept', () => {
    const engine = testEngine(sample());
    engine.select({ kind: 'branchLabel', branch: 'c2' });
    engine.keys('L');
    expect(engine.session.state.editing?.field).toEqual({ kind: 'branchLabel', branch: 'c2' });
    engine.session.commitEditing('');
    const block = engine.session.index().blocks.get('t1')?.block;
    expect(block?.kind === 'try' ? block.catches[1]?.label : null).toBe('');
    engine.select({ kind: 'branchLabel', branch: 'c1' });
    engine.keys('L');
    engine.session.commitEditing('');
    const after = engine.session.index().blocks.get('t1')?.block;
    expect(after?.kind === 'try' ? after.catches[0]?.label : null).toBe('');
  });

  it('T-2861 · R-BLK-16: the finally band has no label to edit: a notice says so', () => {
    const engine = testEngine(sample());
    engine.select({ kind: 'branchLabel', branch: 'f1' });
    engine.keys('L');
    expect(engine.session.state.editing).toBeNull();
    expect(engine.session.chrome().notice?.message).toBe('reason.defaultLabelFixed.try');
  });

  it('T-2862 · R-BLK-16: the label of a catch is drawn after the word catch and read back as selected', () => {
    const engine = testEngine(sample());
    engine.select({ kind: 'branchLabel', branch: 'c1' });
    expect(engine.session.chrome().selection).toMatchObject({
      key: 'selection.branchLabel.try',
      params: { label: 'IOException e' },
    });
    engine.select({ kind: 'branchLabel', branch: 'f1' });
    expect(engine.session.chrome().selection).toMatchObject({
      key: 'selection.lastBranch.try',
      params: { label: 'finally' },
    });
  });
});

describe('the Try block: insert, wrap and keys (R-BLK-16)', () => {
  const tryOf = (engine: ReturnType<typeof testEngine>, id: string): Try => {
    const block = engine.session.index().blocks.get(id)?.block;
    if (block?.kind !== 'try') {
      throw new Error('not a try');
    }
    return block;
  };

  /** The selection is the one empty process block of the try body of `id`. */
  const emptyBodyBlockOf = (engine: ReturnType<typeof testEngine>, id: string): boolean => {
    const selection = engine.session.state.selection;
    const place = engine.session
      .index()
      .blocks.get(selection?.kind === 'blocks' ? selection.anchor : '');
    return (
      place?.owner === id &&
      place.block.kind === 'process' &&
      place.block.text === '' &&
      tryOf(engine, id).body.blocks.length === 1
    );
  };

  it('T-2863 · R-BLK-16: a y inserts a Try below and selects the empty block of its try body', () => {
    const engine = testEngine(contentOf([proc('b1'), proc('b2')]));
    selectOnly(engine, 'b1');
    engine.keys('a', 'y');
    const blocks = engine.content().diagrams[0]?.body.blocks ?? [];
    expect(blocks.map((b) => b.kind)).toEqual(['process', 'try', 'process']);
    const made = blocks[1];
    expect(made?.kind === 'try' ? made.catches.length : 0).toBe(1);
    expect(tryOf(engine, made?.id ?? '').catches[0]?.label).toBe('');
    expect(engine.session.state.editing).toBeNull();
    expect(emptyBodyBlockOf(engine, made?.id ?? '')).toBe(true);
  });

  it('T-2864 · R-BLK-16: A y inserts a Try above and selects the empty block of its try body', () => {
    const engine = testEngine(contentOf([proc('b1'), proc('b2')]));
    selectOnly(engine, 'b2');
    engine.keys('A', 'y');
    const blocks = engine.content().diagrams[0]?.body.blocks ?? [];
    expect(blocks.map((b) => b.kind)).toEqual(['process', 'try', 'process']);
    const made = blocks[1];
    expect(made?.kind).toBe('try');
    expect(engine.session.state.editing).toBeNull();
    expect(emptyBodyBlockOf(engine, made?.id ?? '')).toBe(true);
  });

  it('T-2865 · R-BLK-16: s y wraps the selection in a Try and selects the new Try, opening nothing', () => {
    const engine = testEngine(contentOf([proc('b1'), proc('b2')]));
    selectOnly(engine, 'b1');
    engine.keys('s', 'y');
    const blocks = engine.content().diagrams[0]?.body.blocks ?? [];
    expect(blocks.map((b) => b.kind)).toEqual(['try', 'process']);
    const wrapped = blocks[0];
    expect(wrapped?.kind === 'try' ? wrapped.body.blocks.map((b) => b.id) : []).toEqual(['b1']);
    const selection = engine.session.state.selection;
    expect(selection?.kind === 'blocks' ? selection.anchor : null).toBe(wrapped?.id);
    expect(engine.session.state.editing).toBeNull();
  });

  it('T-2866 · R-BLK-16: the menus and the palette have the Try commands, and the toolbar has no Try icon', () => {
    const engine = testEngine(contentOf([proc('b1')]));
    const views = viewCommands(engine.registry, String);
    const insert = views.find((view) => view.id === 'block.insert.try');
    expect(insert?.menu).toMatchObject({ menu: 'diagram', submenu: 'insert' });
    expect(insert?.context.length).toBeGreaterThan(0);
    expect(views.find((view) => view.id === 'block.insertBefore.try')?.menu).toMatchObject({
      submenu: 'insertBefore',
    });
    expect(views.find((view) => view.id === 'block.wrap.try')?.menu).toMatchObject({
      submenu: 'wrap',
    });
    expect(views.find((view) => view.id === 'branch.addFinally')?.menu).toMatchObject({
      menu: 'diagram',
    });
    const icons = views.flatMap((view) => (view.toolbar === null ? [] : [view.toolbar.icon]));
    expect(icons.filter((icon) => icon.startsWith('block.'))).not.toContain('block.try');
    expect(blockKinds).toContain('try');
    expect(toolbarKinds).not.toContain('try');
    expect(toolbarBlockKinds).toEqual([...toolbarKinds, 'call']);
    expect(toolbarBlockKinds).toHaveLength(9);
  });
});

describe('the Try block: catches as branches and the finally (R-BLK-16)', () => {
  const tryOf = (engine: ReturnType<typeof testEngine>): Try => {
    const block = engine.session.index().blocks.get('t1')?.block;
    if (block?.kind !== 'try') {
      throw new Error('not a try');
    }
    return block;
  };
  const labelOf = (id: string) => ({ kind: 'branchLabel', branch: id }) as const;

  it('T-2867 · R-BLK-16: o and O on a catch insert a catch after or before it and open its label', () => {
    const engine = testEngine(sample(false));
    engine.select(labelOf('c1'));
    engine.keys('o');
    let catches = tryOf(engine).catches;
    expect(catches.map((c) => c.id)).toEqual(['c1', catches[1]?.id, 'c2']);
    expect(catches[1]?.label).toBe('');
    expect(engine.session.state.selection).toEqual(labelOf(catches[1]?.id ?? ''));
    expect(engine.session.state.editing?.field).toEqual(labelOf(catches[1]?.id ?? ''));
    engine.session.commitEditing('');
    engine.select(labelOf('c1'));
    engine.keys('O');
    catches = tryOf(engine).catches;
    expect(catches.map((c) => c.id)[1]).toBe('c1');
    expect(catches).toHaveLength(4);
  });

  it('T-2876 · R-BLK-16: on a catch the branch insert commands say catch below and above', () => {
    const engine = testEngine(
      contentOf([
        tryBlock(false),
        caseBlock('k', [arm('r1', '1', [proc('p1')])], branch('r2', [proc('p2')])),
      ]),
    );
    const title = (id: string): unknown => {
      const found = engine.registry.list().find((s) => s.id === id);
      return typeof found?.title === 'function'
        ? found.title(engine.registry.context())
        : found?.title;
    };
    engine.select(labelOf('c1'));
    expect([title('branch.insert'), title('branch.insertBefore')]).toEqual([
      'command.branch.insert.try',
      'command.branch.insertBefore.try',
    ]);
    engine.select(labelOf('r1'));
    expect([title('branch.insert'), title('branch.insertBefore')]).toEqual([
      'command.branch.insert',
      'command.branch.insertBefore',
    ]);
  });

  it('T-2868 · R-BLK-16: o on the finally inserts a catch after the last catch and says it went above the finally; O says nothing', () => {
    const engine = testEngine(sample(true));
    engine.select(labelOf('f1'));
    engine.keys('o');
    const block = tryOf(engine);
    expect(block.catches).toHaveLength(3);
    expect(block.finally?.id).toBe('f1');
    expect(engine.session.chrome().notice?.message).toBe('notice.defaultStaysLast.try');
    const other = testEngine(sample(true));
    other.select(labelOf('f1'));
    other.keys('O');
    expect(tryOf(other).catches).toHaveLength(3);
    expect(other.session.chrome().notice).toBeNull();
  });

  it('T-2877 · R-BLK-16: up and down move a catch among the catches, like left and right', () => {
    const engine = testEngine(contentOf([tryBlock(true), proc('z9')]));
    const notice = (): unknown => engine.session.chrome().notice?.message;
    engine.select(labelOf('c1'));
    engine.keys('Alt+ArrowDown');
    expect(tryOf(engine).catches.map((c) => c.id)).toEqual(['c2', 'c1']);
    expect(engine.session.state.selection).toEqual(labelOf('c1'));
    engine.run('edit.move.down');
    expect(tryOf(engine).catches.map((c) => c.id)).toEqual(['c2', 'c1']);
    expect(tryOf(engine).finally?.id).toBe('f1');
    expect(notice()).toBe('reason.atRightmost.try');
    engine.keys('Alt+k');
    expect(tryOf(engine).catches.map((c) => c.id)).toEqual(['c1', 'c2']);
    engine.run('edit.move.up');
    expect(tryOf(engine).catches.map((c) => c.id)).toEqual(['c1', 'c2']);
    expect(notice()).toBe('reason.atLeftmost.try');
    expect(engine.session.state.undo).toHaveLength(2);
  });

  it('T-2878 · R-BLK-16: the finally does not move up, down or sideways, and says why', () => {
    const engine = testEngine(sample(true));
    const notice = (): unknown => engine.session.chrome().notice?.message;
    const when = (id: string): unknown =>
      engine.registry
        .list()
        .find((spec) => spec.id === id)
        ?.when(engine.registry.context());
    engine.select(labelOf('f1'));
    expect(when('edit.move.up')).toBe('reason.defaultBranchFixed.try');
    expect(when('edit.move.down')).toBe('reason.defaultBranchFixed.try');
    for (const id of ['edit.move.up', 'edit.move.down', 'edit.move.left', 'edit.move.right']) {
      engine.run(id);
      expect(tryOf(engine).finally?.id).toBe('f1');
      expect(notice()).toBe('reason.defaultBranchFixed.try');
    }
    expect(tryOf(engine).catches.map((c) => c.id)).toEqual(['c1', 'c2']);
    expect(engine.session.state.undo).toHaveLength(0);
  });

  it('T-3561 · BUG-33: what cannot move sideways is disabled: the finally, the default, and a block in them', () => {
    const when = (engine: ReturnType<typeof testEngine>, id: string): unknown =>
      engine.registry
        .list()
        .find((spec) => spec.id === id)
        ?.when(engine.registry.context());
    const engine = testEngine(
      contentOf([
        tryBlock(true),
        caseBlock('k', [arm('r1', '1', [proc('q1')])], branch('r2', [proc('q2')])),
      ]),
    );
    for (const id of ['edit.move.left', 'edit.move.right']) {
      engine.select(labelOf('f1'));
      expect(when(engine, id)).toBe('reason.defaultBranchFixed.try');
      selectOnly(engine, 'p4');
      expect(when(engine, id)).toBe('reason.defaultBranchFixed.try');
      engine.select(labelOf('r2'));
      expect(when(engine, id)).toBe('reason.defaultBranchFixed');
      selectOnly(engine, 'q2');
      expect(when(engine, id)).toBe('reason.defaultBranchFixed');
      engine.select(labelOf('r1'));
      expect(when(engine, id)).toBe(true);
      engine.select(labelOf('c1'));
      expect(when(engine, id)).toBe(true);
    }
  });

  it('T-3560 · R-BLK-16: Right on the band of a catch or the finally stays without a word', () => {
    const engine = testEngine(sample(true));
    for (const id of ['c1', 'c2', 'f1']) {
      engine.select(labelOf(id));
      engine.keys('ArrowRight');
      expect(engine.session.state.selection).toEqual(labelOf(id));
      expect(engine.session.chrome().notice).toBeNull();
    }
  });

  it('T-2879 · R-BLK-16: left and right at the ends of the catches say first and last catch', () => {
    const engine = testEngine(sample(false));
    const notice = (): unknown => engine.session.chrome().notice?.message;
    engine.select(labelOf('c1'));
    engine.run('edit.move.left');
    expect(notice()).toBe('reason.atLeftmost.try');
    engine.select(labelOf('c2'));
    engine.run('edit.move.right');
    expect(notice()).toBe('reason.atRightmost.try');
    expect(tryOf(engine).catches.map((c) => c.id)).toEqual(['c1', 'c2']);
  });

  it('T-2880 · R-BLK-16: up and down on a Case label are still refused, and move blocks in a catch', () => {
    const engine = testEngine(
      contentOf([
        {
          ...tryBlock(false),
          catches: [caught('c1', 'e', ['p2', 'p5']), caught('c2', '', ['p3'])],
        },
        caseBlock('k', [arm('r1', '1', [proc('q1')])], branch('r2', [proc('q2')])),
      ]),
    );
    engine.select(labelOf('r1'));
    engine.run('edit.move.down');
    expect(engine.session.chrome().notice?.message).toBe('reason.branchMovesSideways');
    selectOnly(engine, 'p2');
    engine.run('edit.move.down');
    const block = tryOf(engine);
    expect(block.catches[0]?.body.blocks.map((b) => b.id)).toEqual(['p5', 'p2']);
    expect(block.catches.map((c) => c.id)).toEqual(['c1', 'c2']);
  });

  it('T-2869 · R-BLK-16: deleting the only catch is refused with a notice; with two it works', () => {
    const engine = testEngine(sample(false));
    engine.select(labelOf('c2'));
    engine.keys('x');
    expect(tryOf(engine).catches.map((c) => c.id)).toEqual(['c1']);
    expect(engine.session.state.selection).toEqual(labelOf('c1'));
    engine.keys('x');
    expect(tryOf(engine).catches.map((c) => c.id)).toEqual(['c1']);
    expect(engine.session.chrome().notice?.message).toBe('reason.tooFewBranches.try');
  });

  it('T-2870 · R-BLK-16: deleting the selected finally removes it and selects the last catch', () => {
    const engine = testEngine(sample(true));
    engine.select(labelOf('f1'));
    engine.keys('x');
    expect(tryOf(engine).finally).toBeNull();
    expect(engine.session.state.selection).toEqual(labelOf('c2'));
  });

  it('T-2871 · R-BLK-16: "finally 더하기" adds an empty finally and selects its empty block', () => {
    const engine = testEngine(sample(false));
    selectOnly(engine, 't1');
    engine.run('branch.addFinally');
    const block = tryOf(engine);
    expect(block.finally?.body.blocks).toHaveLength(1);
    const empty = block.finally?.body.blocks[0];
    expect(empty).toMatchObject({ kind: 'process', text: '' });
    expect(engine.session.state.selection).toMatchObject({ kind: 'blocks', focus: empty?.id });
    expect(engine.session.state.undo).toHaveLength(1);
  });

  it('T-2872 · R-BLK-16: "finally 더하기" applies from a catch label or a block inside, and not when there is a finally', () => {
    const when = (engine: ReturnType<typeof testEngine>) =>
      engine.registry
        .list()
        .find((spec) => spec.id === 'branch.addFinally')
        ?.when(engine.registry.context());
    const engine = testEngine(sample(false));
    engine.select(labelOf('c1'));
    expect(when(engine)).toBe(true);
    selectOnly(engine, 'p3');
    expect(when(engine)).toBe(true);
    selectOnly(engine, 'a0');
    expect(when(engine)).toBe('reason.notTry');
    const withFinally = testEngine(sample(true));
    withFinally.select(labelOf('c1'));
    expect(when(withFinally)).toBe('reason.hasFinally');
  });
});
