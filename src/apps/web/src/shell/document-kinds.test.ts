// @vitest-environment happy-dom
// The kinds of document (11-documents-and-files "문서의 종류와 생애") with the real editor: where the
// save command goes, what shows by the name, whether leaving asks and whether auto save writes.
import type { Doc } from '@ariadne-nsd/core';
import {
  assembleSvgFile,
  createDoc,
  openSvgFile,
  renderDoc,
  serializeModelJson,
} from '@ariadne-nsd/core';
import type { EditorHandle, SaveFonts } from '@ariadne-nsd/editor';
import { createEditor } from '@ariadne-nsd/editor';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { download } from '../files/file-fallback';
import { browserDeflate, writeShareLink } from '../files/share-link';
import { memoryDb } from '../storage/browser-db';
import type { PlacesAnswer } from '../editor-contract';
import { createSettingsStore } from '../storage/settings-store';
import type { Channel, TabMessage } from './tab-lock';
import type { Clock } from './timers';
import { autosaveDelay, backupDelay } from './timers';
import { autosaveSettingKey, createWebShell } from './web-shell';

vi.mock('../files/file-fallback', () => ({
  download: vi.fn(),
  chooseFileWithInput: vi.fn(),
  chooseFilesWithInput: vi.fn(),
  documentMediaType: 'image/svg+xml',
}));

function manualClock(): Clock & { advance: (milliseconds: number) => void } {
  const timers = new Map<number, { at: number; callback: () => void }>();
  let now = 0;
  let next = 0;
  return {
    setTimeout(callback, milliseconds) {
      next += 1;
      timers.set(next, { at: now + milliseconds, callback });
      return next;
    },
    clearTimeout: (handle) => timers.delete(handle as number),
    advance(milliseconds) {
      now += milliseconds;
      for (const [id, timer] of [...timers]) {
        if (timer.at <= now) {
          timers.delete(id);
          timer.callback();
        }
      }
    },
  };
}

/** A fixed wait, only before a check that nothing happened. */
const settle = () => new Promise((resolve) => setTimeout(resolve, 20));

/** Waits for a result, however slow the machine is. */
const until = (check: () => unknown) => vi.waitFor(check, { timeout: 10_000, interval: 5 });

// Above `until`'s limit: a slow machine must not fail on time either.
vi.setConfig({ testTimeout: 60_000 });

/** A file on the computer, as Chromium gives it. */
function fileOf(name: string, text: string, permission: PermissionState = 'granted') {
  const state = { text, writes: 0, permission, asked: 0 };
  const handle = {
    kind: 'file',
    name,
    getFile: () => Promise.resolve({ text: () => Promise.resolve(state.text) }),
    createWritable: () =>
      Promise.resolve({
        write: (data: string) => {
          state.text = data;
          state.writes += 1;
          return Promise.resolve();
        },
        close: () => Promise.resolve(),
      }),
    isSameEntry: (other: unknown) => Promise.resolve(other === handle),
    queryPermission: () => Promise.resolve(state.permission),
    requestPermission: () => {
      state.asked += 1;
      return Promise.resolve(state.permission);
    },
  };
  return { handle: handle as unknown as FileSystemFileHandle, state };
}

function headed(head: string): Doc {
  const doc = createDoc();
  const [diagram] = doc.content.diagrams;
  if (diagram === undefined) {
    throw new Error('a new document has a diagram');
  }
  return {
    ...doc,
    content: {
      ...doc.content,
      diagrams: [{ ...diagram, head: { kind: 'method', text: head } }],
    },
  };
}

/** A saved file whose only diagram has the header `head`. */
function savedFile(head: string): string {
  const doc = headed(head);
  return assembleSvgFile({ doc, drawing: renderDoc(doc).svg, fonts: [] });
}

