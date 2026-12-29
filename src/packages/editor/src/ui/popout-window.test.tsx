// @vitest-environment happy-dom
// The popups of an editor whose tab stands in a window of its own, as in Obsidian: the code runs in
// the first window, and the menus must listen and look for the focus in theirs (BUG-41).
import { act, cleanup, fireEvent, render, within } from '@testing-library/react';
import { Window } from 'happy-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { createEditor } from '../create-editor';
import type { EditorHandle } from '../contracts';
import { createHtmlElement } from '../dom/html-element';
import { contentOf, docOf, memoryClipboard, memoryStore, proc } from '../engine-test-support';
import { EditorApp } from './editor-app';
import { found } from './real-editor-test-support';
import { memorySettings } from './test-support';

vi.setConfig({ testTimeout: 60_000 });

let handle: EditorHandle | null = null;

afterEach(() => {
  cleanup();
  handle?.dispose();
  handle = null;
  document.body.replaceChildren();
});

/** An editor made in this window and then moved to another one, the block `b` selected. */
function openInOtherWindow() {
  const other = new Window().document as unknown as Document;
  const canvas = createHtmlElement(document, 'div');
  const made = createEditor({
    host: canvas,
    shellVersion: '1.0.0',
    settings: memorySettings(),
    appearance: { scheme: 'light', uiFont: 'sans-serif' },
    doc: { store: memoryStore(), text: null, doc: docOf(contentOf([proc('a'), proc('b')])) },
    fonts: () => Promise.reject(new Error('not saved in this test')),
    clipboard: memoryClipboard(),
  });
  handle = made;
  const { container } = render(
    <EditorApp
      handle={made}
      canvas={canvas}
      locale="en"
      appearance={{ scheme: 'light', uiFont: 'sans-serif' }}
      settings={memorySettings()}
      examples={{ open: () => undefined, isFirstVisit: false, onWelcomed: () => undefined }}
    />,
  );
  other.body.append(container);
  expect(container.ownerDocument).toBe(other);
  const press = (key: string, init: KeyboardEventInit = {}): void => {
    act(() => {
      fireEvent.keyDown(found(other.activeElement), { key, code: key, ...init });
    });
  };
  const run = (id: string): void => {
    act(() => {
      made.commands.run(id);
    });
  };
  const drawing = found(canvas.querySelector<HTMLElement>('.ans-canvas'));
  drawing.getBoundingClientRect = () => new DOMRect(0, 0, 1000, 600);
  act(() => {
    made.focus();
  });
  press('j', { code: 'KeyJ' });
  press('j', { code: 'KeyJ' });
  return { handle: made, other, page: within(other.body), press, run };
}

/** The arrow moves the focus inside the popup, and a press on the page outside closes it. */
function movesAndCloses(
  { other, press }: ReturnType<typeof openInOtherWindow>,
  popup: () => HTMLElement | null,
): void {
  const root = found(popup());
  const before = other.activeElement;
  press('ArrowDown');
  expect(other.activeElement).not.toBe(before);
  expect(root.contains(other.activeElement)).toBe(true);
  act(() => {
    fireEvent.pointerDown(root);
  });
  expect(popup()).not.toBeNull();
  act(() => {
    fireEvent.pointerDown(other.body);
  });
  expect(popup()).toBeNull();
}

describe('BUG-41: an editor in a window of its own', () => {
  it('T-3780 · BUG-41: the context menu takes the arrow keys and closes on a press outside', () => {
    const opened = openInOtherWindow();
    opened.press('F10', { shiftKey: true });
    movesAndCloses(opened, () => opened.page.queryByRole('menu', { name: 'Context menu' }));
  });

  it('T-3781 · BUG-41: Esc closes the context menu after the focus left it', () => {
    const opened = openInOtherWindow();
    opened.press('F10', { shiftKey: true });
    const popup = () => opened.page.queryByRole('menu', { name: 'Context menu' });
    expect(popup()).not.toBeNull();
    act(() => {
      (opened.other.activeElement as HTMLElement).blur();
    });
    act(() => {
      fireEvent.keyDown(opened.other.body, { key: 'Escape', code: 'Escape' });
    });
    expect(popup()).toBeNull();
  });

  it('T-3782 · BUG-41: a menu of the menu bar takes the arrow keys, and closes on a press outside and on Esc', () => {
    const opened = openInOtherWindow();
    const edit = opened.page.getByRole('button', { name: 'Edit' });
    const popup = () => opened.page.queryByRole('menu', { name: 'Edit' });
    fireEvent.click(edit, { detail: 1 });
    movesAndCloses(opened, popup);
    fireEvent.click(edit, { detail: 1 });
    expect(popup()).not.toBeNull();
    act(() => {
      fireEvent.keyDown(opened.other.body, { key: 'Escape', code: 'Escape' });
    });
    expect(popup()).toBeNull();
  });

  it('T-3783 · BUG-41: a list of the toolbar takes the arrow keys and closes on a press outside', () => {
    const opened = openInOtherWindow();
    const toolbar = within(opened.page.getByRole('toolbar'));
    fireEvent.click(toolbar.getByRole('button', { name: /Wrap/ }), { detail: 1 });
    movesAndCloses(opened, () => opened.page.queryByRole('menu'));
  });

  it('T-3784 · BUG-41: a picker takes the arrow keys and closes without choosing on a press outside', () => {
    const opened = openInOtherWindow();
    const before = opened.handle.state().doc.content;
    opened.run('block.insert.call');
    movesAndCloses(opened, () => opened.page.queryByRole('menu'));
    expect(opened.handle.state().doc.content).toBe(before);
  });
});
