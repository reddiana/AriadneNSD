// @vitest-environment happy-dom
import { coreVersion, screenLocale } from '@ariadne-nsd/core';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import type { ReactElement } from 'react';
import { useEffect, useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { createEditor, settingIds } from '../create-editor';
import { memoryClipboard, memoryStore } from '../engine-test-support';
import { editorVersion } from '../version';
import { paletteRows } from './command-palette';
import { EditorApp } from './editor-app';
import type { Dialog } from './engine-api';
import { wrapKinds } from '../block-kind-ui';
import { BlockIcon } from './icons';
import type { CommandView } from './command-view';
import { fakeEngine, memorySettings, renderApp, spec } from './test-support';

afterEach(() => {
  cleanup();
});

const editCommands = [
  spec({ id: 'view.zoom.in', title: 'command.view.zoom.in', keys: ['+'] }),
  spec({
    id: 'edit.undo',
    title: 'command.edit.undo',
    keys: ['u', 'Ctrl+Z'],
    menu: { menu: 'edit', group: 0, order: 0 },
    toolbar: { group: 1, order: 0, icon: 'edit.undo' },
  }),
  spec({
    id: 'edit.cut',
    title: 'command.edit.cut',
    keys: ['d d', 'Ctrl+X'],
    menu: { menu: 'edit', group: 1, order: 0 },
  }),
  spec({
    id: 'block.wrap.if',
    title: 'command.block.wrap.if',
    keys: ['s i'],
    menu: { menu: 'diagram', group: 1, order: 0, submenu: 'wrap' },
    when: () => 'reason.notContiguous',
  }),
  spec({
    id: 'block.insert.if',
    title: 'command.block.insert.if',
    keys: ['a i'],
    menu: { menu: 'diagram', group: 0, order: 1, submenu: 'insert' },
    toolbar: { group: 3, order: 1, icon: 'block.if' },
  }),
  spec({
    id: 'block.insert.process',
    title: 'command.block.insert.process',
    keys: ['o'],
    toolbar: { group: 3, order: 0, icon: 'block.process' },
  }),
];

describe('menu bar', () => {
  it('T-0293: 03-editor 5.1: opens a menu with its items and the standard key, and runs a click', () => {
    const engine = fakeEngine(editCommands);
    renderApp(engine);
    fireEvent.click(screen.getByRole('button', { name: 'Edit' }));
    const menu = screen.getByRole('menu', { name: 'Edit' });
    const cut = within(menu).getByRole('menuitem', { name: /Cut/ });
    expect(cut.textContent).toContain('Ctrl+X');
    expect(cut.textContent).not.toContain('dd');
    // The UI's own command joins the Edit menu after the engine's groups.
    expect(within(menu).getByRole('menuitem', { name: /Command Palette/ })).toBeTruthy();
    fireEvent.click(cut);
    expect(engine.ran).toEqual(['edit.cut']);
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('T-0294: 03-editor 3: dims a command that does not apply and still runs it so the engine can tell why', () => {
    const engine = fakeEngine(editCommands);
    renderApp(engine);
    fireEvent.click(screen.getByRole('button', { name: 'Diagram' }));
    fireEvent.click(screen.getByRole('menuitem', { name: /Wrap/ }));
    const wrapIf = screen.getByRole('menuitem', { name: /Wrap in If/ });
    expect(wrapIf.getAttribute('aria-disabled')).toBe('true');
    const tip = document.getElementById(wrapIf.getAttribute('aria-describedby') ?? '');
    expect(tip?.textContent).toBe('Select blocks next to each other under one parent.');
    fireEvent.click(wrapIf);
    expect(engine.ran).toEqual(['block.wrap.if']);
  });

  it('T-1492: a dimmed menu item tells why in an editor tooltip, not the browser’s title; an item that applies has none (M74 D3)', () => {
    const engine = fakeEngine(editCommands);
    renderApp(engine);
    fireEvent.click(screen.getByRole('button', { name: 'Diagram' }));
    fireEvent.click(screen.getByRole('menuitem', { name: /Wrap/ }));
    const wrapIf = screen.getByRole('menuitem', { name: /Wrap in If/ });
    expect(wrapIf.hasAttribute('title')).toBe(false);
    const tip = wrapIf.nextElementSibling;
    expect(tip?.getAttribute('role')).toBe('tooltip');
    expect(tip?.getAttribute('class')).toBe('ans-tip');
    expect(tip?.id).toBe(wrapIf.getAttribute('aria-describedby'));
    fireEvent.click(screen.getByRole('button', { name: 'Edit' }));
    const undo = screen.getByRole('menuitem', { name: /Undo/ });
    expect(undo.getAttribute('aria-disabled')).toBe('false');
    expect(undo.hasAttribute('aria-describedby')).toBe(false);
    expect(undo.nextElementSibling).toBeNull();
  });

  it('T-0295 · UX W3: shows the file name with ● while unsaved', () => {
    const engine = fakeEngine(editCommands);
    renderApp(engine);
    const name = screen.getByTestId('file-name');
    expect(name.textContent).toBe('example.ns.svg');
    act(() => {
      engine.setStatus({ dirty: true });
    });
    expect(name.textContent).toBe('example.ns.svg●');
  });

  it('T-0296 · R-NFR-04: names the menus in the screen language', () => {
    renderApp(fakeEngine(editCommands), { locale: 'ko' });
    expect(screen.getByRole('button', { name: '편집' })).toBeTruthy();
    expect(screen.getByRole('button', { name: '다이어그램' })).toBeTruthy();
  });

  it('T-1491 · UX GL2: Help › Algorithm gallery, right below User Guide, opens the gallery in the screen language', () => {
    const open = vi.spyOn(window, 'open').mockReturnValue(null);
    try {
      for (const [locale, galleryUrl, name] of [
        ['en', 'gallery/', 'Algorithm gallery'],
        ['ko', 'gallery/ko/', '알고리즘 갤러리'],
      ] as const) {
        const engine = fakeEngine(editCommands);
        renderApp(engine, { locale, galleryUrl });
        fireEvent.click(screen.getByRole('button', { name: locale === 'ko' ? '도움말' : 'Help' }));
        const menu = within(screen.getByRole('menu'));
        const gallery = menu.getByRole('menuitem', { name: new RegExp(`^${name}`) });
        const items = menu.getAllByRole('menuitem');
        expect(items[items.indexOf(gallery) - 1]?.textContent).toMatch(
          locale === 'ko' ? /^사용법/ : /^User Guide/,
        );
        fireEvent.click(gallery);
        expect(engine.ran).toEqual(['help.gallery']);
        expect(open).toHaveBeenLastCalledWith(galleryUrl, '_blank', 'noopener');
        cleanup();
      }
    } finally {
      open.mockRestore();
    }
  });

  it('T-2469: Help › Privacy Policy, between What’s New and About, opens the page the shell gives, and is missing without one', () => {
    const open = vi.spyOn(window, 'open').mockReturnValue(null);
    try {
      for (const [locale, privacyUrl, name, before, after] of [
        ['en', 'privacy/', 'Privacy Policy', /^What's New/, /^About/],
        ['ko', 'privacy/ko/', '개인정보 처리방침', /^이 버전에서/, /^AriadneNSD에 대하여/],
        ['de', 'privacy/de/', 'Datenschutz', /^Neu in/, /^Über/],
      ] as const) {
        const engine = fakeEngine(editCommands);
        renderApp(engine, { locale, privacyUrl });
        const help = { en: 'Help', ko: '도움말', de: 'Hilfe' }[locale];
        fireEvent.click(screen.getByRole('button', { name: help }));
        const menu = within(screen.getByRole('menu'));
        const privacy = menu.getByRole('menuitem', { name: new RegExp(`^${name}`) });
        const items = menu.getAllByRole('menuitem');
        expect(items[items.indexOf(privacy) - 1]?.textContent).toMatch(before);
        expect(items[items.indexOf(privacy) + 1]?.textContent).toMatch(after);
        fireEvent.click(privacy);
        expect(engine.ran).toEqual(['help.privacy']);
        expect(open).toHaveBeenLastCalledWith(privacyUrl, '_blank', 'noopener');
        cleanup();
      }
      const engine = fakeEngine(editCommands);
      renderApp(engine);
      fireEvent.click(screen.getByRole('button', { name: 'Help' }));
      expect(
        within(screen.getByRole('menu')).queryByRole('menuitem', { name: /^Privacy/ }),
      ).toBeNull();
    } finally {
      open.mockRestore();
    }
  });

  it('T-1172 · UX LG7: Help › Ask an AI to Draw, after Algorithm gallery, opens the guide’s AI part in the screen language', () => {
    const open = vi.spyOn(window, 'open').mockReturnValue(null);
    try {
      for (const [locale, manualUrl, name] of [
        ['en', 'manual/', 'Ask an AI to Draw'],
        ['ko', 'manual/ko/', 'AI에게 그려 달라고 하기'],
      ] as const) {
        const engine = fakeEngine(editCommands);
        renderApp(engine, { locale, manualUrl });
        fireEvent.click(screen.getByRole('button', { name: locale === 'ko' ? '도움말' : 'Help' }));
        const menu = within(screen.getByRole('menu'));
        const askAi = menu.getByRole('menuitem', { name: new RegExp(`^${name}`) });
        const items = menu.getAllByRole('menuitem');
        expect(items[items.indexOf(askAi) - 1]?.textContent).toMatch(
          locale === 'ko' ? /^알고리즘 갤러리/ : /^Algorithm gallery/,
        );
        fireEvent.click(askAi);
        expect(engine.ran).toEqual(['help.askAi']);
        expect(open).toHaveBeenLastCalledWith(`${manualUrl}#ai`, '_blank', 'noopener');
        cleanup();
      }
    } finally {
      open.mockRestore();
    }
  });
});

describe('toolbar block icons', () => {
  it('T-0297 · R-EDIT-01: click inserts after, Shift+click before, Ctrl+click wraps; process cannot wrap', () => {
    const engine = fakeEngine(editCommands);
    renderApp(engine);
    const ifIcon = screen.getByRole('button', { name: 'If' });
    fireEvent.click(ifIcon);
    fireEvent.click(ifIcon, { shiftKey: true });
    fireEvent.click(ifIcon, { ctrlKey: true });
    fireEvent.click(screen.getByRole('button', { name: 'Process' }), { ctrlKey: true });
    expect(engine.ran).toEqual([
      'block.insert.if',
      'block.insertBefore.if',
      'block.wrap.if',
      'block.insert.process',
    ]);
  });

  it('T-0298 · R-EDIT-09: a press that moves past 4 px hands a drag to the engine instead of clicking', () => {
    const engine = fakeEngine(editCommands);
    renderApp(engine);
    const ifIcon = screen.getByRole('button', { name: 'If' });
    fireEvent.pointerDown(ifIcon, { button: 0, clientX: 10, clientY: 10, pointerId: 1 });
    fireEvent.pointerMove(ifIcon, { clientX: 12, clientY: 12, pointerId: 1 });
    expect(engine.drags).toEqual([]);
    fireEvent.pointerMove(ifIcon, { clientX: 20, clientY: 10, pointerId: 1 });
    fireEvent.pointerUp(ifIcon, { pointerId: 1 });
    fireEvent.click(ifIcon);
    expect(engine.drags).toEqual(['if']);
    expect(engine.ran).toEqual([]);
  });

  it('T-0299: 02-interaction-rules: the tooltip names the block and the keys that do the same', () => {
    renderApp(fakeEngine(editCommands));
    expect(screen.getByRole('button', { name: 'If' }).getAttribute('title')).toContain('(ai)');
  });
});

describe('toolbar call block icon', () => {
  const callCommands = [
    ...editCommands,
    spec({
      id: 'block.insert.call',
      title: 'command.block.insert.call',
      keys: ['a c'],
      toolbar: { group: 3, order: 9, icon: 'block.call' },
    }),
    spec({
      id: 'block.insertBefore.call',
      title: 'command.block.insertBefore.call',
      keys: ['A c'],
    }),
  ];

  it('T-2628: the icon has the data-command of the insert command and no wrap: click, Shift+click and Ctrl+click', () => {
    const engine = fakeEngine(callCommands);
    renderApp(engine);
    const icon = screen.getByRole('button', { name: 'Call' });
    expect(icon.getAttribute('data-command')).toBe('block.insert.call');
    fireEvent.click(icon);
    fireEvent.click(icon, { shiftKey: true });
    fireEvent.click(icon, { ctrlKey: true });
    expect(engine.ran).toEqual([
      'block.insert.call',
      'block.insertBefore.call',
      'block.insert.call',
    ]);
  });

  it('T-2629: the tooltip has the form of the process block: insert below, Shift+click above, drag, and no wrap', () => {
    renderApp(fakeEngine(callCommands));
    const title = screen.getByRole('button', { name: 'Call' }).getAttribute('title') ?? '';
    expect(title).toBe('Call: insert below (ac) · Shift+click: above (Ac) · drag onto the diagram');
  });

  it('T-2630: a press that moves past 4 px starts a drag of a call block', () => {
    const engine = fakeEngine(callCommands);
    renderApp(engine);
    const icon = screen.getByRole('button', { name: 'Call' });
    fireEvent.pointerDown(icon, { button: 0, clientX: 10, clientY: 10, pointerId: 1 });
    fireEvent.pointerMove(icon, { clientX: 30, clientY: 10, pointerId: 1 });
    fireEvent.pointerUp(icon, { pointerId: 1 });
    fireEvent.click(icon);
    expect(engine.drags).toEqual(['call']);
    expect(engine.ran).toEqual([]);
  });
});

describe('toolbar wrap dropdown', () => {
  const wrapSpecs = (applies: true | 'reason.nothingSelected') =>
    (['if', 'while'] as const).map((kind, order) =>
      spec({
        id: `block.wrap.${kind}`,
        title: `command.block.wrap.${kind}`,
        menu: { menu: 'diagram', group: 2, order, submenu: 'wrap' },
        when: () => applies,
      }),
    );

  it('T-1385 · UX TB2: the wrap icon is a 22 × 16 block-style picture with a solid inner box', () => {
    renderApp(fakeEngine(wrapSpecs(true)));
    const icon = screen.getByRole('button', { name: 'Wrap' }).querySelector('svg');
    expect(icon?.getAttribute('class')).toBe('ans-block-icon');
    expect([icon?.getAttribute('width'), icon?.getAttribute('height')]).toEqual(['22', '16']);
    const boxes = [...(icon?.querySelectorAll('rect') ?? [])];
    expect(boxes).toHaveLength(2);
    expect(boxes.some((box) => box.hasAttribute('stroke-dasharray'))).toBe(false);
  });

  it('T-1386 · UX TB3: with nothing to wrap the button is dimmed, tells why and runs a wrap command instead of opening', () => {
    for (const locale of ['en', 'ko'] as const) {
      const engine = fakeEngine(wrapSpecs('reason.nothingSelected'));
      renderApp(engine, { locale });
      const button = screen.getByRole('button', { name: locale === 'ko' ? '감싸기' : 'Wrap' });
      expect(button.getAttribute('aria-disabled')).toBe('true');
      expect(button.getAttribute('title')).toBe(
        locale === 'ko' ? '먼저 블록을 선택하세요.' : 'Select a block first.',
      );
      fireEvent.click(button);
      // Enter and Space on a button arrive as a click with detail 0.
      fireEvent.click(button, { detail: 0 });
      expect(screen.queryByRole('menu')).toBeNull();
      expect(engine.ran).toEqual(['block.wrap.if', 'block.wrap.if']);
      cleanup();
    }
  });

  it('T-1387 · UX TB3: with something to wrap the button opens the list of wrap commands', () => {
    const engine = fakeEngine(wrapSpecs(true));
    renderApp(engine);
    const button = screen.getByRole('button', { name: 'Wrap' });
    expect(button.hasAttribute('aria-disabled')).toBe(false);
    expect(button.getAttribute('title')).toBe('Wrap');
    fireEvent.click(button);
    const menu = screen.getByRole('menu', { name: 'Wrap' });
    expect(within(menu).getAllByRole('menuitem')).toHaveLength(2);
    expect(engine.ran).toEqual([]);
  });

  it('T-3709: 03-editor 2.6: a list that disappears because nothing applies any more is not open', () => {
    let applies = true;
    const engine = fakeEngine(
      wrapSpecs(true).map((command) => ({
        ...command,
        when: () => (applies ? (true as const) : ('reason.nothingSelected' as const)),
      })),
    );
    renderApp(engine);
    fireEvent.click(screen.getByRole('button', { name: 'Wrap' }));
    expect(engine.overlays).toEqual(['toolbarList']);
    applies = false;
    act(() => {
      engine.changeCommands();
    });
    expect(screen.queryByRole('menu')).toBeNull();
    expect(engine.overlays).toEqual([]);
  });

  it('T-3208 · UX TB5: every command of the list has the picture of its block before the title', () => {
    renderApp(
      fakeEngine(
        wrapKinds.map((kind, order) =>
          spec({
            id: `block.wrap.${kind}`,
            title: `command.block.wrap.${kind}`,
            menu: { menu: 'diagram', group: 2, order, submenu: 'wrap' },
            when: () => true,
          }),
        ),
      ),
    );
    fireEvent.click(screen.getByRole('button', { name: 'Wrap' }));
    const items = within(screen.getByRole('menu', { name: 'Wrap' })).getAllByRole('menuitem');
    expect(items).toHaveLength(7);
    const pictures = items.map((item) => item.querySelector('svg.ans-block-icon')?.innerHTML);
    for (const [index, kind] of wrapKinds.entries()) {
      const { container, unmount } = render(<BlockIcon kind={kind} />);
      expect(pictures[index]).toBe(container.querySelector('svg')?.innerHTML);
      unmount();
    }
    expect(new Set(pictures).size).toBe(7);
    // The picture is for the eye only: the item's name stays the command's title.
    expect(items[0]?.textContent).toBe('Wrap in If');
  });
});

describe('command palette', () => {
  const views: ReadonlyArray<CommandView> = ['Undo', 'Cut', 'Wrap in If', 'Wrap in While'].map(
    (title) => ({
      id: title,
      title,
      keys: [],
      menu: null,
      toolbar: null,
      context: [],
      isEnabled: true,
      reason: null,
      checked: null,
    }),
  );

  it('T-0300 · R-EDIT-24: finds commands by part of the name, recent ones first', () => {
    expect(paletteRows(views, 'wrap', []).map((row) => row.id)).toEqual([
      'Wrap in If',
      'Wrap in While',
    ]);
    expect(paletteRows(views, 'WRAP', ['Wrap in While']).map((row) => row.id)).toEqual([
      'Wrap in While',
      'Wrap in If',
    ]);
    expect(paletteRows(views, '', []).length).toBe(4);
  });

  it('T-0301 · R-EDIT-24: opens from its command, shows Vim keys, runs the picked row with Enter', () => {
    const engine = fakeEngine(editCommands);
    renderApp(engine);
    act(() => {
      engine.handle.commands.run('edit.commandPalette');
    });
    const input = screen.getByRole('combobox', { name: 'Command palette' });
    fireEvent.change(input, { target: { value: 'cut' } });
    // "Cut" and "Keyboard Shortcuts" both contain "cut"; the first row is picked.
    const options = screen.getAllByRole('option');
    expect(options[0]?.textContent).toBe('CutddCtrl+X');
    expect(options[0]?.getAttribute('aria-selected')).toBe('true');
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(engine.ran).toEqual(['edit.commandPalette', 'edit.cut']);
    expect(screen.queryByRole('combobox')).toBeNull();
  });

  it('T-3527 · UX MI1: a row of a block kind has its icon before the name; the others keep its place empty', () => {
    const engine = fakeEngine(editCommands);
    renderApp(engine);
    act(() => {
      engine.handle.commands.run('edit.commandPalette');
    });
    const rows = screen.getAllByRole('option');
    const hasIcon = (row: HTMLElement): boolean => row.querySelector('.ans-block-icon') !== null;
    expect(rows.every((row) => row.firstElementChild?.className === 'ans-palette-icon')).toBe(true);
    expect(rows.filter(hasIcon).map((row) => row.querySelector('.ans-title')?.textContent)).toEqual(
      rows
        .map((row) => row.querySelector('.ans-title')?.textContent ?? '')
        .filter((title) => /^(Insert|Wrap in) /.test(title)),
    );
    expect(rows.some(hasIcon)).toBe(true);
  });

  it('T-0302 · R-EDIT-24: moves with ↑ ↓ and closes with Esc without running', () => {
    const engine = fakeEngine(editCommands);
    renderApp(engine);
    act(() => {
      engine.handle.commands.run('edit.commandPalette');
    });
    const input = screen.getByRole('combobox');
    fireEvent.change(input, { target: { value: 'insert' } });
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    const selected = screen
      .getAllByRole('option')
      .find((option) => option.getAttribute('aria-selected') === 'true');
    expect(selected?.textContent).toContain('Insert Process');
    fireEvent.keyDown(input, { key: 'Escape' });
    expect(screen.queryByRole('combobox')).toBeNull();
    expect(engine.ran).toEqual(['edit.commandPalette']);
  });
});

describe('status bar', () => {
  it('T-0303: 06-web 7: shows what is selected and the latest notice', () => {
    const engine = fakeEngine(editCommands);
    renderApp(engine);
    expect(screen.getByTestId('selection').textContent).toBe('Nothing selected');
    act(() => {
      engine.setChrome({
        selection: 'selection.if',
        notice: {
          id: 1,
          message: { key: 'notice.copied', params: { count: 2 } },
          kind: 'notice',
          level: 'info',
        },
      });
    });
    expect(screen.getByTestId('selection').textContent).toBe('If block');
    expect(screen.getByRole('status').textContent).toContain('Copied 2 block(s).');
  });

  it('T-0304: 09-visual-design 7.1: shows the editing mode and the zoom', () => {
    const engine = fakeEngine([
      ...editCommands,
      spec({ id: 'view.zoom.reset', title: 'command.view.zoom.reset', edits: false }),
    ]);
    renderApp(engine);
    act(() => {
      engine.setChrome({ mode: 'editing', zoom: 1.5 });
    });
    expect(screen.getByRole('status').textContent).toContain('-- EDIT --');
    expect(screen.getByRole('button', { name: 'Zoom to 100%' }).textContent).toBe('150%');
  });
});

describe('key hint', () => {
  const rows = [
    { step: 'i', command: 'block.insert.if' },
    { step: 'w', command: 'block.wrap.if' },
  ];

  it('T-0306 · R-EDIT-04: lists the second keys when the engine says the hint is due, and hides after', () => {
    const engine = fakeEngine(editCommands);
    renderApp(engine);
    act(() => {
      engine.setChrome({ pendingKeys: 'a' });
    });
    expect(screen.queryByRole('listbox')).toBeNull();
    act(() => {
      engine.setChrome({ isKeyHintShown: true, keyHintTitle: 'keyHint.a', keyHintRows: rows });
    });
    const hint = screen.getByRole('listbox');
    expect(hint.textContent).toContain('Insert below');
    expect(hint.textContent).toContain('iInsert If Below');
    act(() => {
      engine.setChrome({ pendingKeys: null, isKeyHintShown: false, keyHintRows: [] });
    });
    expect(screen.queryByRole('listbox')).toBeNull();
  });

  it('T-2910 · UX K1: the chosen row is aria-selected, the others are not', () => {
    const engine = fakeEngine(editCommands);
    renderApp(engine);
    act(() => {
      engine.setChrome({ pendingKeys: 'a', isKeyHintShown: true, keyHintRows: rows });
    });
    const options = screen.getAllByRole('option');
    expect(options.map((option) => option.getAttribute('aria-selected'))).toEqual([
      'false',
      'false',
    ]);
    act(() => {
      engine.setChrome({ keyHintIndex: 1 });
    });
    expect(screen.getAllByRole('option').map((o) => o.getAttribute('aria-selected'))).toEqual([
      'false',
      'true',
    ]);
  });

  it('T-3526 · UX MI1: a row of a block kind has its icon between the key and the name, other rows have none', () => {
    const engine = fakeEngine(editCommands);
    renderApp(engine);
    act(() => {
      engine.setChrome({
        pendingKeys: 'a',
        isKeyHintShown: true,
        keyHintRows: [
          { step: 'i', command: 'block.insert.if' },
          { step: 'c', command: 'block.insertBefore.call' },
          { step: 'd', command: 'edit.cut' },
        ],
      });
    });
    const parts = screen
      .getAllByRole('option')
      .map((row) => [...row.children].map((child) => child.tagName.toLowerCase()));
    expect(parts).toEqual([
      ['kbd', 'svg', 'span'],
      ['kbd', 'svg', 'span'],
      ['kbd', 'span'],
    ]);
  });

  it('T-2911 · UX K1: the pointer over a row chooses it, a click runs it, and pressing keeps the keys on the diagram', () => {
    const engine = fakeEngine(editCommands);
    renderApp(engine);
    act(() => {
      engine.setChrome({ pendingKeys: 'a', isKeyHintShown: true, keyHintRows: rows });
    });
    const optionAt = (index: number): HTMLElement => {
      const found = screen.getAllByRole('option')[index];
      if (found === undefined) throw new Error('no such row');
      return found;
    };
    fireEvent.pointerEnter(optionAt(1));
    expect(engine.hovered).toEqual([1]);
    // A mouse down on the hint is default-prevented, so the diagram keeps the focus.
    expect(fireEvent.mouseDown(optionAt(0))).toBe(false);
    fireEvent.click(optionAt(1));
    expect(engine.hintRuns).toEqual([1]);
  });
});

describe('modals', () => {
  it('T-0307 · R-EDIT-21: `?` opens the key table with Vim and standard columns, Esc closes it', () => {
    const engine = fakeEngine(editCommands);
    renderApp(engine);
    act(() => {
      engine.handle.commands.run('help.shortcuts');
    });
    const dialog = screen.getByRole('dialog', { name: 'Keyboard Shortcuts' });
    const cutRow = within(dialog).getByText('Cut').closest('tr');
    expect(cutRow?.textContent).toBe('CutddCtrl+X');
    fireEvent.keyDown(dialog, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('T-1300 · UX W4: About links to the documentation and the repository in a new tab, in the screen language', () => {
    for (const [locale, title, docs, docsUrl, repository] of [
      [
        'en',
        'About AriadneNSD',
        'Documentation',
        'https://ariadnensd.com/about',
        'GitHub repository',
      ],
      ['ko', 'AriadneNSD에 대하여', '문서', 'https://ariadnensd.com/about/ko', 'GitHub 저장소'],
    ] as const) {
      const engine = fakeEngine(editCommands);
      renderApp(engine, { locale });
      act(() => {
        engine.handle.commands.run('help.about');
      });
      const dialog = within(screen.getByRole('dialog', { name: title }));
      for (const [label, href] of [
        [docs, docsUrl],
        [repository, 'https://github.com/reddiana/AriadneNSD'],
      ] as const) {
        // The full address is the link text, under its label.
        const link = dialog.getByRole('link', { name: href });
        expect(link.getAttribute('href')).toBe(href);
        expect(link.closest('div')?.querySelector('dt')?.textContent).toBe(label);
        expect(link.getAttribute('target')).toBe('_blank');
        expect(link.getAttribute('rel')).toBe('noopener noreferrer');
      }
      cleanup();
    }
  });

  it('T-2945 · ADR-0064: About shows the shell’s, core’s and the editor’s version, in every language', () => {
    for (const [locale, title, text] of [
      ['en', 'About AriadneNSD', `Version 2.5.1 · core ${coreVersion} · editor ${editorVersion}`],
      ['ko', 'AriadneNSD에 대하여', `버전 2.5.1 · core ${coreVersion} · editor ${editorVersion}`],
      ['de', 'Über AriadneNSD', `Version 2.5.1 · core ${coreVersion} · editor ${editorVersion}`],
    ] as const) {
      const engine = fakeEngine(editCommands);
      renderApp(engine, { locale });
      act(() => {
        engine.handle.commands.run('help.about');
      });
      const dialog = screen.getByRole('dialog', { name: title });
      expect(dialog.querySelector('.ans-about-head .ans-note')?.textContent, locale).toBe(text);
      cleanup();
    }
  });

  it('T-2946 · ADR-0063: Help has What’s New unless the shell turns it off (Obsidian has release notes)', () => {
    for (const [hasWhatsNew, shown] of [
      [undefined, true],
      [true, true],
      [false, false],
    ] as const) {
      const engine = fakeEngine(editCommands);
      renderApp(engine, hasWhatsNew === undefined ? {} : { hasWhatsNew });
      fireEvent.click(screen.getByRole('button', { name: 'Help' }));
      const item = within(screen.getByRole('menu')).queryByRole('menuitem', {
        name: /^What's New/,
      });
      expect(item !== null, String(hasWhatsNew)).toBe(shown);
      cleanup();
    }
  });

  it('T-2947 · ADR-0063: the editor keeps the version the shell gave it', () => {
    const host = document.createElement('div');
    const handle = createEditor({
      host,
      shellVersion: '3.4.5',
      settings: memorySettings(),
      appearance: { scheme: 'light', uiFont: 'sans-serif' },
      doc: { store: memoryStore(), text: null },
      fonts: () => Promise.reject(new Error('not saved in this test')),
      clipboard: memoryClipboard(),
    });
    expect(handle.shellVersion).toBe('3.4.5');
  });

  it('T-1493: About shows the picture logo, the word logo and the version in the middle on top, before the rest, in a narrow modal (M74 A1)', async () => {
    const engine = fakeEngine(editCommands);
    renderApp(engine);
    act(() => {
      engine.handle.commands.run('help.about');
    });
    const dialog = screen.getByRole('dialog', { name: 'About AriadneNSD' });
    expect(dialog.getAttribute('data-size')).toBe('narrow');
    // The word logo carries the name; the picture beside it is decoration (alt "").
    const word = await within(dialog).findByRole('img', { name: 'AriadneNSD' });
    expect(word.getAttribute('class')).toBe('ans-about-wordmark');
    const head = word.parentElement;
    expect(head?.getAttribute('class')).toBe('ans-about-head');
    const [picture, wordmark, version] = [...(head?.children ?? [])];
    expect(picture?.getAttribute('class')).toBe('ans-about-logo');
    expect(picture?.getAttribute('alt')).toBe('');
    for (const img of [picture, wordmark]) {
      expect(img?.getAttribute('src')).toMatch(/^data:image\/svg\+xml,%3Csvg/);
    }
    expect([picture?.getAttribute('width'), picture?.getAttribute('height')]).toEqual([
      '128',
      '128',
    ]);
    expect(version?.textContent).toBe(
      `Version 2.5.1 · core ${coreVersion} · editor ${editorVersion}`,
    );
    expect(head?.children).toHaveLength(3);
    expect(head?.nextElementSibling?.textContent).toBe('A Nassi-Shneiderman diagram editor.');
  });

  it('T-1301 · UX W4: the About links take the keyboard focus, and Esc on a link closes the modal', () => {
    const engine = fakeEngine(editCommands);
    renderApp(engine);
    act(() => {
      engine.handle.commands.run('help.about');
    });
    const dialog = screen.getByRole('dialog', { name: 'About AriadneNSD' });
    const links = within(dialog).getAllByRole('link');
    expect(links).toHaveLength(2);
    for (const link of links) {
      expect(link.hasAttribute('tabindex')).toBe(false);
      link.focus();
      expect(document.activeElement).toBe(link);
    }
    fireEvent.keyDown(within(dialog).getByRole('link', { name: 'https://ariadnensd.com/about' }), {
      key: 'Escape',
    });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('T-0308 · UX W5: preferences show the user settings and write a change to the settings store', () => {
    const settings = memorySettings();
    const engine = fakeEngine(editCommands, [
      {
        id: 'keyHint',
        title: 'setting.keyHint',
        values: [true, false],
        defaultValue: true,
        scope: 'user',
      },
      {
        id: 'headerStyle',
        title: 'setting.autoSave',
        values: ['box', 'title'],
        defaultValue: 'box',
        scope: 'document',
      },
    ]);
    renderApp(engine, { settings });
    act(() => {
      engine.handle.commands.run('file.preferences');
    });
    const dialog = screen.getByRole('dialog', { name: 'Preferences' });
    expect(within(dialog).queryByLabelText('Save automatically')).toBeNull();
    fireEvent.change(within(dialog).getByLabelText('Show the key hint'), {
      target: { value: '1' },
    });
    expect(settings.get('keyHint')).toBe(false);
  });

  it('T-0309 · UX W5: document settings write through the engine', () => {
    const engine = fakeEngine(editCommands, [
      {
        id: 'headerStyle',
        title: 'setting.autoSave',
        values: ['box', 'title'],
        defaultValue: 'box',
        scope: 'document',
      },
    ]);
    renderApp(engine);
    act(() => {
      engine.handle.commands.run('diagram.documentSettings');
    });
    fireEvent.change(screen.getByLabelText('Save automatically'), { target: { value: '1' } });
    expect(engine.handle.documentSetting('headerStyle')).toBe('title');
    expect(screen.getByLabelText<HTMLSelectElement>('Save automatically').value).toBe('1');
  });

  it('T-0813: ADR-0041: the language of drawn labels shows a faint hint and each language in its own name', () => {
    const engine = fakeEngine(editCommands, [
      {
        id: 'document.locale',
        title: 'setting.documentLocale',
        hint: 'setting.documentLocale.hint',
        values: ['en', 'ko'],
        valueTitles: ['setting.uiLocale.en', 'setting.uiLocale.ko'],
        defaultValue: 'en',
        scope: 'document',
      },
    ]);
    renderApp(engine, { locale: 'ko' });
    act(() => {
      engine.handle.commands.run('diagram.documentSettings');
    });
    const select = screen.getByLabelText<HTMLSelectElement>('그림 문구의 언어');
    const hint = screen.getByText('참 · 거짓, ⋯ 블록 n개');
    expect(hint.className).toBe('ans-field-hint');
    expect(select.getAttribute('aria-describedby')).toBe(hint.id);
    expect([...select.options].map((option) => option.textContent)).toEqual(['English', '한국어']);
    fireEvent.change(select, { target: { value: '1' } });
    expect(engine.handle.documentSetting('document.locale')).toBe('ko');
  });

  it('T-4082: the words of If branches are offered in a German document only', () => {
    const engine = fakeEngine(editCommands, [
      {
        id: 'document.locale',
        title: 'setting.documentLocale',
        values: ['en', 'de'],
        defaultValue: 'en',
        scope: 'document',
      },
      {
        id: 'document.ifLabels',
        title: 'setting.ifLabels',
        values: ['ja-nein', 'wahr-falsch'],
        valueTitles: ['setting.ifLabels.ja-nein', 'setting.ifLabels.wahr-falsch'],
        defaultValue: 'ja-nein',
        scope: 'document',
        shownWhen: { id: 'document.locale', value: 'de' },
      },
    ]);
    renderApp(engine);
    act(() => {
      engine.handle.commands.run('diagram.documentSettings');
    });
    expect(screen.queryByLabelText('Labels of If branches')).toBeNull();
    act(() => {
      engine.handle.setDocumentSetting('document.locale', 'de');
    });
    const select = screen.getByLabelText<HTMLSelectElement>('Labels of If branches');
    expect([...select.options].map((option) => option.textContent)).toEqual([
      'ja · nein',
      'wahr · falsch',
    ]);
  });
});

describe('canvas slot', () => {
  it('T-0310: ADR-0010: puts the engine element between the toolbar and the status bar', () => {
    renderApp(fakeEngine(editCommands));
    const canvas = screen.getByTestId('engine-canvas');
    expect(canvas.parentElement?.className).toBe('ans-canvas-slot');
  });
});

describe('context menu', () => {
  const contextCommands = [
    ...editCommands.map((command) =>
      command.id === 'edit.cut' || command.id === 'edit.undo'
        ? { ...command, context: ['blocks' as const] }
        : command,
    ),
  ];

  it('T-0311: 03-editor 5: lists the commands for the selection', () => {
    const engine = fakeEngine(contextCommands);
    renderApp(engine);
    act(() => {
      engine.openContextMenu({ x: 40, y: 50 });
    });
    const menu = screen.getByRole('menu', { name: 'Context menu' });
    const [cut, undo, ...others] = within(menu).getAllByRole('menuitem');
    if (cut === undefined || undo === undefined) throw new Error('two items expected');
    expect(others).toEqual([]);
    expect(cut.textContent).toContain('Cut');
    // A command with no line of its own in the menu's table still shows, at the end.
    expect(undo.textContent).toContain('Undo');
    // Opened from the keyboard or the mouse, the first item has the focus; j moves down.
    expect(document.activeElement).toBe(cut);
    fireEvent.keyDown(cut, { key: 'j', code: 'KeyJ' });
    expect(document.activeElement).toBe(undo);
    fireEvent.click(cut);
    expect(engine.ran).toEqual(['edit.cut']);
    expect(screen.queryByRole('menu', { name: 'Context menu' })).toBeNull();
  });

  it('T-0312: closes on Esc', () => {
    const engine = fakeEngine(contextCommands);
    renderApp(engine);
    act(() => {
      engine.openContextMenu({ x: 40, y: 50 });
    });
    const [first] = screen.getAllByRole('menuitem');
    if (first === undefined) throw new Error('an item expected');
    fireEvent.keyDown(first, { key: 'Escape' });
    expect(screen.queryByRole('menu', { name: 'Context menu' })).toBeNull();
  });
});

describe('dialogs and notices from the shell', () => {
  it('T-0313: 06-web 2: a dialog asks in a modal; the confirm button answers', () => {
    const engine = fakeEngine(editCommands);
    renderApp(engine);
    const answers: (string | null)[] = [];
    act(() => {
      engine.setChrome({
        dialog: {
          id: 1,
          message: 'Restore them?',
          input: null,
          confirm: 'Restore',
          cancel: 'Discard',
          other: null,
          answer: (value) => answers.push(value),
          answerOther: () => answers.push('other'),
          dismiss: () => answers.push('dismissed'),
        },
      });
    });
    expect(screen.getByRole('dialog').textContent).toContain('Restore them?');
    fireEvent.click(screen.getByRole('button', { name: 'Restore' }));
    expect(answers).toEqual(['']);
  });

  it('T-1127 · UX LG6: a dialog that reports has its own title and keeps the lines of its message', () => {
    const engine = fakeEngine(editCommands);
    renderApp(engine);
    act(() => {
      engine.setChrome({
        dialog: {
          id: 1,
          title: 'AriadneNSD',
          message: 'This share link is damaged.\nReason: the link is not base64url',
          input: null,
          confirm: 'Copy Reason',
          cancel: 'Close',
          other: null,
          answer: () => undefined,
          answerOther: () => undefined,
          dismiss: () => undefined,
        },
      });
    });
    const dialog = screen.getByRole('dialog', { name: 'AriadneNSD' });
    expect(within(dialog).getByText(/Reason: the link is not base64url/).textContent).toBe(
      'This share link is damaged.\nReason: the link is not base64url',
    );
    expect(screen.queryByRole('dialog', { name: 'Question' })).toBeNull();
  });

  it('T-0314 · UX US2: a text dialog answers the typed text; Cancel answers, Esc and the close button only dismiss', () => {
    const engine = fakeEngine(editCommands);
    renderApp(engine);
    const answers: (string | null)[] = [];
    act(() => {
      engine.setChrome({
        dialog: {
          id: 2,
          message: 'File name:',
          input: 'a.ns.svg',
          confirm: 'choice.ok',
          cancel: 'choice.cancel',
          other: null,
          answer: (value) => answers.push(value),
          answerOther: () => answers.push('other'),
          dismiss: () => answers.push('dismissed'),
        },
      });
    });
    const box = screen.getByRole('textbox');
    fireEvent.change(box, { target: { value: 'b.ns.svg' } });
    fireEvent.click(screen.getByRole('button', { name: 'OK' }));
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(answers).toEqual(['b.ns.svg', null, 'dismissed', 'dismissed']);
  });

  it('T-0825: US1: a question with three answers shows the third button before cancel', () => {
    const engine = fakeEngine(editCommands);
    renderApp(engine);
    const answers: (string | null)[] = [];
    act(() => {
      engine.setChrome({
        dialog: {
          id: 3,
          message: 'Save it?',
          input: null,
          confirm: 'Save',
          cancel: 'choice.cancel',
          other: 'Discard and Open',
          answer: (value) => answers.push(value),
          answerOther: () => answers.push('other'),
          dismiss: () => answers.push('dismissed'),
        },
      });
    });
    const buttons = within(screen.getByRole('dialog')).getAllByRole('button');
    expect(buttons.map((button) => button.textContent).slice(-3)).toEqual([
      'Discard and Open',
      'Cancel',
      'Save',
    ]);
    fireEvent.click(screen.getByRole('button', { name: 'Discard and Open' }));
    expect(answers).toEqual(['other']);
  });

  it('T-0315: 06-web 7: a warning stays in the status bar until it is closed', () => {
    vi.useFakeTimers();
    try {
      const engine = fakeEngine(editCommands);
      renderApp(engine);
      act(() => {
        engine.setChrome({
          notice: { id: 7, message: 'Saved as a copy.', kind: 'warning', level: 'warn' },
        });
      });
      act(() => {
        vi.advanceTimersByTime(20_000);
      });
      const statusBar = within(screen.getByRole('status'));
      expect(statusBar.getByText('Saved as a copy.')).toBeTruthy();
      fireEvent.click(statusBar.getByRole('button', { name: 'Close the message' }));
      expect(statusBar.queryByText('Saved as a copy.')).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });
});

describe('picker (interaction rules "호출 블록")', () => {
  const pickerOf = (answers: (number | null)[]) => ({
    id: 1,
    title: 'picker.callTarget',
    items: [
      { title: 'sort(xs)', isLiteral: true },
      { title: 'merge(a, b)', isLiteral: true },
      { title: 'picker.newMethod', isLiteral: false },
    ],
    x: 40,
    y: 50,
    active: 1,
    choose: (index: number | null) => answers.push(index),
  });

  it('T-0316 · R-BLK-07: lists the Methods and "new Method"; j k move from the active one, Enter chooses', () => {
    const engine = fakeEngine(editCommands);
    renderApp(engine);
    const answers: (number | null)[] = [];
    act(() => {
      engine.setChrome({ picker: pickerOf(answers) });
    });
    const menu = screen.getByRole('menu', { name: 'Method to call' });
    const items = within(menu).getAllByRole('menuitem');
    expect(items.map((item) => item.textContent)).toEqual([
      'sort(xs)1',
      'merge(a, b)2',
      'New Method, and call it3',
    ]);
    expect(document.activeElement).toBe(items[1]);
    fireEvent.keyDown(menu, { key: 'j', code: 'KeyJ' });
    expect(document.activeElement).toBe(items[2]);
    fireEvent.keyDown(menu, { key: 'j', code: 'KeyJ' });
    expect(document.activeElement).toBe(items[0]);
    const [first] = items;
    if (first === undefined) throw new Error('an item expected');
    fireEvent.click(first);
    expect(answers).toEqual([0]);
  });

  it('T-0317: 08-keymap: a digit chooses at once, Esc closes', () => {
    const engine = fakeEngine(editCommands);
    renderApp(engine);
    const answers: (number | null)[] = [];
    act(() => {
      engine.setChrome({ picker: pickerOf(answers) });
    });
    const menu = screen.getByRole('menu', { name: 'Method to call' });
    fireEvent.keyDown(menu, { key: '3', code: 'Digit3' });
    fireEvent.keyDown(menu, { key: 'Escape' });
    expect(answers).toEqual([2, null]);
  });
});

describe('the dialog modal', () => {
  const dialogOf = (fields: Partial<Dialog>, answers: unknown[]): Dialog => ({
    id: 1,
    message: 'question.pastedDocument',
    input: null,
    confirm: 'choice.openAsNew',
    cancel: 'choice.cancel',
    other: null,
    answer: (value) => answers.push(value),
    answerOther: () => answers.push('other'),
    dismiss: () => answers.push('dismissed'),
    answerSecond: () => answers.push('second'),
    ...fields,
  });

  it('T-1394 · UX JP2: the question about a pasted document has "Paste as Text" between cancel and "Open as New Document"', () => {
    const answers: unknown[] = [];
    const engine = fakeEngine(editCommands);
    renderApp(engine);
    act(() => {
      engine.setChrome({
        dialog: dialogOf({ second: 'choice.pasteAsText' }, answers),
      });
    });
    const dialog = within(screen.getByRole('dialog'));
    const buttons = dialog.getAllByRole('button').map((button) => button.textContent);
    expect(buttons.slice(-3)).toEqual(['Cancel', 'Paste as Text', 'Open as New Document']);
    fireEvent.click(dialog.getByRole('button', { name: 'Paste as Text' }));
    fireEvent.click(dialog.getByRole('button', { name: 'Open as New Document' }));
    expect(answers).toEqual(['second', '']);
  });

  it('T-1395 · UX JP3: a text box of several lines keeps Enter for a new line and answers with Ctrl+Enter', () => {
    const answers: unknown[] = [];
    const engine = fakeEngine(editCommands);
    renderApp(engine);
    act(() => {
      engine.setChrome({
        dialog: dialogOf({ message: 'Paste it:', input: '', isMultiline: true }, answers),
      });
    });
    const box = screen.getByRole('textbox', { name: 'Paste it:' });
    expect(box.tagName).toBe('TEXTAREA');
    fireEvent.change(box, { target: { value: '{\n}' } });
    fireEvent.keyDown(box, { key: 'Enter' });
    expect(answers).toEqual([]);
    fireEvent.keyDown(box, { key: 'Enter', ctrlKey: true });
    expect(answers).toEqual(['{\n}']);
  });

  it('T-3735 · UX BC1: checkboxes start as given, and the confirm button waits for a tick', () => {
    const answers: unknown[] = [];
    const engine = fakeEngine(editCommands);
    renderApp(engine);
    act(() => {
      engine.setChrome({
        dialog: dialogOf(
          {
            message: 'Which?',
            confirm: 'Clear',
            checks: [
              { id: 'a', title: 'Files', detail: '3', isChecked: true },
              { id: 'b', title: 'Documents', warning: 'No copy', isChecked: false },
            ],
            answerChecks: (ids) => answers.push(ids),
          },
          answers,
        ),
      });
    });
    const files = screen.getByRole<HTMLInputElement>('checkbox', { name: /Files/ });
    const documents = screen.getByRole<HTMLInputElement>('checkbox', { name: /Documents/ });
    const confirm = screen.getByRole<HTMLButtonElement>('button', { name: 'Clear' });
    expect([files.checked, documents.checked]).toEqual([true, false]);
    expect(document.activeElement).toBe(files);
    expect(screen.getByText('No copy').tagName).toBe('SMALL');
    fireEvent.click(files);
    expect(confirm.disabled).toBe(true);
    const form = confirm.closest('form');
    if (form === null) throw new Error('no form');
    fireEvent.submit(form);
    expect(answers).toEqual([]);
    fireEvent.click(documents);
    fireEvent.click(confirm);
    expect(answers).toEqual([['b']]);
  });

  it('T-1447 · BUG-18 · UX RO1: 06-web 2: the view-only label tells why when another tab edits the file, and a tooltip says how to leave', () => {
    const engine = fakeEngine(editCommands);
    renderApp(engine);
    act(() => {
      engine.setStatus({ readOnly: true });
    });
    const plain = document.querySelector('.ans-read-only');
    expect(plain?.textContent).toBe('View only');
    expect(plain?.getAttribute('title')).toBeNull();
    act(() => {
      engine.setStatus({ readOnly: true, readOnlyReason: 'otherTab' });
    });
    const label = document.querySelector('.ans-read-only');
    expect(label?.textContent).toBe('View only · editing in another tab');
    expect(label?.getAttribute('title')).toBe('Close that tab to edit here.');
    act(() => {
      engine.setStatus({ readOnly: false });
    });
    expect(document.querySelector('.ans-read-only')).toBeNull();
  });
});

describe('the zoom buttons (M76 Z1)', () => {
  /** The three zoom commands over a fake zoom, kept in the chrome state as the engine does. */
  function zoomEngine(start: number) {
    let zoom = start;
    const range = { min: 0.5, max: 2, step: 0.1 };
    const engine = fakeEngine([
      ...(
        [
          ['view.zoom.in', 'command.view.zoom.in', '+', (z: number) => z + range.step],
          ['view.zoom.out', 'command.view.zoom.out', '-', (z: number) => z - range.step],
          ['view.zoom.reset', 'command.view.zoom.reset', 'Ctrl+0', () => 1],
        ] as const
      ).map(([id, title, key, next]) =>
        spec({
          id,
          title,
          keys: [key],
          edits: false,
          when: () => {
            const to = Math.min(range.max, Math.max(range.min, next(zoom)));
            return Math.abs(to - zoom) < 1e-9 ? 'reason.zoomLimit' : true;
          },
          run: () => {
            zoom = Math.min(range.max, Math.max(range.min, next(zoom)));
            engine.setChrome({ zoom });
            engine.changeCommands();
          },
        }),
      ),
    ]);
    renderApp(engine);
    act(() => {
      engine.setChrome({ zoom });
    });
    const toolbar = screen.getByRole('group', { name: 'Zoom' });
    return {
      engine,
      zoomIn: within(toolbar).getByRole('button', { name: 'Zoom In' }),
      zoomOut: within(toolbar).getByRole('button', { name: 'Zoom Out' }),
      level: within(toolbar).getByRole('button', { name: 'Zoom to 100%' }),
    };
  }

  it('T-1510: [zoom out] [NN%] [zoom in] change the zoom with one click each, in that order', () => {
    const { engine, zoomIn, zoomOut, level } = zoomEngine(1);
    const order = [zoomOut, level, zoomIn].map((button) => button.dataset.command);
    expect(order).toEqual(['view.zoom.out', 'view.zoom.reset', 'view.zoom.in']);
    expect(level.textContent).toBe('100%');
    expect(zoomIn.title).toBe('Zoom In (+)');
    fireEvent.click(zoomIn);
    expect(level.textContent).toBe('110%');
    fireEvent.click(zoomOut);
    fireEvent.click(zoomOut);
    expect(level.textContent).toBe('90%');
    expect(engine.ran).toEqual(['view.zoom.in', 'view.zoom.out', 'view.zoom.out']);
  });

  it('T-1511: the zoom level goes back to 100% when clicked, and stays readable at 100%', () => {
    const { engine, level } = zoomEngine(1.5);
    expect(level.textContent).toBe('150%');
    expect(level.title).toBe('Zoom to 100% (Ctrl+0)');
    fireEvent.click(level);
    expect(level.textContent).toBe('100%');
    expect(level.hasAttribute('aria-disabled')).toBe(false);
    fireEvent.click(level);
    expect(engine.ran).toEqual(['view.zoom.reset', 'view.zoom.reset']);
  });

  it('T-1512 · UX DD1: a zoom button at its limit is dimmed with the reason, and a click still runs it', () => {
    const { engine, zoomIn, zoomOut } = zoomEngine(2);
    expect(zoomIn.getAttribute('aria-disabled')).toBe('true');
    expect(zoomIn.title).toBe('The zoom is at its limit.');
    expect(zoomOut.getAttribute('aria-disabled')).toBe('false');
    fireEvent.click(zoomIn);
    expect(engine.ran).toEqual(['view.zoom.in']);
  });

  /** A wheel event over the zoom group, as the browser sends it. */
  function wheel(
    target: HTMLElement,
    fields: { deltaY: number; deltaX?: number; deltaMode?: number },
  ) {
    const event = new WheelEvent('wheel', { bubbles: true, cancelable: true, ...fields });
    // The test DOM does not take deltaMode from the init.
    Object.defineProperty(event, 'deltaMode', { value: fields.deltaMode ?? 0 });
    target.dispatchEvent(event);
    return event;
  }

  it('T-1513: a wheel over the zoom group zooms, one step per mouse notch, and keeps the page from scrolling', () => {
    const { engine, level, zoomIn } = zoomEngine(1);
    let event!: WheelEvent;
    act(() => {
      event = wheel(level, { deltaY: -100 });
    });
    expect(event.defaultPrevented).toBe(true);
    expect(level.textContent).toBe('110%');
    act(() => {
      wheel(zoomIn, { deltaY: 100 });
      wheel(zoomIn, { deltaY: 100 });
    });
    expect(level.textContent).toBe('90%');
    act(() => {
      wheel(level, { deltaY: -4, deltaMode: 1 });
    });
    expect(engine.ran).toEqual(['view.zoom.in', 'view.zoom.out', 'view.zoom.out', 'view.zoom.in']);
  });

  it('T-1514: a trackpad’s small deltas add up to a step; a horizontal-only wheel does nothing', () => {
    const { engine, level } = zoomEngine(1);
    let sideways!: WheelEvent;
    act(() => {
      sideways = wheel(level, { deltaY: 0, deltaX: 80 });
      for (let i = 0; i < 4; i += 1) wheel(level, { deltaY: -10 });
    });
    expect(sideways.defaultPrevented).toBe(false);
    expect(engine.ran).toEqual([]);
    act(() => {
      wheel(level, { deltaY: -10 });
    });
    expect(engine.ran).toEqual(['view.zoom.in']);
  });

  it('T-1515 · UX DD1: a wheel at the limit still runs the command, so the status bar tells why', () => {
    const { engine, level } = zoomEngine(2);
    act(() => {
      wheel(level, { deltaY: -100 });
    });
    expect(engine.ran).toEqual(['view.zoom.in']);
    expect(level.textContent).toBe('200%');
  });
});

describe('screen language (R-NFR-04)', () => {
  it('T-1525 · R-NFR-04: not chosen yet, the preferences show the browser language, and English can be chosen', () => {
    // A Korean browser that has never chosen a screen language, wired as the web shell does
    // (main.tsx): the shell and the editor both take the language from core `screenLocale`.
    const browserLanguage = 'ko-KR';
    const settings = memorySettings();
    const host = document.createElement('div');
    const handle = createEditor({
      host,
      shellVersion: '0.0.0',
      settings,
      appearance: { scheme: 'light', uiFont: 'sans-serif' },
      doc: { store: memoryStore(), text: null },
      fonts: () => Promise.reject(new Error('not saved in this test')),
      clipboard: memoryClipboard(),
      locale: screenLocale(settings.get(settingIds.locale), browserLanguage),
    });
    function Shell(): ReactElement {
      const inUse = (): ReturnType<typeof screenLocale> =>
        screenLocale(settings.get(settingIds.locale), browserLanguage);
      const [locale, setLocale] = useState(inUse);
      useEffect(() =>
        settings.onChange(() => {
          setLocale(inUse());
        }),
      );
      return (
        <EditorApp
          handle={handle}
          canvas={host}
          locale={locale}
          appearance={{ scheme: 'light', uiFont: 'sans-serif' }}
          settings={settings}
        />
      );
    }
    render(<Shell />);
    act(() => {
      handle.commands.run('file.preferences');
    });
    const select = screen.getByLabelText<HTMLSelectElement>('화면 언어');
    expect(select.options[Number(select.value)]?.textContent).toBe('한국어');

    fireEvent.change(select, { target: { value: '0' } });

    expect(settings.get(settingIds.locale)).toBe('en');
    expect(screen.getByRole('dialog', { name: 'Preferences' })).toBeTruthy();
    const after = screen.getByLabelText<HTMLSelectElement>('Screen language');
    expect(after.options[Number(after.value)]?.textContent).toBe('English');
    handle.dispose();
  });
});

describe('popup list keys by their place on the keyboard', () => {
  // A Korean input method makes `key` 'ㅓ' while `code` stays 'KeyJ' (08-keymap).
  const j = { key: 'ㅓ', code: 'KeyJ' };
  const k = { key: 'ㅏ', code: 'KeyK' };
  const l = { key: 'ㅣ', code: 'KeyL' };
  const h = { key: 'ㅗ', code: 'KeyH' };
  const at = (list: ReadonlyArray<HTMLElement>, index: number): HTMLElement => {
    const element = list[index];
    if (element === undefined) throw new Error(`item ${String(index)} expected`);
    return element;
  };
  const itemsOf = (menu: HTMLElement): HTMLElement[] => within(menu).getAllByRole('menuitem');

  it('T-2912 · UX K2: a menu bar menu moves with j / k by code and goes around; Ctrl+j does not move; the closed title row ignores j', () => {
    renderApp(fakeEngine(editCommands));
    const title = screen.getByRole('button', { name: 'Edit' });
    fireEvent.keyDown(title, { key: 'j', code: 'KeyJ' });
    expect(screen.queryByRole('menu')).toBeNull();
    fireEvent.click(title, { detail: 0 });
    const items = itemsOf(screen.getByRole('menu', { name: 'Edit' }));
    const last = items.length - 1;
    expect(document.activeElement).toBe(at(items, 0));
    fireEvent.keyDown(at(items, 0), j);
    expect(document.activeElement).toBe(at(items, 1));
    fireEvent.keyDown(at(items, 1), { ...j, ctrlKey: true });
    fireEvent.keyDown(at(items, 1), { ...j, altKey: true });
    expect(document.activeElement).toBe(at(items, 1));
    fireEvent.keyDown(at(items, 1), k);
    fireEvent.keyDown(at(items, 0), k);
    expect(document.activeElement).toBe(at(items, last));
    fireEvent.keyDown(at(items, last), j);
    expect(document.activeElement).toBe(at(items, 0));
  });

  it('T-2913 · UX K2: in a menu bar menu l opens a submenu and h closes it, by code, like → and ←', () => {
    renderApp(fakeEngine(editCommands));
    fireEvent.click(screen.getByRole('button', { name: 'Diagram' }), { detail: 0 });
    const wrap = screen.getByRole('menuitem', { name: /Wrap/ });
    wrap.focus();
    fireEvent.keyDown(wrap, { ...l, ctrlKey: true });
    expect(screen.queryByRole('menu', { name: 'Wrap' })).toBeNull();
    fireEvent.keyDown(wrap, l);
    const first = at(itemsOf(screen.getByRole('menu', { name: 'Wrap' })), 0);
    expect(document.activeElement).toBe(first);
    fireEvent.keyDown(first, h);
    expect(screen.queryByRole('menu', { name: 'Wrap' })).toBeNull();
    expect(document.activeElement).toBe(wrap);
  });

  it('T-2914 · UX K2: the toolbar wrap list moves with j / k and goes around', () => {
    const wraps = (['if', 'while'] as const).map((kind, order) =>
      spec({
        id: `block.wrap.${kind}`,
        title: `command.block.wrap.${kind}`,
        menu: { menu: 'diagram', group: 2, order, submenu: 'wrap' },
        when: () => true,
      }),
    );
    renderApp(fakeEngine(wraps));
    fireEvent.click(screen.getByRole('button', { name: 'Wrap' }), { detail: 0 });
    const items = itemsOf(screen.getByRole('menu', { name: 'Wrap' }));
    expect(document.activeElement).toBe(at(items, 0));
    fireEvent.keyDown(at(items, 0), k);
    expect(document.activeElement).toBe(at(items, 1));
    fireEvent.keyDown(at(items, 1), j);
    expect(document.activeElement).toBe(at(items, 0));
  });

  it('T-3745 · UX BC1: a submenu draws a line before a command of another group', () => {
    const recent = (id: string, group: number) =>
      spec({
        id,
        title: 'command.block.wrap.if',
        menu: { menu: 'file', group, order: 1, submenu: 'recent' },
        when: () => true,
      });
    renderApp(fakeEngine([recent('r.1', 1), recent('r.2', 1), recent('r.clear', 2)]));
    fireEvent.click(screen.getByRole('button', { name: 'File' }), { detail: 0 });
    fireEvent.click(screen.getByRole('menuitem', { name: /Recent/ }));
    const list = at(screen.getAllByRole('menu', { hidden: true }), 1);
    expect([...list.children].map((item) => item.getAttribute('role') ?? 'item')).toEqual([
      'item',
      'item',
      'separator',
      'item',
    ]);
  });

  it('T-2915 · UX K2: the ☰ menu moves with j / k, opens a menu with l and closes it with h', () => {
    renderApp(fakeEngine(editCommands));
    const hamburger = document.querySelector('.ans-hamburger');
    if (hamburger === null) throw new Error('the ☰ button expected');
    fireEvent.click(hamburger, { detail: 0 });
    const titles = itemsOf(screen.getByRole('menu', { name: 'Menu', hidden: true }));
    expect(document.activeElement).toBe(at(titles, 0));
    fireEvent.keyDown(at(titles, 0), j);
    expect(document.activeElement).toBe(at(titles, 1));
    fireEvent.keyDown(at(titles, 1), k);
    expect(document.activeElement).toBe(at(titles, 0));
    fireEvent.keyDown(at(titles, 0), l);
    const submenus = screen.getAllByRole('menu', { hidden: true });
    expect(submenus).toHaveLength(2);
    const first = at(itemsOf(at(submenus, 1)), 0);
    expect(document.activeElement).toBe(first);
    fireEvent.keyDown(first, h);
    expect(document.activeElement).toBe(at(titles, 0));
  });

  it('T-3528 · UX MI2: a menu opened with the mouse takes j / k and the arrows at once: down to the first item, up to the last', () => {
    renderApp(fakeEngine(editCommands));
    for (const [down, up] of [
      [j, k],
      [{ key: 'ArrowDown' }, { key: 'ArrowUp' }],
    ] as const) {
      fireEvent.click(screen.getByRole('button', { name: 'Edit' }), { detail: 1 });
      const menu = screen.getByRole('menu', { name: 'Edit' });
      const items = itemsOf(menu);
      expect(document.activeElement).toBe(menu);
      fireEvent.keyDown(menu, up);
      expect(document.activeElement).toBe(at(items, items.length - 1));
      menu.focus();
      fireEvent.keyDown(menu, down);
      expect(document.activeElement).toBe(at(items, 0));
      // The pointer moves the focus, and the keys go on from there.
      fireEvent.mouseMove(at(items, 1));
      expect(document.activeElement).toBe(at(items, 1));
      fireEvent.keyDown(at(items, 1), up);
      expect(document.activeElement).toBe(at(items, 0));
      fireEvent.keyDown(at(items, 0), { key: 'Escape' });
      expect(screen.queryByRole('menu')).toBeNull();
    }
  });

  it('T-3534 · UX MI2: opening a menu with the mouse and pointing at an item do not scroll the page', () => {
    renderApp(fakeEngine(editCommands));
    const focus = vi.spyOn(HTMLElement.prototype, 'focus');
    try {
      fireEvent.click(screen.getByRole('button', { name: 'Edit' }), { detail: 1 });
      fireEvent.mouseMove(at(itemsOf(screen.getByRole('menu', { name: 'Edit' })), 1));
      expect(focus.mock.calls).toEqual([[{ preventScroll: true }], [{ preventScroll: true }]]);
    } finally {
      focus.mockRestore();
    }
  });

  it('T-3535 · UX MI2: the pointer does not light a dimmed item, even after a move key; a key does', () => {
    renderApp(fakeEngine(editCommands));
    fireEvent.click(screen.getByRole('button', { name: 'Edit' }), { detail: 1 });
    const menu = screen.getByRole('menu', { name: 'Edit' });
    // The class takes the background from a focused dimmed item (styles.ts).
    const isByPointer = (): boolean => menu.classList.contains('ans-by-pointer');
    fireEvent.keyDown(menu, j);
    expect(isByPointer()).toBe(false);
    fireEvent.mouseMove(at(itemsOf(menu), 1));
    expect(isByPointer()).toBe(true);
    fireEvent.keyDown(at(itemsOf(menu), 1), k);
    expect(isByPointer()).toBe(false);
  });

  it('T-3536 · UX MI2: Esc gives the keys back to the diagram also when the focus had left the menu', () => {
    const engine = fakeEngine(editCommands);
    renderApp(engine);
    const focus = vi.spyOn(engine.handle, 'focus');
    const title = screen.getByRole('button', { name: 'Edit' });
    fireEvent.click(title, { detail: 1 });
    title.focus();
    fireEvent.keyDown(title, { key: 'Escape' });
    expect(screen.queryByRole('menu')).toBeNull();
    expect(focus).toHaveBeenCalledTimes(1);
  });

  it('T-3529 · UX MI2: a submenu the pointer opened: l goes in, h on its item closes it only, a move leaves it', () => {
    renderApp(fakeEngine(editCommands));
    fireEvent.click(screen.getByRole('button', { name: 'Diagram' }), { detail: 1 });
    const wrap = screen.getByRole('menuitem', { name: /Wrap/ });
    const isOpen = (): boolean => screen.queryByRole('menu', { name: 'Wrap' }) !== null;
    const point = (): void => {
      fireEvent.mouseEnter(wrap);
      fireEvent.mouseMove(wrap);
    };
    point();
    expect([isOpen(), document.activeElement]).toEqual([true, wrap]);
    fireEvent.keyDown(wrap, l);
    const first = at(itemsOf(screen.getByRole('menu', { name: 'Wrap' })), 0);
    expect(document.activeElement).toBe(first);
    expect(first.querySelector('.ans-block-icon')).not.toBeNull();
    fireEvent.keyDown(first, h);
    expect([isOpen(), document.activeElement]).toEqual([false, wrap]);
    point();
    fireEvent.keyDown(wrap, h);
    expect(isOpen()).toBe(false);
    expect(screen.queryByRole('menu', { name: 'Diagram' })).not.toBeNull();
    point();
    fireEvent.keyDown(wrap, j);
    expect(isOpen()).toBe(false);
  });

  it('T-3530 · UX MI2: in the Method picker the keys to the side move nothing, and Shift+j moves like j', () => {
    const engine = fakeEngine(editCommands);
    renderApp(engine);
    const answers: (number | null)[] = [];
    act(() => {
      engine.setChrome({
        picker: {
          id: 1,
          title: 'picker.callTarget',
          items: [
            { title: 'a', isLiteral: true },
            { title: 'b', isLiteral: true },
          ],
          x: 40,
          y: 50,
          active: 0,
          choose: (index: number | null) => answers.push(index),
        },
      });
    });
    const menu = screen.getByRole('menu');
    const items = itemsOf(menu);
    for (const key of [h, l, { key: 'ArrowLeft' }, { key: 'ArrowRight' }]) {
      expect(fireEvent.keyDown(at(items, 0), key)).toBe(false);
      expect(document.activeElement).toBe(at(items, 0));
    }
    fireEvent.keyDown(at(items, 0), { ...j, shiftKey: true });
    expect(document.activeElement).toBe(at(items, 1));
    expect(answers).toEqual([]);
  });

  it('T-2916 · UX K2: the Method picker reads j / k and digits by code, and not with Ctrl', () => {
    const engine = fakeEngine(editCommands);
    renderApp(engine);
    const answers: (number | null)[] = [];
    act(() => {
      engine.setChrome({
        picker: {
          id: 1,
          title: 'picker.callTarget',
          items: [
            { title: 'a', isLiteral: true },
            { title: 'b', isLiteral: true },
            { title: 'c', isLiteral: true },
          ],
          x: 40,
          y: 50,
          active: 1,
          choose: (index: number | null) => answers.push(index),
        },
      });
    });
    const menu = screen.getByRole('menu');
    const items = itemsOf(menu);
    expect(document.activeElement).toBe(at(items, 1));
    fireEvent.keyDown(menu, { ...j, ctrlKey: true });
    expect(document.activeElement).toBe(at(items, 1));
    fireEvent.keyDown(menu, j);
    expect(document.activeElement).toBe(at(items, 2));
    fireEvent.keyDown(menu, k);
    expect(document.activeElement).toBe(at(items, 1));
    fireEvent.keyDown(menu, { ...j, metaKey: true });
    fireEvent.keyDown(menu, { key: '@', code: 'Digit2', ctrlKey: true });
    expect(answers).toEqual([]);
    fireEvent.keyDown(menu, { key: '3', code: 'Digit3' });
    expect(answers).toEqual([2]);
  });
});
