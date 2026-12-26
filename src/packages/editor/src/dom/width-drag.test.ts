// @vitest-environment happy-dom
// The width handle on a diagram's right edge (UX LT3) as DOM events: hover, drag, Esc, double click.
import type { Content } from '@ariadne-nsd/core';
import { afterEach, describe, expect, it } from 'vitest';

import { contentOf, proc, testEngine } from '../engine-test-support';
import { CanvasView } from './canvas-view';
import { editColors, overlayContent } from './overlay';
import { indexDoc } from '../model/doc-index';

const LONG = 'a long text that wraps when its diagram is narrowed to a set width';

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

function pointer(target: EventTarget, type: string, clientX: number, clientY: number): void {
  target.dispatchEvent(
    new PointerEvent(type, {
      bubbles: true,
      cancelable: true,
      pointerId: 1,
      button: 0,
      clientX,
      clientY,
    }),
  );
}

/** The right edge of the first diagram and its middle height (the stage is at the origin). */
function edgeOf(made: ReturnType<typeof make>): { x: number; y: number; width: number } {
  const box = made.engine.session.state.layout.diagrams[0]?.box;
  if (box === undefined) throw new Error('no diagram');
  return { x: box.x + box.width, y: box.y + box.height / 2, width: box.width };
}

describe('the width handle (UX LT3)', () => {
  it('T-3125 · UX LT3: over the right edge the cursor resizes; dragging it narrows the diagram, and letting go is one undo step', () => {
    const made = make(contentOf([proc('a', LONG)]));
    const edge = edgeOf(made);
    pointer(made.canvas, 'pointermove', edge.x + 2, edge.y);
    expect(made.canvas.classList.contains('ans-on-width-handle')).toBe(true);
    pointer(made.canvas, 'pointerdown', edge.x + 2, edge.y);
    pointer(made.canvas, 'pointermove', edge.x - 100 + 2, edge.y);
    expect(edgeOf(made).width).toBe(edge.width - 100);
    expect(made.engine.session.state.undo).toHaveLength(0);
    pointer(made.canvas, 'pointerup', edge.x - 100 + 2, edge.y);
    expect(made.engine.content().diagrams[0]?.width).toBe(edge.width - 100);
    expect(made.engine.session.state.undo).toHaveLength(1);
  });

  it('T-3126 · UX LT3: the drag stops at the smallest width, and Esc puts the width back', () => {
    const made = make(contentOf([proc('a', LONG)]));
    const edge = edgeOf(made);
    pointer(made.canvas, 'pointerdown', edge.x, edge.y);
    pointer(made.canvas, 'pointermove', 0, edge.y);
    expect(edgeOf(made).width).toBe(made.engine.session.smallestDiagramWidth('d1'));
    made.canvas.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }),
    );
    expect(edgeOf(made).width).toBe(edge.width);
    pointer(made.canvas, 'pointerup', 0, edge.y);
    expect(made.engine.session.state.undo).toHaveLength(0);
  });

  it('T-3127 · UX LT3: a double click on the handle returns to the automatic width', () => {
    const content = contentOf([proc('a', LONG)]);
    const made = make({
      ...content,
      diagrams: content.diagrams.map((d) => ({ ...d, width: 200 })),
    });
    const edge = edgeOf(made);
    made.canvas.dispatchEvent(
      new MouseEvent('dblclick', {
        bubbles: true,
        cancelable: true,
        clientX: edge.x,
        clientY: edge.y,
      }),
    );
    expect(made.engine.content().diagrams[0]?.width).toBeUndefined();
    expect(edgeOf(made).width).toBeGreaterThan(200);
  });

  it('T-3128 · UX LT3: the overlay draws the grip in the muted color on hover, in the select color with the edge when active', () => {
    const engine = testEngine(contentOf([proc('a')]));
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
    expect(overlayContent(base)).not.toContain('rx="2"');
    const resting = overlayContent({ ...base, widthHandle: { diagram: 'd1', isActive: false } });
    expect(resting).toContain('rx="2"');
    expect(resting).not.toContain('<line');
    expect(resting).toContain(`rx="2" fill="${editColors['edit.toggle']}"`);
    const active = overlayContent({ ...base, widthHandle: { diagram: 'd1', isActive: true } });
    expect(active).toContain(`rx="2" fill="${editColors['edit.select']}"`);
    expect(active).toContain(`stroke="${editColors['edit.select']}" stroke-width="2"`);
  });
});
