// @vitest-environment happy-dom
// After a popup or a modal closes, the keys are the diagram's again (10-screen-layout O1, O5).
import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { proc } from '../engine-test-support';
import type { RealEditor } from './real-editor-test-support';
import { closeEditors, found, openEditor } from './real-editor-test-support';

// Each test opens many menus or modals of the whole editor; a busy machine needs longer than 5 s.
vi.setConfig({ testTimeout: 60_000 });

afterEach(() => {
  closeEditors();
});

function onA(): RealEditor {
  const editor = openEditor([proc('a'), proc('b')]);
  editor.keys('j');
  expect(editor.selected()).toEqual(['a']);
  return editor;
}

/** A click as a browser does it: the button takes the focus first. */
function click(button: HTMLElement): void {
  button.focus();
  act(() => {
    fireEvent.click(button);
  });
}

/** The canvas has the focus and the next key works there; then back to `a`. */
function expectKeysOnDiagram(editor: RealEditor, how: string): void {
  expect(editor.isOnCanvas(), how).toBe(true);
  editor.press('j');
  expect(editor.selected(), how).toEqual(['b']);
  editor.press('k');
}

/** A new block opens its field: the keys come back to the diagram when that is done. */
async function finishNewField(editor: RealEditor, how: string): Promise<void> {
  await waitFor(() => {
    expect(document.activeElement?.tagName, how).toBe('TEXTAREA');
  });
  editor.press('Escape');
  expect(editor.isOnCanvas(), how).toBe(true);
}

/** Opens, moves the focus into what opened, closes, and checks the keys. */
function closing(
  editor: RealEditor,
  how: string,
  open: () => void,
  close: () => void,
  isOpen: () => boolean,
): void {
  open();
  expect(isOpen(), how).toBe(true);
  expect(editor.isOnCanvas(), how).toBe(false);
  close();
  expect(isOpen(), how).toBe(false);
  expectKeysOnDiagram(editor, how);
}

const hasDialog = (): boolean => screen.queryByRole('dialog') !== null;
const hasMenu = (): boolean => screen.queryByRole('menu') !== null;
const button = (name: string | RegExp): HTMLElement => screen.getByRole('button', { name });

describe('the focus after closing', () => {
  it('T-3612 · 10-screen-layout O5: a question closed by Esc, ✕, Cancel or OK gives the keys back to the diagram', () => {
    const editor = onA();
    const ask = () => {
      act(() => {
        void editor.handle.confirm('choice.ok');
      });
    };
    closing(
      editor,
      'Esc',
      ask,
      () => {
        editor.press('Escape');
      },
      hasDialog,
    );
    closing(
      editor,
      '✕',
      ask,
      () => {
        click(button('Close'));
      },
      hasDialog,
    );
    closing(
      editor,
      'Cancel',
      ask,
      () => {
        click(button('Cancel'));
      },
      hasDialog,
    );
    closing(
      editor,
      'OK',
      ask,
      () => {
        click(button('OK'));
      },
      hasDialog,
    );
  });

  it('T-3613 · 10-screen-layout O1: a picker menu closed by Esc, a digit, a click or a press outside gives the keys back', async () => {
    const editor = onA();
    const pick = () => {
      editor.run('block.insert.call');
    };
    closing(
      editor,
      'Esc',
      pick,
      () => {
        editor.press('Escape');
      },
      hasMenu,
    );
    closing(
      editor,
      'outside',
      pick,
      () => {
        act(() => {
          fireEvent.pointerDown(document.body);
        });
      },
      hasMenu,
    );
    // Choosing "New Method" goes on to its name.
    for (const [how, choose] of [
      [
        'digit',
        () => {
          editor.press('1');
        },
      ],
      [
        'click',
        () => {
          click(found(screen.getAllByRole('menuitem')[0]));
        },
      ],
    ] as const) {
      pick();
      expect(editor.isOnCanvas(), how).toBe(false);
      choose();
      expect(hasMenu(), how).toBe(false);
      await finishNewField(editor, how);
    }
  });

  it('T-3614 · 10-screen-layout O5: a modal closed by Esc, ✕ or its backdrop gives the keys back', () => {
    const editor = onA();
    for (const id of [
      'file.preferences',
      'diagram.documentSettings',
      'help.shortcuts',
      'help.about',
      'help.examples',
    ]) {
      const open = () => {
        editor.run(id);
      };
      closing(
        editor,
        `${id} Esc`,
        open,
        () => {
          editor.press('Escape');
        },
        hasDialog,
      );
      closing(
        editor,
        `${id} ✕`,
        open,
        () => {
          click(button('Close'));
        },
        hasDialog,
      );
      closing(
        editor,
        `${id} backdrop`,
        open,
        () => {
          act(() => {
            fireEvent.pointerDown(found(document.querySelector('.ans-backdrop')));
          });
        },
        hasDialog,
      );
    }
  });

  it('T-3615 · 10-screen-layout O1: a menu bar menu or a toolbar list closed by Esc or by a chosen line gives the keys back', async () => {
    const editor = onA();
    const openEdit = () => {
      const title = button('Edit');
      title.focus();
      fireEvent.click(title, { detail: 0 });
    };
    closing(
      editor,
      'menu Esc',
      openEdit,
      () => {
        editor.press('Escape');
      },
      hasMenu,
    );
    closing(
      editor,
      'menu line',
      openEdit,
      () => {
        click(screen.getByRole('menuitem', { name: /^Copy/ }));
      },
      hasMenu,
    );

    const openWrap = () => {
      const opener = within(screen.getByRole('toolbar')).getByRole('button', { name: /Wrap/ });
      opener.focus();
      fireEvent.click(opener, { detail: 0 });
    };
    closing(
      editor,
      'list Esc',
      openWrap,
      () => {
        editor.press('Escape');
      },
      hasMenu,
    );
    openWrap();
    click(screen.getByRole('menuitem', { name: /Wrap in While/ }));
    expect(hasMenu()).toBe(false);
    await finishNewField(editor, 'list line');
  });

  it('T-3616 · 10-screen-layout O1: the context menu and the command palette closed by Esc or by a chosen line give the keys back', () => {
    const editor = onA();
    const openContext = () => {
      editor.press('F10', { shiftKey: true });
    };
    const hasContext = () => screen.queryByRole('menu', { name: 'Context menu' }) !== null;
    closing(
      editor,
      'context Esc',
      openContext,
      () => {
        editor.press('Escape');
      },
      hasContext,
    );
    closing(
      editor,
      'context line',
      openContext,
      () => {
        click(screen.getByRole('menuitem', { name: /^Copy/ }));
      },
      hasContext,
    );

    const openPalette = () => {
      editor.press('p', { ctrlKey: true, shiftKey: true });
    };
    const hasPalette = () => screen.queryByRole('combobox') !== null;
    closing(
      editor,
      'palette Esc',
      openPalette,
      () => {
        editor.press('Escape');
      },
      hasPalette,
    );
    closing(
      editor,
      'palette line',
      openPalette,
      () => {
        click(screen.getByRole('option', { name: /^Copy/ }));
      },
      hasPalette,
    );
  });
});
