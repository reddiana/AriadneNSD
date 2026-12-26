// @vitest-environment happy-dom
// What `onStatus` tells the shell (03-editor 6.2): once for a change of `DocStatus`, and nothing
// when it stays the same.
import { afterEach, describe, expect, it } from 'vitest';

import type { DocStatus, EditorHandle, SaveFonts } from './contracts';
import { createEditor } from './create-editor';
import { memoryClipboard, memorySettings, memoryStore } from './engine-test-support';

const fakeFonts: SaveFonts = () =>
  Promise.resolve({
    subsetter: {
      subsetTtf: (ttf) => ttf,
      subsetToWoff: () => new Uint8Array([119, 79, 70, 70]),
    },
    ttf: new Uint8Array([0]),
  });

const handles: EditorHandle[] = [];

/** An editor with the statuses its listener was told. */
function make() {
  const store = memoryStore();
  const handle = createEditor({
    host: document.createElement('div'),
    shellVersion: '0.0.0',
    settings: memorySettings(),
    appearance: { scheme: 'light', uiFont: 'sans-serif' },
    doc: { store, text: null },
    fonts: fakeFonts,
    clipboard: memoryClipboard(),
  });
  handles.push(handle);
  const told: DocStatus[] = [];
  const stop = handle.onStatus((status) => told.push(status));
  /** The statuses told while `act` ran. */
  const during = async (act: () => unknown): Promise<DocStatus[]> => {
    told.length = 0;
    await act();
    return [...told];
  };
  return { handle, store, stop, during };
}

afterEach(() => {
  for (const handle of handles.splice(0)) {
    handle.dispose();
  }
});

describe('the status told to the shell', () => {
  it('T-3666 · 03-editor 6.2: opening a document, or saving it to another place, tells the new name, place and read-only once', async () => {
    const { handle, store, during } = make();
    const text = await handle.serialize();

    const other = memoryStore('other.ns.svg');
    const opened = await during(() => handle.open({ store: other, text }));
    expect(opened).toEqual([handle.status()]);
    expect(opened[0]).toMatchObject({ name: 'other.ns.svg', place: 'file', readOnly: false });

    const held = await during(() =>
      handle.open({
        store: { ...other, place: 'browser' },
        text,
        readOnly: true,
        readOnlyReason: 'otherTab',
      }),
    );
    expect(held).toEqual([handle.status()]);
    expect(held[0]).toMatchObject({
      place: 'browser',
      readOnly: true,
      readOnlyReason: 'otherTab',
    });

    // Saving a clean document changes only where it lives: nothing but the save tells it.
    handle.open({ store, text });
    const moved = await during(() => {
      store.writeAs = () => {
        Object.assign(store, { name: 'copy.ns.svg', place: 'browser' });
        return Promise.resolve({ ok: true, name: store.name });
      };
      return new Promise<void>((resolve) => {
        const stop = handle.onStatus(() => {
          stop();
          resolve();
        });
        handle.commands.run('file.saveAs');
      });
    });
    expect(moved).toEqual([handle.status()]);
    expect(moved[0]).toMatchObject({ name: 'copy.ns.svg', place: 'browser', dirty: false });
  });

  it('T-3667 · 03-editor 6.4: a change of read-only or of its reason is told once, the same value not at all', async () => {
    const { handle, during } = make();
    expect(handle.status().readOnly).toBe(false);
    expect(
      await during(() => {
        handle.setReadOnly(false);
      }),
    ).toEqual([]);

    const locked = await during(() => {
      handle.setReadOnly(true);
    });
    expect(locked).toEqual([handle.status()]);
    expect(locked[0]).toMatchObject({ readOnly: true });
    expect(locked[0]).not.toHaveProperty('readOnlyReason');
    expect(
      await during(() => {
        handle.setReadOnly(true);
      }),
    ).toEqual([]);

    const explained = await during(() => {
      handle.setReadOnly(true, 'otherTab');
    });
    expect(explained).toEqual([handle.status()]);
    expect(explained[0]).toMatchObject({ readOnly: true, readOnlyReason: 'otherTab' });
    expect(
      await during(() => {
        handle.setReadOnly(true, 'otherTab');
      }),
    ).toEqual([]);

    const unlocked = await during(() => {
      handle.setReadOnly(false, 'otherTab');
    });
    expect(unlocked).toEqual([handle.status()]);
    expect(unlocked[0]).toMatchObject({ readOnly: false });
    expect(unlocked[0]).not.toHaveProperty('readOnlyReason');
  });

  it('T-3668 · 03-editor 6.2: a change of the unsaved state is told once, nothing for no change or after unsubscribing', async () => {
    const { handle, stop, during } = make();
    expect(handle.status().dirty).toBe(false);

    const unsaved = await during(() => {
      handle.markUnsaved();
    });
    expect(unsaved).toEqual([handle.status()]);
    expect(unsaved[0]).toMatchObject({ dirty: true });
    expect(
      await during(() => {
        handle.markUnsaved();
      }),
    ).toEqual([]);
    // Selecting and a notice leave the status as it is.
    expect(
      await during(() => {
        handle.commands.run('select.clear');
        handle.notify('Hello');
      }),
    ).toEqual([]);

    const saved = await during(() => handle.save());
    expect(saved).toEqual([handle.status()]);
    expect(saved[0]).toMatchObject({ dirty: false });

    stop();
    expect(
      await during(() => {
        handle.markUnsaved();
        handle.setReadOnly(true);
      }),
    ).toEqual([]);
    expect(handle.status()).toMatchObject({ dirty: true, readOnly: true });
  });
});
