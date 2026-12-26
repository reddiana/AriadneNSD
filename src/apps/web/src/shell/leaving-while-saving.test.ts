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
import { createSettingsStore } from '../storage/settings-store';
import type { TabMessage } from './tab-lock';
import type { Clock } from './timers';
import { autosaveDelay, backupDelay } from './timers';
import { createWebShell } from './web-shell';

/** Something the test holds back: `wait` resolves at once until `hold`, then after `release`. */
function gate() {
  let held: Promise<void> | null = null;
  let open = (): void => undefined;
  return {
    wait: (): Promise<void> => held ?? Promise.resolve(),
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

const settle = () => new Promise((resolve) => setTimeout(resolve, 20));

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
function setup(fragment?: string, db = memoryDb(), heldKey?: string) {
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
  /** Opens a file as a drop of one file does. */
  const open = async (file: { handle: FileSystemFileHandle }): Promise<void> => {
    const item = {
      kind: 'file',
      getAsFile: () => null,
      getAsFileSystemHandle: () => Promise.resolve(file.handle),
    };
    shell.openDropped({ items: [item] } as unknown as DataTransfer);
    await settle();
  };
  return {
    shell,
    editor,
    db,
    clock,
    fonts,
    lockAnswer,
    open,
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
    await settle();
    await open(b);
    fonts.release();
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
    await settle();
    lockAnswer.release();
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
    await settle();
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
    await settle();
    expect(gist(a.state.text)).toBe('A while');
    expect(editor.status().dirty).toBe(true);
    expect((await db.backups()).map(({ snapshot }) => snapshot)).toEqual([latest]);
  });

  it('T-3546 · BUG-27: Save As that ends after leaving keeps its own later edits, and the open document keeps its tab lock', async () => {
    const { shell, start, open, edit, editor, fonts, db, holdsLock } = setup();
    const a = fileOf('a.ns.svg', savedFile('A'));
    const b = fileOf('b.ns.svg', savedFile('B'));
    const copy = fileOf('copy.ns.svg', '');
    Object.assign(window, { showSaveFilePicker: () => Promise.resolve(copy.handle) });
    await start();
    await open(a);
    edit();
    fonts.hold();
    editor.commands.run('file.saveAs');
    await settle();
    edit();
    const latest = editor.snapshot();
    await open(b);
    fonts.release();
    await settle();
    // The open · save modal, now about A: "Files on This Computer".
    shell.places.answer({ kind: 'computer' });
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
    await settle();
    expect(editor.status().name).toBe('a.ns.svg');
    fonts.release();
    await settle();
    expect(a.state).toEqual({ text: savedFile('A'), writes: 0 });
  });

  it('T-3590 · BUG-27: "Save" before another document opens leaves the tab lock with the one that opened', async () => {
    const { shell, start, open, edit, editor, db, holdsLock } = setup(undefined, slowDb());
    const b = fileOf('b.ns.svg', savedFile('B'));
    const copy = fileOf('copy.ns.svg', '');
    Object.assign(window, { showSaveFilePicker: () => Promise.resolve(copy.handle) });
    await start();
    edit();
    await open(b);
    // "Save it first?", then where: "Files on This Computer".
    editor.chromeState().dialog?.answer('');
    await settle();
    shell.places.answer({ kind: 'computer' });
    await settle();
    await settle();
    expect(editor.status().name).toBe('b.ns.svg');
    const recent = await db.recentFiles();
    const keyOf = (name: string) => recent.find((entry) => entry.name === name)?.key;
    expect(holdsLock(keyOf('b.ns.svg'))).toBe(true);
    expect(holdsLock(keyOf('copy.ns.svg'))).toBe(false);
  });

  it('T-3591 · BUG-27: a save still running does not bring back a browser document deleted meanwhile', async () => {
    const { shell, start, edit, editor, fonts, clock, db } = setup();
    const text = savedFile('Doc');
    await db.putDocument({ key: 'doc', name: 'Doc', text, savedAt: 1, size: text.length });
    await start();
    editor.commands.run('file.open');
    await settle();
    shell.places.answer({ kind: 'open', key: 'doc' });
    await settle();
    expect(editor.status()).toMatchObject({ name: 'Doc', place: 'browser' });
    edit();
    const latest = editor.snapshot();
    fonts.hold();
    clock.advance(autosaveDelay);
    const removing = shell.places.remove('doc');
    await settle();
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
    const { start, open, edit, editor, clock, db } = setup();
    const a = fileOf('a.ns.svg', savedFile('A'));
    const b = fileOf('b.ns.svg', savedFile('B'));
    await start();
    await open(b);
    const key = (await db.recentFiles())[0]?.key ?? '';
    await open(a);
    const unreadable = { key, name: 'b.ns.svg', snapshot: '{}', savedAt: 1, handle: b.handle };
    await db.putBackup(unreadable);
    await open(b);
    editor.chromeState().dialog?.answer('');
    await settle();
    expect(editor.status().name).toBe('a.ns.svg');
    const notice = editor.chromeState().notice?.message;
    edit();
    clock.advance(backupDelay);
    await settle();
    const backups = await db.backups();
    expect(backups).toContainEqual(unreadable);
    expect(backups.find(({ name }) => name === 'a.ns.svg')?.handle).toBe(a.handle);
    await editor.save();
    expect([gist(a.state.text), b.state.writes]).toEqual(['A while', 0]);
    expect(notice).toContain('b.ns.svg');
  });

  it('T-3593 · BUG-27: Save As that ends after the same file was opened again leaves the backup of that one', async () => {
    const { shell, start, open, edit, editor, fonts, clock, db } = setup();
    const a = fileOf('a.ns.svg', savedFile('A'));
    const copy = fileOf('copy.ns.svg', '');
    Object.assign(window, { showSaveFilePicker: () => Promise.resolve(copy.handle) });
    await start();
    await open(a);
    edit();
    fonts.hold();
    editor.commands.run('file.saveAs');
    await settle();
    await open(a);
    // "Restore them?"
    editor.chromeState().dialog?.answer('');
    await settle();
    edit();
    const latest = editor.snapshot();
    clock.advance(backupDelay);
    fonts.release();
    await settle();
    shell.places.answer({ kind: 'computer' });
    await settle();
    expect(gist(copy.state.text)).toBe('A while');
    expect(editor.status()).toMatchObject({ name: 'a.ns.svg', dirty: true });
    const [backup, ...others] = await db.backups();
    expect(others).toEqual([]);
    expect(backup).toMatchObject({ name: 'a.ns.svg', snapshot: latest });
    expect(backup?.handle).toBe(a.handle);
  });

  it('T-3594 · BUG-27: opening the open file again right after an edit offers that edit', async () => {
    const { start, open, edit, editor } = setup();
    const a = fileOf('a.ns.svg', savedFile('A'));
    await start();
    await open(a);
    edit();
    const latest = editor.snapshot();
    await open(a);
    expect(editor.chromeState().dialog?.message).toContain('a.ns.svg');
    editor.chromeState().dialog?.answer('');
    await settle();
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
    context.shell.places.answer({ kind: 'save', name: 'Mine' });
    await settle();
    expect(context.editor.chromeState().dialog?.message).toContain('“Mine” already exists');
    context.editor.chromeState().dialog?.answer('');
    await settle();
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
    await settle();
    expect(asked).toHaveBeenCalled();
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
    await settle();
    await open(b);
    fonts.release();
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
    await settle();
    await replaceMine(context);
    expect(editor.status()).toMatchObject({ name: 'Mine', place: 'browser', dirty: false });
    expect(gist((await db.document('mine'))?.text ?? '')).toBe('A process');
    expect(await db.backups()).toEqual([]);
  });

  it('T-3656 · BUG-27: Save As that ends after leaving drops the replaced document’s old backup, not one in use', async () => {
    // Left for another file: the backup of the replaced document is out of date.
    const left = setup();
    await left.start();
    await left.open(fileOf('a.ns.svg', savedFile('A')));
    await putMine(left.db);
    left.fonts.hold();
    left.editor.commands.run('file.saveAs');
    await settle();
    await left.open(fileOf('b.ns.svg', savedFile('B')));
    left.fonts.release();
    await settle();
    await replaceMine(left);
    expect(await left.db.backups()).toEqual([]);
    expect((await left.db.recentFiles())[0]?.name).toBe('Mine');
    // Left for the very document that gets replaced: its backup holds what is on the screen.
    const opened = setup();
    const { shell, editor, db, fonts, clock, edit } = opened;
    await opened.start();
    await opened.open(fileOf('a.ns.svg', savedFile('A')));
    const text = savedFile('Mine');
    await db.putDocument({ key: 'mine', name: 'Mine', text, savedAt: 1, size: text.length });
    fonts.hold();
    editor.commands.run('file.saveAs');
    await settle();
    const opening = shell.openFromPicker();
    await settle();
    shell.places.answer({ kind: 'open', key: 'mine' });
    await opening;
    await settle();
    expect(editor.status().name).toBe('Mine');
    edit();
    const latest = editor.snapshot();
    clock.advance(backupDelay);
    fonts.release();
    await settle();
    await replaceMine(opened);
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
    await settle();
    second.editor.chromeState().dialog?.answer('');
    await starting;
    await settle();
    expect(second.editor.status()).toMatchObject({ readOnly: true, dirty: true });
    await second.shell.newDocument();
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
    const { shell, start, edit, editor, clock, db } = setup(undefined, {
      ...base,
      putDocument: async (document) => {
        const result = await base.putDocument(document);
        await answer.wait();
        return result;
      },
    });
    const text = savedFile('Doc');
    await db.putDocument({ key: 'doc', name: 'Doc', text, savedAt: 1, size: text.length });
    await start();
    editor.commands.run('file.open');
    await settle();
    shell.places.answer({ kind: 'open', key: 'doc' });
    await settle();
    await settle();
    edit();
    const renaming = shell.places.rename('doc');
    await settle();
    clock.advance(autosaveDelay);
    await settle();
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
    await settle();
    const again = shell.places.rename('doc');
    await settle();
    editor.chromeState().dialog?.answer('Again');
    await again;
    answer.release();
    await settle();
    expect(editor.status()).toMatchObject({ name: 'Again', dirty: false });
    edit();
    clock.advance(autosaveDelay);
    await settle();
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
    await settle();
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
    await settle();
    expect(replaced.editor.chromeState().dialog?.message).toContain('left.ns.svg');
    void replaced.editor.confirm('Another question');
    await starting;
    expect(await db.backups()).toEqual([backup]);
    // Closed with Esc or the close button.
    const dismissed = setup(undefined, db);
    const leaving = dismissed.start();
    await settle();
    dismissed.editor.chromeState().dialog?.dismiss();
    await leaving;
    expect(await db.backups()).toEqual([backup]);
    // The page closes with the question still open.
    const closed = setup(undefined, db);
    const closing = closed.start();
    await settle();
    expect(closed.editor.chromeState().dialog?.message).toContain('left.ns.svg');
    closed.editor.dispose();
    await closing;
    expect(await db.backups()).toEqual([backup]);
  });
});

