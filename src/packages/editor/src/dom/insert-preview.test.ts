// Where an icon of the context menu marks its place on the diagram (UX CM2): the same place the
// command puts the block at.
import type { Box, Id } from '@ariadne-nsd/core';
import { describe, expect, it } from 'vitest';

import type { InsertPreview } from '../contracts';
import type { DropMark } from '../input/drop';
import type { TestEngine } from '../engine-test-support';
import { contentOf, empty, proc, testEngine, whileBlock } from '../engine-test-support';
import type { Selection } from '../state/selection';
import { selectBlock } from '../state/selection';
import { rulesEngine, id } from '../rules/rules-fixture';
import { previewMark } from './insert-preview';

function markOf(
  engine: TestEngine,
  selection: Selection | null,
  preview: InsertPreview,
): DropMark | null {
  engine.select(selection);
  const { session } = engine;
  return previewMark(
    session.state.layout,
    session.index(),
    session.tree(),
    session.state.selection,
    preview,
  );
}

const boxOf = (engine: TestEngine, block: Id): Box => {
  const box = engine.session.state.layout.boxes.get(block);
  if (box === undefined) throw new Error(`no box: ${block}`);
  return box;
};

const engineOf = (): TestEngine =>
  testEngine(contentOf([proc('b1'), whileBlock('b2', [proc('b3'), empty('b4')])]));
const on = (engine: TestEngine, block: Id): Selection => selectBlock(engine.session.index(), block);

describe('previewMark (UX CM2)', () => {
  it('T-3177 · UX CM2: a line under the selection to insert below, over it to insert above', () => {
    const engine = engineOf();
    const box = boxOf(engine, 'b1');
    const line = { kind: 'line', x: box.x, width: box.width };
    expect(markOf(engine, on(engine, 'b1'), { kind: 'if', mode: 'below' })).toEqual({
      ...line,
      y: box.y + box.height,
    });
    expect(markOf(engine, on(engine, 'b1'), { kind: 'if', mode: 'above' })).toEqual({
      ...line,
      y: box.y,
    });
  });

  it('T-3178 · UX CM2: an outline round what is wrapped', () => {
    const engine = engineOf();
    expect(markOf(engine, on(engine, 'b2'), { kind: 'if', mode: 'wrap' })).toMatchObject({
      kind: 'outline',
      box: { width: boxOf(engine, 'b2').width },
    });
  });

  it('T-3179 · UX CM2 · UX KP2: a control block fills an empty block; a process block goes beside it', () => {
    const engine = engineOf();
    const kindOf = (kind: 'if' | 'process'): string | undefined =>
      markOf(engine, on(engine, 'b4'), { kind, mode: 'below' })?.kind;
    expect(kindOf('if')).toBe('outline');
    expect(kindOf('process')).toBe('line');
  });

  it('T-3180 · UX CM2: on a header, a line over the first block of the body', () => {
    const engine = rulesEngine();
    const first = boxOf(engine, id('a'));
    expect(
      markOf(engine, { kind: 'head', diagram: 'd1' }, { kind: 'process', mode: 'below' }),
    ).toEqual({ kind: 'line', x: first.x, y: first.y, width: first.width });
  });

  it('T-3209 · UX CM2 · UX HD1: on a header, the line is before a fold region that starts the body', () => {
    const content = contentOf([proc('b1'), proc('b2')]);
    const [diagram] = content.diagrams;
    if (diagram === undefined) throw new Error('no diagram');
    const folds = [{ id: 'f', name: 'part', first: 'b1', last: 'b1' }];
    const engine = testEngine({
      ...content,
      diagrams: [
        { ...diagram, head: { kind: 'method', text: 'm' }, body: { ...diagram.body, folds } },
      ],
    });
    const mark = markOf(
      engine,
      { kind: 'head', diagram: diagram.id },
      { kind: 'if', mode: 'below' },
    );
    const body = engine.session.state.layout.diagrams[0]?.body;
    expect(mark).toEqual({ kind: 'line', x: body?.x, y: body?.y, width: body?.width });
    expect(boxOf(engine, 'b1').y).toBeGreaterThan(body?.y ?? Infinity);
  });

  it('T-3181 · UX CM2: the empty default cell is outlined; nothing is marked with nothing selected', () => {
    const engine = rulesEngine();
    const cell: Selection = { kind: 'missingDefault', block: id('k') };
    expect(markOf(engine, cell, { kind: 'if', mode: 'below' })?.kind).toBe('outline');
    expect(markOf(engine, null, { kind: 'if', mode: 'below' })).toBeNull();
  });
});
