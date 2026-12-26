// @vitest-environment happy-dom
// The `Esc` column of the state table (interaction rules "상태", S1 · S3): one Esc ends the
// innermost state only, and the diagram's selection stays.
import { act, fireEvent, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { proc, whileBlock } from '../engine-test-support';
import type { RealEditor } from './real-editor-support';
import { closeEditors, openEditor } from './real-editor-support';

afterEach(() => {
  closeEditors();
});

/** A While around b and c, then z. */
const scene = () => [whileBlock('w', [proc('b'), proc('c')]), proc('z')];

/** `b` inside the While is selected: an Esc that reached the diagram would select `w`. */
function onB(): RealEditor {
  const editor = openEditor(scene());
  editor.keys('j', 'j');
  expect(editor.selected()).toEqual(['b']);
  return editor;
}

const menu = (name: string): HTMLElement | null => screen.queryByRole('menu', { name });

describe('Esc per state (interaction rules, state table)', () => {
  it('T-3600 · UX ES1: in the selection state Esc selects one level out, at the outermost only tells, and again deselects', () => {
    const editor = onB();
    editor.press('Escape');
    expect(editor.selected()).toEqual(['w']);
    editor.press('Escape');
    expect(editor.selected()).toEqual(['w', 'z']);
    editor.press('Escape');
    expect(editor.selected()).toEqual(['w', 'z']);
    expect(editor.notice()).toBe('notice.escAgain');
    editor.press('Escape');
    expect(editor.handle.state().selection).toBeNull();
    expect(editor.notice()).toBe('notice.selectionCleared');
  });

  it('T-3601 · R-EDIT-04: in a range selection Esc only ends the range and keeps the block moved to last', () => {
    const editor = onB();
    editor.keys('v', 'j');
    expect(editor.handle.state().mode).toBe('visual');
    expect(editor.selected()).toEqual(['b', 'c']);
    editor.press('Escape');
    expect(editor.handle.state().mode).toBe('normal');
    expect(editor.selected()).toEqual(['c']);
  });

  it('T-3602 · UX Q3: in text editing Esc only ends the editing, keeps what was typed and returns the keys', () => {
    const editor = onB();
    editor.press('Enter');
    const field = document.activeElement;
    expect(field?.tagName).toBe('TEXTAREA');
    fireEvent.change(field as HTMLTextAreaElement, { target: { value: 'typed' } });
    editor.press('Escape');
    expect(editor.handle.state().editing).toBeNull();
    expect(JSON.stringify(editor.handle.state().doc.content)).toContain('typed');
    expect(editor.selected()).toEqual(['b']);
    expect(editor.isOnCanvas()).toBe(true);
  });

  it('T-3603 · UX K1: while a second key is awaited Esc only drops the sequence; the selection stays', () => {
    const editor = onB();
    editor.press('a');
    expect(editor.handle.chromeState().pendingKeys).toBe('a');
    editor.press('Escape');
    expect(editor.handle.chromeState().pendingKeys).toBeNull();
    expect(editor.notice()).toBe('notice.keyCancelled');
    expect(editor.selected()).toEqual(['b']);
  });

  it('T-3604 · UX O1: one Esc closes each popup and goes no further: the selection stays and the keys return', () => {
    const editor = onB();
    const closeByEsc = (name: string, popup: () => Element | null): void => {
      expect(popup(), name).not.toBeNull();
      expect(editor.isOnCanvas(), name).toBe(false);
      editor.press('Escape');
      expect(popup(), name).toBeNull();
      expect(editor.selected(), name).toEqual(['b']);
      expect(editor.isOnCanvas(), name).toBe(true);
    };

    // A menu bar menu, and a submenu of it: the submenu first.
    fireEvent.click(screen.getByRole('button', { name: 'Diagram' }), { detail: 0 });
    const wrap = within(screen.getByRole('menu', { name: 'Diagram' })).getByRole('menuitem', {
      name: /Wrap/,
    });
    wrap.focus();
    editor.press('ArrowRight');
    expect(menu('Wrap')).not.toBeNull();
    editor.press('Escape');
    expect(menu('Wrap')).toBeNull();
    expect(document.activeElement).toBe(wrap);
    closeByEsc('menu bar', () => menu('Diagram'));

    const toolbar = screen.getByRole('toolbar');
    fireEvent.click(within(toolbar).getByRole('button', { name: /Wrap/ }), { detail: 0 });
    closeByEsc('toolbar list', () => screen.queryByRole('menu'));

    editor.press('F10', { shiftKey: true });
    closeByEsc('context menu', () => menu('Context menu'));

    editor.press('p', { ctrlKey: true, shiftKey: true });
    closeByEsc('command palette', () => screen.queryByRole('combobox'));

    editor.run('block.insert.call');
    closeByEsc('picker menu', () => screen.queryByRole('menu'));
  });

  it('T-3605 · UX O5: one Esc cancels each modal and goes no further: the selection stays and the keys return', async () => {
    const editor = onB();
    const before = editor.handle.state().doc.content;
    const closeByEsc = (name: string): void => {
      expect(screen.queryByRole('dialog'), name).not.toBeNull();
      expect(editor.isOnCanvas(), name).toBe(false);
      editor.press('Escape');
      expect(screen.queryByRole('dialog'), name).toBeNull();
      expect(editor.selected(), name).toEqual(['b']);
      expect(editor.isOnCanvas(), name).toBe(true);
    };

    for (const id of [
      'file.preferences',
      'diagram.documentSettings',
      'help.shortcuts',
      'help.examples',
      'help.about',
      'help.whatsNew',
    ]) {
      editor.run(id);
      closeByEsc(id);
    }

    let answer: Promise<unknown> = Promise.resolve();
    act(() => {
      answer = editor.handle.confirm('choice.ok');
    });
    closeByEsc('confirm dialog');
    // Esc is no answer, not "Cancel" (null, not false).
    await expect(answer).resolves.toBeNull();
    expect(editor.handle.state().doc.content).toBe(before);
  });
});
