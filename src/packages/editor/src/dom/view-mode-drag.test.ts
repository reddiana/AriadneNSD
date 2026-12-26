// @vitest-environment happy-dom
// Dragging a block in view mode (UX SH7): refused with the same words as an editing key.
import { afterEach, describe, expect, it } from 'vitest';

import { contentOf, proc, testEngine } from '../engine-test-support';
import { CanvasView } from './canvas-view';

const views: CanvasView[] = [];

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

function make() {
  const engine = testEngine(contentOf([proc('a'), proc('b')]), { readOnly: true });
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
  const box = engine.session.state.layout.boxes.get('a');
  if (box === undefined) throw new Error('no block');
  return { engine, canvas: view.canvas, x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

describe('dragging a block in view mode', () => {
  it('T-3569 · BUG-30 · UX SH7: is refused once a drag, and a click or the empty canvas says nothing', () => {
    const { engine, canvas, x, y } = make();
    const before = engine.content();
    pointer(canvas, 'pointerdown', x, y);
    pointer(canvas, 'pointermove', x + 2, y);
    pointer(canvas, 'pointerup', x + 2, y);
    expect(engine.session.chrome().notice).toBeNull();

    pointer(canvas, 'pointerdown', x, y);
    pointer(canvas, 'pointermove', x, y + 20);
    const first = engine.session.chrome().notice;
    expect(first?.message).toBe('reason.readOnly');
    pointer(canvas, 'pointermove', x, y + 40);
    expect(engine.session.chrome().notice).toBe(first);
    pointer(canvas, 'pointerup', x, y + 40);
    expect(engine.content()).toBe(before);

    const empty = make();
    pointer(empty.canvas, 'pointerdown', 900, 500);
    pointer(empty.canvas, 'pointermove', 900, 560);
    expect(empty.engine.session.chrome().notice).toBeNull();
  });
});
