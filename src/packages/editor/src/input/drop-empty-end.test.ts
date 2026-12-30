// The end of a diagram body when its last block is an empty one, and how high the band under a
// diagram is (BUG-24, M99): the empty block stays and the drop goes after it, unless the body is
// just that empty block; the band is the paper margin, or the upper half of the gap to a diagram
// below.
import type { Block, Doc } from '@ariadne-nsd/core';
import { geometry, layout } from '@ariadne-nsd/core';
import { describe, expect, it } from 'vitest';

import { runDrop } from '../commands/drop-command';
import { contentOf, empty, proc, testEngine } from '../engine-test-support';
import { containerTreeOf } from '../model/container-tree';
import { indexDoc } from '../model/doc-index';
import { selectBlock } from '../state/selection';
import type { DragSource } from './drop';
import { betweenBand, bodyEndBand, endBandOf, findDrop } from './drop';
import { insertDrop, placeAt } from './drop-test-support';

const docOf = (...bodies: ReadonlyArray<ReadonlyArray<Block>>): Doc => ({
  content: contentOf(...bodies),
  view: { folded: [], opened: [], bands: true, comments: true, resultSymbol: '←' },
});
const newProcess: DragSource = { kind: 'new', blockKind: 'process' };
const newIf: DragSource = { kind: 'new', blockKind: 'if' };

function placesOf(doc: Doc, id = 'd1') {
  const result = layout(doc);
  const index = indexDoc(doc.content);
  const diagram = result.diagrams.find((d) => d.id === id);
  if (diagram === undefined) {
    throw new Error(`no ${id}`);
  }
  const { body } = diagram;
  const bottom = body.y + body.height;
  const drop = (y: number, source: DragSource) =>
    findDrop(result, index, { x: body.x + 10, y }, source, null, containerTreeOf(doc));
  return { result, diagram, body, bottom, drop };
}

const bodyOf = (engine: ReturnType<typeof testEngine>): ReadonlyArray<Block> =>
  engine.content().diagrams[0]?.body.blocks ?? [];

describe('the end of a body whose last block is empty (BUG-24, M99 Q1)', () => {
  it('T-2479: under a diagram ending in an empty block the drop goes after it with a line, and the empty block stays', () => {
    const doc = docOf([proc('p0'), empty('e1')]);
    const { body, bottom, drop } = placesOf(doc);
    for (const kind of ['process', 'if'] as const) {
      const made = drop(bottom + 6, { kind: 'new', blockKind: kind });
      expect(made?.action).toEqual(insertDrop(kind, placeAt('e1', 'after', null, true)));
      expect(made?.mark).toEqual({ kind: 'line', x: body.x, y: bottom, width: body.width });
    }
    const engine = testEngine(doc.content);
    const made = drop(bottom + 6, newIf);
    if (made !== null) {
      runDrop(engine.session, made.action);
    }
    const blocks = bodyOf(engine);
    expect(blocks.map((b) => b.kind)).toEqual(['process', 'process', 'if']);
    expect(blocks[1]?.id).toBe('e1');
  });

  it('T-2480: on the empty block itself, and under a body that is only an empty block, the drop still takes its place', () => {
    const ending = placesOf(docOf([proc('p0'), empty('e1')]));
    const box = ending.result.boxes.get('e1');
    const onIt = ending.drop(ending.bottom - 4, newIf);
    expect(onIt?.action).toEqual(insertDrop('if', placeAt('e1', 'after')));
    expect(onIt?.mark).toEqual({ kind: 'outline', box });

    const blank = placesOf(docOf([empty('e1')]));
    const under = blank.drop(blank.bottom + 6, newIf);
    expect(under?.action).toEqual(insertDrop('if', placeAt('e1', 'after')));
    expect(under?.mark).toEqual({ kind: 'outline', box: blank.result.boxes.get('e1') });
  });

  it('T-2481: with nothing selected, a new control block and pasted blocks go after an empty last block (UX PS1)', async () => {
    const engine = testEngine(contentOf([proc('p0'), empty('e1')]));
    engine.select(null);
    engine.run('block.insert.if');
    expect(bodyOf(engine).map((b) => b.kind)).toEqual(['process', 'process', 'if']);
    expect(bodyOf(engine)[1]?.id).toBe('e1');

    const only = testEngine(contentOf([empty('e1')]));
    only.select(null);
    only.run('block.insert.if');
    expect(bodyOf(only).map((b) => b.kind)).toEqual(['if']);

    const pasting = testEngine(contentOf([proc('p0'), empty('e1')]));
    pasting.select(selectBlock(pasting.session.index(), 'p0'));
    pasting.run('edit.copy');
    await pasting.settle();
    pasting.select(null);
    pasting.run('edit.paste');
    await pasting.settle();
    expect(bodyOf(pasting).map((b) => (b.kind === 'process' ? b.text : b.kind))).toEqual([
      'p0',
      '',
      'p0',
    ]);
  });
});

