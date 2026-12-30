// @vitest-environment happy-dom
// Where a menu stands in a small window. happy-dom lays nothing out, so the sizes are given here.
import { act, cleanup, fireEvent, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { fakeEngine, renderApp, spec } from './test-support';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

type Rects = (element: Element) => DOMRect | undefined;

/** Gives elements their boxes, and the window its size. */
function layOut(rects: Rects, view: { readonly width: number; readonly height: number }): void {
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    return rects(this) ?? new DOMRect(0, 0, 0, 0);
  });
  vi.spyOn(document.documentElement, 'clientWidth', 'get').mockReturnValue(view.width);
  vi.spyOn(window, 'innerHeight', 'get').mockReturnValue(view.height);
}

const wraps = (['if', 'while'] as const).map((kind, order) =>
  spec({
    id: `block.wrap.${kind}`,
    title: `command.block.wrap.${kind}`,
    menu: { menu: 'diagram', group: 1, order, submenu: 'wrap' },
    context: ['branchLabel'],
  }),
);

describe('Dropdown: inside the window', () => {
  it('T-3960 · BUG-50: a menu of the toolbar that would stick out on the right moves left into the window', () => {
    // A phone's `innerWidth` grows with the menu that sticks out; the page's own width does not.
    vi.spyOn(window, 'innerWidth', 'get').mockReturnValue(531);
    layOut(
      (element) =>
        element.classList.contains('ans-dropdown') ? new DOMRect(311, 93, 220, 192) : undefined,
      { width: 390, height: 844 },
    );
    renderApp(fakeEngine(wraps));
    fireEvent.click(screen.getByRole('button', { name: 'Wrap' }));
    // From 311 ~ 531 to 166 ~ 386: 4 from the edge.
    expect(screen.getByRole('menu', { name: 'Wrap' }).style.marginLeft).toBe('-145px');
  });

  it('T-3963 · BUG-51: the submenu of a list that scrolls is placed in the window and follows its line', () => {
    vi.spyOn(window, 'innerWidth', 'get').mockReturnValue(900);
    let lineTop = 200;
    layOut(
      (element) => {
        if (element.classList.contains('ans-context-list')) return new DOMRect(71, 0, 300, 400);
        if (element.classList.contains('ans-dropdown')) return new DOMRect(0, 0, 220, 100);
        return element.tagName === 'LI' ? new DOMRect(75, lineTop, 290, 26) : undefined;
      },
      { width: 900, height: 240 },
    );
    const engine = fakeEngine([
      ...wraps,
      spec({ id: 'edit.cut', title: 'command.edit.cut', context: ['branchLabel'] }),
    ]);
    const handle = engine.handle;
    vi.spyOn(handle.commands, 'context').mockReturnValue({
      ...handle.commands.context(),
      state: {
        ...handle.commands.context().state,
        selection: { kind: 'branchLabel', branch: 'b' },
      },
    });
    renderApp(engine);
    act(() => {
      engine.openContextMenu({ x: 71, y: 154 });
    });
    const list = document.querySelector<HTMLElement>('.ans-context-list');
    expect(list?.style.overflowY).toBe('auto');
    fireEvent.click(screen.getByRole('menuitem', { name: 'Wrap Branch Contents' }), { detail: 0 });
    const submenu = screen.getByRole('menu', { name: 'Wrap Branch Contents' });
    expect(submenu.style.position).toBe('fixed');
    // Right of its line; low in the window it moves up to stay 4 from the edge.
    expect([submenu.style.left, submenu.style.top]).toEqual(['367px', '136px']);
    lineTop = 60;
    fireEvent.scroll(list ?? document);
    expect(submenu.style.top).toBe('55px');
  });
});
