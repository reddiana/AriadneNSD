// @vitest-environment happy-dom
// A pointer press outside a popup closes it, a press inside does not (10-screen-layout O1, rule S1).
import { act, fireEvent, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { proc } from '../engine-test-support';
import type { PlacesAnswer, PlacesHost } from './places-modal';
import { closeEditors, found, openEditor } from './real-editor-test-support';
import { fakeEngine, renderApp } from './test-support';

// Each test opens many menus or modals of the whole editor; a busy machine needs longer than 5 s.
vi.setConfig({ testTimeout: 60_000 });

afterEach(() => {
  closeEditors();
});

function onB() {
  const editor = openEditor([proc('a'), proc('b')]);
  editor.keys('j', 'j');
  expect(editor.selected()).toEqual(['b']);
  return editor;
}

/** A shell that is asking where to open. */
function openPlaces() {
  const answers: PlacesAnswer[] = [];
  const done = () => Promise.resolve();
  const host: PlacesHost = {
    request: () => ({
      id: 1,
      mode: 'open',
      side: 'computer',
      name: '',
      currentKey: null,
      isDownload: false,
    }),
    onRequest: () => () => undefined,
    answer: (value) => {
      answers.push(value);
    },
    documents: () => Promise.resolve([]),
    rename: done,
    exportDocument: done,
    remove: done,
    exportAll: done,
    importFiles: done,
  };
  return { host, answers };
}

/** A press inside keeps the popup, a press on the page outside closes it. */
function pressInsideThenOutside(popup: () => Element | null, inside: Element): void {
  expect(popup()).not.toBeNull();
  fireEvent.pointerDown(inside);
  expect(popup()).not.toBeNull();
  act(() => {
    fireEvent.pointerDown(document.body);
  });
  expect(popup()).toBeNull();
}

describe('a press outside a popup', () => {
  it('T-3608 · 10-screen-layout O1: closes a menu bar menu and a toolbar list; a press inside does not', () => {
    const editor = onB();
    fireEvent.click(screen.getByRole('button', { name: 'Edit' }));
    const edit = () => screen.queryByRole('menu', { name: 'Edit' });
    pressInsideThenOutside(edit, screen.getByRole('menuitem', { name: /Undo/ }));

    const toolbar = screen.getByRole('toolbar');
    fireEvent.click(within(toolbar).getByRole('button', { name: /Wrap/ }));
    pressInsideThenOutside(
      () => screen.queryByRole('menu'),
      screen.getByRole('menuitem', { name: /Wrap in If/ }),
    );
    expect(editor.selected()).toEqual(['b']);
  });

  it('T-3609 · 10-screen-layout O1: closes a picker menu without choosing; a press on its title does not', () => {
    const editor = onB();
    const before = editor.handle.state().doc.content;
    editor.run('block.insert.call');
    const title = screen.getByRole('menu').querySelector('.ans-picker-title');
    pressInsideThenOutside(() => screen.queryByRole('menu'), found(title));
    expect(editor.handle.chromeState().picker).toBeNull();
    expect(editor.handle.state().doc.content).toBe(before);
    expect(editor.selected()).toEqual(['b']);
  });

  it('T-3610 · 10-screen-layout O1: closes the context menu; a press inside does not', () => {
    const editor = onB();
    editor.press('F10', { shiftKey: true });
    const popup = () => screen.queryByRole('menu', { name: 'Context menu' });
    pressInsideThenOutside(popup, found(popup()?.querySelector('[data-row]')));
    expect(editor.selected()).toEqual(['b']);
  });

  it('T-3611 · 10-screen-layout O1 · O6: closes the command palette by its backdrop; a press inside does not, and a question stays', () => {
    const editor = onB();
    editor.press('p', { ctrlKey: true, shiftKey: true });
    const palette = () => screen.queryByRole('combobox');
    const backdrop = () => document.querySelector('.ans-backdrop');
    fireEvent.pointerDown(palette() as Element);
    expect(palette()).not.toBeNull();
    act(() => {
      fireEvent.pointerDown(found(backdrop()));
    });
    expect(palette()).toBeNull();
    expect(editor.selected()).toEqual(['b']);

    act(() => {
      void editor.handle.confirm('choice.ok');
    });
    act(() => {
      fireEvent.pointerDown(found(backdrop()));
    });
    expect(screen.queryByRole('dialog')).not.toBeNull();

    // The open · save modal closes by its backdrop too, not by a press inside.
    closeEditors();
    const { host, answers } = openPlaces();
    renderApp(fakeEngine([]), { places: host });
    fireEvent.pointerDown(screen.getByRole('dialog'));
    expect(answers).toEqual([]);
    act(() => {
      fireEvent.pointerDown(found(backdrop()));
    });
    expect(answers).toEqual([null]);
  });
});
