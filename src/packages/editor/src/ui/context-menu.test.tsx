// @vitest-environment happy-dom
// The context menu on the screen (05-editing-commands "컨텍스트 메뉴", UX CM2): the strip of block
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
  /** The strip as if it stood at x 200 – 572, y 100 – 170. */
  function withBox(menu: HTMLElement): void {
    const body = menu.querySelector('.ans-strip-body');
    if (body === null) throw new Error('no strip');
    vi.spyOn(body, 'getBoundingClientRect').mockReturnValue(new DOMRect(200, 100, 372, 70));
  }

  it('T-3200: UX CM2 Q5: the drag starts where the pointer leaves the strip, and the menu closes', () => {
    const { engine, menu } = openMenu();
    withBox(menu);
    const held = icon(menu, 'Insert If Below');
    fireEvent.pointerDown(held, { button: 0, pointerId: 1, clientX: 240, clientY: 150 });
    fireEvent.pointerMove(held, { pointerId: 1, clientX: 300, clientY: 160 });
    expect(engine.drags).toEqual([]);
    expect(menu.textContent).toContain('Drag to a place');
    fireEvent.pointerMove(held, { pointerId: 1, clientX: 300, clientY: 171 });
    expect(engine.drags).toEqual(['if']);
    expect(engine.ran).toEqual([]);
    expect(isOpen()).toBe(false);
  });

  it('T-3201: UX CM2 Q5: a slip inside the strip is a click on the same icon and nothing on another one', () => {
    const { engine, menu } = openMenu();
    withBox(menu);
    const held = icon(menu, 'Insert If Below');
    const under = vi.spyOn(document, 'elementFromPoint');
    under.mockReturnValue(icon(menu, 'Insert While Below'));
    fireEvent.click(held, { detail: 1, clientX: 270, clientY: 150 });
    expect(engine.ran).toEqual([]);
    expect(isOpen()).toBe(true);
    under.mockReturnValue(held);
    fireEvent.click(held, { detail: 1, clientX: 245, clientY: 150 });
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
});
