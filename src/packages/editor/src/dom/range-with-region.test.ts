// @vitest-environment happy-dom
// Pressing a fold region that lies in the selected range (UX T2): it acts as a block of the range.
import { afterEach, describe, expect, it } from 'vitest';

import { contentOf, proc, testEngine } from '../engine-test-support';
import { selectFold, selectRange, selectedBlocks } from '../state/selection';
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
  const base = contentOf(['a', 'b', 'c', 'd', 'e'].map((id) => proc(id)));
  const folds = [{ id: 'f1', first: 'b', last: 'c', name: 'pair' }];
  const engine = testEngine({
    ...base,
    diagrams: base.diagrams.map((each) => ({ ...each, body: { ...each.body, folds } })),
  });
  engine.select(selectFold('f1', []));
  engine.run('view.fold.close');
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
  const at = (id: string) => {
    const box = engine.session.state.layout.boxes.get(id);
    if (box === undefined) throw new Error(`no ${id}`);
    return { x: box.x + box.width / 2, y: box.y + box.height / 2, bottom: box.y + box.height };
  };
  engine.select(selectRange(engine.session.index(), 'a', 'c'));
  const selected = () => selectedBlocks(engine.session.index(), engine.session.state.selection);
  return { engine, canvas: view.canvas, at, selected };
}

describe('pressing a folded region inside the selected range', () => {
  it('T-3583 · BUG-29 · UX T2: drags the whole range, keeps it for the context menu, and a click selects the region', () => {
    const { engine, canvas, at, selected } = make();
    const cell = at('f1');
    canvas.dispatchEvent(
      new MouseEvent('contextmenu', { bubbles: true, clientX: cell.x, clientY: cell.y }),
    );
    expect(selected()).toEqual(['a', 'b', 'c']);

    pointer(canvas, 'pointerdown', cell.x, cell.y);
    expect(selected()).toEqual(['a', 'b', 'c']);
    const end = at('e');
    pointer(canvas, 'pointermove', cell.x + 10, cell.y);
    pointer(canvas, 'pointermove', end.x, end.bottom - 2);
    pointer(canvas, 'pointerup', end.x, end.bottom - 2);
    expect(engine.content().diagrams[0]?.body.blocks.map((block) => block.id)).toEqual([
      'd',
      'e',
      'a',
      'b',
      'c',
    ]);

    const moved = at('f1');
    pointer(canvas, 'pointerdown', moved.x, moved.y);
    pointer(canvas, 'pointerup', moved.x, moved.y);
    expect(engine.session.state.selection).toEqual(selectFold('f1', []));
  });
});
