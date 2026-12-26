// @vitest-environment happy-dom
// The move grip left of a diagram's top edge (UX DG1) as DOM events: hover, drag, snap, Esc.
import type { Content } from '@ariadne-nsd/core';
import { afterEach, describe, expect, it } from 'vitest';

import { contentOf, proc, testEngine } from '../engine-test-support';
import { CanvasView } from './canvas-view';
import { moveHandleZone, snap } from './move-drag';
import { overlayContent } from './overlay';
import { indexDoc } from '../model/doc-index';

const views: CanvasView[] = [];

function make(content: Content) {
  const engine = testEngine(content);
  const host = document.createElement('div');
  document.body.append(host);
  const view = new CanvasView({
    host,
    session: engine.session,
    run: (id, args) => {
      engine.run(id, args);
    },
    locale: () => 'en',
    appearance: { scheme: 'light', uiFont: 'sans-serif' },
    contextMenu: () => undefined,
    isFocusOutlineKept: () => false,
  });
  views.push(view);
  view.canvas.getBoundingClientRect = () => new DOMRect(0, 0, 1000, 600);
  return { engine, view, canvas: view.canvas };
}

afterEach(() => {
  for (const view of views.splice(0)) {
    view.dispose();
  }
  document.body.innerHTML = '';
});

function pointer(
  target: EventTarget,
  type: string,
  clientX: number,
  clientY: number,
  altKey = false,
): void {
  target.dispatchEvent(
    new PointerEvent(type, {
      bubbles: true,
      cancelable: true,
      pointerId: 1,
      button: 0,
      clientX,
      clientY,
      altKey,
    }),
  );
}

function twoDiagrams(): Content {
  const content = contentOf([proc('a')], [proc('b')]);
  return {
    ...content,
    diagrams: content.diagrams.map((d, i) => ({
      ...d,
      head: { kind: i === 0 ? 'event' : 'method', text: `n${String(i)}` },
    })),
  };
}

function boxOf(made: ReturnType<typeof make>, id: string) {
  const box = made.engine.session.state.layout.diagrams.find((each) => each.id === id)?.box;
  if (box === undefined) throw new Error('no diagram');
  return box;
}

/** The middle of a diagram's grip (the stage is at the origin). */
function gripOf(made: ReturnType<typeof make>, id: string): { x: number; y: number } {
  const zone = moveHandleZone(boxOf(made, id));
  return { x: zone.x + zone.width / 2, y: zone.y + zone.height / 2 };
}

describe('the move grip (UX DG1)', () => {
  it('T-3169 · UX DG1: over the grip the cursor grabs; dragging moves the diagram and letting go is one undo step', () => {
    const made = make(twoDiagrams());
    const grip = gripOf(made, 'd1');
    const start = boxOf(made, 'd1');
    pointer(made.canvas, 'pointermove', grip.x, grip.y);
    expect(made.canvas.classList.contains('ans-on-move-handle')).toBe(true);
    pointer(made.canvas, 'pointerdown', grip.x, grip.y);
    pointer(made.canvas, 'pointermove', grip.x + 60, grip.y + 200, true);
    expect(boxOf(made, 'd1').y).toBeGreaterThan(boxOf(made, 'd2').y);
    expect(made.engine.session.state.undo).toHaveLength(0);
    pointer(made.canvas, 'pointerup', grip.x + 60, grip.y + 200, true);
    expect(made.engine.session.state.undo).toHaveLength(1);
    const diagrams = made.engine.content().diagrams;
    expect(diagrams.every((d) => d.position !== undefined)).toBe(true);
    expect(start.x).toBeLessThan(boxOf(made, 'd2').x);
    // Pressing the grip did not select anything.
    expect(made.engine.session.state.selection).toBeNull();
  });

  it('T-3170 · UX DG1: a release without movement commits nothing; Esc puts the diagram back', () => {
    const made = make(twoDiagrams());
    const grip = gripOf(made, 'd1');
    const start = boxOf(made, 'd1');
    pointer(made.canvas, 'pointerdown', grip.x, grip.y);
    pointer(made.canvas, 'pointerup', grip.x, grip.y);
    expect(made.engine.session.state.undo).toHaveLength(0);
    pointer(made.canvas, 'pointerdown', grip.x, grip.y);
    pointer(made.canvas, 'pointermove', grip.x + 80, grip.y + 300, true);
    made.canvas.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }),
    );
    expect(boxOf(made, 'd1')).toEqual(start);
    pointer(made.canvas, 'pointerup', grip.x + 80, grip.y + 300);
    expect(made.engine.session.state.undo).toHaveLength(0);
  });

  it('T-3171 · UX DG1: no grip to press in a view-only document', () => {
    const made = make(twoDiagrams());
    made.engine.session.setReadOnly(true);
    const grip = gripOf(made, 'd1');
    pointer(made.canvas, 'pointerdown', grip.x, grip.y);
    pointer(made.canvas, 'pointermove', grip.x + 80, grip.y + 300);
    pointer(made.canvas, 'pointerup', grip.x + 80, grip.y + 300);
    expect(made.engine.session.state.undo).toHaveLength(0);
    expect(made.engine.content().diagrams.every((d) => d.position === undefined)).toBe(true);
  });

  it('T-3172 · UX DG1: an edge within 6 px of the same edge of another diagram snaps to it, with a guide; Alt turns it off', () => {
    const boxes = new Map([
      ['a', { x: 0, y: 0, width: 100, height: 80 }],
      ['b', { x: 300, y: 200, width: 120, height: 60 }],
    ]);
    const snapped = snap(boxes, 'b', { x: 4, y: 3 }, 6);
    expect(snapped).toMatchObject({ x: 0, y: 0 });
    expect(snapped.guides).toHaveLength(2);
    const right = snap(boxes, 'b', { x: -23, y: 500 }, 6);
    expect(right.x).toBe(-20);
    expect(right.guides).toHaveLength(1);
    expect(snap(boxes, 'b', { x: 50, y: 500 }, 6)).toMatchObject({ x: 50, y: 500, guides: [] });

    const made = make(twoDiagrams());
    const grip = gripOf(made, 'd2');
    const top = boxOf(made, 'd1').y;
    // d2 is dragged to 3 px below d1's top edge: it snaps with no Alt, stays 3 px off with Alt.
    const gripStart = boxOf(made, 'd2').y;
    pointer(made.canvas, 'pointerdown', grip.x, grip.y);
    pointer(made.canvas, 'pointermove', grip.x, top + grip.y - gripStart + 3);
    expect(boxOf(made, 'd2').y).toBe(top);
    // The pointer has not moved; only Alt is down now.
    const aim = top + grip.y - gripStart + 3;
    pointer(made.canvas, 'pointermove', grip.x, aim, true);
    expect(boxOf(made, 'd2').y).toBe(top + 3);
    pointer(made.canvas, 'pointerup', grip.x, aim, true);
  });

  it('T-3173 · UX DG1: the overlay draws the six dots, and the guide lines', () => {
    const engine = testEngine(twoDiagrams());
    const state = engine.session.state;
    const base = {
      layout: state.layout,
      index: indexDoc(state.doc.content),
      selection: null,
      hover: null,
      drop: null,
      dragged: [],
      paper: '#fff',
    };
    expect(overlayContent(base)).not.toContain('<circle');
    const grip = overlayContent({ ...base, moveHandle: { diagram: 'd1', isActive: false } });
    expect(grip.match(/<circle/g)).toHaveLength(6);
    const guided = overlayContent({
      ...base,
      guides: [{ x1: 10, y1: 0, x2: 10, y2: 90 }],
    });
    expect(guided).toContain('<line');
  });
});
