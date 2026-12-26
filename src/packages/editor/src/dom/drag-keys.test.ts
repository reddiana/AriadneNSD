// @vitest-environment happy-dom
// Keys and the focus around a drag (state table "드래그"): only Esc is heard while it lasts.
import type { Content } from '@ariadne-nsd/core';
import { afterEach, describe, expect, it } from 'vitest';

import { contentOf, proc, testEngine } from '../engine-test-support';
import { CanvasView } from './canvas-view';
import { moveHandleZone } from './move-drag';

const views: CanvasView[] = [];

afterEach(() => {
  for (const view of views.splice(0)) {
    view.dispose();
  }
  document.body.innerHTML = '';
});

const LONG = 'a long text that wraps when its diagram is narrowed to a set width';

function content(): Content {
  const two = contentOf([proc('a', LONG), proc('b')], [proc('z')]);
  return {
    ...two,
    diagrams: two.diagrams.map((each, i) => ({
      ...each,
      head: { kind: 'method' as const, text: `m${String(i)}` },
    })),
  };
}

function make(readOnly = false) {
  const engine = testEngine(content(), { readOnly });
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
  const canvas = view.canvas;
  canvas.getBoundingClientRect = () => new DOMRect(0, 0, 1000, 600);
  view.focus();
  return { engine, view, canvas };
}

type Made = ReturnType<typeof make>;
type At = { readonly x: number; readonly y: number };

function pointer(target: EventTarget, type: string, at: At): void {
  target.dispatchEvent(
    new PointerEvent(type, {
      bubbles: true,
      cancelable: true,
      pointerId: 1,
      button: 0,
      clientX: at.x,
      clientY: at.y,
    }),
  );
}

/** A key on the diagram; returns the event, to see whether the editor took it. */
function key(made: Made, name: string, code: string): KeyboardEvent {
  const event = new KeyboardEvent('keydown', {
    key: name,
    code,
    bubbles: true,
    cancelable: true,
  });
  made.canvas.dispatchEvent(event);
  return event;
}

/** Keys that move, start a sequence, delete or undo on the diagram. */
const otherKeys: ReadonlyArray<readonly [string, string]> = [
  ['j', 'KeyJ'],
  ['a', 'KeyA'],
  ['d', 'KeyD'],
  ['d', 'KeyD'],
  ['u', 'KeyU'],
  ['Delete', 'Delete'],
  ['Enter', 'Enter'],
];

function layout(made: Made) {
  return made.engine.session.state.layout;
}