/** `contentOf` with a header on the first diagram. */
const headed = (...body: ReadonlyArray<Block>) => {
  const content = contentOf(body);
  const [d1] = content.diagrams;
  if (d1 === undefined) {
    throw new Error('no diagram');
  }
  return {
    ...content,
    diagrams: [{ ...d1, head: { kind: 'event', text: 'start' } } as typeof d1],
  };
};
const kindsOf = (engine: ReturnType<typeof testEngine>) =>
  bodyOf(engine).map((b) => (b.kind === 'process' ? `p:${b.text}` : b.kind));

describe('the start of a body whose first block is empty (M101 C3)', () => {
  it('T-2490: below the header the empty first block stays and the drop goes before it, unless it is alone', () => {
    const doc: Doc = {
      content: headed(empty('e1'), proc('p1')),
      view: { folded: [], opened: [], bands: true, comments: true, resultSymbol: '←' },
    };
    const result = layout(doc);
    const diagram = result.diagrams.find((d) => d.id === 'd1');
    const head = diagram?.head;
    if (diagram === undefined || head === undefined || head === null) {
      throw new Error('no header');
    }
    const at = (d: Doc, y: number, source: DragSource) =>
      findDrop(
        layout(d),
        indexDoc(d.content),
        { x: head.x + head.width / 2, y },
        source,
        null,
        containerTreeOf(d),
      );
    const y = head.y + head.height - betweenBand / 2;
    for (const kind of ['process', 'if'] as const) {
      const made = at(doc, y, { kind: 'new', blockKind: kind });
      expect(made?.action).toEqual(insertDrop(kind, placeAt('e1', 'before', null, true)));
      expect(made?.mark).toEqual({
        kind: 'line',
        x: diagram.body.x,
        y: diagram.body.y,
        width: diagram.body.width,
      });
    }
    // Alone, the empty block is what is filled.
    const alone: Doc = { ...doc, content: headed(empty('e1')) };
    expect(at(alone, y, newIf)?.action).toEqual(insertDrop('if', placeAt('e1', 'after')));
  });

  it('T-2491: the keys and the toolbar agree: a header selected, an insert or a paste goes before the empty first block', async () => {
    for (const run of ['block.insert.if', 'block.insert.process'] as const) {
      const engine = testEngine(headed(empty('e1'), proc('p1')));
      engine.select({ kind: 'head', diagram: 'd1' });
      engine.run(run);
      engine.session.commitEditing('new');
      const kinds = kindsOf(engine);
      expect(kinds, run).toHaveLength(3);
      expect(kinds.at(-1)).toBe('p:p1');
      expect(bodyOf(engine)[1]?.id, run).toBe('e1');
    }
    const only = testEngine(headed(empty('e1')));
    only.select({ kind: 'head', diagram: 'd1' });
    only.run('block.insert.if');
    expect(kindsOf(only)).toEqual(['if']);

    const pasting = testEngine(headed(empty('e1'), proc('p1')));
    pasting.select(selectBlock(pasting.session.index(), 'p1'));
    pasting.run('edit.copy');
    await pasting.settle();
    pasting.select({ kind: 'head', diagram: 'd1' });
    pasting.run('edit.paste');
    await pasting.settle();
    expect(kindsOf(pasting)).toEqual(['p:p1', 'p:', 'p:p1']);
  });
});

describe('the band under a diagram (BUG-24, M99 Q2)', () => {
  it('T-2482: under the lowest diagram of a column the band is the whole paper margin', () => {
    expect(bodyEndBand).toBe(geometry['space.paper']);
    const doc = docOf([proc('p0'), empty('e1')]);
    const { result, diagram, bottom, drop } = placesOf(doc);
    expect(endBandOf(result, diagram)).toBe(bodyEndBand);
    expect(result.height).toBe(bottom + bodyEndBand);
    expect(drop(bottom + bodyEndBand, newProcess)?.action).toEqual(
      insertDrop('process', placeAt('e1', 'after', null, true)),
    );
    // Past the band is the empty space: a new Method (M105).
    expect(drop(bottom + bodyEndBand + 1, newProcess)?.action).toEqual({
      kind: 'newMethod',
      blockKind: 'process',
    });
  });

  it('T-2483: between two diagrams the band is the upper half of the gap, and the lower half takes nothing', () => {
    const doc = docOf([proc('a1')], [proc('b1')]);
    const upper = placesOf(doc, 'd1');
    const lower = placesOf(doc, 'd2');
    const gap = lower.diagram.box.y - upper.bottom;
    expect(gap).toBe(geometry['space.diagram']);
    expect(endBandOf(upper.result, upper.diagram)).toBe(gap / 2);
    expect(upper.drop(upper.bottom + gap / 2, newProcess)?.action).toEqual(
      insertDrop('process', placeAt('a1', 'after')),
    );
    expect(upper.drop(upper.bottom + gap / 2 + 1, newProcess)).toBeNull();
    expect(endBandOf(lower.result, lower.diagram)).toBe(bodyEndBand);
  });
});