/** What a file holds, in short: the header of its first diagram and the kinds of its blocks. */
function gist(svg: string): string {
  const opened = openSvgFile(svg);
  const diagram = opened.ok ? opened.value.doc.content.diagrams[0] : undefined;
  const kinds = diagram?.body.blocks.map((block) => block.kind) ?? [];
  return [diagram?.head?.text ?? '-', ...kinds].join(' ');
}

/** Channels that deliver to each other at once, like tabs of one site. */
function hub(): () => Channel {
  const listeners = new Set<(event: { readonly data: unknown }) => void>();
  return () => {
    let own: ((event: { readonly data: unknown }) => void) | null = null;
    return {
      postMessage(message: TabMessage) {
        for (const listener of [...listeners]) {
          if (listener !== own) {
            listener({ data: message });
          }
        }
      },
      addEventListener(_type, listener) {
        own = listener;
        listeners.add(listener);
      },
      close() {
        if (own !== null) {
          listeners.delete(own);
        }
      },
    };
  };
}

const editors: EditorHandle[] = [];

afterEach(() => {
  for (const editor of editors.splice(0)) {
    editor.dispose();
  }
  document.body.replaceChildren();
  Reflect.deleteProperty(window, 'showSaveFilePicker');
  vi.mocked(download).mockReset();
});

type SetupOptions = {
  db?: ReturnType<typeof memoryDb>;
  channel?: Channel;
  tabId?: string;
  canWriteInPlace?: boolean;
};

function setup(options: SetupOptions = {}) {
  const db = options.db ?? memoryDb();
  const clock = manualClock();
  const settings = createSettingsStore(null, () => undefined);
  const titles: string[] = [];
  const posted: TabMessage[] = [];
  let hear: (event: { readonly data: unknown }) => void = () => undefined;
  const channel = options.channel;
  const tabId = options.tabId ?? 'tab';
  let keys = 0;
  const shell = createWebShell({
    db,
    settings,
    locale: 'en',
    canWriteInPlace: options.canWriteInPlace ?? true,
    channel: {
      postMessage: (message) => {
        posted.push(message);
        channel?.postMessage(message);
      },
      addEventListener: (type, listener) => {
        hear = listener;
        channel?.addEventListener(type, listener);
      },
      close: () => undefined,
    },
    tabId,
    wait: () => Promise.resolve(),
    clock,
    newKey: () => {
      keys += 1;
      return `${tabId}-key-${String(keys)}`;
    },
    now: () => 1000 + keys,
    setTitle: (title) => titles.push(title),
    log: () => undefined,
    share: {
      page: { origin: 'https://ariadnensd.com', pathname: '/' },
      deflate: browserDeflate(),
      copyText: () => Promise.resolve(),
    },
    fontFile: () => Promise.resolve(new Uint8Array()),
    languageTag: 'en-US',
    print: () => true,
  });
  const fonts: SaveFonts = () =>
    Promise.resolve({
      subsetter: {
        subsetTtf: (ttf) => ttf,
        subsetToWoff: () => new Uint8Array([119, 79, 70, 70]),
      },
      ttf: new Uint8Array([0]),
    });
  const host = document.createElement('div');
  document.body.append(host);
  const editor = createEditor({
    host,
    shellVersion: '0.0.0',
    settings,
    appearance: { scheme: 'light', uiFont: 'sans-serif' },
    doc: shell.initialDocument(),
    fonts,
  });
  editors.push(editor);
  const dialog = () => editor.chromeState().dialog;
  /** Waits until the editor asks a question with `part` in it. */
  const asked = (part: string) =>
    until(() => {
      expect(dialog()?.message).toContain(part);
    });
  /** Answers the open · save window once it asks. */
  const answerPlaces = async (answer: PlacesAnswer): Promise<void> => {
    await until(() => {
      expect(shell.places.request()).not.toBeNull();
    });
    shell.places.answer(answer);
  };
  return {
    shell,
    editor,
    db,
    clock,
    settings,
    titles,
    dialog,
    asked,
    answerPlaces,
    /** Whether this tab answers another one that it is editing the document `key`. */
    holdsLock: (key: string | undefined): boolean => {
      posted.length = 0;
      hear({ data: { type: 'who', key, from: 'other tab' } });
      return posted.some((message) => message.type === 'mine');
    },
    start: (fragment?: string): Promise<void> => shell.start(editor, fragment),
    /**
     * Opens a file as a drop of one file does. Returns once the shell asks something or shows
     * the file; a file that is already shown needs a wait of its own.
     */
    open: async (file: { handle: FileSystemFileHandle }): Promise<void> => {
      const item = {
        kind: 'file',
        getAsFile: () => null,
        getAsFileSystemHandle: () => Promise.resolve(file.handle),
      };
      shell.openDropped({ items: [item] } as unknown as DataTransfer);
      await until(async () => {
        if (dialog() === null) {
          expect(editor.status().name).toBe(file.handle.name);
          expect((await db.recentFiles())[0]?.name).toBe(file.handle.name);
        }
      });
    },
    /** An edit: the first makes the empty block of a new diagram a While, the next adds to it. */
    edit: () => {
      const before = editor.status().revision;
      if (editor.state().selection === null) {
        editor.commands.run('move.down');
      }
      editor.commands.run('block.insert.while');
      expect(editor.status().revision).toBeGreaterThan(before);
    },
    /** Lets auto save's time pass. What it writes is waited for with `until`. */
    wait: async (): Promise<void> => {
      clock.advance(autosaveDelay);
      await settle();
    },
  };
}

