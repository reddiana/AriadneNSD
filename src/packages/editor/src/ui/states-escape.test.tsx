// @vitest-environment happy-dom
// The `Esc` column of the state table (interaction rules "상태", S1 · S3): one Esc ends the
// innermost state only, and the diagram's selection stays. `interaction()` names the state all
// along, and it agrees with where the focus is (03-editor 2.6).
import { act, fireEvent, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { moveHandleZone } from '../dom/move-drag';
import { branch, ifBlock, proc, whileBlock } from '../engine-test-support';
import type { ModalKind, PopupKind } from './engine-api';
import type { RealEditor } from './real-editor-test-support';
import { closeEditors, found, openEditor } from './real-editor-test-support';

// Each test opens many menus or modals of the whole editor; a busy machine needs longer than 5 s.
vi.setConfig({ testTimeout: 60_000 });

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
    expect(editor.interaction()).toBe('select');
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
    expect(editor.interaction()).toBe('range');
    expect(editor.selected()).toEqual(['b', 'c']);
    editor.press('Escape');
    expect(editor.handle.state().mode).toBe('normal');
    expect(editor.interaction()).toBe('select');
    expect(editor.selected()).toEqual(['c']);
  });

  it('T-3602 · UX Q3: in text editing Esc only ends the editing, keeps what was typed and returns the keys', () => {
    const editor = onB();
    editor.press('Enter');
    const field = document.activeElement;
    expect(field?.tagName).toBe('TEXTAREA');
    expect(editor.interaction()).toBe('edit');
    fireEvent.change(field as HTMLTextAreaElement, { target: { value: 'typed' } });
    editor.press('Escape');
    expect(editor.handle.state().editing).toBeNull();
    expect(editor.interaction()).toBe('select');
    expect(JSON.stringify(editor.handle.state().doc.content)).toContain('typed');
    expect(editor.selected()).toEqual(['b']);
    expect(editor.isOnCanvas()).toBe(true);
  });

  it('T-3603 · UX K1: while a second key is awaited Esc only drops the sequence; the selection stays', () => {
    const editor = onB();
    editor.press('a');
    expect(editor.handle.chromeState().pendingKeys).toBe('a');
    expect(editor.interaction()).toBe('pendingKeys');
    editor.press('Escape');
    expect(editor.handle.chromeState().pendingKeys).toBeNull();
    expect(editor.interaction()).toBe('select');
    expect(editor.notice()).toBe('notice.keyCancelled');
    expect(editor.selected()).toEqual(['b']);
  });

  it('T-3604 · 10-screen-layout O1: one Esc closes each popup and goes no further: the selection stays and the keys return', () => {
    const editor = onB();
    const closeByEsc = (name: string, kind: PopupKind, popup: () => Element | null): void => {
      expect(popup(), name).not.toBeNull();
      expect(editor.interaction(), name).toBe(`popup ${kind}`);
      expect(editor.isOnCanvas(), name).toBe(false);
      editor.press('Escape');
      expect(popup(), name).toBeNull();
      expect(editor.interaction(), name).toBe('select');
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
    closeByEsc('menu bar', 'menuBar', () => menu('Diagram'));

    const toolbar = screen.getByRole('toolbar');
    fireEvent.click(within(toolbar).getByRole('button', { name: /Wrap/ }), { detail: 0 });
    closeByEsc('toolbar list', 'toolbarList', () => screen.queryByRole('menu'));

    editor.press('F10', { shiftKey: true });
    closeByEsc('context menu', 'contextMenu', () => menu('Context menu'));

    // Also when what had the focus is gone.
    editor.press('F10', { shiftKey: true });
    act(() => {
      (document.activeElement as HTMLElement).blur();
    });
    closeByEsc('context menu without focus', 'contextMenu', () => menu('Context menu'));

    editor.press('p', { ctrlKey: true, shiftKey: true });
    closeByEsc('command palette', 'palette', () => screen.queryByRole('combobox'));

    editor.run('block.insert.call');
    closeByEsc('picker menu', 'picker', () => screen.queryByRole('menu'));

    // A submenu of the context menu (a branch label has one): the submenu first.
    closeEditors();
    const labelled = openEditor([ifBlock('i', branch('t', [proc('b')]), branch('f', [proc('c')]))]);
    labelled.keys('j', 'j', 'k');
    const label = labelled.handle.state().selection;
    expect(label?.kind).toBe('branchLabel');
    labelled.press('F10', { shiftKey: true });
    const opener = found(
      menu('Context menu')?.querySelector<HTMLButtonElement>('[aria-haspopup="menu"]'),
    );
    opener.focus();
    labelled.press('ArrowRight');
    expect(opener.getAttribute('aria-expanded')).toBe('true');
    labelled.press('Escape');
    expect(opener.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(opener);
    labelled.press('Escape');
    expect(menu('Context menu')).toBeNull();
    expect(labelled.handle.state().selection).toBe(label);
    expect(labelled.isOnCanvas()).toBe(true);
  });

  it('T-3605 · 10-screen-layout O5: one Esc cancels each modal and goes no further: the selection stays and the keys return', async () => {
    const editor = onB();
    const before = editor.handle.state().doc.content;
    const closeByEsc = (name: string, kind: ModalKind): void => {
      expect(screen.queryByRole('dialog'), name).not.toBeNull();
      expect(editor.interaction(), name).toBe(`modal ${kind}`);
      expect(editor.isOnCanvas(), name).toBe(false);
      editor.press('Escape');
      expect(screen.queryByRole('dialog'), name).toBeNull();
      expect(editor.interaction(), name).toBe('select');
      expect(editor.selected(), name).toEqual(['b']);
      expect(editor.isOnCanvas(), name).toBe(true);
    };

    const modals: ReadonlyArray<readonly [string, ModalKind]> = [
      ['file.preferences', 'preferences'],
      ['diagram.documentSettings', 'documentSettings'],
      ['help.shortcuts', 'shortcuts'],
      ['help.examples', 'examples'],
      ['help.about', 'about'],
      ['help.whatsNew', 'whatsNew'],
    ];
    for (const [id, kind] of modals) {
      editor.run(id);
      closeByEsc(id, kind);
    }

    let answer: Promise<unknown> = Promise.resolve();
    act(() => {
      answer = editor.handle.confirm('choice.ok');
    });
    closeByEsc('confirm dialog', 'dialog');
    // Esc is no answer, not "Cancel" (null, not false).
    await expect(answer).resolves.toBeNull();
    expect(editor.handle.state().doc.content).toBe(before);
  });

  it('T-3606 · R-EDIT-05: while blocks or a new block icon are dragged, Esc cancels the drag only', () => {
    const drags: ReadonlyArray<
      readonly [string, (editor: RealEditor, to: PointerEventInit) => void]
    > = [
      [
        'blocks',
        (editor, to) => {
          const from = found(editor.handle.state().layout.boxes.get('b'));
          const at = { clientX: from.x + from.width / 2, clientY: from.y + from.height / 2 };
          fireEvent.pointerDown(editor.canvas, { ...at, button: 0, pointerId: 1 });
          fireEvent.pointerMove(editor.canvas, { ...to, pointerId: 1 });
        },
      ],
      [
        'a new block icon',
        (editor, to) => {
          editor.handle.startBlockDrag('while', new PointerEvent('pointerdown', to));
        },
      ],
    ];
    for (const [name, start] of drags) {
      const editor = onB();
      const before = editor.handle.state().doc.content;
      const z = found(editor.handle.state().layout.boxes.get('z'));
      const to = { clientX: z.x + z.width / 2, clientY: z.y + z.height / 2 };
      act(() => {
        start(editor, to);
      });
      expect(editor.canvas.classList.contains('ans-is-dragging'), name).toBe(true);
      expect(editor.interaction(), name).toBe('drag blocks');
      editor.press('Escape');
      expect(editor.canvas.classList.contains('ans-is-dragging'), name).toBe(false);
      expect(editor.interaction(), name).toBe('select');
      expect(editor.selected(), name).toEqual(['b']);
      expect(editor.handle.state().doc.content, name).toBe(before);
      expect(editor.isOnCanvas(), name).toBe(true);
      closeEditors();
    }
  });

  it('T-3607 · UX DG1 · UX LT3: while a diagram or its width is dragged, Esc cancels the drag only', () => {
    for (const handle of ['grip', 'width'] as const) {
      const editor = onB();
      const before = editor.handle.state().doc.content;
      const box = () => found(editor.handle.state().layout.diagrams[0]?.box);
      const drawn = box();
      const zone = moveHandleZone(drawn);
      const from =
        handle === 'grip'
          ? { x: zone.x + zone.width / 2, y: zone.y + zone.height / 2 }
          : { x: drawn.x + drawn.width, y: drawn.y + drawn.height / 2 };
      const to = { clientX: from.x + 120, clientY: from.y + 80, pointerId: 1 };
      act(() => {
        fireEvent.pointerDown(editor.canvas, {
          clientX: from.x,
          clientY: from.y,
          button: 0,
          pointerId: 1,
        });
        fireEvent.pointerMove(editor.canvas, to);
      });
      // A lone diagram is drawn in the same place wherever it is put: ask the cursor.
      const isHeld = (): boolean =>
        handle === 'grip'
          ? editor.canvas.classList.contains('ans-is-moving')
          : box().width !== drawn.width;
      expect(isHeld(), handle).toBe(true);
      expect(editor.interaction(), handle).toBe(handle === 'grip' ? 'drag diagram' : 'drag width');
      editor.press('Escape');
      expect(isHeld(), handle).toBe(false);
      expect(editor.interaction(), handle).toBe('select');
      act(() => {
        fireEvent.pointerUp(editor.canvas, to);
      });
      expect(editor.handle.state().doc.content, handle).toBe(before);
      expect(editor.selected(), handle).toEqual(['b']);
      closeEditors();
    }
  });

  it('T-3702: 03-editor 2.6: a popup opened over another state is the state, and closing it brings the other back', () => {
    const editor = onB();
    editor.keys('v', 'j');
    editor.press('F10', { shiftKey: true });
    expect(editor.interaction()).toBe('popup contextMenu');
    // Keys that reach the canvas anyway do nothing while the menu is open (S3).
    fireEvent.keyDown(editor.canvas, { key: 'j', code: 'KeyJ' });
    expect(editor.selected()).toEqual(['b', 'c']);
    expect(editor.handle.state().mode).toBe('visual');
    editor.press('Escape');
    expect(editor.interaction()).toBe('range');
    expect(editor.selected()).toEqual(['b', 'c']);
  });

  it('T-3703: 03-editor 2.6: a question over a modal is the state until it is answered', () => {
    const editor = onB();
    editor.run('help.about');
    act(() => {
      void editor.handle.confirm('choice.ok');
    });
    expect(editor.interaction()).toBe('modal dialog');
    editor.press('Escape');
    expect(editor.interaction()).toBe('modal about');
    editor.press('Escape');
    expect(editor.interaction()).toBe('select');
    expect(editor.isOnCanvas()).toBe(true);
  });

  it('T-3705: 03-editor 2.6: Esc closes a question over the context menu before the menu', () => {
    const editor = onB();
    editor.press('F10', { shiftKey: true });
    act(() => {
      void editor.handle.confirm('choice.ok');
    });
    expect(editor.interaction()).toBe('modal dialog');
    editor.press('Escape');
    expect(editor.interaction()).toBe('popup contextMenu');
    editor.press('Escape');
    expect(editor.interaction()).toBe('select');
    expect(editor.selected()).toEqual(['b']);
    expect(editor.isOnCanvas()).toBe(true);
  });

  it('T-3711: 03-editor 2.6: with the focus on the diagram, Esc closes what is open, and no other key does anything', () => {
    const editor = onB();
    const opened: ReadonlyArray<readonly [string, () => void]> = [
      ['popup menuBar', () => fireEvent.click(screen.getByRole('button', { name: 'Edit' }))],
      ['popup toolbarList', () => fireEvent.click(screen.getByRole('button', { name: 'Wrap' }))],
      [
        'popup contextMenu',
        () => {
          editor.press('F10', { shiftKey: true });
        },
      ],
      [
        'popup palette',
        () => {
          editor.press('p', { ctrlKey: true, shiftKey: true });
        },
      ],
      [
        'modal about',
        () => {
          editor.run('help.about');
        },
      ],
      [
        'modal examples',
        () => {
          editor.run('help.examples');
        },
      ],
      [
        'modal dialog',
        () => {
          act(() => {
            void editor.handle.confirm('choice.ok');
          });
        },
      ],
    ];
    for (const [state, open] of opened) {
      open();
      expect(editor.interaction(), state).toBe(state);
      // As after many Tabs.
      act(() => {
        editor.canvas.focus();
      });
      editor.keys('j', 'x', 'Delete', 'Enter');
      expect(editor.interaction(), state).toBe(state);
      expect(editor.selected(), state).toEqual(['b']);
      editor.press('Escape');
      expect(editor.interaction(), state).toBe('select');
      expect(editor.selected(), state).toEqual(['b']);
      expect(editor.isOnCanvas(), state).toBe(true);
    }
  });
});
