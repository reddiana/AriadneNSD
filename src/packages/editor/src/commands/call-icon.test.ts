// The toolbar's call block icon (R-BLK-07): its place in the toolbar, and what dropping it does.
// A dropped call asks which Method to call where it was let go, then goes in as an inserted one.
import type { Block } from '@ariadne-nsd/core';
import { layout } from '@ariadne-nsd/core';
import { describe, expect, it } from 'vitest';

import { dropLabelKey } from '../dom/canvas-drag';
import type { TestEngine } from '../engine-test-support';
import { contentOf, proc, testEngine } from '../engine-test-support';
import { containerTreeOf } from '../model/container-tree';
import { indexDoc } from '../model/doc-index';
import { findDrop } from '../input/drop';
import type { DragSource } from '../input/drop';
import { viewCommands } from '../ui/command-view';
import { blockIconCommand, toolbarBlockKinds } from '../ui/command-ids';
import { runDrop } from './drop-command';

// d1: p1, p2; d2: Method "m(x)" { p3 }
const sample = () => {
  const base = contentOf([proc('p1'), proc('p2')], [proc('p3')]);
  const [d1, d2] = base.diagrams;
  if (d1 === undefined || d2 === undefined) {
    throw new Error('no diagrams');
  }
  return { ...base, diagrams: [d1, { ...d2, head: { kind: 'method' as const, text: 'm(x)' } }] };
};

const bodyOf = (engine: TestEngine, diagram = 'd1'): ReadonlyArray<Block> =>
  engine.content().diagrams.find((d) => d.id === diagram)?.body.blocks ?? [];

const dropAfter = (to: string) =>
  ({
    kind: 'put',
    source: { kind: 'newCall' },
    spot: { kind: 'place', place: { to, side: 'after', inside: null, besideEmpty: false } },
  }) as const;

