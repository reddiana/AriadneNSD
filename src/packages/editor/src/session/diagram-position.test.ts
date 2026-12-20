// Moving diagrams (UX DG1, ADR-0066): the session previews the places without a command, commits
// one undo step, and the keyboard and the Auto Layout command.
import type { Content, LayoutResult } from '@ariadne-nsd/core';
import { describe, expect, it } from 'vitest';

import { contentOf, proc, testEngine } from '../engine-test-support';
import { placesAfterMove, drawnBoxes } from './diagram-places';

/** Two diagrams with headers: `d1` an Event, `d2` a Method. */
function two(): Content {
  const content = contentOf([proc('a')], [proc('b')]);
  return {
    ...content,
    diagrams: content.diagrams.map((d, i) => ({
      ...d,
      head: { kind: i === 0 ? 'event' : 'method', text: `n${String(i)}` },
    })),
  };
}

const boxOf = (layout: LayoutResult, id: string) => {
  const found = layout.diagrams.find((each) => each.id === id);
  if (found === undefined) throw new Error(`no ${id}`);
  return found.box;
};

describe('the place of a diagram (UX DG1)', () => {
  it('T-3163 · UX DG1: dragging previews the places and changes nothing in the document', () => {
    const engine = testEngine(two());
    const before = engine.session.state;
    const boxes = drawnBoxes(before.layout);
    engine.session.previewDiagramPositions(placesAfterMove(boxes, 'd1', { x: 300, y: 200 }));
    const after = engine.session.state;
    expect(boxOf(after.layout, 'd1').y).toBeGreaterThan(boxOf(before.layout, 'd1').y);
    expect(after.doc).toBe(before.doc);
    expect(after.undo).toHaveLength(0);
    expect(after.dirty).toBe(before.dirty);
  });

  it('T-3164 · UX DG1: letting go sets every place in one undo step, and undo gives the automatic arrangement back', () => {
    const engine = testEngine(two());
    const natural = engine.session.state.layout;
    const boxes = drawnBoxes(natural);
    const places = placesAfterMove(boxes, 'd1', { x: 300, y: 200 });
    engine.session.previewDiagramPositions(places);
    expect(engine.session.commitDiagramPositions(places)).toBe(true);
    const state = engine.session.state;
    expect(state.undo).toHaveLength(1);
    expect(state.doc.content.diagrams.every((d) => d.position !== undefined)).toBe(true);
    // The diagram that was not dragged stays where it was drawn (the shift keeps the smallest 0).
    const moved = boxOf(state.layout, 'd1');
    const other = boxOf(state.layout, 'd2');
    expect(other.x - moved.x).toBe(boxOf(natural, 'd2').x - 300 - boxOf(natural, 'd1').x);
    engine.session.history('undo');
    expect(engine.session.state.doc.content.diagrams.some((d) => d.position !== undefined)).toBe(
      false,
    );
  });

  it('T-3165 · UX DG1: cancelling, or letting go where it started, draws the document again with no step', () => {
    const engine = testEngine(two());
    const boxes = drawnBoxes(engine.session.state.layout);
    engine.session.previewDiagramPositions(placesAfterMove(boxes, 'd1', { x: 300, y: 200 }));
    engine.session.cancelDiagramPositions();
    expect(boxOf(engine.session.state.layout, 'd1').y).toBe(
      boxOf(engine.session.state.layout, 'd2').y,
    );
    expect(engine.session.state.undo).toHaveLength(0);
    engine.session.previewDiagramPositions(placesAfterMove(boxes, 'd1', { x: 300, y: 200 }));
    engine.session.commitDiagramPositions(new Map());
    expect(engine.session.state.undo).toHaveLength(0);
    expect(engine.session.state.doc.content.diagrams.every((d) => d.position === undefined)).toBe(
      true,
    );
  });

  it('T-3166 · UX DG1: a diagram put on another pushes it away, and the held one keeps its place', () => {
    const engine = testEngine(two());
    const boxes = drawnBoxes(engine.session.state.layout);
    const target = boxes.get('d2');
    if (target === undefined) throw new Error('no d2');
    const places = placesAfterMove(boxes, 'd1', { x: target.x, y: target.y });
    expect(places.get('d1')).toEqual({ x: target.x, y: target.y });
    expect(places.get('d2')).not.toEqual({ x: target.x, y: target.y });
  });

  it('T-3167 · UX DG1: Auto Layout takes the places away in one step, and is refused when automatic', () => {
    const engine = testEngine(two());
    engine.run('diagram.autoArrange');
    expect(engine.session.state.undo).toHaveLength(0);
    const boxes = drawnBoxes(engine.session.state.layout);
    const places = placesAfterMove(boxes, 'd1', { x: 300, y: 200 });
    engine.session.commitDiagramPositions(places);
    engine.run('diagram.autoArrange');
    expect(engine.session.state.doc.content.diagrams.some((d) => d.position !== undefined)).toBe(
      false,
    );
    expect(engine.session.state.undo).toHaveLength(2);
  });

  it('T-3168 · UX DG1: in a document arranged by hand Alt+arrows on a header move the diagram 8 px; otherwise they reorder', () => {
    const events = two();
    const auto = testEngine({
      ...events,
      diagrams: events.diagrams.map((d) => ({
        ...d,
        head: { kind: 'event' as const, text: d.id },
      })),
    });
    auto.select({ kind: 'head', diagram: 'd2' });
    auto.keys('Alt+k');
    expect(auto.content().diagrams.map((d) => d.id)).toEqual(['d2', 'd1']);
    expect(auto.content().diagrams.every((d) => d.position === undefined)).toBe(true);

    const engine = testEngine(two());
    engine.session.commitDiagramPositions(
      placesAfterMove(drawnBoxes(engine.session.state.layout), 'd1', { x: 0, y: 0 }),
    );
    const before = boxOf(engine.session.state.layout, 'd2');
    engine.select({ kind: 'head', diagram: 'd2' });
    engine.keys('Alt+ArrowDown');
    expect(engine.content().diagrams.map((d) => d.id)).toEqual(['d1', 'd2']);
    expect(boxOf(engine.session.state.layout, 'd2')).toMatchObject({
      x: before.x,
      y: before.y + 8,
    });
    engine.keys('Alt+l');
    expect(boxOf(engine.session.state.layout, 'd2').x).toBe(before.x + 8);
    engine.keys('Alt+h', 'Alt+h');
    expect(boxOf(engine.session.state.layout, 'd2').x).toBe(before.x - 8);
  });
});
