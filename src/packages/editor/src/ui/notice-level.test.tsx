// @vitest-environment happy-dom
// The level of notices with the real editor, and what the status bar does with it (06-web 7).
// The level of each message is in the table of apps/web/scripts/notice-levels.test.ts.
import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { EditorHandle, SaveFonts, WriteResult } from '../contracts';
import { createEditor } from '../create-editor';
import { memoryClipboard, memorySettings, memoryStore } from '../engine-test-support';
import { EditorApp } from './editor-app';

const fakeFonts: SaveFonts = () =>
  Promise.resolve({
    subsetter: {
      subsetTtf: (ttf) => ttf,
      subsetToWoff: () => new Uint8Array([119, 79, 70, 70]),
    },
    ttf: new Uint8Array([0]),
  });

const handles: EditorHandle[] = [];

function make() {
  const host = document.createElement('div');
  const store = memoryStore();
  const settings = memorySettings();
  const handle = createEditor({
    host,
    shellVersion: '0.0.0',
    settings,
    appearance: { scheme: 'light', uiFont: 'sans-serif' },
    doc: { store, text: null },
    fonts: fakeFonts,
    clipboard: memoryClipboard(),
  });
  handles.push(handle);
  return { handle, host, store, settings };
}

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  for (const handle of handles.splice(0)) {
    handle.dispose();
  }
});

describe('the level of a notice', () => {
  it('T-3663: 06-web 7: the result of Save As is told as info', async () => {
    const { handle } = make();
    // Save itself tells nothing when it works.
    await handle.save();
    expect(handle.chromeState().notice).toBeNull();
    handle.commands.run('file.saveAs');
    await vi.waitFor(() => {
      expect(handle.chromeState().notice).toMatchObject({
        message: { key: 'notice.saved' },
        level: 'info',
      });
    });
  });

  const failures: [string, WriteResult, unknown][] = [
    ['no permission', { ok: false, reason: 'denied' }, 'warning.saveDenied'],
    ['a failed write', { ok: false, reason: 'failed' }, 'warning.saveFailed'],
    [
      'a failed write the store explains',
      { ok: false, reason: 'failed', message: 'Disk full.' },
      'Disk full.',
    ],
  ];
  it('T-3664: 06-web 7: every save failure is told as a warning', async () => {
    for (const [name, result, message] of failures) {
      const { handle, store } = make();
      store.result = result;
      await handle.save();
      expect(handle.chromeState().notice, name).toMatchObject({ message, level: 'warn' });
    }
  });

  it('T-3665: 06-web 7: the status bar keeps a warning of the editor and drops an info after 6 s', async () => {
    vi.useFakeTimers();
    const { handle, host, settings } = make();
    render(
      <EditorApp
        handle={handle}
        canvas={host}
        locale="en"
        appearance={{ scheme: 'light', uiFont: 'sans-serif' }}
        settings={settings}
      />,
    );
    const shown = (): string =>
      screen.getByRole('status', { name: 'Status' }).querySelector('.ans-notice')?.textContent ??
      '';
    const wait = (milliseconds: number): void => {
      act(() => {
        vi.advanceTimersByTime(milliseconds);
      });
    };
    await act(async () => {
      await handle.save();
      handle.commands.run('file.saveAs');
      await vi.advanceTimersByTimeAsync(0);
    });
    expect(shown()).toContain('test.ns.svg');
    wait(5_900);
    expect(shown()).toContain('test.ns.svg');
    wait(200);
    expect(shown()).toBe('');
    act(() => {
      handle.setReadOnly(true);
      handle.commands.run('block.insert.if');
    });
    const warning = shown();
    expect(warning).not.toBe('');
    wait(20_000);
    expect(shown()).toBe(warning);
  });
});