describe('a share link’s document right after "Edit" (BUG-28)', () => {
  const link = () =>
    writeShareLink(serializeModelJson(headed('Shared')), 'Shared.ns.svg', browserDeflate());

  it('T-3548 · BUG-28 · UX UM2: "Edit" makes it unsaved and backs it up at once, and leaving it asks first', async () => {
    const { shell, start, editor, db } = setup(await link());
    await start();
    expect(editor.status().dirty).toBe(false);
    expect(await db.backups()).toEqual([]);
    shell.startEditing();
    await settle();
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
    await settle();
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
    await vi.waitFor(() => {
      expect(editor.chromeState().dialog?.message).toContain('“Shared.ns.svg” is a new document');
    });
    expect(editor.status().name).toBe('Shared.ns.svg');
    editor.chromeState().dialog?.dismiss();
    await opening;
    expect(editor.status()).toMatchObject({ name: 'Shared.ns.svg', dirty: true });
    expect(await db.backups()).toHaveLength(1);
  });

  it('T-3549 · BUG-28 · UX UM2: saved as a file while viewing, it is not unsaved after "Edit"', async () => {
    const { shell, start, editor, db } = setup(await link());
    const copy = fileOf('copy.ns.svg', '');
    Object.assign(window, { showSaveFilePicker: () => Promise.resolve(copy.handle) });
    await start();
    editor.commands.run('file.saveAs');
    await settle();
    shell.places.answer({ kind: 'computer' });
    await settle();
    expect(gist(copy.state.text)).toBe('Shared process');
    shell.startEditing();
    await settle();
    expect(editor.status()).toMatchObject({ name: 'copy.ns.svg', dirty: false, readOnly: false });
    expect(await db.backups()).toEqual([]);
  });

  it('T-3595 · BUG-28: "Edit" while Save As from view mode is still running ends up saved', async () => {
    const { shell, start, editor, fonts, db } = setup(await link());
    const copy = fileOf('copy.ns.svg', '');
    Object.assign(window, { showSaveFilePicker: () => Promise.resolve(copy.handle) });
    await start();
    fonts.hold();
    editor.commands.run('file.saveAs');
    await settle();
    shell.startEditing();
    await settle();
    fonts.release();
    await settle();
    shell.places.answer({ kind: 'computer' });
    await settle();
    expect(gist(copy.state.text)).toBe('Shared process');
    expect(editor.status()).toMatchObject({ name: 'copy.ns.svg', dirty: false });
    expect(await db.backups()).toEqual([]);
  });
});
