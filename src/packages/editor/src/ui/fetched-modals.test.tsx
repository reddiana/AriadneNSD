// @vitest-environment happy-dom
// The modals whose code is fetched when one opens (ADR-0061): while it is on its way, when it
// cannot be had, and the open · save modal and the context menu, which are fetched ahead.
import { act, cleanup, render, screen } from '@testing-library/react';
import type { ReactElement } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { proc } from '../engine-test-support';
import type { Fetched } from './fetched-modals';
import {
  contextMenuCode,
  fetchedOnce,
  infoModals,
  placesModal,
  useFetched,
} from './fetched-modals';
import type { PlacesAnswer, PlacesHost } from './places-modal';
import { closeEditors, openEditor } from './real-editor-test-support';
import { fakeEngine, renderApp } from './test-support';

afterEach(() => {
  cleanup();
  closeEditors();
  vi.restoreAllMocks();
});

/** Makes the code one that is not here yet. It comes with `arrive`, or cannot be had with `fail`. */
function notHere<T>(code: Fetched<T>) {
  const real = code.now();
  if (real === null) throw new Error('test-support.tsx fetches it');
  let isHere = false;
  let resolve: (code: T) => void = () => undefined;
  let reject: (error: Error) => void = () => undefined;
  const promise = new Promise<T>((onDone, onFailed) => {
    resolve = onDone;
    reject = onFailed;
  });
  vi.spyOn(code, 'now').mockImplementation(() => (isHere ? real : null));
  const load = vi.spyOn(code, 'load').mockReturnValue(promise);
  return {
    load,
    arrive: () =>
      act(async () => {
        isHere = true;
        resolve(real);
        await promise;
      }),
    fail: () =>
      act(async () => {
        reject(new Error('offline'));
        await promise.catch(() => undefined);
      }),
  };
}

/** A shell that asks to save from the start. */
function savingHost() {
  const answers: PlacesAnswer[] = [];
  const host: PlacesHost = {
    request: () => ({
      id: 1,
      mode: 'save',
      side: 'computer',
      name: 'a.ns.svg',
      currentKey: null,
      isDownload: false,
    }),
    onRequest: () => () => undefined,
    answer: (answer) => {
      answers.push(answer);
    },
    documents: () => Promise.resolve([]),
    rename: () => Promise.resolve(),
    exportDocument: () => Promise.resolve(),
    remove: () => Promise.resolve(),
    exportAll: () => Promise.resolve(),
    importFiles: () => Promise.resolve(),
  };
  return { host, answers };
}

const notLoaded = ['warning.windowNotLoaded', 'warning'];

describe('fetchedOnce', () => {
  it('T-3990 · QA-09: fetches once and keeps the code; after a failure the next call tries again', async () => {
    let isOnline = false;
    const fetch = vi.fn(() =>
      isOnline ? Promise.resolve('code') : Promise.reject(new Error('offline')),
    );
    const code = fetchedOnce(fetch);
    await expect(code.load()).rejects.toThrow('offline');
    expect(code.now()).toBeNull();
    isOnline = true;
    await Promise.all([code.load(), code.load()]);
    await code.load();
    expect(code.now()).toBe('code');
    expect(fetch).toHaveBeenCalledTimes(2);
  });
});

describe('useFetched', () => {
  it('T-4070 · QA-09: draws again when the code came between drawing and the effect', async () => {
    let calls = 0;
    // Not here when it is drawn, here from then on.
    const code: Fetched<string> = {
      now: () => {
        calls += 1;
        return calls === 1 ? null : 'code';
      },
      load: () => Promise.resolve('code'),
    };
    const Shown = (): ReactElement => <p>{useFetched(code, true, () => undefined) ?? 'nothing'}</p>;
    render(<Shown />);
    expect(await screen.findByText('code')).toBeTruthy();
  });
});

describe('a modal whose code is not here yet', () => {
  it('T-3991 · QA-09: opens when the code comes; nothing is fetched before it is asked for', async () => {
    const code = notHere(infoModals);
    const engine = fakeEngine([]);
    renderApp(engine);
    expect(code.load).not.toHaveBeenCalled();
    act(() => {
      engine.handle.commands.run('help.about');
    });
    expect(screen.queryByRole('dialog')).toBeNull();
    await code.arrive();
    expect(screen.getByRole('dialog', { name: 'About AriadneNSD' })).toBeTruthy();
    expect(engine.told).toEqual([]);
  });

  it('T-3992 · QA-09: closes and says so when the code cannot be fetched', async () => {
    const code = notHere(infoModals);
    const engine = fakeEngine([]);
    renderApp(engine);
    act(() => {
      engine.handle.commands.run('file.preferences');
    });
    expect(engine.overlays).toEqual(['preferences']);
    await code.fail();
    expect(engine.overlays).toEqual([]);
    expect(engine.told).toEqual([notLoaded]);
    expect(document.querySelector('.ans-backdrop')).toBeNull();
  });

  it('T-3993 · QA-09: Esc on the diagram gives up waiting, and the modal does not open later', async () => {
    const code = notHere(infoModals);
    const editor = openEditor([proc('a')]);
    act(() => {
      editor.handle.commands.run('help.about');
    });
    expect(editor.interaction()).toBe('modal about');
    editor.press('Escape');
    expect(document.querySelector('.ans-backdrop')).toBeNull();
    await code.arrive();
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});

describe('the open · save modal', () => {
  it('T-3994 · QA-09 · R-WEB-09: is fetched as soon as the document can be edited, not for a viewer', () => {
    const code = notHere(placesModal);
    const { host } = savingHost();
    const closed: PlacesHost = { ...host, request: () => null };
    const viewer = renderApp(fakeEngine([]), { places: closed, onEdit: () => undefined });
    expect(code.load).not.toHaveBeenCalled();
    viewer.unmount();
    renderApp(fakeEngine([]), { places: closed });
    expect(code.load).toHaveBeenCalled();
  });

  it('T-3995 · QA-09 · R-WEB-09: answers "closed" and says so when it cannot be fetched', async () => {
    const code = notHere(placesModal);
    const { host, answers } = savingHost();
    const engine = fakeEngine([]);
    renderApp(engine, { places: host });
    await code.fail();
    expect(answers).toEqual([null]);
    expect(engine.told).toEqual([notLoaded]);
  });
});

describe('the context menu', () => {
  it('T-4063 · QA-09: is fetched as soon as the document can be edited, not for a viewer; asked for before that, it opens when it comes', async () => {
    const code = notHere(contextMenuCode);
    const viewer = renderApp(fakeEngine([]), { onEdit: () => undefined });
    expect(code.load).not.toHaveBeenCalled();
    viewer.unmount();
    const editor = openEditor([proc('a')]);
    expect(code.load).toHaveBeenCalled();
    editor.keys('j');
    editor.press('F10', { shiftKey: true });
    expect(editor.interaction()).toBe('popup contextMenu');
    expect(document.querySelector('.ans-context-menu')).toBeNull();
    await code.arrive();
    expect(document.querySelector('.ans-context-menu')).not.toBeNull();
  });

  it('T-4064 · QA-09: gives the keys back and says so when it cannot be fetched', async () => {
    const code = notHere(contextMenuCode);
    const engine = fakeEngine([]);
    renderApp(engine);
    act(() => {
      engine.openContextMenu({ x: 10, y: 10 });
    });
    expect(engine.overlays).toEqual(['contextMenu']);
    await code.fail();
    expect(engine.overlays).toEqual([]);
    expect(engine.told).toEqual([notLoaded]);
    expect(engine.focused()).toBeGreaterThan(0);
  });
});
