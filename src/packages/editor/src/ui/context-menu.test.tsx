// @vitest-environment happy-dom
// The context menu on the screen (10-screen-layout "컨텍스트 메뉴", UX CM2): the strip of block
// icons with its modes, keys and drag, the arrow buttons of the moves, and where the menu stands.
import { act, cleanup, fireEvent, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { placeMenu } from './context-menu';
import type { CommandRegistry, CommandSpec } from './engine-api';
import type { FakeEngine } from './test-support';
import { fakeEngine, renderApp, spec } from './test-support';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const onBlocks = { context: ['blocks' as const] };
const menuCommands: ReadonlyArray<CommandSpec> = [
  ...(['process', 'if', 'while'] as const).flatMap((kind) => [
    spec({ id: `block.insert.${kind}`, title: `command.block.insert.${kind}`, ...onBlocks }),
    spec({
      id: `block.insertBefore.${kind}`,
      title: `command.block.insertBefore.${kind}`,
      ...onBlocks,
    }),
  ]),
  ...(['if', 'while'] as const).map((kind) =>
    spec({ id: `block.wrap.${kind}`, title: `command.block.wrap.${kind}`, ...onBlocks }),
  ),
  spec({ id: 'edit.cut', title: 'command.edit.cut', ...onBlocks }),
  spec({ id: 'edit.move.up', title: 'command.edit.move.up', ...onBlocks }),
  spec({
    id: 'edit.move.down',
    title: 'command.edit.move.down',
    when: () => 'reason.nothingSelected',
    ...onBlocks,
  }),
  spec({
    id: 'block.unwrap',
    title: 'command.block.unwrap',
    when: () => 'reason.nothingSelected',
    menu: { menu: 'diagram', group: 1, order: 1 },
    ...onBlocks,
  }),
];

function openMenu(): { readonly engine: FakeEngine; readonly menu: HTMLElement } {
  const engine = fakeEngine(menuCommands);
  renderApp(engine);
  act(() => {
    engine.openContextMenu({ x: 200, y: 200 });
  });
  return { engine, menu: screen.getByRole('menu', { name: 'Context menu' }) };
}

const icon = (menu: HTMLElement, name: string): HTMLElement =>
  within(menu).getByRole('menuitem', { name });
const modeButton = (menu: HTMLElement, name: string): HTMLElement =>
  within(menu).getByRole('menuitemradio', { name });
const isOpen = (): boolean => screen.queryByRole('menu', { name: 'Context menu' }) !== null;

describe('the strip of block icons (UX CM2)', () => {
  it('T-3195 · UX CM2 · UX W2: a click inserts below, Shift+click above, Ctrl+click wraps', () => {
    for (const [keys, id] of [
      [{}, 'block.insert.while'],
      [{ shiftKey: true }, 'block.insertBefore.while'],
      [{ ctrlKey: true }, 'block.wrap.while'],
    ] as const) {
      const { engine, menu } = openMenu();
      fireEvent.click(icon(menu, 'Insert While Below'), keys);
      expect(engine.ran).toEqual([id]);
      expect(isOpen()).toBe(false);
      cleanup();
    }
  });

  it('T-3196: UX CM2 Q2: the mode buttons choose what a click does; an icon that cannot wrap is dimmed and does nothing', () => {
    const { engine, menu } = openMenu();
    expect(modeButton(menu, 'Below').getAttribute('aria-checked')).toBe('true');
    fireEvent.click(modeButton(menu, 'Wrap'));
    expect(modeButton(menu, 'Wrap').getAttribute('aria-checked')).toBe('true');
    const process = icon(menu, 'Process: cannot wrap');
    expect(process.getAttribute('aria-disabled')).toBe('true');
    fireEvent.click(process);
    expect(engine.ran).toEqual([]);
    expect(isOpen()).toBe(true);
    fireEvent.click(icon(menu, 'Wrap in If'));
    expect(engine.ran).toEqual(['block.wrap.if']);
  });

  it('T-3197 · UX CM2: a key held down shows on the mode buttons, and letting it go puts the choice back', () => {
    const { menu } = openMenu();
    fireEvent.keyDown(window, { key: 'Shift', shiftKey: true });
    expect(modeButton(menu, 'Above').getAttribute('aria-checked')).toBe('true');
    expect(icon(menu, 'Insert If Above')).toBeTruthy();
    fireEvent.keyUp(window, { key: 'Shift', shiftKey: false });
    expect(modeButton(menu, 'Below').getAttribute('aria-checked')).toBe('true');
  });

  it('T-3198 · UX CM2: the menu opens with the first icon focused; arrows and letters work on it', () => {
    const { engine, menu } = openMenu();
    const first = icon(menu, 'Insert Process Below');
    expect(document.activeElement).toBe(first);
    fireEvent.keyDown(first, { key: 'l', code: 'KeyL' });
    expect(document.activeElement).toBe(icon(menu, 'Insert If Below'));
    fireEvent.keyDown(icon(menu, 'Insert If Below'), { key: 'j', code: 'KeyJ' });
    expect(document.activeElement?.textContent).toContain('Cut');
    fireEvent.keyDown(document.activeElement ?? first, { key: 'w', code: 'KeyW' });
    expect(engine.ran).toEqual(['block.insert.while']);
    expect(isOpen()).toBe(false);
  });

  it('T-3211 · UX CM2 · UX K2: with Shift held a letter inserts above, as the strip shows', () => {
    const { engine, menu } = openMenu();
    const shiftW = { key: 'W', code: 'KeyW', shiftKey: true };
    fireEvent.keyDown(icon(menu, 'Insert Process Below'), shiftW);
    expect(engine.ran).toEqual(['block.insertBefore.while']);
  });

  it('T-3199 · UX CM2: the diagram marks the place of the icon pointed at, until the menu closes', () => {
    const { engine, menu } = openMenu();
    expect(engine.previews.at(-1)).toEqual({ kind: 'process', mode: 'below' });
    fireEvent.mouseOver(icon(menu, 'Insert While Below'));
    expect(engine.previews.at(-1)).toEqual({ kind: 'while', mode: 'below' });
    fireEvent.keyDown(window, { key: 'Control', ctrlKey: true });
    expect(engine.previews.at(-1)).toEqual({ kind: 'while', mode: 'wrap' });
    fireEvent.keyUp(window, { key: 'Control', ctrlKey: false });
    fireEvent.mouseOver(within(menu).getByRole('menuitem', { name: /^Cut/ }));
    expect(engine.previews.at(-1)).toBeNull();
    fireEvent.mouseOver(icon(menu, 'Insert While Below'));
    fireEvent.keyDown(icon(menu, 'Insert While Below'), { key: 'Escape' });
    expect(engine.previews.at(-1)).toBeNull();
  });
});

describe('dragging an icon off the strip (UX CM2 Q5)', () => {
  it('T-3200: UX CM2 Q5: the drag starts past 4px, as on the toolbar, and the menu closes', () => {
    const { engine, menu } = openMenu();
    const held = icon(menu, 'Insert If Below');
    fireEvent.pointerDown(held, { button: 0, pointerId: 1, clientX: 240, clientY: 150 });
    fireEvent.pointerMove(held, { pointerId: 1, clientX: 244, clientY: 150 });
    expect(engine.drags).toEqual([]);
    expect(isOpen()).toBe(true);
    fireEvent.pointerMove(held, { pointerId: 1, clientX: 245, clientY: 150 });
    expect(engine.drags).toEqual(['if']);
    expect(engine.ran).toEqual([]);
    expect(isOpen()).toBe(false);
  });

  it('T-3201: UX CM2 Q5: a slip of up to 4px is a click', () => {
    const { engine, menu } = openMenu();
    const held = icon(menu, 'Insert If Below');
    fireEvent.pointerDown(held, { button: 0, pointerId: 1, clientX: 240, clientY: 150 });
    fireEvent.pointerMove(held, { pointerId: 1, clientX: 243, clientY: 152 });
    fireEvent.pointerUp(held, { pointerId: 1, clientX: 243, clientY: 152 });
    fireEvent.click(held, { detail: 1, clientX: 243, clientY: 152 });
    expect(engine.ran).toEqual(['block.insert.if']);
    expect(engine.drags).toEqual([]);
  });
});

describe('the list of the context menu (UX CM2)', () => {
  it('T-3202: UX CM2 Q3: a command that does not apply is left out', () => {
    const { menu } = openMenu();
    expect(within(menu).queryByRole('menuitem', { name: /Unwrap/ })).toBeNull();
  });

  it('T-3203 · UX CM2: the moves are arrow buttons; one that cannot go further is dimmed, and the menu stays', () => {
    const { engine, menu } = openMenu();
    const up = within(menu).getByRole('menuitem', { name: 'Move Up' });
    expect(
      within(menu).getByRole('menuitem', { name: 'Move Down' }).getAttribute('aria-disabled'),
    ).toBe('true');
    expect(within(menu).queryByRole('menuitem', { name: 'Move Left' })).toBeNull();
    fireEvent.click(up);
    fireEvent.click(up);
    expect(engine.ran).toEqual(['edit.move.up', 'edit.move.up']);
    expect(isOpen()).toBe(true);
  });

  it('T-3212 · UX CM2: a move leaves the focus on its button, though a command gives the keys to the diagram', () => {
    const { engine, menu } = openMenu();
    const up = within(menu).getByRole('menuitem', { name: 'Move Up' });
    vi.spyOn(engine.handle, 'focus').mockImplementation(() => {
      up.blur();
    });
    up.focus();
    fireEvent.click(up);
    expect(document.activeElement).toBe(up);
  });

  it('T-3213 · UX CM2: Esc closes the menu even when nothing in it has the focus', () => {
    openMenu();
    (document.activeElement as HTMLElement).blur();
    fireEvent.keyDown(document.body, { key: 'Escape' });
    expect(isOpen()).toBe(false);
  });
});

describe('a branch label and a header (UX CM2)', () => {
  function openOn(selection: object, specs: ReadonlyArray<CommandSpec>): HTMLElement {
    const engine = fakeEngine(specs);
    vi.spyOn(engine.handle.commands, 'context').mockReturnValue({
      state: { selection },
    } as unknown as ReturnType<CommandRegistry['context']>);
    renderApp(engine);
    act(() => {
      engine.openContextMenu({ x: 10, y: 10 });
    });
    return screen.getByRole('menu', { name: 'Context menu' });
  }
  const onLabel = { context: ['branchLabel' as const] };
  const openOnLabel = (): HTMLElement =>
    openOn({ kind: 'branchLabel' }, [
      spec({ id: 'branch.insertBefore', title: 'command.branch.insertBefore', ...onLabel }),
      spec({ id: 'edit.cut', title: 'command.edit.cut', ...onLabel }),
      spec({ id: 'edit.move.left', title: 'command.edit.move.left', ...onLabel }),
      spec({ id: 'block.wrap.if', title: 'command.block.wrap.if', ...onLabel }),
    ]);
  const wrapLine = (menu: HTMLElement): HTMLElement =>
    within(menu).getByRole('menuitem', { name: 'Wrap Branch Contents' });
  const isSubmenuOpen = (): boolean =>
    screen.queryByRole('menu', { name: 'Wrap Branch Contents' }) !== null;

  it('T-3214 · UX CM2: a finger opens a submenu with the tap, not before it, so the tap runs nothing', () => {
    const wrap = wrapLine(openOnLabel());
    fireEvent.pointerEnter(wrap, { pointerType: 'touch' });
    fireEvent.mouseOver(wrap);
    expect(isSubmenuOpen()).toBe(false);
    fireEvent.click(wrap, { detail: 1 });
    expect(isSubmenuOpen()).toBe(true);
  });

  it('T-3531 · UX MI1: the submenu that wraps a branch’s contents has the block icons', () => {
    const menu = openOnLabel();
    fireEvent.click(wrapLine(menu), { detail: 0 });
    const items = within(screen.getByRole('menu', { name: 'Wrap Branch Contents' })).getAllByRole(
      'menuitem',
    );
    expect(items.map((item) => item.querySelector('.ans-block-icon') !== null)).toEqual([true]);
  });

  it('T-3215 · UX CM2: a click on a line whose submenu the pointer opened keeps it open', () => {
    const wrap = wrapLine(openOnLabel());
    fireEvent.pointerEnter(wrap, { pointerType: 'mouse' });
    fireEvent.mouseOver(wrap);
    expect(isSubmenuOpen()).toBe(true);
    fireEvent.click(wrap, { detail: 1 });
    expect(isSubmenuOpen()).toBe(true);
  });

  it('T-3216 · UX CM2: a submenu closes when a button, the moves or another line is pointed at or focused', () => {
    const menu = openOnLabel();
    const wrap = wrapLine(menu);
    for (const name of [/^Insert Branch/, 'Move Left', /^Cut/]) {
      fireEvent.pointerEnter(wrap, { pointerType: 'mouse' });
      fireEvent.mouseOver(wrap);
      expect(isSubmenuOpen()).toBe(true);
      fireEvent.mouseOver(within(menu).getByRole('menuitem', { name }));
      expect(isSubmenuOpen(), String(name)).toBe(false);
    }
    for (const code of ['KeyK', 'KeyH']) {
      fireEvent.pointerEnter(wrap, { pointerType: 'mouse' });
      fireEvent.mouseOver(wrap);
      fireEvent.keyDown(wrap, { key: code.slice(3).toLowerCase(), code });
      expect(isSubmenuOpen(), code).toBe(false);
    }
    expect(isOpen()).toBe(true);
  });

  it('T-3217 · UX CM2: on a header each icon is described by where it inserts', () => {
    const menu = openOn({ kind: 'head' }, [
      spec({
        id: 'block.insert.if',
        title: 'command.block.insert.if',
        context: ['head' as const],
      }),
    ]);
    const note = icon(menu, 'Insert If Below').getAttribute('aria-describedby') ?? '';
    expect(document.getElementById(note)?.textContent).toMatch(/start of the body/i);
  });
});

describe('the menu that goes up (UX CM2)', () => {
  it('T-3207 · UX CM2: the buttons at the top come down beside the pointer, and the lines keep their order', () => {
    const onLabel = { context: ['branchLabel' as const] };
    const engine = fakeEngine([
      spec({ id: 'branch.insertBefore', title: 'command.branch.insertBefore', ...onLabel }),
      spec({ id: 'edit.cut', title: 'command.edit.cut', ...onLabel }),
      spec({ id: 'view.fold.toggle', title: 'command.view.fold.toggle', ...onLabel }),
    ]);
    vi.spyOn(engine.handle.commands, 'context').mockReturnValue({
      state: { selection: { kind: 'branchLabel' } },
    } as unknown as ReturnType<CommandRegistry['context']>);
    renderApp(engine);
    act(() => {
      engine.openContextMenu({ x: 10, y: window.innerHeight + 10 });
    });
    const menu = screen.getByRole('menu', { name: 'Context menu' });
    const names = within(menu)
      .getAllByRole('menuitem')
      .map((item) => item.textContent);
    expect(names).toEqual([
      expect.stringContaining('Cut'),
      expect.stringContaining('Fold'),
      expect.stringContaining('Insert Branch'),
    ]);
  });
});

describe('where the context menu stands (UX CM2)', () => {
  const view = { innerWidth: 1000, innerHeight: 800 };
  const list = { width: 300, height: 400 };
  const strip = { width: 372, height: 70 };

  it('T-3706: 03-editor 2.6: a menu with nothing to show is not open', () => {
    const engine = fakeEngine([]);
    renderApp(engine);
    act(() => {
      engine.openContextMenu({ x: 10, y: 10 });
    });
    expect(screen.queryByRole('menu', { name: 'Context menu' })).toBeNull();
    expect(engine.overlays).toEqual([]);
  });

  it('T-3204 · UX CM2: the strip above the pointer, the list under it', () => {
    expect(placeMenu({ x: 200, y: 300 }, list, strip, view)).toEqual({
      left: 200,
      listTop: 300,
      stripTop: 222,
      isUp: false,
    });
  });

  it('T-3205 · UX CM2: low in the window the list goes up and the strip under the pointer, apart from each other', () => {
    expect(placeMenu({ x: 200, y: 700 }, list, strip, view)).toEqual({
      left: 200,
      listTop: 300,
      stripTop: 708,
      isUp: true,
    });
    const last = placeMenu({ x: 200, y: 795 }, list, strip, view);
    expect(last.stripTop + strip.height).toBe(796);
    expect(last.listTop + list.height).toBe(last.stripTop - 8);
  });

  it('T-3206 · UX CM2: at the top and the right edge both parts stay in the window', () => {
    expect(placeMenu({ x: 990, y: 10 }, list, strip, view)).toEqual({
      left: 624,
      listTop: 82,
      stripTop: 4,
      isUp: false,
    });
  });

  it('T-3961 · BUG-51: where the list does not fit above the pointer, it goes under the strip and never over it', () => {
    const low = { innerWidth: 900, innerHeight: 500 };
    for (const y of [260, 330, 400, 499]) {
      const place = placeMenu({ x: 71, y }, list, strip, low);
      const isApart = place.isUp
        ? place.listTop + list.height <= place.stripTop
        : place.stripTop + strip.height <= place.listTop;
      expect(isApart, String(y)).toBe(true);
      expect(place.listTop, String(y)).toBeGreaterThanOrEqual(4);
      expect(place.listTop + list.height, String(y)).toBeLessThanOrEqual(496);
      expect(place.maxHeight, String(y)).toBeUndefined();
    }
  });

  it('T-3962 · BUG-51: a list higher than the window has room for is cut to that room, and scrolls', () => {
    const phone = { innerWidth: 900, innerHeight: 240 };
    expect(placeMenu({ x: 71, y: 154 }, list, strip, phone)).toEqual({
      left: 71,
      listTop: 82,
      stripTop: 4,
      isUp: false,
      maxHeight: 154,
    });
    expect(placeMenu({ x: 71, y: 154 }, list, null, phone)).toEqual({
      left: 71,
      listTop: 4,
      stripTop: 4,
      isUp: false,
      maxHeight: 232,
    });
  });
});
