// @vitest-environment happy-dom
// The rule E3 of 10-screen-layout "진입점": a modifier key means the same on a block icon of the
// toolbar, on one of the context menu's strip, and on the mark the strip shows on the diagram.
import { act, cleanup, fireEvent, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { canWrap, commandFor, insertModeOf, modeOfCommand } from './command-ids';
import { stripKinds } from './context-menu-model';
import type { CommandSpec, InsertMode } from './engine-api';
import type { FakeEngine } from './test-support';
import { fakeEngine, renderApp, spec } from './test-support';

afterEach(cleanup);

type Kind = 'process' | 'while' | 'call';
const onBlocks = { context: ['blocks' as const] };
const iconSpecs: ReadonlyArray<CommandSpec> = (['process', 'while', 'call'] as const).flatMap(
  (kind, order) => [
    spec({
      id: `block.insert.${kind}`,
      title: `command.block.insert.${kind}`,
      toolbar: { group: 3, order, icon: `block.${kind}` },
      ...onBlocks,
    }),
    spec({
      id: `block.insertBefore.${kind}`,
      title: `command.block.insertBefore.${kind}`,
      ...onBlocks,
    }),
    // Only a block that holds others can wrap.
    ...(kind === 'while'
      ? [spec({ id: 'block.wrap.while', title: 'command.block.wrap.while', ...onBlocks })]
      : []),
  ],
);

type Keys = {
  readonly shiftKey?: boolean;
  readonly ctrlKey?: boolean;
  readonly metaKey?: boolean;
};

const commandOf = (kind: Kind, mode: InsertMode): string =>
  `block.${{ below: 'insert', above: 'insertBefore', wrap: 'wrap' }[mode]}.${kind}`;

function openStrip(): { readonly engine: FakeEngine; readonly menu: HTMLElement } {
  const engine = fakeEngine(iconSpecs);
  renderApp(engine);
  act(() => {
    engine.openContextMenu({ x: 200, y: 200 });
  });
  return { engine, menu: screen.getByRole('menu', { name: 'Context menu' }) };
}

const stripIcon = (menu: HTMLElement, kind: Kind): HTMLElement => {
  const icon = menu.querySelector<HTMLElement>(`[data-kind="${kind}"]`);
  if (icon === null) throw new Error(`no icon: ${kind}`);
  return icon;
};

/** Holds the keys down, as the window hears it before a click or while the pointer rests. */
const hold = (keys: Keys): void => {
  const key = keys.ctrlKey ? 'Control' : keys.metaKey ? 'Meta' : 'Shift';
  fireEvent.keyDown(window, { key, ...keys });
};

/** What the toolbar's icon and the strip's icon run when clicked with the keys. */
function clicks(kind: Kind, keys: Keys): { toolbar: string[]; strip: string[] } {
  const bar = fakeEngine(iconSpecs);
  renderApp(bar);
  const button = within(screen.getByRole('toolbar'))
    .getAllByRole('button')
    .find((each) => each.dataset.command === `block.insert.${kind}`);
  if (button === undefined) throw new Error(`no toolbar icon: ${kind}`);
  fireEvent.click(button, keys);
  const toolbar = [...bar.ran];
  cleanup();

  const { engine, menu } = openStrip();
  if (Object.keys(keys).length > 0) hold(keys);
  fireEvent.click(stripIcon(menu, kind), keys);
  const strip = [...engine.ran];
  cleanup();
  return { toolbar, strip };
}

/** The mark asked for while the pointer is on the strip's icon with the keys held. */
function preview(kind: Kind, keys: Keys): unknown {
  const { engine, menu } = openStrip();
  fireEvent.mouseOver(stripIcon(menu, kind));
  expect(engine.previews.at(-1)).toEqual({ kind, mode: 'below' });
  if (Object.keys(keys).length > 0) hold(keys);
  const shown = engine.previews.at(-1);
  cleanup();
  return shown;
}

describe('the modifier keys of a block icon (10-screen-layout E3)', () => {
  const table: [string, Keys, InsertMode][] = [
    ['none', {}, 'below'],
    ['Shift', { shiftKey: true }, 'above'],
    ['Ctrl', { ctrlKey: true }, 'wrap'],
    ['Cmd', { metaKey: true }, 'wrap'],
    ['Ctrl+Shift', { ctrlKey: true, shiftKey: true }, 'wrap'],
  ];

  it('T-3670 · UX W2 · UX CM2: a click with a key held runs the same command on the toolbar and on the strip', () => {
    for (const [name, keys, mode] of table) {
      const id = commandOf('while', mode);
      expect(clicks('while', keys), name).toEqual({ toolbar: [id], strip: [id] });
    }
  });

  it('T-3671 · UX CM2: the mark the strip shows with a key held is the one of the command its click runs', () => {
    for (const [name, keys, mode] of table) {
      expect(preview('while', keys), name).toEqual({ kind: 'while', mode });
    }
  });

  it('T-3672 · UX W2: a block that cannot wrap goes below with Ctrl or Cmd, on the toolbar, the strip and the mark', () => {
    for (const kind of ['process', 'call'] as const) {
      for (const [name, keys] of [
        ['Ctrl', { ctrlKey: true }],
        ['Cmd', { metaKey: true }],
        // The wrap of Ctrl comes before the "above" of Shift, here as for the other kinds.
        ['Ctrl+Shift', { ctrlKey: true, shiftKey: true }],
        ['Cmd+Shift', { metaKey: true, shiftKey: true }],
      ] as const) {
        const id = commandOf(kind, 'below');
        expect(clicks(kind, keys), `${name} ${kind}`).toEqual({ toolbar: [id], strip: [id] });
        expect(preview(kind, keys), `${name} ${kind}`).toEqual({ kind, mode: 'below' });
      }
    }
  });

  it('T-3698 · UX W2: one function gives the mode of the keys, one the command of a kind in that mode', () => {
    const none = { shiftKey: false, ctrlKey: false, metaKey: false };
    for (const [name, keys, mode] of table) {
      expect(insertModeOf({ ...none, ...keys }), name).toBe(mode);
    }
    for (const kind of stripKinds) {
      const wrap = canWrap(kind) ? 'wrap' : 'insert';
      expect(commandFor(kind, 'below')).toBe(`block.insert.${kind}`);
      expect(commandFor(kind, 'above')).toBe(`block.insertBefore.${kind}`);
      expect(commandFor(kind, 'wrap')).toBe(`block.${wrap}.${kind}`);
      expect(modeOfCommand(kind, commandFor(kind, 'above'))).toBe('above');
      expect(modeOfCommand(kind, commandFor(kind, 'wrap'))).toBe(canWrap(kind) ? 'wrap' : 'below');
    }
    expect(stripKinds.filter((kind) => !canWrap(kind))).toEqual(['process', 'exit', 'call']);
  });
});
