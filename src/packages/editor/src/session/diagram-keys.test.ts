// The width and the place of a diagram without a pointer (UX UM2, study M121).
import type { Content, LayoutResult } from '@ariadne-nsd/core';
import { describe, expect, it } from 'vitest';

import type { TestEngine } from '../engine-test-support';
import { contentOf, proc, testEngine } from '../engine-test-support';
import { selectBlock, selectRange } from '../state/selection';

const boxOf = (layout: LayoutResult, id: string) => {
  const box = layout.diagrams.find((each) => each.id === id)?.box;
  if (box === undefined) throw new Error(`no ${id}`);
  return box;
};
const drawn = (engine: TestEngine, id = 'd1') => boxOf(engine.session.state.layout, id);
const notice = (engine: TestEngine): unknown => engine.session.chrome().notice?.message;
const undoSteps = (engine: TestEngine): number => engine.session.state.undo.length;
const select = (engine: TestEngine, id: string): void => {
  engine.select(selectBlock(engine.session.index(), id));
};

const LONG = 'a text that is long enough to be made narrower than it is';

/** Two diagrams: d1 without a header holds a and b, d2 is a Method holding z. */
const two = (): Content => {
  const content = contentOf([proc('a', LONG), proc('b')], [proc('z')]);
  return {
    ...content,
    diagrams: content.diagrams.map((diagram, i) => ({
      ...diagram,
      head: i === 0 ? null : { kind: 'method' as const, text: 'other' },
    })),
  };
};

describe('the width by key (UX UM2)', () => {
  it('T-3571 · R-NFR-05: < and > set the width 8 px at a time from anything in the diagram', () => {
    const engine = testEngine(two());
    const natural = Math.round(drawn(engine).width);
    select(engine, 'a');
    engine.keys('<');
    expect(engine.content().diagrams[0]?.width).toBe(natural - 8);
    expect(drawn(engine).width).toBe(natural - 8);
    expect(undoSteps(engine)).toBe(1);
    engine.keys('>', '>');
    expect(engine.content().diagrams[0]?.width).toBe(natural + 8);
    expect(engine.content().diagrams[1]?.width).toBeUndefined();
    engine.session.history('undo');
    expect(engine.content().diagrams[0]?.width).toBe(natural);

    engine.select({ kind: 'head', diagram: 'd2' });
    engine.keys('>');
    expect(engine.content().diagrams[1]?.width).toBeDefined();
  });

  it('T-3572 · R-NFR-05: < stops at the narrowest width and says so', () => {
    const engine = testEngine(two());
    const smallest = engine.session.smallestDiagramWidth('d1') ?? 0;
    engine.session.commitDiagramWidth('d1', smallest + 3);
    select(engine, 'a');
    engine.keys('<');
    expect(engine.content().diagrams[0]?.width).toBe(smallest);
    const steps = undoSteps(engine);
    engine.keys('<');
    expect(notice(engine)).toBe('reason.narrowestWidth');
    expect(undoSteps(engine)).toBe(steps);

    engine.select(null);
    engine.keys('>');
    expect(notice(engine)).toBe('reason.nothingSelected');
  });
});

describe('the first place by hand (UX UM2)', () => {
  it('T-3573 · R-NFR-05: Manual Layout keeps every diagram where it is drawn, in one undo step', () => {
    const engine = testEngine(two());
    const before = ['d1', 'd2'].map((id) => drawn(engine, id));
    engine.run('diagram.manualArrange');
    expect(engine.content().diagrams.every((each) => each.position !== undefined)).toBe(true);
    ['d1', 'd2'].forEach((id, i) => {
      expect(drawn(engine, id).x).toBeCloseTo(before[i]?.x ?? 0, 0);
      expect(drawn(engine, id).y).toBeCloseTo(before[i]?.y ?? 0, 0);
    });
    expect(undoSteps(engine)).toBe(1);
    // It is arranged by hand already.
    engine.run('diagram.manualArrange');
    expect(notice(engine)).toBe('reason.manualArrange');
    expect(undoSteps(engine)).toBe(1);
    // The way back.
    engine.run('diagram.autoArrange');
    expect(engine.content().diagrams.some((each) => each.position !== undefined)).toBe(false);
  });

  it('T-3574 · R-NFR-05: Alt+arrows on the whole body move a diagram without a header, when arranged by hand', () => {
    const engine = testEngine(two());
    engine.select(selectRange(engine.session.index(), 'a', 'b'));
    // Arranged automatically, it is the blocks that move, and there is nowhere to go.
    const start = drawn(engine);
    engine.keys('Alt+ArrowDown');
    expect(drawn(engine)).toEqual(start);

    engine.run('diagram.manualArrange');
    // Measured from the other diagram: the drawing as a whole keeps to its margin.
    const offset = () => ({
      x: drawn(engine).x - drawn(engine, 'd2').x,
      y: drawn(engine).y - drawn(engine, 'd2').y,
    });
    const before = offset();
    engine.keys('Alt+ArrowDown');
    expect(offset()).toEqual({ x: before.x, y: before.y + 8 });
    engine.keys('Alt+ArrowLeft');
    expect(offset()).toEqual({ x: before.x - 8, y: before.y + 8 });
    expect(engine.content().diagrams[0]?.body.blocks.map((block) => block.id)).toEqual(['a', 'b']);

    // Part of the body: the block moves, not the diagram.
    select(engine, 'a');
    const held = drawn(engine);
    engine.keys('Alt+ArrowDown');
    expect(engine.content().diagrams[0]?.body.blocks.map((block) => block.id)).toEqual(['b', 'a']);
    expect(drawn(engine)).toMatchObject({ x: held.x, y: held.y });
  });

  it('T-3575 · R-NFR-05: the whole body of a diagram with a header is blocks, as before', () => {
    const engine = testEngine(two());
    engine.run('diagram.manualArrange');
    select(engine, 'z');
    const before = drawn(engine, 'd2');
    engine.keys('Alt+ArrowDown');
    expect(drawn(engine, 'd2')).toEqual(before);
  });
});