/** A save dialog that always gives `file`; counts how often it was shown. */
function savePicker(file: { handle: FileSystemFileHandle }) {
  const picker = vi.fn(() => Promise.resolve(file.handle));
  Object.assign(window, { showSaveFilePicker: picker });
  return picker;
}

const newOrigins: ReadonlyArray<[string, (context: ReturnType<typeof setup>) => Promise<void>]> = [
  ['New', ({ shell }) => shell.newDocument()],
  ['an example', ({ shell }) => shell.openDocument(headed('Example'), 'Example.ns.svg')],
  ['pasted JSON', ({ shell }) => shell.pastedDocument.open(serializeModelJson(headed('Pasted')))],
];

describe('the kinds of document (11-documents-and-files)', () => {
  it.each(newOrigins)(
    'T-3630 · R-ALL-03 · UX US1: a new document (%s): save asks where, ● after an edit, leaving asks, no auto save',
    async (_name, make) => {
      const context = setup();
      const { shell, editor, clock, titles, dialog, start, edit, wait, asked } = context;
      const picker = savePicker(fileOf('new.ns.svg', ''));
      await start();
      await make(context);
      expect(editor.status()).toMatchObject({ dirty: false, readOnly: false, place: 'file' });
      edit();
      expect(editor.status().dirty).toBe(true);
      expect(titles.at(-1)).toMatch(/^● /);
      clock.advance(backupDelay);
      await wait();
      expect(picker).not.toHaveBeenCalled();
      expect(download).not.toHaveBeenCalled();
      expect(shell.places.request()).toBeNull();
      expect(editor.status().dirty).toBe(true);
      const saving = editor.save();
      await until(() => {
        expect(shell.places.request()).toMatchObject({ mode: 'save' });
      });
      shell.places.answer(null);
      await saving;
      const leaving = shell.newDocument();
      await asked('is a new document that has never been saved');
      dialog()?.answer(null);
      await leaving;
    },
  );

  it('T-3631 · R-WEB-02: a file document: save writes the file, leaving does not ask, auto save writes', async () => {
    const { shell, editor, db, titles, dialog, start, open, edit, wait, asked } = setup();
    const file = fileOf('a.ns.svg', savedFile('A'));
    const picker = savePicker(fileOf('other.ns.svg', ''));
    await start();
    await open(file);
    expect(editor.status()).toMatchObject({ dirty: false, readOnly: false, place: 'file' });
    edit();
    expect(titles.at(-1)).toBe('● a.ns.svg – AriadneNSD');
    await editor.save();
    expect(gist(file.state.text)).toBe('A while');
    expect(shell.places.request()).toBeNull();
    expect(picker).not.toHaveBeenCalled();
    expect(titles.at(-1)).toBe('a.ns.svg – AriadneNSD');
    edit();
    await wait();
    await until(() => {
      expect(file.state.writes).toBe(2);
      expect(editor.status().dirty).toBe(false);
    });
    edit();
    const latest = editor.snapshot();
    await shell.newDocument();
    await until(() => {
      expect(editor.status().name).toBe('Untitled.ns.svg');
    });
    expect(dialog()).toBeNull();
    expect((await db.backups()).map(({ snapshot }) => snapshot)).toEqual([latest]);
    await open(file);
    await asked('Restore them?');
    dialog()?.answer(null);
  });

  it('T-3632 · R-WEB-02: a file document where files cannot be written: save downloads, leaving does not ask, no auto save', async () => {
    const { shell, editor, db, dialog, start, edit, wait, clock } = setup({
      canWriteInPlace: false,
    });
    await start();
    await shell.openFile(new File([savedFile('A')], 'a.ns.svg'));
    await until(async () => {
      expect((await db.recentFiles())[0]?.name).toBe('a.ns.svg');
    });
    expect(editor.status()).toMatchObject({ dirty: false, place: 'file' });
    edit();
    await wait();
    expect(download).not.toHaveBeenCalled();
    expect(editor.status().dirty).toBe(true);
    await editor.save();
    expect(shell.places.request()).toBeNull();
    expect(vi.mocked(download).mock.calls.map(([name]) => name)).toEqual(['a.ns.svg']);
    expect(editor.status().dirty).toBe(false);
    edit();
    clock.advance(backupDelay);
    await shell.newDocument();
    await until(async () => {
      expect(editor.status().name).toBe('Untitled.ns.svg');
      expect(await db.backups()).toHaveLength(1);
    });
    expect(dialog()).toBeNull();
  });

  it.each([true, false])(
    'T-3633 · R-WEB-09 · UX BS2: a browser document (files writable: %s): save and auto save write this browser, leaving does not ask',
    async (canWriteInPlace) => {
      const db = memoryDb();
      const text = savedFile('A');
      await db.putDocument({ key: 'b1', name: 'Mine', text, savedAt: 1, size: text.length });
      const { shell, editor, titles, dialog, start, edit, wait, clock, answerPlaces } = setup({
        db,
        canWriteInPlace,
      });
      const stored = async () => gist((await db.document('b1'))?.text ?? '');
      await start();
      const opening = shell.openFromPicker();
      await answerPlaces({ kind: 'open', key: 'b1' });
      await opening;
      await until(async () => {
        expect((await db.recentFiles())[0]?.name).toBe('Mine');
      });
      expect(editor.status()).toMatchObject({ dirty: false, place: 'browser' });
      edit();
      expect(titles.at(-1)).toBe('● Mine – AriadneNSD');
      await editor.save();
      expect(shell.places.request()).toBeNull();
      expect(await stored()).toBe('A while');
      edit();
      await wait();
      await until(async () => {
        expect(await stored()).toBe('A while while');
        expect(editor.status()).toMatchObject({ dirty: false, place: 'browser' });
      });
      expect(download).not.toHaveBeenCalled();
      edit();
      clock.advance(backupDelay);
      await shell.newDocument();
      await until(async () => {
        expect(editor.status()).toMatchObject({ name: 'Untitled.ns.svg', place: 'file' });
        expect(await db.backups()).toHaveLength(1);
      });
      expect(dialog()).toBeNull();
    },
  );

  it('T-3634 · R-WEB-06: a share link in view mode is read only with no reason: no edit, backup or auto save, and leaving does not ask', async () => {
    const link = await writeShareLink(
      serializeModelJson(headed('Shared')),
      'Shared.ns.svg',
      browserDeflate(),
    );
    const { shell, editor, db, dialog, start, clock, wait } = setup();
    const picker = savePicker(fileOf('copy.ns.svg', ''));
    await start(link);
    const before = editor.snapshot();
    expect(editor.status()).toMatchObject({ readOnly: true, dirty: false, place: 'file' });
    expect(editor.status().readOnlyReason).toBeUndefined();
    editor.commands.run('move.down');
    editor.commands.run('block.insert.while');
    expect(editor.snapshot()).toBe(before);
    clock.advance(backupDelay);
    await wait();
    expect(await db.backups()).toEqual([]);
    expect(picker).not.toHaveBeenCalled();
    await shell.newDocument();
    await until(() => {
      expect(editor.status()).toMatchObject({ name: 'Untitled.ns.svg', readOnly: false });
    });
    expect(dialog()).toBeNull();
    // "Edit" belongs to view mode only: later it leaves the document as it is.
    shell.startEditing();
    expect(editor.status().dirty).toBe(false);
  });

  it('T-3635 · R-WEB-02 · UX RO1: a file another tab edits is read only and says why, until that tab lets go', async () => {
    const connect = hub();
    const db = memoryDb();
    const file = fileOf('a.ns.svg', savedFile('A'));
    const first = setup({ db, channel: connect(), tabId: 'one' });
    await first.start();
    await first.open(file);
    const second = setup({ db, channel: connect(), tabId: 'two' });
    await second.start();
    await second.open(file);
    expect(second.editor.status()).toMatchObject({
      readOnly: true,
      readOnlyReason: 'otherTab',
      dirty: false,
    });
    expect(second.editor.chromeState().notice?.level).toBe('warn');
    await first.shell.newDocument();
    await until(() => {
      expect(second.editor.status()).toMatchObject({ readOnly: false, dirty: false });
    });
    expect(second.editor.status().readOnlyReason).toBeUndefined();
    expect(second.editor.chromeState().notice?.level).toBe('info');
    second.edit();
    await second.wait();
    await until(() => {
      expect(gist(file.state.text)).toBe('A while');
    });
  });

  it.each(['computer', 'browser'] as const)(
    'T-3636 · UX SH4: a share link, edited and saved to this %s, is auto saved after the next edit',
    async (side) => {
      const link = await writeShareLink(
        serializeModelJson(headed('Shared')),
        'Shared.ns.svg',
        browserDeflate(),
      );
      const { shell, editor, db, start, edit, wait, answerPlaces } = setup();
      const file = fileOf('copy.ns.svg', '');
      savePicker(file);
      await start(link);
      shell.startEditing();
      edit();
      const saving = editor.save();
      await answerPlaces(
        side === 'computer' ? { kind: 'computer' } : { kind: 'save', name: 'Copy' },
      );
      await saving;
      const stored = async () =>
        gist(side === 'computer' ? file.state.text : ((await db.documents())[0]?.text ?? ''));
      await until(async () => {
        expect(await stored()).toBe('Shared while');
      });
      edit();
      await wait();
      await until(async () => {
        expect(await stored()).toBe('Shared while while');
        expect(editor.status().dirty).toBe(false);
      });
    },
  );
});

