// @vitest-environment happy-dom
// The web shell with the real editor: another document opens while one is being saved (BUG-27),
// and a share link's document right after "Edit" (BUG-28). web-shell.test.ts drives the shell with
// a fake editor, which saves at once; here the fonts and the tab lock's answer are held back.
import type { Doc } from '@ariadne-nsd/core';
import {
  assembleSvgFile,
  createDoc,
  openSvgFile,
  renderDoc,
  serializeModelJson,
} from '@ariadne-nsd/core';
import type { EditorHandle, SaveFonts } from '@ariadne-nsd/editor';
import { createEditor, loadExamples } from '@ariadne-nsd/editor';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { createExampleOpener } from '../examples/open-example';
import { browserDeflate, writeShareLink } from '../files/share-link';
import type { BrowserDb } from '../storage/browser-db';
import { memoryDb } from '../storage/browser-db';
import type { PlacesAnswer } from '../editor-contract';
import { createSettingsStore } from '../storage/settings-store';
import type { TabMessage } from './tab-lock';
import type { Clock } from './timers';
import { autosaveDelay, backupDelay } from './timers';
import { createWebShell } from './web-shell';

/** Something the test holds back: `wait` resolves at once until `hold`, then after `release`. */
function gate() {
  let held: Promise<void> | null = null;
  let waiting = 0;
  let open = (): void => undefined;
  return {
    wait: (): Promise<void> => {
      if (held === null) {
        return Promise.resolve();
      }
      waiting += 1;
      return held;
    },
    /** How many calls have been held back: whether the shell has got this far. */
    waiting: (): number => waiting,
    hold: (): void => {
      held = new Promise((resolve) => {
        open = resolve;
      });
    },
    release: (): void => {
      held = null;
      open();
    },
  };
}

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

/** A file on the computer, as Chromium gives it, with the write permission granted. */
function fileOf(name: string, text: string) {
  const state = { text, writes: 0 };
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
    queryPermission: () => Promise.resolve('granted'),
    requestPermission: () => Promise.resolve('granted'),
  };
  return { handle: handle as unknown as FileSystemFileHandle, state };
}

