// @vitest-environment happy-dom
// The edges of the two-key wait and of Esc (UX K1, ES1), with the keys of the real editor.
import { afterEach, describe, expect, it, vi } from 'vitest';

import { proc, whileBlock } from '../engine-test-support';
import { closeEditors, openEditor } from '../ui/real-editor-support';

afterEach(() => {
  closeEditors();
  vi.useRealTimers();
});

/** A While around b and c, then z; nothing selected. */
const scene = () => openEditor([whileBlock('w', [proc('b'), proc('c')]), proc('z')]);

describe('two-key wait and Esc', () => {
  it('T-3617 · UX K1: a wait that ended before the hint shows none later, and a new wait counts its own time', () => {
    const editor = scene();
    editor.keys('j');
    vi.useFakeTimers();
    const later = (ms: number): void => {
      vi.advanceTimersByTime(ms);
    };
    // What the UI was last told, so a hint that appears without telling counts as not shown.
    let shown = false;
    editor.handle.onChromeState(() => {
      shown = editor.handle.chromeState().isKeyHintShown;
    });
    const isShown = (): boolean => shown;

    // Ended by Esc, by the second key and by leaving the diagram.
    const endings = [
      () => {
        editor.press('Escape');
      },
      () => {
        editor.press('q');
      },
      () => {
        editor.canvas.blur();
      },
    ];
    for (const end of endings) {
      editor.handle.focus();
      editor.press('a');
      later(300);
      end();
      expect(editor.handle.chromeState().pendingKeys).toBeNull();
      editor.handle.focus();
      editor.press('a');
      later(399);
      expect(isShown()).toBe(false);
      later(1);
      expect(isShown()).toBe(true);
      editor.press('Escape');
      later(1000);
      expect(isShown()).toBe(false);
    }
  });

  it('T-3618 · UX ES1: another key between two Esc starts the count again', () => {
    const editor = scene();
    editor.keys('j');
    expect(editor.selected()).toEqual(['w']);
    editor.keys('Escape', 'Escape');
    expect(editor.selected()).toEqual(['w', 'z']);
    expect(editor.notice()).toBe('notice.escAgain');
    // A key that moves nothing still counts as another key.
    editor.keys('q', 'Escape');
    expect(editor.selected()).toEqual(['w', 'z']);
    expect(editor.notice()).toBe('notice.escAgain');
    editor.press('Escape');
    expect(editor.handle.state().selection).toBeNull();
    // After clearing, the count starts again too.
    editor.keys('j', 'Escape');
    expect(editor.selected()).toEqual(['w', 'z']);
  });

  it('T-3619 · R-EDIT-04: V starts and ends a range as v does', () => {
    for (const key of ['v', 'V']) {
      const editor = scene();
      editor.keys('j', 'j');
      const press = () => {
        editor.press(key, { code: 'KeyV', shiftKey: key === 'V' });
      };
      press();
      expect(editor.handle.state().mode, key).toBe('visual');
      editor.press('j');
      expect(editor.selected(), key).toEqual(['b', 'c']);
      press();
      expect(editor.handle.state().mode, key).toBe('normal');
      expect(editor.selected(), key).toEqual(['c']);
      closeEditors();
    }
  });

  it('T-3620 · UX ES1: the Esc after an Esc that ended text editing only tells, once', () => {
    const editor = scene();
    editor.keys('j', 'j', 'Enter', 'Escape');
    expect(editor.handle.state().editing).toBeNull();
    expect(editor.selected()).toEqual(['b']);
    editor.press('Escape');
    expect(editor.selected()).toEqual(['b']);
    expect(editor.notice()).toBe('notice.escParentAgain');
    editor.press('Escape');
    expect(editor.selected()).toEqual(['w']);

    // Another key in between: the next Esc goes out again.
    editor.keys('j', 'Enter', 'Escape', 'j');
    expect(editor.selected()).toEqual(['c']);
    editor.press('Escape');
    expect(editor.selected()).toEqual(['w']);
    closeEditors();

    // Ending an edit also starts "Esc twice" again (one block: nothing holds it).
    const single = openEditor([proc('a')]);
    single.keys('j', 'Escape');
    expect(single.notice()).toBe('notice.escAgain');
    single.keys('Enter', 'Escape', 'Escape');
    expect(single.selected()).toEqual(['a']);
  });
});