describe('auto save and Save As (06-web 2)', () => {
  it('T-3637 · R-WEB-02: auto save does not write a read-only document, even one with restored changes', async () => {
    const connect = hub();
    const db = memoryDb();
    const file = fileOf('a.ns.svg', savedFile('A'));
    const first = setup({ db, channel: connect(), tabId: 'one' });
    await first.start();
    await first.open(file);
    const second = setup({ db, channel: connect(), tabId: 'two' });
    await second.start();
    await db.putBackup({
      key: (await db.recentFiles())[0]?.key ?? '',
      name: 'a.ns.svg',
      snapshot: serializeModelJson(headed('Restored')),
      savedAt: 1,
    });
    await second.open(file);
    await second.asked('Restore them?');
    second.dialog()?.answer('confirm');
    await until(() => {
      expect(second.editor.status()).toMatchObject({ readOnly: true, dirty: true });
    });
    await second.wait();
    expect(file.state.writes).toBe(0);
  });

  it('T-3638 · UX W3-b: with auto save off, nothing is written, also when it is turned off while the time runs', async () => {
    const { editor, settings, start, open, edit, wait } = setup();
    const file = fileOf('a.ns.svg', savedFile('A'));
    await start();
    await open(file);
    edit();
    settings.set(autosaveSettingKey, false);
    await wait();
    edit();
    await wait();
    expect(file.state.writes).toBe(0);
    expect(editor.status().dirty).toBe(true);
    settings.set(autosaveSettingKey, true);
    edit();
    await wait();
    await until(() => {
      expect(file.state.writes).toBe(1);
    });
  });

  it('T-3639 · 06-web 2: without write permission auto save neither writes nor asks, and goes on after a save that has it', async () => {
    const { editor, start, open, edit, wait } = setup();
    const file = fileOf('a.ns.svg', savedFile('A'), 'prompt');
    await start();
    await open(file);
    edit();
    await wait();
    expect(file.state).toMatchObject({ text: savedFile('A'), writes: 0, asked: 0 });
    expect(editor.status().dirty).toBe(true);
    expect(editor.chromeState().notice?.level).not.toBe('warn');
    // Stopped by a write the browser refuses, then saved by hand.
    file.state.permission = 'granted';
    const createWritable = file.handle.createWritable.bind(file.handle);
    Object.assign(file.handle, {
      createWritable: () => Promise.reject(new DOMException('lost', 'NotAllowedError')),
    });
    edit();
    await wait();
    await until(() => {
      expect(editor.chromeState().notice?.level).toBe('warn');
    });
    Object.assign(file.handle, { createWritable });
    await editor.save();
    expect(file.state.writes).toBe(1);
    edit();
    await wait();
    await until(() => {
      expect(file.state.writes).toBe(2);
    });
  });

  it('T-3640 · R-WEB-03 · BUG-18: Save As to another file drops the old backup and moves the tab lock', async () => {
    const { editor, db, clock, start, open, edit, holdsLock, answerPlaces } = setup();
    await start();
    await open(fileOf('a.ns.svg', savedFile('A')));
    edit();
    clock.advance(backupDelay);
    await until(async () => {
      expect(await db.backups()).toHaveLength(1);
    });
    const [backup] = await db.backups();
    expect(backup?.name).toBe('a.ns.svg');
    expect(holdsLock(backup?.key)).toBe(true);
    savePicker(fileOf('copy.ns.svg', ''));
    editor.commands.run('file.saveAs');
    await answerPlaces({ kind: 'computer' });
    await until(async () => {
      expect(editor.status()).toMatchObject({ name: 'copy.ns.svg', dirty: false });
      expect(await db.backups()).toEqual([]);
      expect((await db.recentFiles())[0]?.name).toBe('copy.ns.svg');
    });
    const newKey = (await db.recentFiles())[0]?.key;
    expect(newKey).not.toBe(backup?.key);
    expect(holdsLock(newKey)).toBe(true);
    expect(holdsLock(backup?.key)).toBe(false);
  });

  it('T-3641 · 06-web 2: auto save does not write again what was saved meanwhile', async () => {
    const { editor, start, open, edit, wait } = setup();
    const file = fileOf('a.ns.svg', savedFile('A'));
    await start();
    await open(file);
    edit();
    await editor.save();
    expect(file.state.writes).toBe(1);
    await wait();
    expect(file.state.writes).toBe(1);
  });
});