describe('the call block icon of the toolbar', () => {
  it('T-2620: the icon is the last of the block icons, and clicking runs the insert commands, Ctrl+click too', () => {
    const engine = testEngine(sample());
    const icons = viewCommands(engine.registry, String)
      .filter((view) => view.toolbar?.icon.startsWith('block.') === true)
      .sort((a, b) => (a.toolbar?.order ?? 0) - (b.toolbar?.order ?? 0));
    expect(icons.at(-1)).toMatchObject({ id: 'block.insert.call' });
    expect(icons.at(-1)?.toolbar?.icon).toBe('block.call');
    expect(icons.at(-2)?.toolbar?.icon).toBe('block.parallel');
    expect(toolbarBlockKinds.at(-1)).toBe('call');
    const none = { shiftKey: false, ctrlKey: false, metaKey: false };
    expect(blockIconCommand('call', none)).toBe('block.insert.call');
    expect(blockIconCommand('call', { ...none, shiftKey: true })).toBe('block.insertBefore.call');
    expect(blockIconCommand('call', { ...none, ctrlKey: true })).toBe('block.insert.call');
  });

  it('T-2621: dropping between blocks asks for the Method there, and the choice goes in as a call, in one undo step', async () => {
    const engine = testEngine(sample());
    runDrop(engine.session, dropAfter('p1'));
    const picker = engine.picker();
    expect(picker?.items.map((item) => item.title)).toEqual([
      'm(x)',
      'picker.newMethod',
      'picker.namedCall',
    ]);
    expect(bodyOf(engine).map((b) => b.id)).toEqual(['p1', 'p2']);
    picker?.choose(0);
    await engine.settle();
    const blocks = bodyOf(engine);
    expect(blocks.map((b) => b.kind)).toEqual(['process', 'call', 'process']);
    expect(blocks[1]).toMatchObject({ kind: 'call', target: { kind: 'local', diagram: 'd2' } });
    expect(engine.session.state.editing?.field).toMatchObject({ kind: 'call' });
    expect(engine.session.state.undo).toHaveLength(1);
  });

  it('T-2641: with nothing selected, the open list leaves nothing selected (the drop acts at the pointer)', () => {
    const engine = testEngine(sample());
    expect(engine.session.state.selection).toBeNull();
    runDrop(engine.session, dropAfter('p1'));
    expect(engine.picker()).not.toBeNull();
    expect(engine.session.state.selection).toBeNull();
  });

  it('T-2642: the list opens where the pointer let go, on a place and on the empty space', () => {
    const engine = testEngine(sample());
    runDrop(engine.session, { ...dropAfter('p1'), at: { x: 120, y: 80 } });
    expect(engine.picker()?.at).toEqual({ x: 120, y: 80 });
    engine.picker()?.choose(null);
    runDrop(engine.session, { kind: 'newMethodCall', at: { x: 300, y: 40 } });
    expect(engine.picker()?.at).toEqual({ x: 300, y: 40 });
  });

  it('T-2622: Esc on the list puts nothing in and leaves nothing to undo', async () => {
    const engine = testEngine(sample());
    const before = engine.content();
    runDrop(engine.session, dropAfter('p1'));
    engine.picker()?.choose(null);
    await engine.settle();
    expect(engine.content()).toBe(before);
    expect(engine.session.state.undo).toHaveLength(0);
  });

  it('T-2623: the list has the new Method and the written name, as when the key inserts a call', async () => {
    const engine = testEngine(sample());
    runDrop(engine.session, dropAfter('p2'));
    engine.picker()?.choose(1);
    await engine.settle();
    expect(engine.content().diagrams).toHaveLength(3);
    expect(bodyOf(engine).at(-1)).toMatchObject({ kind: 'call' });
    runDrop(engine.session, dropAfter('p1'));
    const picker = engine.picker();
    if (picker === null) {
      throw new Error('no list');
    }
    picker.choose(picker.items.length - 1);
    await engine.settle();
    expect(bodyOf(engine)[1]).toMatchObject({ kind: 'call', target: { kind: 'named', name: '' } });
    expect(engine.session.state.editing?.field).toMatchObject({ kind: 'call', part: 'name' });
  });

  it('T-2624: dropping on an empty block takes its place', async () => {
    const engine = testEngine(contentOf([proc('p1', '')], [proc('p3')]));
    runDrop(engine.session, dropAfter('p1'));
    engine.picker()?.choose(0);
    await engine.settle();
    expect(bodyOf(engine).map((b) => b.kind)).toEqual(['call']);
  });

  it('T-2625: let go on the empty space, the call goes into a new Method of its own', async () => {
    const engine = testEngine(sample());
    runDrop(engine.session, { kind: 'newMethodCall' });
    engine.picker()?.choose(0);
    await engine.settle();
    expect(engine.content().diagrams).toHaveLength(3);
    const made = engine.content().diagrams.at(-1);
    expect(made?.head?.kind).toBe('method');
    expect(made?.body.blocks).toMatchObject([
      { kind: 'call', target: { kind: 'local', diagram: 'd2' } },
    ]);
    expect(engine.session.state.undo).toHaveLength(1);
  });

  it('T-3563 · BUG-31: closing the name of that new Method selects the call block in it', async () => {
    // An existing Method, a new one, and a written name.
    for (const choice of [0, 1, 2]) {
      const engine = testEngine(sample());
      runDrop(engine.session, { kind: 'newMethodCall' });
      engine.picker()?.choose(choice);
      await engine.settle();
      expect(engine.session.state.editing?.field.kind).toBe('head');
      engine.session.commitEditing('outer');
      const made = engine.content().diagrams.find((d) => d.head?.text === 'outer');
      const block = made?.body.blocks[0];
      expect(block?.kind).toBe('call');
      expect(engine.session.state.selection).toMatchObject({
        kind: 'blocks',
        anchor: block?.id,
        focus: block?.id,
      });
      expect(engine.session.state.undo).toHaveLength(1);
    }
  });

  it('T-2626: Esc on the list after a drop on the empty space makes no Method', async () => {
    const engine = testEngine(sample());
    const before = engine.content();
    runDrop(engine.session, { kind: 'newMethodCall' });
    engine.picker()?.choose(null);
    await engine.settle();
    expect(engine.content()).toBe(before);
  });

  it('T-2627: the drop place is found as for a process block, and the label beside the cursor is the same kind of text', () => {
    const content = sample();
    const doc = {
      content,
      view: { folded: [], opened: [], bands: true, resultSymbol: '←' as const },
    };
    const result = layout(doc);
    const index = indexDoc(content);
    const tree = containerTreeOf(doc);
    const source: DragSource = { kind: 'newCall' };
    const process: DragSource = { kind: 'new', blockKind: 'process' };
    const box = result.boxes.get('p1');
    if (box === undefined) {
      throw new Error('no p1');
    }
    const point = { x: box.x + box.width / 2, y: box.y + box.height - 1 };
    const found = findDrop(result, index, point, source, null, tree);
    const same = findDrop(result, index, point, process, null, tree);
    expect(found?.action).toEqual({
      kind: 'put',
      source,
      spot: { kind: 'place', place: { to: 'p1', side: 'after', inside: null, besideEmpty: false } },
    });
    expect(same?.action).toMatchObject({ spot: { place: { to: 'p1', side: 'after' } } });
    expect(found?.mark).toEqual(same?.mark);
    expect(found?.wraps).toBeNull();
    expect(dropLabelKey(found)).toBeNull();
    const diagram = result.diagrams.at(-1)?.box;
    if (diagram === undefined) {
      throw new Error('no diagram');
    }
    const far = { x: diagram.x + 10, y: diagram.y + diagram.height + 1000 };
    expect(findDrop(result, index, far, source, null, tree)?.action).toEqual({
      kind: 'newMethodCall',
    });
    expect(dropLabelKey(findDrop(result, index, far, source, null, tree))).toBe('drag.newMethod');
  });
});