function blockMiddle(made: Made, id: string): At {
  const box = layout(made).boxes.get(id);
  if (box === undefined) throw new Error(`no ${id}`);
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

function diagramBox(made: Made) {
  const box = layout(made).diagrams[0]?.box;
  if (box === undefined) throw new Error('no diagram');
  return box;
}

type Drag = {
  readonly name: string;
  /** Starts the drag and moves far enough that a drop would change the content. */
  readonly start: (made: Made) => At;
};

const drags: ReadonlyArray<Drag> = [
  {
    name: 'blocks',
    start: (made) => {
      const from = blockMiddle(made, 'a');
      const to = blockMiddle(made, 'z');
      pointer(made.canvas, 'pointerdown', from);
      pointer(made.canvas, 'pointermove', to);
      return to;
    },
  },
  {
    name: 'a new block icon',
    start: (made) => {
      const to = blockMiddle(made, 'z');
      made.view.startNewBlockDrag(
        { kind: 'new', blockKind: 'while' },
        'While',
        new PointerEvent('pointerdown', { clientX: to.x, clientY: to.y }),
      );
      return to;
    },
  },
  {
    name: "a diagram's grip",
    start: (made) => {
      const zone = moveHandleZone(diagramBox(made));
      const from = { x: zone.x + zone.width / 2, y: zone.y + zone.height / 2 };
      const to = { x: from.x + 200, y: from.y + 100 };
      pointer(made.canvas, 'pointerdown', from);
      pointer(made.canvas, 'pointermove', to);
      return to;
    },
  },
  {
    name: 'the width handle',
    start: (made) => {
      const box = diagramBox(made);
      const from = { x: box.x + box.width, y: box.y + box.height / 2 };
      const to = { x: from.x - 100, y: from.y };
      pointer(made.canvas, 'pointerdown', from);
      pointer(made.canvas, 'pointermove', to);
      return to;
    },
  },
];

/** The classes that shape the cursor while something is dragged or held. */
const cursorClasses = [
  'ans-is-dragging',
  'ans-cannot-drop',
  'ans-is-moving',
  'ans-on-move-handle',
  'ans-on-width-handle',
];

const cursorsOf = (made: Made): ReadonlyArray<string> =>
  cursorClasses.filter((name) => made.canvas.classList.contains(name));

describe('keys and focus around a drag', () => {
  it('T-3621 · R-EDIT-05: while blocks or a new block icon are dragged, other keys neither cancel nor run', () => {
    for (const drag of drags.slice(0, 2)) {
      const made = make();
      const before = made.engine.content();
      const to = drag.start(made);
      const selection = made.engine.session.state.selection;
      for (const [name, code] of otherKeys) {
        key(made, name, code);
        expect(made.canvas.classList.contains('ans-is-dragging'), `${drag.name}: ${name}`).toBe(
          true,
        );
      }
      expect(made.engine.content(), drag.name).toBe(before);
      expect(made.engine.session.state.selection, drag.name).toBe(selection);
      expect(made.engine.session.chrome().pendingKeys, drag.name).toBeNull();
      // The drag is still the one that started: letting go drops.
      pointer(made.canvas, 'pointerup', to);
      window.dispatchEvent(new PointerEvent('pointerup'));
      expect(made.engine.content(), drag.name).not.toBe(before);
    }
  });

  it('T-3622 · UX DG1 · UX LT3: while a diagram or its width is dragged, other keys neither cancel nor run', () => {
    for (const drag of drags.slice(2)) {
      const made = make();
      const before = made.engine.content();
      const to = drag.start(made);
      const selection = made.engine.session.state.selection;
      const drawn = diagramBox(made);
      const cursors = cursorsOf(made);
      expect(cursors, drag.name).not.toEqual([]);
      for (const [name, code] of otherKeys) {
        key(made, name, code);
      }
      expect(diagramBox(made), drag.name).toEqual(drawn);
      expect(cursorsOf(made), drag.name).toEqual(cursors);
      expect(made.engine.content(), drag.name).toBe(before);
      expect(made.engine.session.state.selection, drag.name).toBe(selection);
      expect(made.engine.session.chrome().pendingKeys, drag.name).toBeNull();
      pointer(made.canvas, 'pointerup', to);
      expect(made.engine.content(), drag.name).not.toBe(before);
    }
  });

  it('T-3623 · 10-screen-layout O1: after a drop and after Esc the focus and the cursor are as before the drag', () => {
    for (const drag of drags) {
      for (const end of ['drop', 'Esc'] as const) {
        const made = make();
        const how = `${drag.name}, ${end}`;
        expect(document.activeElement, how).toBe(made.canvas);
        expect(cursorsOf(made), how).toEqual([]);
        const before = made.engine.content();
        const to = drag.start(made);
        expect(cursorsOf(made), how).not.toEqual([]);
        if (end === 'drop') {
          pointer(made.canvas, 'pointerup', to);
          window.dispatchEvent(new PointerEvent('pointerup'));
          expect(made.engine.content(), how).not.toBe(before);
        } else {
          expect(key(made, 'Escape', 'Escape').defaultPrevented, how).toBe(true);
          expect(made.engine.content(), how).toBe(before);
          pointer(made.canvas, 'pointerup', to);
          window.dispatchEvent(new PointerEvent('pointerup'));
          expect(made.engine.content(), how).toBe(before);
        }
        expect(cursorsOf(made), how).toEqual([]);
        expect(
          made.view.canvas.parentElement?.querySelector('.ans-drag-label:not(.ans-is-hidden)'),
        ).toBeNull();
        // A dropped new block opens its field, which takes the keys.
        const holder =
          drag.name === 'a new block icon' && end === 'drop'
            ? made.canvas.querySelector('textarea')
            : made.canvas;
        expect(document.activeElement, how).toBe(holder);
        views.pop()?.dispose();
        document.body.innerHTML = '';
      }
    }
  });

  it('T-3624 · UX LT3 · UX SH7: in a read-only document the width handle cannot be pressed or reset', () => {
    const drag = drags[3];
    if (drag === undefined) throw new Error('no width drag');
    // The same gesture changes the width of an editable document.
    const editable = make();
    const wide = diagramBox(editable).width;
    const end = drag.start(editable);
    expect(diagramBox(editable).width).toBe(wide - 100);
    pointer(editable.canvas, 'pointerup', end);
    views.pop()?.dispose();
    document.body.innerHTML = '';

    const made = make(true);
    const before = made.engine.content();
    const to = drag.start(made);
    expect(diagramBox(made).width).toBe(wide);
    expect(document.querySelectorAll('.ans-drag-label:not(.ans-is-hidden)')).toHaveLength(0);
    pointer(made.canvas, 'pointerup', to);
    expect(made.engine.content()).toBe(before);

    // A diagram with a set width keeps it on a double click at its edge.
    const set = make();
    set.engine.session.commitDiagramWidth('d1', wide - 50);
    set.engine.session.setReadOnly(true);
    const box = diagramBox(set);
    set.canvas.dispatchEvent(
      new MouseEvent('dblclick', {
        bubbles: true,
        clientX: box.x + box.width,
        clientY: box.y + box.height / 2,
      }),
    );
    expect(set.engine.content().diagrams[0]?.width).toBe(wide - 50);
  });
});
