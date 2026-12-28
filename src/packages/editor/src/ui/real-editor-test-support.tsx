// The real editor inside the real UI, for the tests of the boundaries between popups, modals and
// the diagram. The keys go to whatever holds the focus, as in a browser.
import type { Block } from '@ariadne-nsd/core';
import { act, cleanup, fireEvent, render } from '@testing-library/react';

import { createEditor } from '../create-editor';
import { contentOf, docOf, memoryClipboard, memoryStore } from '../engine-test-support';
import type { EditorHandle } from '../contracts';
import { createHtmlElement } from '../dom/html-element';
import { selectedBlocks } from '../state/selection';
import { indexDoc } from '../model/doc-index';
import { EditorApp } from './editor-app';
import type { PlacesHost } from './places-modal';
import { memorySettings } from './test-support';

const handles: EditorHandle[] = [];

/** Unmounts the UI and the editors of a test. */
export function closeEditors(): void {
  cleanup();
  for (const handle of handles.splice(0)) handle.dispose();
  document.body.innerHTML = '';
}

/** The element or value a test expects to be there. */
export function found<T>(value: T | null | undefined): T {
  if (value === null || value === undefined) throw new Error('not found');
  return value;
}

/** `KeyboardEvent.code` of a key the tests press: the editor reads letters by their place. */
function codeOf(key: string): string {
  if (/^[a-z]$/i.test(key)) return `Key${key.toUpperCase()}`;
  if (/^[1-9]$/.test(key)) return `Digit${key}`;
  return key;
}

export type RealEditor = ReturnType<typeof openEditor>;

/** An editor on one headless diagram with these blocks, nothing selected, the canvas focused. */
export function openEditor(blocks: ReadonlyArray<Block>, places?: PlacesHost) {
  const host = createHtmlElement(document, 'div');
  const handle = createEditor({
    host,
    shellVersion: '1.0.0',
    settings: memorySettings(),
    appearance: { scheme: 'light', uiFont: 'sans-serif' },
    doc: { store: memoryStore(), text: null, doc: docOf(contentOf(blocks)) },
    fonts: () => Promise.reject(new Error('not saved in this test')),
    clipboard: memoryClipboard(),
  });
  handles.push(handle);
  render(
    <EditorApp
      handle={handle}
      canvas={host}
      locale="en"
      appearance={{ scheme: 'light', uiFont: 'sans-serif' }}
      settings={memorySettings()}
      examples={{ open: () => undefined, isFirstVisit: false, onWelcomed: () => undefined }}
      {...(places ? { places } : {})}
    />,
  );
  const canvas = host.querySelector<HTMLDivElement>('.ans-canvas');
  if (canvas === null) throw new Error('no canvas');
  canvas.getBoundingClientRect = () => new DOMRect(0, 0, 1000, 600);
  act(() => {
    handle.focus();
  });
  /** A key on the focused element. */
  const press = (key: string, init: KeyboardEventInit = {}): void => {
    act(() => {
      fireEvent.keyDown(document.activeElement ?? document.body, {
        key,
        code: codeOf(key),
        ...init,
      });
    });
  };
  return {
    handle,
    canvas,
    press,
    keys: (...list: ReadonlyArray<string>): void => {
      for (const key of list) press(key);
    },
    run: (id: string): void => {
      act(() => {
        handle.commands.run(id);
      });
    },
    /** The ids of the selected blocks. */
    selected: (): ReadonlyArray<string> =>
      selectedBlocks(indexDoc(handle.state().doc.content), handle.state().selection),
    notice: (): unknown => handle.chromeState().notice?.message,
    isOnCanvas: (): boolean => document.activeElement === canvas,
    /** The state of the interaction: its kind, and which popup, modal or drag it is. */
    interaction: (): string => {
      const now = handle.interaction();
      switch (now.kind) {
        case 'popup':
          return `popup ${now.popup}`;
        case 'modal':
          return `modal ${now.modal}`;
        case 'drag':
          return `drag ${now.what}`;
        case 'edit':
        case 'pendingKeys':
        case 'range':
        case 'select':
          return now.kind;
      }
    },
  };
}