/** A saved file whose only diagram has the header `head`. */
function savedFile(head: string): string {
  const doc = headed(head);
  return assembleSvgFile({ doc, drawing: renderDoc(doc).svg, fonts: [] });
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

/** What a file holds, in short: the header of its first diagram and the kinds of its blocks. */
function gist(svg: string): string {
  const opened = openSvgFile(svg);
  const diagram = opened.ok ? opened.value.doc.content.diagrams[0] : undefined;
  const kinds = diagram?.body.blocks.map((block) => block.kind) ?? [];
  return [diagram?.head?.text ?? '-', ...kinds].join(' ');
}

const editors: EditorHandle[] = [];

afterEach(() => {
  for (const editor of editors.splice(0)) {
    editor.dispose();
  }
  document.body.replaceChildren();
  Reflect.deleteProperty(window, 'showSaveFilePicker');
});

/** A database that answers a moment later, as IndexedDB does. */
function slowDb(): BrowserDb {
  const base = memoryDb();
  const later = Object.entries(base).map(([name, method]) => [
    name,
    async (...args: unknown[]): Promise<unknown> => {
      await new Promise((resolve) => setTimeout(resolve, 1));
      return (method as (...given: unknown[]) => Promise<unknown>)(...args);
    },
  ]);
  return Object.fromEntries(later) as BrowserDb;
}

/** `heldKey`: a document another tab answers that it is editing. */
function setup(
  fragment?: string,
  db = memoryDb(),
  heldKey?: string,
  persistStorage?: () => Promise<boolean>,
) {
  const clock = manualClock();
  const fonts = gate();
  const lockAnswer = gate();
  const settings = createSettingsStore(null, () => undefined);
  const posted: TabMessage[] = [];
  let hear: (event: { readonly data: unknown }) => void = () => undefined;
  let keys = 0;
  const shell = createWebShell({
    db,
    settings,
    locale: 'en',
    canWriteInPlace: true,
    channel: {
      postMessage: (message) => {
        posted.push(message);
        if (message.type === 'who' && message.key === heldKey) {
          hear({ data: { type: 'mine', key: heldKey, from: 'other tab' } });
        }
      },
      addEventListener: (_type, listener) => {
        hear = listener;
      },
      close: () => undefined,
    },
    tabId: 'tab',
    wait: lockAnswer.wait,
    clock,
    newKey: () => {
      keys += 1;
      return `key-${String(keys)}`;
    },
    now: () => 1000 + keys,
    setTitle: () => undefined,
    log: () => undefined,
    share: {
      page: { origin: 'https://ariadnensd.com', pathname: '/' },
      deflate: browserDeflate(),
      copyText: () => Promise.resolve(),
    },
    fontFile: () => Promise.resolve(new Uint8Array()),
    languageTag: 'en-US',
    print: () => true,
    ...(persistStorage === undefined ? {} : { persistStorage }),
  });
  // The first save loads the fonts: the one step of a save that waits here.
  const saveFonts: SaveFonts = async () => {
    await fonts.wait();
    return {
      subsetter: {
        subsetTtf: (ttf) => ttf,
        subsetToWoff: () => new Uint8Array([119, 79, 70, 70]),
      },
      ttf: new Uint8Array([0]),
    };
  };
  const host = document.createElement('div');
  document.body.append(host);
  const editor = createEditor({
    host,
    shellVersion: '0.0.0',
    settings,
    appearance: { scheme: 'light', uiFont: 'sans-serif' },
    doc: shell.initialDocument(),
    fonts: saveFonts,
  });
  editors.push(editor);
  /** Waits until the editor asks a question with `part` in it. */
  const asked = (part: string) =>
    until(() => {
      expect(editor.chromeState().dialog?.message).toContain(part);
    });
  /** Answers the open · save window once it asks. */
  const answerPlaces = async (answer: PlacesAnswer): Promise<void> => {
    await until(() => {
      expect(shell.places.request()).not.toBeNull();
    });
    shell.places.answer(answer);
  };
  /**
   * Opens a file as a drop of one file does. Returns once the shell asks something, waits for the
   * other tabs or shows the file; a file that is already shown needs a wait of its own.
   */
  const open = async (file: { handle: FileSystemFileHandle }): Promise<void> => {
    const item = {
      kind: 'file',
      getAsFile: () => null,
      getAsFileSystemHandle: () => Promise.resolve(file.handle),
    };
    const held = lockAnswer.waiting();
    shell.openDropped({ items: [item] } as unknown as DataTransfer);
    await until(async () => {
      if (editor.chromeState().dialog === null && lockAnswer.waiting() === held) {
        expect(editor.status().name).toBe(file.handle.name);
        expect((await db.recentFiles())[0]?.name).toBe(file.handle.name);
      }
    });
  };
  return {
    shell,
    editor,
    db,
    clock,
    fonts,
    lockAnswer,
    open,
    asked,
    answerPlaces,
    /** Whether this tab answers another one that it is editing the document `key`. */
    holdsLock: (key: string | undefined): boolean => {
      posted.length = 0;
      hear({ data: { type: 'who', key, from: 'other tab' } });
      return posted.some((message) => message.type === 'mine');
    },
    start: () => shell.start(editor, fragment),
    /** An edit: the first makes the empty block of a new diagram a While, the next adds to it. */
    edit: () => {
      const before = editor.status().revision;
      if (editor.state().selection === null) {
        editor.commands.run('move.down');
      }
      editor.commands.run('block.insert.while');
      expect(editor.status().revision).toBeGreaterThan(before);
    },
  };
}

describe('another document opens while one is being saved (BUG-27)', () => {
  it('T-3541 · BUG-27: an auto save still running writes the file it began with, not the one opened meanwhile', async () => {
    const { start, open, edit, clock, fonts, editor, db } = setup();
    const a = fileOf('a.ns.svg', savedFile('A'));
    const b = fileOf('b.ns.svg', savedFile('B'));
    await start();
    await open(a);
    edit();
    fonts.hold();
    clock.advance(autosaveDelay);
    await until(() => {
      expect(fonts.waiting()).toBe(1);
    });
    await open(b);
    fonts.release();
    await until(async () => {
      expect(gist(a.state.text)).toBe('A while');
      expect(await db.backups()).toEqual([]);
    });
    await settle();
    expect(gist(a.state.text)).toBe('A while');
    expect(b.state).toEqual({ text: savedFile('B'), writes: 0 });
    expect(editor.status()).toMatchObject({ name: 'b.ns.svg', dirty: false });
    // Everything of A is in its file, so nothing is left to restore.
    expect(await db.backups()).toEqual([]);
  });

  it('T-3542 · BUG-27: edits made after the save began stay in the backup when the document is left', async () => {
    const { start, open, edit, editor, fonts, db } = setup();
    const a = fileOf('a.ns.svg', savedFile('A'));
    const b = fileOf('b.ns.svg', savedFile('B'));
    await start();
    await open(a);
    edit();
    fonts.hold();
    const saving = editor.save();
    edit();
    const latest = editor.snapshot();
    await open(b);
    fonts.release();
    await saving;
    await settle();
    expect(gist(a.state.text)).toBe('A while');
    expect(b.state.writes).toBe(0);
    const backups = await db.backups();
    expect(backups.map(({ name, snapshot }) => ({ name, snapshot }))).toEqual([
      { name: 'a.ns.svg', snapshot: latest },
    ]);
  });

  it('T-3543 · BUG-27: until the next document shows, the shell and the editor both hold the one on the screen', async () => {
    const { shell, start, open, edit, editor, lockAnswer, clock, db } = setup();
    const a = fileOf('a.ns.svg', savedFile('A'));
    const b = fileOf('b.ns.svg', savedFile('B'));
    await start();
    await open(a);
    // Opening B waits for the other tabs' answer; A is still on the screen and can be edited.
    lockAnswer.hold();
    await open(b);
    expect(editor.status().name).toBe('a.ns.svg');
    edit();
    const latest = editor.snapshot();
    clock.advance(backupDelay);
    await until(async () => {
      expect(await db.backups()).toHaveLength(1);
    });
    lockAnswer.release();
    await until(() => {
      expect(editor.status().name).toBe('b.ns.svg');
    });
    await settle();
    expect(editor.status()).toMatchObject({ name: 'b.ns.svg', dirty: false });
    const backups = await db.backups();
    expect(backups.map(({ name, snapshot }) => ({ name, snapshot }))).toEqual([
      { name: 'a.ns.svg', snapshot: latest },
    ]);
    expect(backups[0]?.handle).toBe(a.handle);
    expect(shell.isDirty()).toBe(false);
  });

  it('T-3544 · BUG-27: a save that ends after leaving does not touch the backup of the document open now', async () => {
    const { start, open, edit, editor, fonts, clock, db } = setup();
    const a = fileOf('a.ns.svg', savedFile('A'));
    const b = fileOf('b.ns.svg', savedFile('B'));
    await start();
    await open(a);
    edit();
    fonts.hold();
    const saving = editor.save();
    await open(b);
    edit();
    const latest = editor.snapshot();
    fonts.release();
    await saving;
    await settle();
    clock.advance(backupDelay);
    await until(async () => {
      expect((await db.backups()).map(({ name }) => name)).toEqual(['b.ns.svg']);
    });
    const backups = await db.backups();
    expect(backups.map(({ name, snapshot }) => ({ name, snapshot }))).toEqual([
      { name: 'b.ns.svg', snapshot: latest },
    ]);
  });

  it('T-3545 · BUG-27: edits made while the document that stays open is being saved get a backup again', async () => {
    const { start, open, edit, editor, fonts, clock, db } = setup();
    const a = fileOf('a.ns.svg', savedFile('A'));
    await start();
    await open(a);
    edit();
    fonts.hold();
    const saving = editor.save();
    edit();
    const latest = editor.snapshot();
    clock.advance(backupDelay);
    fonts.release();
    await saving;
    clock.advance(backupDelay);
    await until(async () => {
      expect((await db.backups()).map(({ snapshot }) => snapshot)).toEqual([latest]);
    });
    expect(gist(a.state.text)).toBe('A while');
    expect(editor.status().dirty).toBe(true);
    expect((await db.backups()).map(({ snapshot }) => snapshot)).toEqual([latest]);
  });

  it('T-3546 · BUG-27: Save As that ends after leaving keeps its own later edits, and the open document keeps its tab lock', async () => {
    const { start, open, edit, editor, fonts, db, holdsLock, answerPlaces } = setup();
    const a = fileOf('a.ns.svg', savedFile('A'));
    const b = fileOf('b.ns.svg', savedFile('B'));
    const copy = fileOf('copy.ns.svg', '');
    Object.assign(window, { showSaveFilePicker: () => Promise.resolve(copy.handle) });
    await start();
    await open(a);
    edit();
    fonts.hold();
    editor.commands.run('file.saveAs');
    await until(() => {
      expect(fonts.waiting()).toBe(1);
    });
    edit();
    const latest = editor.snapshot();
    await open(b);
    fonts.release();

    // The open · save modal, now about A: "Files on This Computer".
    await answerPlaces({ kind: 'computer' });
    await until(async () => {
      expect(gist(copy.state.text)).toBe('A while');
      expect((await db.recentFiles()).map(({ name }) => name)).toContain('copy.ns.svg');
      expect((await db.backups()).map(({ name }) => name)).toEqual(['copy.ns.svg']);
    });
    await settle();
    expect(gist(copy.state.text)).toBe('A while');
    expect([a.state.writes, b.state.writes]).toEqual([0, 0]);
    expect(editor.status()).toMatchObject({ name: 'b.ns.svg', dirty: false });
    // The edit made after Save As began waits under the file it was saved as.
    const [left, ...others] = await db.backups();
    expect(others).toEqual([]);
    expect(left).toMatchObject({ name: 'copy.ns.svg', snapshot: latest });
    expect(left?.handle).toBe(copy.handle);
    const recent = await db.recentFiles();
    const keyOf = (name: string) => recent.find((entry) => entry.name === name)?.key;
    expect(holdsLock(keyOf('b.ns.svg'))).toBe(true);
    expect(holdsLock(keyOf('copy.ns.svg'))).toBe(false);
  });

  it('T-3547 · BUG-27: a save pressed on the new document just before a file shows never lands in that file', async () => {
    // What T-0002 and T-0022 do on a busy computer: New, Open…, then Ctrl+S before the file shows.
    const { shell, start, open, editor, lockAnswer, fonts } = setup();
    const a = fileOf('a.ns.svg', savedFile('A'));
    await start();
    await shell.newDocument();
    lockAnswer.hold();
    await open(a);
    expect(editor.status().name).toBe('Untitled.ns.svg');
    fonts.hold();
    void editor.save();
    lockAnswer.release();
    await until(() => {
      expect(editor.status().name).toBe('a.ns.svg');
    });
    expect(editor.status().name).toBe('a.ns.svg');
    fonts.release();
    await until(() => {
      expect(shell.places.request()).not.toBeNull();
    });
    await settle();
    expect(a.state).toEqual({ text: savedFile('A'), writes: 0 });
  });

  it('T-3590 · BUG-27: "Save" before another document opens leaves the tab lock with the one that opened', async () => {
    const { start, open, edit, editor, db, holdsLock, asked, answerPlaces } = setup(
      undefined,
      slowDb(),
    );
    const b = fileOf('b.ns.svg', savedFile('B'));
    const copy = fileOf('copy.ns.svg', '');
    Object.assign(window, { showSaveFilePicker: () => Promise.resolve(copy.handle) });
    await start();
    edit();
    await open(b);
    // "Save it first?", then where: "Files on This Computer".
    await asked('has never been saved');
    editor.chromeState().dialog?.answer('');

    await answerPlaces({ kind: 'computer' });

    await until(async () => {
      expect(editor.status().name).toBe('b.ns.svg');
      const names = (await db.recentFiles()).map(({ name }) => name);
      expect(names).toEqual(expect.arrayContaining(['b.ns.svg', 'copy.ns.svg']));
    });
    await settle();
    expect(editor.status().name).toBe('b.ns.svg');
    const recent = await db.recentFiles();
    const keyOf = (name: string) => recent.find((entry) => entry.name === name)?.key;
    expect(holdsLock(keyOf('b.ns.svg'))).toBe(true);
    expect(holdsLock(keyOf('copy.ns.svg'))).toBe(false);
  });

  it('T-3591 · BUG-27: a save still running does not bring back a browser document deleted meanwhile', async () => {
    const { shell, start, edit, editor, fonts, clock, db, asked, answerPlaces } = setup();
    const text = savedFile('Doc');
    await db.putDocument({ key: 'doc', name: 'Doc', text, savedAt: 1, size: text.length });
    await start();
    editor.commands.run('file.open');

    await answerPlaces({ kind: 'open', key: 'doc' });
    await until(() => {
      expect(editor.status()).toMatchObject({ name: 'Doc', kind: 'browser' });
    });
    expect(editor.status()).toMatchObject({ name: 'Doc', kind: 'browser' });
    edit();
    const latest = editor.snapshot();
    fonts.hold();
    clock.advance(autosaveDelay);
    const removing = shell.places.remove('doc');
    await until(() => {
      expect(fonts.waiting()).toBe(1);
    });
    await asked('Delete “Doc”');
    editor.chromeState().dialog?.answer('');
    await removing;
    clock.advance(backupDelay);
    fonts.release();
    await settle();
    expect(await db.documents()).toEqual([]);
    // It stays on the screen as an unsaved new document, with its backup.
    expect(editor.status()).toMatchObject({ name: 'Doc.ns.svg', dirty: true });
    expect((await db.backups()).map(({ snapshot }) => snapshot)).toEqual([latest]);
  });

  it('T-3592 · BUG-27: a backup that cannot be read changes nothing: the open document keeps its own place', async () => {
    const { start, open, edit, editor, clock, db, asked } = setup();
    const a = fileOf('a.ns.svg', savedFile('A'));
    const b = fileOf('b.ns.svg', savedFile('B'));
    await start();
    await open(b);
    const key = (await db.recentFiles())[0]?.key ?? '';
    await open(a);
    const unreadable = { key, name: 'b.ns.svg', snapshot: '{}', savedAt: 1, handle: b.handle };
    await db.putBackup(unreadable);
    await open(b);
    await asked('b.ns.svg');
    editor.chromeState().dialog?.answer('');
    await until(() => {
      expect(editor.chromeState().notice?.message).toContain('b.ns.svg');
    });
    expect(editor.status().name).toBe('a.ns.svg');
    const notice = editor.chromeState().notice?.message;
    edit();
    clock.advance(backupDelay);
    await until(async () => {
      const names = (await db.backups()).map(({ name }) => name);
      expect(names).toContain('a.ns.svg');
    });
    const backups = await db.backups();
    expect(backups).toContainEqual(unreadable);
    expect(backups.find(({ name }) => name === 'a.ns.svg')?.handle).toBe(a.handle);
    await editor.save();
    expect([gist(a.state.text), b.state.writes]).toEqual(['A while', 0]);
    expect(notice).toContain('b.ns.svg');
  });

  it('T-3593 · BUG-27: Save As that ends after the same file was opened again leaves the backup of that one', async () => {
    const { start, open, edit, editor, fonts, clock, db, asked, answerPlaces } = setup();
    const a = fileOf('a.ns.svg', savedFile('A'));
    const copy = fileOf('copy.ns.svg', '');
    Object.assign(window, { showSaveFilePicker: () => Promise.resolve(copy.handle) });
    await start();
    await open(a);
    edit();
    fonts.hold();
    editor.commands.run('file.saveAs');
    await until(() => {
      expect(fonts.waiting()).toBe(1);
    });
    await open(a);
    // "Restore them?"
    await asked('a.ns.svg');
    editor.chromeState().dialog?.answer('');
    await until(() => {
      expect(editor.chromeState().dialog).toBeNull();
      expect(editor.state().selection).toBeNull();
    });
    edit();
    const latest = editor.snapshot();
    clock.advance(backupDelay);
    fonts.release();

    await answerPlaces({ kind: 'computer' });
    await until(async () => {
      expect(gist(copy.state.text)).toBe('A while');
      expect((await db.recentFiles()).map(({ name }) => name)).toContain('copy.ns.svg');
    });
    await settle();
    expect(gist(copy.state.text)).toBe('A while');
    expect(editor.status()).toMatchObject({ name: 'a.ns.svg', dirty: true });
    const [backup, ...others] = await db.backups();
    expect(others).toEqual([]);
    expect(backup).toMatchObject({ name: 'a.ns.svg', snapshot: latest });
    expect(backup?.handle).toBe(a.handle);
  });

  it('T-3594 · BUG-27: opening the open file again right after an edit offers that edit', async () => {
    const { start, open, edit, editor, asked } = setup();
    const a = fileOf('a.ns.svg', savedFile('A'));
    await start();
    await open(a);
    edit();
    const latest = editor.snapshot();
    await open(a);
    await asked('a.ns.svg');
    editor.chromeState().dialog?.answer('');
    await until(() => {
      expect(editor.chromeState().dialog).toBeNull();
      expect(editor.state().selection).toBeNull();
    });
    expect(editor.status()).toMatchObject({ name: 'a.ns.svg', dirty: true });
    expect(editor.snapshot()).toBe(latest);
  });
});

describe('what a save leaves alone once its document is left, or Save As replaces another', () => {
  /** A document "Mine" in this browser with a backup of its own, put in after the start. */
  async function putMine(db: BrowserDb): Promise<void> {
    const text = savedFile('Mine');
    await db.putDocument({ key: 'mine', name: 'Mine', text, savedAt: 1, size: text.length });
    const snapshot = serializeModelJson(headed('Stale'));
    await db.putBackup({ key: 'mine', name: 'Mine', snapshot, savedAt: 1 });
  }

  /** Save As "Mine" in this browser, and yes to "Replace it?". */
  async function replaceMine(context: ReturnType<typeof setup>): Promise<void> {
    await context.answerPlaces({ kind: 'save', name: 'Mine' });
    await context.asked('“Mine” already exists');
    context.editor.chromeState().dialog?.answer('');
  }

  it('T-3653 · BUG-27: another document that opens while auto save asks for permission is not written', async () => {
    const { start, open, edit, editor, clock } = setup();
    const a = fileOf('a.ns.svg', savedFile('A'));
    const b = fileOf('b.ns.svg', savedFile('B'));
    const permission = gate();
    const asked = vi.fn(async () => {
      await permission.wait();
      return 'granted';
    });
    Object.assign(a.handle, { queryPermission: asked });
    await start();
    await open(a);
    edit();
    permission.hold();
    clock.advance(autosaveDelay);
    await until(() => {
      expect(asked).toHaveBeenCalled();
    });
    await open(b);
    permission.release();
    await settle();
    expect([a.state.writes, b.state.writes]).toEqual([0, 0]);
    expect(editor.status()).toMatchObject({ name: 'b.ns.svg', dirty: false });
  });

  it('T-3654 · BUG-27: an auto save denied after its document was left says nothing about the open one', async () => {
    const { start, open, edit, editor, clock, fonts } = setup();
    const a = fileOf('a.ns.svg', savedFile('A'));
    const b = fileOf('b.ns.svg', savedFile('B'));
    const createWritable = vi.fn(() => Promise.reject(new DOMException('lost', 'NotAllowedError')));
    Object.assign(a.handle, { createWritable });
    await start();
    await open(a);
    edit();
    fonts.hold();
    clock.advance(autosaveDelay);
    await until(() => {
      expect(fonts.waiting()).toBe(1);
    });
    await open(b);
    fonts.release();
    await until(() => {
      expect(createWritable).toHaveBeenCalledTimes(1);
    });
    await settle();
    expect(createWritable).toHaveBeenCalledTimes(1);
    // The shell's own notice: it would be read as being about b.
    expect(editor.chromeState().notice?.message).not.toEqual(
      expect.stringContaining('Auto save stopped'),
    );
    expect(editor.status().name).toBe('b.ns.svg');
  });

  it('T-3655 · R-WEB-09: Save As over a browser document drops the backup that document had', async () => {
    const context = setup();
    const { start, open, editor, db } = context;
    await start();
    await open(fileOf('a.ns.svg', savedFile('A')));
    await putMine(db);
    editor.commands.run('file.saveAs');

    await replaceMine(context);
    await until(async () => {
      expect(editor.status()).toMatchObject({ name: 'Mine', kind: 'browser', dirty: false });
      expect(await db.backups()).toEqual([]);
    });
    expect(gist((await db.document('mine'))?.text ?? '')).toBe('A process');
  });

  it('T-3656 · BUG-27: Save As that ends after leaving drops the replaced document’s old backup, not one in use', async () => {
    // Left for another file: the backup of the replaced document is out of date.
    const left = setup();
    await left.start();
    await left.open(fileOf('a.ns.svg', savedFile('A')));
    await putMine(left.db);
    left.fonts.hold();
    left.editor.commands.run('file.saveAs');
    await until(() => {
      expect(left.fonts.waiting()).toBe(1);
    });
    await left.open(fileOf('b.ns.svg', savedFile('B')));
    left.fonts.release();

    await replaceMine(left);
    await until(async () => {
      expect(await left.db.backups()).toEqual([]);
      expect((await left.db.recentFiles())[0]?.name).toBe('Mine');
    });
    // Left for the very document that gets replaced: its backup holds what is on the screen.
    const opened = setup();
    const { shell, editor, db, fonts, clock, edit } = opened;
    await opened.start();
    await opened.open(fileOf('a.ns.svg', savedFile('A')));
    const text = savedFile('Mine');
    await db.putDocument({ key: 'mine', name: 'Mine', text, savedAt: 1, size: text.length });
    fonts.hold();
    editor.commands.run('file.saveAs');
    await until(() => {
      expect(fonts.waiting()).toBe(1);
    });
    const opening = shell.openFromPicker();

    await opened.answerPlaces({ kind: 'open', key: 'mine' });
    await opening;
    await until(() => {
      expect(editor.status().name).toBe('Mine');
    });
    expect(editor.status().name).toBe('Mine');
    edit();
    const latest = editor.snapshot();
    clock.advance(backupDelay);
    fonts.release();

    await replaceMine(opened);
    await until(async () => {
      expect(gist((await db.document('mine'))?.text ?? '')).toBe('A process');
    });
    await settle();
    expect((await db.backups()).map(({ snapshot }) => snapshot)).toEqual([latest]);
  });

  it('T-3657 · UX RO1: leaving a read-only new document with restored changes asks and says nothing', async () => {
    const db = memoryDb();
    await db.putBackup({
      key: 'held',
      name: 'held.ns.svg',
      snapshot: serializeModelJson(headed('Held')),
      savedAt: 1,
    });
    // Another tab holds the document of that backup.
    const second = setup(undefined, db, 'held');
    const starting = second.start();

    await second.asked('Restore them?');
    second.editor.chromeState().dialog?.answer('');
    await starting;
    await until(() => {
      expect(second.editor.status()).toMatchObject({ readOnly: true, dirty: true });
    });
    expect(second.editor.status()).toMatchObject({ readOnly: true, dirty: true });
    await second.shell.newDocument();
    await until(() => {
      expect(second.editor.status().name).toBe('Untitled.ns.svg');
    });
    await settle();
    expect(second.editor.chromeState().dialog).toBeNull();
    expect(second.editor.status()).toMatchObject({ name: 'Untitled.ns.svg', readOnly: false });
    expect(second.editor.chromeState().notice).toBeNull();
  });
});

describe('a document or its backup changes while a question is open', () => {
  it('T-3596 · BUG-38: renaming a browser document keeps what was saved while the name was typed', async () => {
    // The answer to a write can be held back, as when another transaction waits behind it.
    const base = slowDb();
    const answer = gate();
    const { shell, start, edit, editor, clock, db, asked, answerPlaces } = setup(undefined, {
      ...base,
      updateDocument: async (document) => {
        const result = await base.updateDocument(document);
        await answer.wait();
        return result;
      },
    });
    const text = savedFile('Doc');
    await db.putDocument({ key: 'doc', name: 'Doc', text, savedAt: 1, size: text.length });
    await start();
    editor.commands.run('file.open');
    await answerPlaces({ kind: 'open', key: 'doc' });
    await until(async () => {
      expect(editor.status()).toMatchObject({ name: 'Doc', kind: 'browser' });
      expect((await db.recentFiles())[0]?.name).toBe('Doc');
    });
    edit();
    const renaming = shell.places.rename('doc');
    await asked('New name:');
    clock.advance(autosaveDelay);
    await until(async () => {
      expect(gist((await db.document('doc'))?.text ?? '')).toBe('Doc while');
      expect(editor.status().dirty).toBe(false);
    });
    expect(gist((await db.document('doc'))?.text ?? '')).toBe('Doc while');
    editor.chromeState().dialog?.answer('Renamed');
    await renaming;
    const renamed = await db.document('doc');
    expect(renamed?.name).toBe('Renamed');
    expect(gist(renamed?.text ?? '')).toBe('Doc while');
    expect(renamed?.savedAt).not.toBe(1);
    expect(editor.status()).toMatchObject({ name: 'Renamed', dirty: false });
    // A save that began under the old name and hears back after the rename keeps the new name.
    edit();
    answer.hold();
    clock.advance(autosaveDelay);
    await until(() => {
      expect(answer.waiting()).toBe(1);
    });
    const again = shell.places.rename('doc');
    await asked('New name:');
    editor.chromeState().dialog?.answer('Again');
    await again;
    answer.release();
    await until(() => {
      expect(editor.status()).toMatchObject({ name: 'Again', dirty: false });
    });
    expect(editor.status()).toMatchObject({ name: 'Again', dirty: false });
    edit();
    clock.advance(autosaveDelay);
    await until(async () => {
      expect(editor.status().dirty).toBe(false);
      expect((await db.recentFiles())[0]?.name).toBe('Again');
    });
    expect((await db.document('doc'))?.name).toBe('Again');
    expect((await db.recentFiles())[0]?.name).toBe('Again');
  });

  it('T-3597 · BUG-39 · UX US2: "Restore them?" closed with Esc or replaced by another question keeps the backup and opens nothing', async () => {
    const { start, open, edit, editor, clock, db } = setup();
    const a = fileOf('a.ns.svg', savedFile('A'));
    const b = fileOf('b.ns.svg', savedFile('B'));
    await start();
    await open(a);
    edit();
    const latest = editor.snapshot();
    clock.advance(backupDelay);
    await open(b);
    await open(a);
    expect(editor.chromeState().dialog?.message).toContain('a.ns.svg');
    const other = editor.confirm('Another question');
    await settle();
    expect((await db.backups()).map(({ snapshot }) => snapshot)).toEqual([latest]);
    expect(editor.status().name).toBe('b.ns.svg');
    editor.chromeState().dialog?.answer(null);
    expect(await other).toBe(false);
    // Esc or the close button: not an answer either.
    await open(a);
    editor.chromeState().dialog?.dismiss();
    await settle();
    expect((await db.backups()).map(({ snapshot }) => snapshot)).toEqual([latest]);
    expect(editor.status().name).toBe('b.ns.svg');
    // Opening it again asks again, and "Discard" still removes the backup.
    await open(a);
    editor.chromeState().dialog?.answer(null);
    await until(() => {
      expect(editor.status()).toMatchObject({ name: 'a.ns.svg', dirty: false });
    });
    expect(editor.status()).toMatchObject({ name: 'a.ns.svg', dirty: false });
    expect(await db.backups()).toEqual([]);
  });

  it('T-3598 · BUG-39: "Restore them?" at the start keeps the backup when nobody answers it', async () => {
    const db = memoryDb();
    const backup = {
      key: 'left',
      name: 'left.ns.svg',
      snapshot: serializeModelJson(headed('Left')),
      savedAt: 1,
    };
    await db.putBackup(backup);
    const replaced = setup(undefined, db);
    const starting = replaced.start();
    await until(() => {
      expect(replaced.editor.chromeState().dialog?.message).toContain('left.ns.svg');
    });
    expect(replaced.editor.chromeState().dialog?.message).toContain('left.ns.svg');
    void replaced.editor.confirm('Another question');
    await starting;
    expect(await db.backups()).toEqual([backup]);
    // Closed with Esc or the close button.
    const dismissed = setup(undefined, db);
    const leaving = dismissed.start();
    await until(() => {
      expect(dismissed.editor.chromeState().dialog).not.toBeNull();
    });
    dismissed.editor.chromeState().dialog?.dismiss();
    await leaving;
    expect(await db.backups()).toEqual([backup]);
    // The page closes with the question still open.
    const closed = setup(undefined, db);
    const closing = closed.start();
    await until(() => {
      expect(closed.editor.chromeState().dialog?.message).toContain('left.ns.svg');
    });
    expect(closed.editor.chromeState().dialog?.message).toContain('left.ns.svg');
    closed.editor.dispose();
    await closing;
    expect(await db.backups()).toEqual([backup]);
  });
});

describe('the same document opens again while it is being saved (BUG-45)', () => {
  it('T-3840 · BUG-45: opened again while its save runs, it shows what the save wrote and asks nothing', async () => {
    const { start, open, edit, editor, fonts, db } = setup();
    const a = fileOf('a.ns.svg', savedFile('A'));
    await start();
    await open(a);
    edit();
    fonts.hold();
    const saving = editor.save();
    // The file is read before the save writes it.
    const read = vi.fn(a.handle.getFile.bind(a.handle));
    Object.assign(a.handle, { getFile: read });
    const opening = open(a);
    await until(() => {
      expect(read).toHaveBeenCalled();
    });
    await settle();
    fonts.release();
    await saving;
    await opening;
    await until(() => {
      expect(editor.state().selection).toBeNull();
    });
    expect(editor.chromeState().dialog).toBeNull();
    expect(gist(a.state.text)).toBe('A while');
    expect(gist(await editor.serialize())).toBe('A while');
    expect(editor.status()).toMatchObject({ name: 'a.ns.svg', dirty: false });
    expect(await db.backups()).toEqual([]);
  });

  it('T-3841 · BUG-45: no auto save runs while "Restore them?" is open, so "Discard" leaves the file as it was', async () => {
    const { start, open, edit, editor, clock, asked, db } = setup();
    const a = fileOf('a.ns.svg', savedFile('A'));
    await start();
    await open(a);
    edit();
    await open(a);
    await asked('a.ns.svg');
    clock.advance(autosaveDelay);
    await settle();
    editor.chromeState().dialog?.answer(null);
    await until(() => {
      expect(editor.status()).toMatchObject({ name: 'a.ns.svg', dirty: false });
    });
    await settle();
    expect(a.state).toEqual({ text: savedFile('A'), writes: 0 });
    expect(gist(await editor.serialize())).toBe('A process');
    // Discarded, so nothing is said to be kept in this browser.
    expect(await db.backups()).toEqual([]);
    expect(editor.chromeState().notice).toBeNull();
  });

  it('T-3842 · BUG-45 · UX US2: auto save goes on when "Restore them?" ends without an answer', async () => {
    const { start, open, edit, editor, clock, asked } = setup();
    const a = fileOf('a.ns.svg', savedFile('A'));
    await start();
    await open(a);
    edit();
    await open(a);
    await asked('a.ns.svg');
    editor.chromeState().dialog?.dismiss();
    await settle();
    expect(a.state.writes).toBe(0);
    clock.advance(autosaveDelay);
    await until(() => {
      expect(gist(a.state.text)).toBe('A while');
    });
    expect(gist(a.state.text)).toBe('A while');
  });

  it('T-3843 · BUG-45: a save that starts just before the document shows again is waited for', async () => {
    const { start, open, edit, editor, fonts, lockAnswer, asked } = setup();
    const a = fileOf('a.ns.svg', savedFile('A'));
    await start();
    await open(a);
    edit();
    await open(a);
    await asked('a.ns.svg');
    lockAnswer.hold();
    editor.chromeState().dialog?.answer(null);
    await until(() => {
      expect(lockAnswer.waiting()).toBe(1);
    });
    // Ctrl+S on what is still on the screen, right after "Discard".
    fonts.hold();
    const saving = editor.save();
    lockAnswer.release();
    await settle();
    fonts.release();
    await saving;
    await until(() => {
      expect(editor.state().selection).toBeNull();
    });
    // The file holds it now, so the screen must too.
    expect(gist(a.state.text)).toBe('A while');
    expect(gist(await editor.serialize())).toBe('A while');
    expect(editor.status()).toMatchObject({ name: 'a.ns.svg', dirty: false });
  });

  it('T-3844 · BUG-45: a document left while it was saved, opened again before the save ends, shows what was saved', async () => {
    const { start, open, edit, editor, fonts, db } = setup();
    const a = fileOf('a.ns.svg', savedFile('A'));
    const b = fileOf('b.ns.svg', savedFile('B'));
    await start();
    await open(a);
    edit();
    fonts.hold();
    const saving = editor.save();
    await open(b);
    const opening = open(a);
    await settle();
    fonts.release();
    await saving;
    await opening;
    await until(() => {
      expect(editor.status().name).toBe('a.ns.svg');
    });
    expect(editor.chromeState().dialog).toBeNull();
    expect(gist(a.state.text)).toBe('A while');
    expect(gist(await editor.serialize())).toBe('A while');
    expect(await db.backups()).toEqual([]);
  });

  it('T-3845 · BUG-45: a browser document opened again while its auto save writes shows what was saved', async () => {
    const base = slowDb();
    const writing = gate();
    const { start, edit, editor, clock, db, answerPlaces } = setup(undefined, {
      ...base,
      updateDocument: async (document) => {
        await writing.wait();
        return base.updateDocument(document);
      },
    });
    const text = savedFile('Doc');
    await db.putDocument({ key: 'doc', name: 'Doc', text, savedAt: 1, size: text.length });
    await start();
    const openDoc = async (): Promise<void> => {
      editor.commands.run('file.open');
      await answerPlaces({ kind: 'open', key: 'doc' });
    };
    await openDoc();
    await until(() => {
      expect(editor.status().name).toBe('Doc');
    });
    edit();
    writing.hold();
    clock.advance(autosaveDelay);
    await until(() => {
      expect(writing.waiting()).toBe(1);
    });
    await openDoc();
    await settle();
    writing.release();
    await until(() => {
      expect(editor.state().selection).toBeNull();
      expect(editor.status().dirty).toBe(false);
    });
    expect(gist((await db.document('doc'))?.text ?? '')).toBe('Doc while');
    expect(gist(await editor.serialize())).toBe('Doc while');
  });

  it('T-3853 · BUG-45: a document that waits for its save does not replace one opened after it', async () => {
    const { shell, start, open, edit, editor, fonts } = setup();
    const a = fileOf('a.ns.svg', savedFile('A'));
    await start();
    await open(a);
    edit();
    fonts.hold();
    const saving = editor.save();
    const read = vi.fn(a.handle.getFile.bind(a.handle));
    Object.assign(a.handle, { getFile: read });
    void open(a);
    await until(() => {
      expect(read).toHaveBeenCalled();
    });
    await settle();
    await shell.newDocument();
    edit();
    fonts.release();
    await saving;
    await settle();
    expect(gist(a.state.text)).toBe('A while');
    expect(editor.status()).toMatchObject({ kind: 'new', dirty: true });
    expect(editor.chromeState().dialog).toBeNull();
  });

  it('T-3855 · BUG-45: a new document saved over the very file that opens: it opens with what was saved', async () => {
    const { start, open, edit, editor, asked, answerPlaces } = setup();
    const a = fileOf('a.ns.svg', savedFile('A'));
    Object.assign(window, { showSaveFilePicker: () => Promise.resolve(a.handle) });
    await start();
    edit();
    await open(a);
    await asked('is a new document that has never been saved');
    editor.chromeState().dialog?.answer('');
    await answerPlaces({ kind: 'computer' });
    await until(() => {
      expect(a.state.writes).toBe(1);
      expect(editor.state().selection).toBeNull();
    });
    expect(await editor.serialize()).toBe(a.state.text);
    expect(gist(a.state.text)).toContain('while');
    expect(editor.status()).toMatchObject({ name: 'a.ns.svg', dirty: false });
  });

  it('T-3856 · BUG-45: an auto save that was asking for permission does not write behind "Restore them?"', async () => {
    const { start, open, edit, editor, clock, asked } = setup();
    const a = fileOf('a.ns.svg', savedFile('A'));
    const permission = gate();
    const query = vi.fn(async () => {
      await permission.wait();
      return 'granted';
    });
    Object.assign(a.handle, { queryPermission: query });
    await start();
    await open(a);
    edit();
    permission.hold();
    clock.advance(autosaveDelay);
    await until(() => {
      expect(query).toHaveBeenCalled();
    });
    await open(a);
    await asked('a.ns.svg');
    permission.release();
    await settle();
    expect(a.state.writes).toBe(0);
    // Not an answer: the auto save that was held back runs after all.
    editor.chromeState().dialog?.dismiss();
    await settle();
    clock.advance(autosaveDelay);
    await until(() => {
      expect(gist(a.state.text)).toBe('A while');
    });
    expect(gist(a.state.text)).toBe('A while');
  });

  it('T-3857 · BUG-45: opened twice, the second question holds auto save back too', async () => {
    const { start, open, edit, editor, clock, asked } = setup();
    const a = fileOf('a.ns.svg', savedFile('A'));
    await start();
    await open(a);
    edit();
    await open(a);
    await asked('a.ns.svg');
    const first = editor.chromeState().dialog?.id;
    void open(a);
    await until(() => {
      expect(editor.chromeState().dialog?.id).not.toBe(first);
      expect(editor.chromeState().dialog).not.toBeNull();
    });
    await settle();
    clock.advance(autosaveDelay);
    await settle();
    expect(a.state.writes).toBe(0);
    editor.chromeState().dialog?.answer(null);
    await until(() => {
      expect(editor.status().dirty).toBe(false);
    });
    expect(a.state).toEqual({ text: savedFile('A'), writes: 0 });
  });

  it('T-3858 · BUG-45: a browser document deleted while it waits for its save does not open', async () => {
    const { shell, start, edit, editor, fonts, db, asked, answerPlaces, open } = setup();
    const text = savedFile('Doc');
    await db.putDocument({ key: 'doc', name: 'Doc', text, savedAt: 1, size: text.length });
    await start();
    editor.commands.run('file.open');
    await answerPlaces({ kind: 'open', key: 'doc' });
    await until(() => {
      expect(editor.status().name).toBe('Doc');
    });
    edit();
    fonts.hold();
    const saving = editor.save();
    await open(fileOf('b.ns.svg', savedFile('B')));
    editor.commands.run('file.open');
    await answerPlaces({ kind: 'open', key: 'doc' });
    await settle();
    const removing = shell.places.remove('doc');
    await asked('Delete “Doc”');
    editor.chromeState().dialog?.answer('');
    await removing;
    fonts.release();
    await saving;
    await settle();
    expect(editor.status()).toMatchObject({ name: 'b.ns.svg', kind: 'file' });
    expect(await db.document('doc')).toBeUndefined();
    expect((await db.recentFiles()).map(({ name }) => name)).not.toContain('Doc');
  });

  it('T-3859 · BUG-45: edits made just before the open document shows again are not lost', async () => {
    const { start, open, edit, editor, lockAnswer, clock } = setup();
    const a = fileOf('a.ns.svg', savedFile('A'));
    await start();
    await open(a);
    lockAnswer.hold();
    const held = lockAnswer.waiting();
    void open(a);
    await until(() => {
      expect(lockAnswer.waiting()).toBe(held + 1);
    });
    edit();
    const latest = editor.snapshot();
    lockAnswer.release();
    await settle();
    expect(editor.snapshot()).toBe(latest);
    expect(editor.status().dirty).toBe(true);
    clock.advance(autosaveDelay);
    await until(() => {
      expect(gist(a.state.text)).toBe('A while');
    });
    expect(gist(a.state.text)).toBe('A while');
  });
});

describe('undone to the last save while a save runs (BUG-46)', () => {
  it('T-3846 · BUG-46: left like that, the undone state is in the backup and offered again', async () => {
    const { start, open, edit, editor, fonts, db, asked } = setup();
    const a = fileOf('a.ns.svg', savedFile('A'));
    const b = fileOf('b.ns.svg', savedFile('B'));
    await start();
    await open(a);
    const before = editor.snapshot();
    edit();
    fonts.hold();
    const saving = editor.save();
    editor.commands.run('edit.undo');
    expect(editor.snapshot()).toBe(before);
    // The file is about to hold the edit, so what is on the screen is not saved.
    expect(editor.status().dirty).toBe(true);
    await open(b);
    fonts.release();
    await saving;
    await settle();
    expect(gist(a.state.text)).toBe('A while');
    expect((await db.backups()).map(({ snapshot }) => snapshot)).toEqual([before]);
    void open(a);
    await asked('a.ns.svg');
    expect(editor.chromeState().dialog?.message).toContain('a.ns.svg');
  });

  it('T-3847 · BUG-46: staying on it, auto save writes the undone state', async () => {
    const { start, open, edit, editor, fonts, clock } = setup();
    const a = fileOf('a.ns.svg', savedFile('A'));
    await start();
    await open(a);
    edit();
    fonts.hold();
    clock.advance(autosaveDelay);
    await until(() => {
      expect(fonts.waiting()).toBe(1);
    });
    editor.commands.run('edit.undo');
    fonts.release();
    await until(() => {
      expect(a.state.writes).toBe(1);
    });
    await settle();
    clock.advance(autosaveDelay);
    await until(() => {
      expect(a.state.writes).toBe(2);
      expect(editor.status().dirty).toBe(false);
    });
    expect(gist(a.state.text)).toBe('A process');
  });
});

describe('a browser document keeps its new name (BUG-47)', () => {
  /** "Doc" in this browser, open in the editor. */
  async function openedDoc(db = memoryDb(), persistStorage?: () => Promise<boolean>) {
    const context = setup(undefined, db, undefined, persistStorage);
    const text = savedFile('Doc');
    await db.putDocument({ key: 'doc', name: 'Doc', text, savedAt: 1, size: text.length });
    await context.start();
    context.editor.commands.run('file.open');
    await context.answerPlaces({ kind: 'open', key: 'doc' });
    await until(() => {
      expect(context.editor.status()).toMatchObject({ name: 'Doc', kind: 'browser' });
    });
    return context;
  }

  it('T-3848 · BUG-47: changes restored after a rename and a reload are saved under the new name', async () => {
    const { shell, edit, clock, db, asked, editor } = await openedDoc();
    edit();
    clock.advance(backupDelay);
    const renaming = shell.places.rename('doc');
    await asked('New name:');
    editor.chromeState().dialog?.answer('Renamed');
    await renaming;
    const reloaded = setup(undefined, db);
    const starting = reloaded.start();
    await reloaded.asked('“Renamed”');
    reloaded.editor.chromeState().dialog?.answer('');
    await starting;
    expect(reloaded.editor.status()).toMatchObject({ name: 'Renamed', dirty: true });
    await reloaded.editor.save();
    expect(await db.document('doc')).toMatchObject({ name: 'Renamed' });
    expect(gist((await db.document('doc'))?.text ?? '')).toBe('Doc while');
  });

  it('T-3849 · BUG-47: a save keeps the name another tab gave the document, and shows it', async () => {
    const { edit, editor, db } = await openedDoc();
    // Another tab renames it in its list.
    await db.renameDocument('doc', 'Renamed');
    edit();
    expect(await editor.save()).toEqual({ ok: true, name: 'Renamed' });
    expect(await db.document('doc')).toMatchObject({ name: 'Renamed' });
    expect(gist((await db.document('doc'))?.text ?? '')).toBe('Doc while');
    expect(editor.status()).toMatchObject({ name: 'Renamed', dirty: false });
    await until(async () => {
      expect((await db.recentFiles())[0]?.name).toBe('Renamed');
    });
  });

  it('T-3850 · BUG-47: renamed while the first save asks for persistent storage, it keeps the new name', async () => {
    const permission = gate();
    permission.hold();
    const { shell, edit, editor, db, asked } = await openedDoc(memoryDb(), async () => {
      await permission.wait();
      return true;
    });
    edit();
    const saving = editor.save();
    await until(() => {
      expect(permission.waiting()).toBe(1);
    });
    const renaming = shell.places.rename('doc');
    await asked('New name:');
    editor.chromeState().dialog?.answer('Renamed');
    await renaming;
    permission.release();
    await saving;
    expect(await db.document('doc')).toMatchObject({ name: 'Renamed' });
    expect(gist((await db.document('doc'))?.text ?? '')).toBe('Doc while');
    expect(editor.status()).toMatchObject({ name: 'Renamed', dirty: false });
  });
});

describe('a save that fails after its document was left (BUG-48)', () => {
  /** `a` is left for `b` while `run` saves it; the write then fails. The notice before and after. */
  async function failedAfterLeaving(command: 'file.save' | 'file.saveAs') {
    const context = setup();
    const { start, open, edit, editor, fonts } = context;
    const a = fileOf('a.ns.svg', savedFile('A'));
    const b = fileOf('b.ns.svg', savedFile('B'));
    const copy = fileOf('copy.ns.svg', '');
    const createWritable = vi.fn(() => Promise.reject(new Error('disk full')));
    Object.assign(a.handle, { createWritable });
    Object.assign(copy.handle, { createWritable });
    Object.assign(window, { showSaveFilePicker: () => Promise.resolve(copy.handle) });
    await start();
    await open(a);
    edit();
    fonts.hold();
    editor.commands.run(command);
    await until(() => {
      expect(fonts.waiting()).toBe(1);
    });
    await open(b);
    const before = editor.chromeState().notice?.message;
    fonts.release();
    if (command === 'file.saveAs') {
      await context.answerPlaces({ kind: 'computer' });
    }
    await until(() => {
      expect(createWritable).toHaveBeenCalledTimes(1);
    });
    await settle();
    return { before, after: editor.chromeState().notice?.message, editor };
  }

  it('T-3851 · BUG-48: says nothing over the document open now; what leaving said stays', async () => {
    const { before, after, editor } = await failedAfterLeaving('file.save');
    expect(before).toContain('“a.ns.svg”');
    expect(after).toBe(before);
    expect(editor.status()).toMatchObject({ name: 'b.ns.svg', dirty: false });
  });

  it('T-3852 · BUG-48: a failed Save As names the document it was about', async () => {
    const { editor } = await failedAfterLeaving('file.saveAs');
    expect(editor.chromeState().notice).toMatchObject({
      message: { key: 'warning.saveFailedLeft', params: { name: 'a.ns.svg' } },
      level: 'warn',
    });
  });

  it('T-3860 · BUG-48: a failed first save of a new document names it, since leaving said nothing', async () => {
    const { start, open, editor, fonts, answerPlaces } = setup();
    const copy = fileOf('copy.ns.svg', '');
    const createWritable = vi.fn(() => Promise.reject(new Error('disk full')));
    Object.assign(copy.handle, { createWritable });
    Object.assign(window, { showSaveFilePicker: () => Promise.resolve(copy.handle) });
    await start();
    fonts.hold();
    const saving = editor.save();
    await open(fileOf('b.ns.svg', savedFile('B')));
    fonts.release();
    await answerPlaces({ kind: 'computer' });
    await saving;
    expect(createWritable).toHaveBeenCalledTimes(1);
    expect(editor.chromeState().notice).toMatchObject({
      message: { key: 'warning.saveFailedLeft', params: { name: 'Untitled.ns.svg' } },
    });
  });
});

describe('a share link’s document right after "Edit" (BUG-28)', () => {
  const link = () =>
    writeShareLink(serializeModelJson(headed('Shared')), 'Shared.ns.svg', browserDeflate());

  it('T-3548 · BUG-28 · UX UM2: "Edit" makes it unsaved and backs it up at once, and leaving it asks first', async () => {
    const { shell, start, editor, db, asked } = setup(await link());
    await start();
    expect(editor.status().dirty).toBe(false);
    expect(await db.backups()).toEqual([]);
    shell.startEditing();
    await until(async () => {
      expect(await db.backups()).toHaveLength(1);
    });
    expect(editor.status()).toMatchObject({
      name: 'Shared.ns.svg',
      dirty: true,
      readOnly: false,
    });
    // What a reload right now restores.
    expect((await db.backups()).map(({ name, snapshot }) => ({ name, snapshot }))).toEqual([
      { name: 'Shared.ns.svg', snapshot: editor.snapshot() },
    ]);
    const leaving = shell.newDocument();
    await until(() => {
      expect(editor.chromeState().dialog).not.toBeNull();
    });
    const { dialog } = editor.chromeState();
    expect(dialog?.message).toContain(
      '“Shared.ns.svg” is a new document that has never been saved',
    );
    dialog?.answer(null);
    await leaving;
    expect(editor.status()).toMatchObject({ name: 'Shared.ns.svg', dirty: true });
    // An example too, whose diagrams are fetched first (R-EDIT-25).
    const openExample = createExampleOpener({
      load: loadExamples,
      settings: () => ({ headStyle: 'title', locale: 'en' }),
      openDocument: shell.openDocument,
      onFailed: (id, error) => {
        throw new Error(id, { cause: error });
      },
    });
    const opening = openExample('raft');
    await asked('“Shared.ns.svg” is a new document');
    expect(editor.status().name).toBe('Shared.ns.svg');
    editor.chromeState().dialog?.dismiss();
    await opening;
    expect(editor.status()).toMatchObject({ name: 'Shared.ns.svg', dirty: true });
    expect(await db.backups()).toHaveLength(1);
  });

  it('T-3549 · BUG-28 · UX UM2: saved as a file while viewing, it is not unsaved after "Edit"', async () => {
    const { shell, start, editor, db, answerPlaces } = setup(await link());
    const copy = fileOf('copy.ns.svg', '');
    Object.assign(window, { showSaveFilePicker: () => Promise.resolve(copy.handle) });
    await start();
    editor.commands.run('file.saveAs');

    await answerPlaces({ kind: 'computer' });
    await until(() => {
      expect(gist(copy.state.text)).toBe('Shared process');
    });
    expect(gist(copy.state.text)).toBe('Shared process');
    shell.startEditing();
    await until(() => {
      expect(editor.status()).toMatchObject({ name: 'copy.ns.svg', readOnly: false });
    });
    await settle();
    expect(editor.status()).toMatchObject({ name: 'copy.ns.svg', dirty: false, readOnly: false });
    expect(await db.backups()).toEqual([]);
  });

  it('T-3595 · BUG-28: "Edit" while Save As from view mode is still running ends up saved', async () => {
    const { shell, start, editor, fonts, db, answerPlaces } = setup(await link());
    const copy = fileOf('copy.ns.svg', '');
    Object.assign(window, { showSaveFilePicker: () => Promise.resolve(copy.handle) });
    await start();
    fonts.hold();
    editor.commands.run('file.saveAs');
    await until(() => {
      expect(fonts.waiting()).toBe(1);
    });
    shell.startEditing();
    await settle();
    fonts.release();

    await answerPlaces({ kind: 'computer' });
    await until(async () => {
      expect(gist(copy.state.text)).toBe('Shared process');
      expect(editor.status()).toMatchObject({ name: 'copy.ns.svg', dirty: false });
      expect(await db.backups()).toEqual([]);
    });
    await settle();
    expect(gist(copy.state.text)).toBe('Shared process');
    expect(editor.status()).toMatchObject({ name: 'copy.ns.svg', dirty: false });
    expect(await db.backups()).toEqual([]);
  });
});

describe('warnings told together (BUG-49)', () => {
  const messages = (editor: EditorHandle) =>
    editor.chromeState().warnings.map((warning) => JSON.stringify(warning.message));

  it('T-3920 · BUG-49: leaving unsaved edits for a file drawn over by another tool tells both', async () => {
    const { start, open, edit, editor } = setup();
    await start();
    await open(fileOf('a.ns.svg', savedFile('A')));
    edit();
    await open(fileOf('b.ns.svg', savedFile('B').replace('</svg>', '<circle r="2"/></svg>')));
    const told = messages(editor);
    expect(told).toHaveLength(2);
    expect(told[0]).toContain('a.ns.svg');
    expect(told[1]).toContain('warning.drawingEdited');
  });

  it('T-3921 · BUG-49: a file open in another tab and drawn over by another tool tells both', async () => {
    const db = memoryDb();
    const first = setup(undefined, db);
    const file = fileOf('b.ns.svg', savedFile('B').replace('</svg>', '<circle r="2"/></svg>'));
    await first.start();
    await first.open(file);
    const key = (await db.recentFiles())[0]?.key;
    const { start, open, editor } = setup(undefined, db, key);
    await start();
    await open(file);
    await until(() => {
      expect(editor.status().readOnly).toBe(true);
    });
    const told = messages(editor);
    expect(told).toHaveLength(2);
    expect(told[0]).toContain('nother tab');
    expect(told[1]).toContain('warning.drawingEdited');
  });
});
