import type { Doc } from '@ariadne-nsd/core';
import {
  assembleSvgFile,
  createDoc,
  currentFormatVersion,
  renderDoc,
  serializeModelJson,
} from '@ariadne-nsd/core';
import { examples } from '@ariadne-nsd/editor';
import { unzipSync } from 'fflate';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type {
  CommandSpec,
  DocStatus,
  EditorHandle,
  OpenedDocument,
  PlacesAnswer,
  PlacesRequest,
  WriteResult,
} from '../editor-contract';
import type { BrowserDb } from '../storage/browser-db';
import { memoryDb } from '../storage/browser-db';
import { svgToPng } from '../files/export-png';
import { chooseFileWithInput, chooseFilesWithInput, download } from '../files/file-fallback';
import { browserDeflate, readShareLink, toBase64Url, writeShareLink } from '../files/share-link';
import { createSettingsStore } from '../storage/settings-store';
import { shownLevels } from './notices-test-support';
import type { Channel, TabMessage } from './tab-lock';
import type { Clock } from './timers';
import { autosaveDelay } from './timers';
import { createWebShell, placeSideKey, shellCommandIds } from './web-shell';

vi.mock('../files/export-png', () => ({ defaultPngScale: 2, svgToPng: vi.fn() }));
vi.mock('../files/file-fallback', () => ({
  download: vi.fn(),
  chooseFileWithInput: vi.fn(),
  chooseFilesWithInput: vi.fn(),
  documentMediaType: 'image/svg+xml',
}));

/** A saved file of a new document, made by core (without a font: the shell does not read it). */
const newDoc = createDoc();
const savedFile = fileOf(newDoc);

function fileOf(doc: Doc): string {
  return assembleSvgFile({ doc, drawing: renderDoc(doc).svg, fonts: [] });
}

/** A local backup the shell can read: a new document whose diagram has the header `head`. */
function snapshotNamed(head: string): string {
  const diagrams = newDoc.content.diagrams.map((diagram) => ({
    ...diagram,
    head: { kind: 'method' as const, text: head },
  }));
  return serializeModelJson({ ...newDoc, content: { ...newDoc.content, diagrams } });
}

/** An editor that only keeps the status, enough to drive the shell. */
type FakeEditor = EditorHandle & {
  edit: () => void;
  opened: OpenedDocument[];
  /** The status bar messages the shell sent, oldest first. */
  notices: string[];
  /** The level of each of `notices`. */
  levels: ('info' | 'warn')[];
  /** The questions with three answers the shell asked, oldest first (UX US1). */
  asked: string[];
  /** What the next `choose` answers. Cancel when empty. */
  choices: ('confirm' | 'other' | 'second' | 'cancel')[];
  /** What the next `prompt` answers. The suggested value when empty. */
  prompts: (string | null)[];
  /** The yes/no questions the shell asked, oldest first, and the buttons they had. */
  confirmed: {
    message: string;
    confirm: string | undefined;
    cancel: string | undefined;
    title: string | undefined;
  }[];
  /** The modals with checkboxes (`select`), oldest first: what each offered. */
  selected: Parameters<EditorHandle['select']>[1][];
  /** What the next `select` answers. Cancel when empty. */
  ticks: string[][];
  /** The modals with a text box (`prompt`), oldest first, with their options. */
  prompted: { message: string; value: string; options?: unknown }[];
  /** The text `save` and `saveAs` write. */
  file: string;
  saveAs: () => Promise<WriteResult>;

  commands: { register: (spec: CommandSpec) => () => void; specs: Map<string, CommandSpec> };
};

function fakeEditor(answer: boolean): FakeEditor {
  let doc: OpenedDocument | null = null;
  let status: DocStatus = { name: '', dirty: false, readOnly: false, revision: 0 };
  const listeners = new Set<(status: DocStatus) => void>();
  const specs = new Map<string, CommandSpec>();
  // `readOnlyReason: undefined` clears the reason (the status has no key then, like the engine's).
  const update = (next: { readonly [K in keyof DocStatus]?: DocStatus[K] | undefined }): void => {
    const { readOnlyReason, ...rest } = { ...status, ...next };
    status = {
      ...(rest as Omit<DocStatus, 'readOnlyReason'>),
      ...(readOnlyReason === undefined ? {} : { readOnlyReason }),
      revision: status.revision + 1,
    };
    for (const listener of listeners) {
      listener(status);
    }
  };
  const opened: OpenedDocument[] = [];
  const notices: string[] = [];
  const levels: FakeEditor['levels'] = [];
  const asked: string[] = [];
  const choices: ('confirm' | 'other' | 'second' | 'cancel')[] = [];
  const prompts: (string | null)[] = [];
  const confirmed: FakeEditor['confirmed'] = [];
  const prompted: FakeEditor['prompted'] = [];
  const selected: FakeEditor['selected'] = [];
  const ticks: string[][] = [];
  const say = (message: unknown): string =>
    typeof message === 'string' ? message : (message as { key: string }).key;
  const editor: FakeEditor = {
    file: savedFile,
    opened,
    notices,
    levels,
    asked,
    choices,
    prompts,
    confirmed,
    prompted,
    selected,
    ticks,
    select: (_message, checks) => {
      selected.push(checks);
      return Promise.resolve(ticks.shift() ?? null);
    },
    notify: (message, kind = 'notice') => {
      levels.push(shownLevels[kind]);
      notices.push(typeof message === 'string' ? message : message.key);
    },
    confirm: (message, buttons) => {
      confirmed.push({
        message: say(message),
        confirm: buttons?.confirm === undefined ? undefined : say(buttons.confirm),
        cancel: buttons?.cancel === undefined ? undefined : say(buttons.cancel),
        title: buttons?.title === undefined ? undefined : say(buttons.title),
      });
      return Promise.resolve(answer);
    },
    choose: (message) => {
      asked.push(typeof message === 'string' ? message : message.key);
      return Promise.resolve(choices.shift() ?? 'cancel');
    },
    prompt: (message, value, options) => {
      prompted.push({
        message: say(message),
        value,
        ...(options === undefined ? {} : { options }),
      });
      return Promise.resolve(prompts.length === 0 ? value : (prompts.shift() ?? null));
    },
    commands: {
      specs,
      register(spec) {
        specs.set(spec.id, spec);
        return () => specs.delete(spec.id);
      },
      run: () => undefined,
    },
    open(next) {
      if (next.text !== null && !next.text.includes('<ans:document')) {
        return false;
      }
      doc = next;
      opened.push(next);
      update({
        name: next.store.name,
        dirty: next.restored !== undefined,
        readOnly: next.readOnly === true,
        readOnlyReason: next.readOnly === true ? next.readOnlyReason : undefined,
      });
      return true;
    },
    status: () => status,
    onStatus(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    serialize: () => Promise.resolve(editor.file),
    serializeImage: () => Promise.resolve('<svg/>'),
    rendering: () => renderDoc(createDoc()),
    snapshot: () => '{"snapshot":true}',
    exportTarget: () => ({ content: createDoc().content, diagramId: 'd1' }),
    async save(): Promise<WriteResult> {
      if (doc === null) {
        throw new Error('no document');
      }
      const result = await doc.store.write(editor.file);
      if (result.ok) {
        update({ name: result.name, dirty: false });
      }
      return result;
    },
    async saveAs(): Promise<WriteResult> {
      if (doc === null) {
        throw new Error('no document');
      }
      const result = await doc.store.writeAs(editor.file, doc.store.name);
      if (result.ok) {
        update({ name: result.name, dirty: false });
      }
      return result;
    },
    markUnsaved: () => {
      update({ dirty: true });
    },
    setReadOnly: (readOnly, reason) => {
      // The engine's status reads the store's name, so a renamed store shows here too.
      update({
        readOnly,
        readOnlyReason: readOnly ? reason : undefined,
        ...(doc === null ? {} : { name: doc.store.name }),
      });
    },
    setAppearance: () => undefined,
    edit: () => {
      update({ dirty: true });
    },
  };
  return editor;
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

async function settle(): Promise<void> {
  for (let index = 0; index < 20; index += 1) {
    await Promise.resolve();
  }
}

type SetupOptions = {
  db?: BrowserDb;
  confirm?: boolean;
  canWriteInPlace?: boolean;
  channel?: Channel | null;
  tabId?: string;
  persistStorage?: () => Promise<boolean>;
  isPrintable?: boolean;
  /** The clipboard refuses every copy. */
  isClipboardRefused?: boolean;
  /** The font the PDF export reads. An empty one when absent. */
  fontFile?: () => Promise<Uint8Array>;
  /** The title the page was served with. */
  pageTitle?: string;
};

function setup(options: SetupOptions = {}) {
  const db = options.db ?? memoryDb();
  const clock = manualClock();
  const titles: string[] = [];
  const logs: string[] = [];
  const copied: string[] = [];
  const settings = createSettingsStore(null, () => undefined);
  let keys = 0;
  let prints = 0;
  const tabId = options.tabId ?? 'tab';
  const shell = createWebShell({
    db,
    settings,
    locale: 'en',
    canWriteInPlace: options.canWriteInPlace ?? false,
    channel: options.channel ?? null,
    tabId,
    wait: () => Promise.resolve(),
    clock,
    newKey: () => {
      keys += 1;
      return `${tabId}-key-${String(keys)}`;
    },
    now: () => 1000,
    setTitle: (title) => titles.push(title),
    ...(options.pageTitle === undefined ? {} : { pageTitle: options.pageTitle }),
    log: (detail) => logs.push(detail),
    share: {
      page: { origin: 'https://ariadnensd.com', pathname: '/' },
      deflate: browserDeflate(),
      copyText: async (text) => {
        if (options.isClipboardRefused === true) {
          throw new Error('NotAllowedError');
        }
        copied.push(await text);
      },
    },
    ...(options.persistStorage === undefined ? {} : { persistStorage: options.persistStorage }),
    fontFile: options.fontFile ?? (() => Promise.resolve(new Uint8Array())),
    languageTag: 'en-US',
    print: () => {
      prints += 1;
      return options.isPrintable ?? true;
    },
  });
  const editor = fakeEditor(options.confirm ?? true);
  editor.open(shell.initialDocument());
  // The open · save modal (UX BS1): answers from `placeAnswers`, or "this computer" when empty.
  const placeAnswers: PlacesAnswer[] = [];
  const placeRequests: PlacesRequest[] = [];
  shell.places.onRequest(() => {
    const request = shell.places.request();
    if (request === null) {
      return;
    }
    placeRequests.push(request);
    const answer = placeAnswers.length === 0 ? { kind: 'computer' as const } : placeAnswers.shift();
    queueMicrotask(() => {
      shell.places.answer(answer ?? null);
    });
  });
  return {
    shell,
    editor,
    db,
    clock,
    titles,
    logs,
    settings,
    copied,
    placeAnswers,
    placeRequests,
    prints: () => prints,
  };
}

/** A file handle in memory, as Chromium gives it. `permission` is what queryPermission answers. */
function fakeHandle(
  name: string,
  text: string,
  options: { permission?: PermissionState; writeError?: Error; readError?: Error } = {},
) {
  const state = { text, permission: options.permission ?? 'granted', writes: 0 };
  const handle = {
    kind: 'file',
    name,
    getFile: () =>
      options.readError === undefined
        ? Promise.resolve({ text: () => Promise.resolve(state.text) })
        : Promise.reject(options.readError),
    createWritable: () =>
      options.writeError === undefined
        ? Promise.resolve({
            write: (data: string) => {
              state.text = data;
              state.writes += 1;
              return Promise.resolve();
            },
            close: () => Promise.resolve(),
          })
        : Promise.reject(options.writeError),
    isSameEntry: (other: { name: string }) => Promise.resolve(other.name === name),
    queryPermission: () => Promise.resolve(state.permission),
    requestPermission: () => Promise.resolve(state.permission),
  };
  return { handle: handle as unknown as FileSystemFileHandle, state };
}

/** A drop of `files`; each may come with a file system handle (Chromium). */
function dropOf(
  files: ReadonlyArray<{ file: File | null; handle?: FileSystemHandle | null }>,
  extra: ReadonlyArray<{ kind: string }> = [],
): DataTransfer {
  const items = [
    ...files.map(({ file, handle }) => ({
      kind: 'file',
      getAsFile: () => file,
      ...(handle === undefined ? {} : { getAsFileSystemHandle: () => Promise.resolve(handle) }),
    })),
    ...extra,
  ];
  return { items } as unknown as DataTransfer;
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

const current = String(currentFormatVersion);

/** The saved file with its model version changed to `version` (attribute and JSON). */
function withVersion(version: number): string {
  return savedFile
    .replace(` version="${current}" `, ` version="${String(version)}" `)
    .replace(`"version": ${current}`, `"version": ${String(version)}`);
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.mocked(chooseFileWithInput).mockReset();
  vi.mocked(chooseFilesWithInput).mockReset();
  vi.mocked(download).mockReset();
  vi.mocked(svgToPng).mockReset();
});

describe('web shell', () => {
  it('T-0344: 03-editor 6.1: adds new, open, recent files and export to the command list', async () => {
    const { shell, editor } = setup();
    await shell.start(editor);
    for (const id of Object.values(shellCommandIds).filter((value) => !value.endsWith('.'))) {
      expect(editor.commands.specs.has(id)).toBe(true);
    }
    expect(editor.commands.specs.has('file.recent.empty')).toBe(true);
  });

  it('T-0345 · UX W3: shows the name and ● in the tab title', async () => {
    const { shell, editor, titles } = setup();
    await shell.start(editor);
    expect(titles.at(-1)).toBe('Untitled.ns.svg – AriadneNSD');
    editor.edit();
    expect(titles.at(-1)).toBe('● Untitled.ns.svg – AriadneNSD');
  });

  it('T-3050 · UX SR2: the new document of the start keeps the page title until the first change, and it never comes back', async () => {
    const { shell, editor, titles } = setup({ pageTitle: 'Struktogramm online erstellen' });
    await shell.start(editor);
    expect(titles.at(-1)).toBe('Struktogramm online erstellen');
    editor.edit();
    expect(titles.at(-1)).toBe('● Untitled.ns.svg – AriadneNSD');
    const changed = titles.length;
    await editor.save();
    expect(titles.at(-1)).toBe('Untitled.ns.svg – AriadneNSD');
    await shell.newDocument();
    await settle();
    expect(titles.slice(changed)).not.toContain('Struktogramm online erstellen');
    // Another document as the first change, without an edit.
    const other = setup({ pageTitle: 'Struktogramm online erstellen' });
    await other.shell.start(other.editor);
    await other.shell.newDocument();
    expect(other.titles.at(-1)).toBe('Untitled.ns.svg – AriadneNSD');
    // A save as the first change.
    const saving = setup({ pageTitle: 'Struktogramm online erstellen' });
    await saving.shell.start(saving.editor);
    await saving.editor.save();
    expect(saving.titles.at(-1)).toBe('Untitled.ns.svg – AriadneNSD');
  });

  it('T-0346 · R-WEB-02: an SVG without a model does not replace the document, and says why', async () => {
    const { shell, editor } = setup();
    await shell.start(editor);
    const before = editor.opened.length;
    await shell.openFile(new File(['<svg xmlns="http://www.w3.org/2000/svg"/>'], 'plain.svg'));
    expect(editor.opened.length).toBe(before);
    expect(editor.notices.at(-1)).toBe(
      '“plain.svg” has no AriadneNSD model in it, so it cannot be edited.',
    );
    expect(editor.levels.at(-1)).toBe('warn');
  });

  it('T-0347: R-WEB-02, R-EXP-04: opens a saved file and lists it as a browser copy', async () => {
    const { shell, editor, db } = setup();
    await shell.start(editor);
    await shell.openFile(new File([savedFile], 'if.ns.svg'));
    expect(editor.opened.at(-1)?.text).toBe(savedFile);
    expect(editor.status().name).toBe('if.ns.svg');
    const recent = await db.recentFiles();
    expect(recent.map((entry) => entry.name)).toEqual(['if.ns.svg']);
    expect(editor.commands.specs.get('file.recent.1')?.title).toBe('if.ns.svg (browser copy)');
  });

  it('T-0348 · R-WEB-03: writes a backup 0.5 s after an edit and removes it after saving', async () => {
    const { shell, editor, db, clock } = setup();
    await shell.start(editor);
    editor.edit();
    clock.advance(400);
    expect(await db.backups()).toHaveLength(0);
    clock.advance(100);
    await settle();
    const [backup] = await db.backups();
    expect(backup?.snapshot).toBe('{"snapshot":true}');
    await editor.save();
    await settle();
    expect(await db.backups()).toHaveLength(0);
    expect(editor.status().dirty).toBe(false);
  });

  it('T-0349 · R-WEB-03: at start, offers to restore the newest backup and opens it as unsaved', async () => {
    const db = memoryDb();
    await db.putBackup({ key: 'old', name: 'a.ns.svg', snapshot: snapshotNamed('a'), savedAt: 1 });
    await db.putBackup({ key: 'new', name: 'b.ns.svg', snapshot: snapshotNamed('b'), savedAt: 2 });
    const { shell, editor } = setup({ db });
    await shell.start(editor);
    expect(editor.opened.at(-1)?.restored).toBe(snapshotNamed('b'));
    expect(editor.status()).toMatchObject({ name: 'b.ns.svg', dirty: true });
  });

  it('T-0350 · R-WEB-03: a declined restore removes that backup', async () => {
    const db = memoryDb();
    await db.putBackup({ key: 'old', name: 'a.ns.svg', snapshot: snapshotNamed('a'), savedAt: 1 });
    const { shell, editor } = setup({ db, confirm: false });
    await shell.start(editor);
    expect(editor.opened.at(-1)?.restored).toBeUndefined();
    expect(await db.backups()).toHaveLength(0);
  });

  it('T-0351: 03-editor 6.1: switching away from unsaved edits keeps them in the backup and says so', async () => {
    const { shell, editor, db } = setup();
    await shell.start(editor);
    // A document opened from a file: opening that file again restores it, so no question (US1).
    await shell.openFile(new File([savedFile], 'a.ns.svg'));
    editor.edit();
    await shell.newDocument();
    await settle();
    expect(editor.asked).toEqual([]);
    expect(await db.backups()).toHaveLength(1);
    expect(editor.notices.at(-1)).toContain('were not saved to the file');
    expect(editor.levels.at(-1)).toBe('warn');
  });
});

describe('web shell: leaving a new document that was never saved (UX US1)', () => {
  /** A started shell whose first (new) document has unsaved edits, backed up. */
  async function editedNewDocument() {
    const context = setup();
    await context.shell.start(context.editor);
    context.editor.edit();
    context.clock.advance(500);
    await settle();
    expect(await context.db.backups()).toHaveLength(1);
    return context;
  }

  it('T-0827: asks before a new document, an example or a file replaces it; cancel keeps it', async () => {
    const { shell, editor, db } = await editedNewDocument();
    const before = editor.opened.length;
    await shell.newDocument();
    await shell.openDocument(newDoc, 'Quicksort.ns.svg');
    await shell.openFile(new File([savedFile], 'a.ns.svg'));
    expect(editor.asked).toHaveLength(3);
    expect(editor.asked[0]).toBe(
      '“Untitled.ns.svg” is a new document that has never been saved. Once another document opens, it cannot be brought back. Save it first?',
    );
    expect(editor.opened).toHaveLength(before);
    expect(editor.status()).toMatchObject({ name: 'Untitled.ns.svg', dirty: true });
    expect(await db.backups()).toHaveLength(1);
  });

  it('T-0828: asks before a recent file replaces it, and a file that cannot be opened asks nothing', async () => {
    const db = memoryDb();
    await db.touchRecent({
      key: 'r',
      name: 'r.ns.svg',
      usedAt: 1,
      source: { kind: 'copy', text: savedFile },
    });
    const { shell, editor } = setup({ db });
    await shell.start(editor);
    editor.edit();
    await shell.openFile(new File(['<svg/>'], 'plain.svg'));
    expect(editor.asked).toEqual([]);
    editor.choices.push('other');
    await editor.commands.specs.get('file.recent.1')?.run({}, undefined);
    expect(editor.asked).toHaveLength(1);
    expect(editor.status().name).toBe('r.ns.svg');
  });

  it('T-0829: "Discard and Open" opens the other document and drops the backup without a notice', async () => {
    const { shell, editor, db } = await editedNewDocument();
    editor.choices.push('other');
    await shell.openDocument(newDoc, 'Quicksort.ns.svg');
    await settle();
    expect(editor.status().name).toBe('Quicksort.ns.svg');
    expect(await db.backups()).toHaveLength(0);
    expect(editor.notices.some((notice) => notice.includes('were not saved'))).toBe(false);
  });

  it('T-0830: "Save" saves first, then opens the other document', async () => {
    const { shell, editor, db } = await editedNewDocument();
    editor.choices.push('confirm');
    await shell.newDocument();
    await settle();
    expect(editor.opened.at(-1)?.text).toBeNull();
    expect(editor.status()).toMatchObject({ name: 'Untitled.ns.svg', dirty: false });
    expect(await db.backups()).toHaveLength(0);
    expect((await db.recentFiles()).map((entry) => entry.name)).toEqual(['Untitled.ns.svg']);
  });

  it('T-0831: a save that is cancelled keeps the document where it was', async () => {
    vi.stubGlobal('window', {
      showSaveFilePicker: () => Promise.reject(new DOMException('closed', 'AbortError')),
    });
    const { shell, editor } = setup({ canWriteInPlace: true });
    await shell.start(editor);
    editor.edit();
    const before = editor.opened.length;
    editor.choices.push('confirm');
    await shell.openDocument(newDoc, 'Quicksort.ns.svg');
    expect(editor.asked).toHaveLength(1);
    expect(editor.opened).toHaveLength(before);
    expect(editor.status()).toMatchObject({ name: 'Untitled.ns.svg', dirty: true });
  });

  it('T-0832: a new document without changes, or one saved before, is left without asking', async () => {
    const { shell, editor } = setup();
    await shell.start(editor);
    await shell.newDocument();
    expect(editor.asked).toEqual([]);
    editor.edit();
    await editor.save();
    editor.edit();
    await shell.openDocument(newDoc, 'Quicksort.ns.svg');
    expect(editor.asked).toEqual([]);
    expect(editor.status().name).toBe('Quicksort.ns.svg');
  });

  it('T-0833: an edited example is a new document too', async () => {
    const { shell, editor } = setup();
    await shell.start(editor);
    await shell.openDocument(newDoc, 'Quicksort.ns.svg');
    editor.edit();
    await shell.newDocument();
    expect(editor.asked).toHaveLength(1);
    expect(editor.asked[0]).toContain('“Quicksort.ns.svg”');
  });
});

describe('web shell: opening', () => {
  it('T-0693 · R-WEB-02: says why a damaged file cannot be opened', async () => {
    const { shell, editor } = setup();
    await shell.start(editor);
    const before = editor.opened.length;
    const mixed = savedFile.replace(`"version": ${current}`, '"version": 7');
    await shell.openFile(new File([mixed], 'x.ns.svg'));
    expect(editor.opened.length).toBe(before);
    expect(editor.notices.at(-1)).toBe(
      '“x.ns.svg” is damaged and cannot be edited. The file was not changed.',
    );
    expect(editor.levels.at(-1)).toBe('warn');
  });

  it('T-0694 · R-WEB-02: says to reload for a file saved by a newer version', async () => {
    const { shell, editor } = setup();
    await shell.start(editor);
    await shell.openFile(new File([withVersion(999)], 'new.ns.svg'));
    expect(editor.notices.at(-1)).toBe(
      '“new.ns.svg” was saved by a newer version of AriadneNSD. Reload the page and open it again.',
    );
    expect(editor.levels.at(-1)).toBe('warn');
  });

  it('T-0695: says it could not read a file whose content cannot be read', async () => {
    const { shell, editor, logs } = setup();
    await shell.start(editor);
    const file = { name: 'gone.ns.svg', text: () => Promise.reject(new Error('gone')) };
    await shell.openFile(file as unknown as File);
    expect(editor.notices.at(-1)).toBe('Could not read “gone.ns.svg”.');
    expect(editor.levels.at(-1)).toBe('warn');
    expect(logs.at(-1)).toContain('Reading gone.ns.svg failed');
  });

  it('T-0696 · R-WEB-03: reopening a browser copy finds its backup by name and offers to restore it', async () => {
    const db = memoryDb();
    const { shell, editor } = setup({ db, confirm: false });
    await shell.start(editor);
    await shell.openFile(new File([savedFile], 'if.ns.svg'));
    const [entry] = await db.recentFiles();
    const key = entry?.key ?? '';
    await db.putBackup({ key, name: 'if.ns.svg', snapshot: snapshotNamed('x'), savedAt: 5 });
    await shell.newDocument();
    await shell.openFile(new File([savedFile], 'if.ns.svg'));
    // Declined: the backup is removed, and the recent entry keeps its key.
    expect(editor.opened.at(-1)?.restored).toBeUndefined();
    expect(await db.backup(key)).toBeUndefined();
    expect((await db.recentFiles()).map((item) => item.key)).toEqual([key]);
  });

  it('T-0697 · R-WEB-03: a restored backup with a file handle keeps writing to that file', async () => {
    const db = memoryDb();
    const { handle, state } = fakeHandle('h.ns.svg', '');
    await db.putBackup({
      key: 'k',
      name: 'h.ns.svg',
      snapshot: snapshotNamed('h'),
      savedAt: 1,
      handle,
    });
    const { shell, editor } = setup({ db, canWriteInPlace: true });
    await shell.start(editor);
    expect(editor.opened.at(-1)?.store.name).toBe('h.ns.svg');
    expect(editor.opened.at(-1)?.restored).toBe(snapshotNamed('h'));
    expect(await editor.save()).toEqual({ ok: true, name: 'h.ns.svg' });
    expect(state.text).toBe(savedFile);
  });

  it('T-0698 · R-WEB-03: a restored backup of a browser copy keeps the copy', async () => {
    const db = memoryDb();
    await db.touchRecent({
      key: 'c',
      name: 'c.ns.svg',
      usedAt: 1,
      source: { kind: 'copy', text: savedFile },
    });
    await db.putBackup({ key: 'c', name: 'c.ns.svg', snapshot: snapshotNamed('c'), savedAt: 1 });
    const { shell, editor } = setup({ db });
    await shell.start(editor);
    expect(editor.opened.at(-1)?.store.name).toBe('c.ns.svg');
    expect(await editor.opened.at(-1)?.store.read()).toBe(savedFile);
  });

  it('T-0699: opens an example as a new document with its name', async () => {
    const { shell, editor } = setup();
    await shell.start(editor);
    await shell.openDocument(newDoc, 'Quicksort.ns.svg');
    expect(editor.opened.at(-1)).toMatchObject({ doc: newDoc, text: null });
    expect(editor.status().name).toBe('Quicksort.ns.svg');
  });

  it('T-0700 · R-WEB-02: without File System Access, opens the file chosen with the file input', async () => {
    vi.mocked(chooseFileWithInput).mockResolvedValueOnce(new File([savedFile], 'in.ns.svg'));
    const { shell, editor } = setup();
    await shell.start(editor);
    await shell.openFromPicker();
    expect(editor.status().name).toBe('in.ns.svg');
  });

  it('T-0701: closing the file input opens nothing', async () => {
    vi.mocked(chooseFileWithInput).mockResolvedValueOnce(null);
    const { shell, editor } = setup();
    await shell.start(editor);
    const before = editor.opened.length;
    await shell.openFromPicker();
    expect(editor.opened.length).toBe(before);
  });

  it('T-0702 · R-WEB-02: with File System Access, opens the picked file and saves back to it', async () => {
    const { handle, state } = fakeHandle('p.ns.svg', savedFile);
    vi.stubGlobal('window', { showOpenFilePicker: () => Promise.resolve([handle]) });
    const { shell, editor } = setup({ canWriteInPlace: true });
    await shell.start(editor);
    await shell.openFromPicker();
    expect(editor.status().name).toBe('p.ns.svg');
    state.text = '';
    await editor.save();
    expect(state.text).toBe(savedFile);
  });

  it('T-0703: closing the open dialog opens nothing', async () => {
    vi.stubGlobal('window', {
      showOpenFilePicker: () => Promise.reject(new DOMException('closed', 'AbortError')),
    });
    const { shell, editor } = setup({ canWriteInPlace: true });
    await shell.start(editor);
    const before = editor.opened.length;
    await shell.openFromPicker();
    expect(editor.opened.length).toBe(before);
  });

  it('T-0704: says it could not read a picked file that cannot be read', async () => {
    const { handle } = fakeHandle('bad.ns.svg', '', { readError: new Error('locked') });
    vi.stubGlobal('window', { showOpenFilePicker: () => Promise.resolve([handle]) });
    const { shell, editor } = setup({ canWriteInPlace: true });
    await shell.start(editor);
    await shell.openFromPicker();
    expect(editor.notices.at(-1)).toBe('Could not read “bad.ns.svg”.');
    expect(editor.levels.at(-1)).toBe('warn');
  });
});

describe('web shell: dropping files', () => {
  it('T-0705: 06-web 1: opens one dropped file', async () => {
    const { shell, editor } = setup();
    await shell.start(editor);
    shell.openDropped(dropOf([{ file: new File([savedFile], 'drop.ns.svg') }]));
    await settle();
    expect(editor.status().name).toBe('drop.ns.svg');
  });

  it('T-0706: 06-web 1: asks for one file at a time when several are dropped', async () => {
    const { shell, editor } = setup();
    await shell.start(editor);
    const before = editor.opened.length;
    shell.openDropped(
      dropOf([
        { file: new File([savedFile], 'a.ns.svg') },
        { file: new File([savedFile], 'b.ns.svg') },
      ]),
    );
    await settle();
    expect(editor.opened.length).toBe(before);
    expect(editor.notices.at(-1)).toBe('Drop one file at a time.');
    expect(editor.levels.at(-1)).toBe('warn');
  });

  it('T-0707: ignores a drop without files and counts only file items', async () => {
    const { shell, editor } = setup();
    await shell.start(editor);
    const before = { opened: editor.opened.length, notices: editor.notices.length };
    shell.openDropped(dropOf([], [{ kind: 'string' }]));
    await settle();
    expect(editor.opened.length).toBe(before.opened);
    expect(editor.notices.length).toBe(before.notices);
    shell.openDropped(
      dropOf([{ file: new File([savedFile], 'one.ns.svg') }], [{ kind: 'string' }]),
    );
    await settle();
    expect(editor.status().name).toBe('one.ns.svg');
  });

  it('T-0708: 06-web 1: in Chromium, a dropped file is saved back to the original file', async () => {
    const { handle, state } = fakeHandle('orig.ns.svg', savedFile);
    const { shell, editor } = setup({ canWriteInPlace: true });
    await shell.start(editor);
    shell.openDropped(dropOf([{ file: new File(['ignored'], 'copy.ns.svg'), handle }]));
    await settle();
    expect(editor.status().name).toBe('orig.ns.svg');
    state.text = '';
    await editor.save();
    expect(state.text).toBe(savedFile);
  });

  it('T-0709: 06-web 1: a dropped folder falls back to the dropped file', async () => {
    const folder = { kind: 'directory', name: 'dir' } as unknown as FileSystemHandle;
    const { shell, editor } = setup({ canWriteInPlace: true });
    await shell.start(editor);
    shell.openDropped(dropOf([{ file: new File([savedFile], 'f.ns.svg'), handle: folder }]));
    await settle();
    expect(editor.status().name).toBe('f.ns.svg');
  });
});

describe('web shell: recent files', () => {
  it('T-0710 · R-EXP-04: opens a browser copy from the recent files', async () => {
    const { shell, editor } = setup();
    await shell.start(editor);
    await shell.openFile(new File([savedFile], 'r.ns.svg'));
    await shell.newDocument();
    await editor.commands.specs.get('file.recent.1')?.run({}, undefined);
    expect(editor.status().name).toBe('r.ns.svg');
    expect(editor.opened.at(-1)?.text).toBe(savedFile);
  });

  it('T-0711 · R-EXP-04: a recent file that was moved or deleted is marked missing', async () => {
    const db = memoryDb();
    const { handle } = fakeHandle('lost.ns.svg', '', { readError: new Error('NotFound') });
    await db.touchRecent({
      key: 'l',
      name: 'lost.ns.svg',
      usedAt: 1,
      source: { kind: 'handle', handle },
    });
    const { shell, editor } = setup({ db, canWriteInPlace: true });
    await shell.start(editor);
    const spec = editor.commands.specs.get('file.recent.1');
    expect(spec?.title).toBe('lost.ns.svg');
    expect(spec?.when({})).toBe(true);
    await spec?.run({}, undefined);
    expect(editor.notices.at(-1)).toBe('lost.ns.svg: The file was moved or deleted.');
    expect(editor.levels.at(-1)).toBe('warn');
    expect(editor.commands.specs.get('file.recent.1')?.when({})).toBe(
      'The file was moved or deleted.',
    );
  });

  it('T-0712 · R-EXP-04: a recent file without read permission is not opened', async () => {
    const db = memoryDb();
    const { handle } = fakeHandle('no.ns.svg', savedFile, { permission: 'denied' });
    await db.touchRecent({
      key: 'n',
      name: 'no.ns.svg',
      usedAt: 1,
      source: { kind: 'handle', handle },
    });
    const { shell, editor } = setup({ db, canWriteInPlace: true });
    await shell.start(editor);
    const before = editor.opened.length;
    await editor.commands.specs.get('file.recent.1')?.run({}, undefined);
    expect(editor.opened.length).toBe(before);
    expect(editor.notices.at(-1)).toBe('Could not read “no.ns.svg”.');
    expect(editor.levels.at(-1)).toBe('warn');
  });

  it('T-0713 · R-EXP-04: opens a recent file through its handle', async () => {
    const db = memoryDb();
    const { handle } = fakeHandle('ok.ns.svg', savedFile);
    await db.touchRecent({
      key: 'o',
      name: 'ok.ns.svg',
      usedAt: 1,
      source: { kind: 'handle', handle },
    });
    const { shell, editor } = setup({ db, canWriteInPlace: true });
    await shell.start(editor);
    await editor.commands.specs.get('file.recent.1')?.run({}, undefined);
    expect(editor.status().name).toBe('ok.ns.svg');
    expect((await db.recentFiles()).map((entry) => entry.key)).toEqual(['o']);
  });
});

describe('web shell: the key of a file opened again (R-EXP-04, R-WEB-03)', () => {
  /** A file of its own: another one of the same name is not the same entry. */
  function ownFile(name: string): FileSystemHandle {
    const { handle } = fakeHandle(name, savedFile);
    Object.assign(handle, {
      isSameEntry: (other: unknown) => Promise.resolve(other === handle),
    });
    return handle;
  }

  async function started() {
    const context = setup({ canWriteInPlace: true });
    await context.shell.start(context.editor);
    const drop = async (handle: FileSystemHandle): Promise<void> => {
      context.shell.openDropped(dropOf([{ file: null, handle }]));
      await settle();
    };
    const copy = async (name: string): Promise<void> => {
      await context.shell.openFile(new File([savedFile], name));
      await settle();
    };
    const keys = async () => (await context.db.recentFiles()).map((e) => [e.name, e.key]);
    /** The key of the document on the screen: where its backup goes. */
    const openKey = () => (context.editor.opened.at(-1)?.store as { key?: string }).key;
    return { ...context, drop, copy, keys, openKey };
  }

  it('T-3646 · R-EXP-04: a file in the recent list opened again keeps its key and finds its backup', async () => {
    const { editor, db, drop, copy, keys, openKey } = await started();
    const file = ownFile('a.ns.svg');
    await drop(file);
    const key = openKey() ?? '';
    await copy('other.ns.svg');
    await db.putBackup({ key, name: 'a.ns.svg', snapshot: snapshotNamed('a'), savedAt: 5 });
    await drop(file);
    expect(openKey()).toBe(key);
    expect(editor.opened.at(-1)?.restored).toBe(snapshotNamed('a'));
    expect((await keys()).filter(([name]) => name === 'a.ns.svg')).toEqual([['a.ns.svg', key]]);
  });

  it('T-3647 · R-EXP-04: a downloaded copy opened again takes the key of the entry with its name', async () => {
    const { copy, keys, openKey } = await started();
    await copy('a.ns.svg');
    const key = openKey();
    await copy('b.ns.svg');
    expect(openKey()).not.toBe(key);
    await copy('a.ns.svg');
    expect(openKey()).toBe(key);
    expect(await keys()).toHaveLength(2);
  });

  it('T-3648 · R-EXP-04: another file of the same name gets a key of its own', async () => {
    const { drop, copy, keys, openKey } = await started();
    await drop(ownFile('a.ns.svg'));
    const first = openKey();
    await drop(ownFile('a.ns.svg'));
    const second = openKey();
    expect(second).not.toBe(first);
    // A downloaded copy is not the file on the computer either.
    await copy('a.ns.svg');
    expect([first, second]).not.toContain(openKey());
    expect(await keys()).toHaveLength(3);
    // Nor is the file on the computer the copy that was opened before it.
    await copy('b.ns.svg');
    const copied = openKey();
    await drop(ownFile('b.ns.svg'));
    expect(openKey()).not.toBe(copied);
  });
});

describe('web shell: saving', () => {
  it('T-0714: 06-web 1: tells once that this browser downloads instead of writing the file', async () => {
    const { shell, editor } = setup();
    await shell.start(editor);
    await shell.openFile(new File([savedFile], 'd.ns.svg'));
    await editor.save();
    await editor.save();
    const notice =
      'This browser cannot write to the original file, so saving downloads a copy to your Downloads folder.';
    expect(editor.notices.filter((item) => item === notice)).toHaveLength(1);
    expect(editor.levels[editor.notices.indexOf(notice)]).toBe('warn');
  });

  it('T-0715: 06-web 1: "download as" asks for the name in the editor', async () => {
    const { shell, editor } = setup();
    const asked: string[] = [];
    editor.prompt = (message, value) => {
      asked.push(`${typeof message === 'string' ? message : message.key}|${value}`);
      return Promise.resolve('other');
    };
    await shell.start(editor);
    const result = await editor.opened.at(-1)?.store.writeAs(savedFile, 'Untitled.ns.svg');
    expect(asked).toEqual(['File name to download:|Untitled.ns.svg']);
    expect(result).toEqual({ ok: true, name: 'other.ns.svg' });
  });

  it('T-0716: 06-web 2: auto saves to the file 2 s after an edit', async () => {
    const { handle, state } = fakeHandle('auto.ns.svg', savedFile);
    const { shell, editor, clock } = setup({ canWriteInPlace: true });
    await shell.start(editor);
    shell.openDropped(dropOf([{ file: null, handle }]));
    await settle();
    editor.edit();
    clock.advance(1999);
    await settle();
    expect(state.writes).toBe(0);
    clock.advance(1);
    await settle();
    expect(state.writes).toBe(1);
    expect(editor.status().dirty).toBe(false);
  });

  it('T-0717: UX W3-b: no auto save when the setting is off', async () => {
    const { handle, state } = fakeHandle('off.ns.svg', savedFile);
    const { shell, editor, clock, settings } = setup({ canWriteInPlace: true });
    settings.set('file.autoSave', false);
    await shell.start(editor);
    shell.openDropped(dropOf([{ file: null, handle }]));
    await settle();
    editor.edit();
    clock.advance(5000);
    await settle();
    expect(state.writes).toBe(0);
  });

  it('T-0718: 06-web 2: auto save stops and says so when writing is not allowed', async () => {
    const { handle } = fakeHandle('deny.ns.svg', savedFile, {
      writeError: new DOMException('no', 'NotAllowedError'),
    });
    const attempts = vi.spyOn(handle, 'createWritable');
    const { shell, editor, clock } = setup({ canWriteInPlace: true });
    await shell.start(editor);
    shell.openDropped(dropOf([{ file: null, handle }]));
    await settle();
    editor.edit();
    clock.advance(2000);
    await settle();
    expect(editor.notices.at(-1)).toBe(
      'Auto save stopped: no permission to write the file. Press Ctrl+S to save and allow it again.',
    );
    expect(editor.levels.at(-1)).toBe('warn');
    expect(editor.status().dirty).toBe(true);
    expect(attempts).toHaveBeenCalledTimes(1);
    const notices = editor.notices.length;
    editor.edit();
    clock.advance(10_000);
    await settle();
    expect(attempts).toHaveBeenCalledTimes(1);
    expect(editor.notices.length).toBe(notices);
  });

  it('T-0719: 06-web 2: a failed auto save is logged, not shown', async () => {
    const { handle } = fakeHandle('fail.ns.svg', savedFile, { writeError: new Error('disk full') });
    const { shell, editor, clock, logs } = setup({ canWriteInPlace: true });
    await shell.start(editor);
    shell.openDropped(dropOf([{ file: null, handle }]));
    await settle();
    const notices = editor.notices.length;
    editor.edit();
    clock.advance(2000);
    await settle();
    expect(logs.at(-1)).toContain('Auto save failed: failed');
    expect(editor.notices.length).toBe(notices);
  });

  it('T-0720: 06-web 2: auto save does not write while there is no write permission yet', async () => {
    const { handle, state } = fakeHandle('ro.ns.svg', savedFile, { permission: 'prompt' });
    const { shell, editor, clock } = setup({ canWriteInPlace: true });
    await shell.start(editor);
    shell.openDropped(dropOf([{ file: null, handle }]));
    await settle();
    editor.edit();
    clock.advance(2000);
    await settle();
    expect(state.writes).toBe(0);
  });

  it('T-0721 · R-WEB-03: suspend writes the pending backup at once', async () => {
    const { shell, editor, db } = setup();
    await shell.start(editor);
    editor.edit();
    expect(shell.isDirty()).toBe(true);
    shell.suspend();
    await settle();
    expect(await db.backups()).toHaveLength(1);
  });
});

describe('web shell: export, language, tabs', () => {
  it('T-0722 · R-EXP-01: a PNG export that cannot draw says it failed', async () => {
    vi.mocked(svgToPng).mockRejectedValue(new Error('no canvas'));
    const { shell, editor, logs } = setup();
    await shell.start(editor);
    await editor.commands.specs.get('file.export.png')?.run({}, undefined);
    expect(editor.notices.at(-1)).toBe('Could not export the PNG.');
    expect(editor.levels.at(-1)).toBe('warn');
    expect(logs.at(-1)).toContain('PNG export failed');
    expect(vi.mocked(download)).not.toHaveBeenCalled();
  });

  it('T-0992: puts PNG, SVG and PDF in the export submenu and print below it', async () => {
    const { shell, editor } = setup();
    await shell.start(editor);
    const place = (id: string) => editor.commands.specs.get(id)?.menu;
    expect(place('file.export.png')).toMatchObject({ group: 3, order: 1, submenu: 'export' });
    expect(place('file.export.svg')).toMatchObject({ group: 3, order: 2, submenu: 'export' });
    expect(place('file.export.pdf')).toMatchObject({ group: 3, order: 3, submenu: 'export' });
    expect(place('file.print')).toEqual({ menu: 'file', group: 3, order: 10 });
    expect(editor.commands.specs.get('file.print')?.keys).toEqual(['Ctrl+P']);
  });

  it('T-0993: prints through the print view, and says so when the pages cannot be made', async () => {
    const printable = setup();
    await printable.shell.start(printable.editor);
    await printable.editor.commands.specs.get('file.print')?.run({}, undefined);
    expect(printable.prints()).toBe(1);
    expect(printable.editor.notices).not.toContain('Could not prepare the pages to print.');
    const failing = setup({ isPrintable: false });
    await failing.shell.start(failing.editor);
    await failing.editor.commands.specs.get('file.print')?.run({}, undefined);
    expect(failing.editor.notices.at(-1)).toBe('Could not prepare the pages to print.');
    expect(failing.editor.levels.at(-1)).toBe('warn');
  });

  it('T-0994: a PDF export without the font says it failed', async () => {
    const { shell, editor, logs } = setup({
      fontFile: () => Promise.reject(new Error('font not found')),
    });
    await shell.start(editor);
    await editor.commands.specs.get('file.export.pdf')?.run({}, undefined);
    expect(editor.notices.at(-1)).toBe('Could not export the PDF.');
    expect(editor.levels.at(-1)).toBe('warn');
    expect(logs.at(-1)).toContain('PDF export failed');
    expect(vi.mocked(download)).not.toHaveBeenCalled();
  });

  it('T-0723 · R-NFR-04: switching the screen language changes the shell command names', async () => {
    const { shell, editor } = setup();
    await shell.start(editor);
    expect(editor.commands.specs.get('file.recent.empty')?.title).toBe('No recent files');
    shell.setLocale('ko');
    expect(editor.commands.specs.get('file.recent.empty')?.title).toBe('최근 파일 없음');
    expect(editor.commands.specs.has('file.new')).toBe(true);
  });

  it('T-0724 · R-NFR-04: notices after a language switch are in the new language', async () => {
    const { shell, editor } = setup();
    await shell.start(editor);
    shell.setLocale('ko');
    shell.openDropped(dropOf([{ file: new File([''], 'a') }, { file: new File([''], 'b') }]));
    expect(editor.notices.at(-1)).toBe('파일은 하나씩 놓아 주세요.');
  });

  it('T-0725 · R-NFR-04 · BUG-55: a new document after a language switch is named in the new language', async () => {
    const { shell, editor } = setup();
    await shell.start(editor);
    shell.setLocale('ko');
    await shell.newDocument();
    expect(editor.status().name).toBe('제목 없음.ns.svg');
  });

  it('T-0726: dispose removes the shell commands', async () => {
    const { shell, editor } = setup();
    await shell.start(editor);
    shell.dispose();
    expect([...editor.commands.specs.keys()]).toEqual([]);
  });

  it('T-0727 · BUG-18: 06-web 2: a file open in another tab is view only, until that tab lets go', async () => {
    const connect = hub();
    const db = memoryDb();
    const first = setup({ db, channel: connect(), tabId: 'one' });
    await first.shell.start(first.editor);
    await first.shell.openFile(new File([savedFile], 'shared.ns.svg'));
    const second = setup({ db, channel: connect(), tabId: 'two' });
    await second.shell.start(second.editor);
    await second.shell.openFile(new File([savedFile], 'shared.ns.svg'));
    expect(second.editor.opened.at(-1)?.readOnly).toBe(true);
    expect(second.editor.opened.at(-1)?.readOnlyReason).toBe('otherTab');
    expect(second.editor.status()).toMatchObject({ readOnly: true, readOnlyReason: 'otherTab' });
    expect(second.editor.notices.at(-1)).toBe(
      'Another tab is editing this file. This tab is view only.',
    );
    expect(second.editor.levels.at(-1)).toBe('warn');
    await first.shell.newDocument();
    await settle();
    expect(second.editor.status().readOnly).toBe(false);
    expect(second.editor.status().readOnlyReason).toBeUndefined();
    expect(second.editor.notices.at(-1)).toBe('The other tab closed. You can edit this file now.');
    expect(second.editor.levels.at(-1)).toBe('info');
  });
});

describe('web shell: share links and view mode (R-WEB-05, R-WEB-06)', () => {
  const model = serializeModelJson(newDoc);
  const link = (name = 'Shared.ns.svg') => writeShareLink(model, name, browserDeflate());

  it('T-0895: adds "Copy Share Link" to the file menu and copies a link that opens the document', async () => {
    const { shell, editor, copied } = setup();
    await shell.start(editor);
    vi.spyOn(editor, 'snapshot').mockReturnValue(model);
    const spec = editor.commands.specs.get(shellCommandIds.share);
    expect(spec?.title).toBe('Copy Share Link');
    expect(spec?.menu).toMatchObject({ menu: 'file' });
    await spec?.run(undefined);
    expect(copied).toHaveLength(1);
    expect(copied[0]).toMatch(/^https:\/\/ariadnensd\.com\/#ns1\.d\./);
    const fragment = copied[0]?.split('#')[1] ?? '';
    expect(await readShareLink(fragment, browserDeflate())).toEqual({
      ok: true,
      name: 'Untitled.ns.svg',
      model: JSON.parse(model) as unknown,
    });
    expect(editor.notices.at(-1)).toBe(
      'Copied the share link. Anyone with the link can view this diagram.',
    );
  });

  it('T-0896 · BUG-18: opens the link at start in view mode, as a new document, without asking to restore', async () => {
    const db = memoryDb();
    await db.putBackup({ key: 'old', name: 'a.ns.svg', snapshot: snapshotNamed('a'), savedAt: 1 });
    const { shell, editor } = setup({ db });
    const heard: boolean[] = [];
    shell.onViewMode((isViewing) => heard.push(isViewing));
    await shell.start(editor, await link());
    expect(editor.opened.at(-1)).toMatchObject({ text: null, readOnly: true });
    expect(editor.opened.at(-1)?.doc?.content).toEqual(newDoc.content);
    expect(editor.status()).toMatchObject({ name: 'Shared.ns.svg', readOnly: true, dirty: false });
    // The reason is view mode, not another tab (BUG-18).
    expect(editor.status().readOnlyReason).toBe('view');
    expect(shell.isViewing()).toBe(true);
    expect(heard.at(-1)).toBe(true);
    // The backup is kept for another time.
    expect(await db.backups()).toHaveLength(1);
  });

  it('T-0897: "Edit" makes the same document editable; its edits are backed up and leaving it asks first', async () => {
    const { shell, editor, db, clock } = setup();
    const heard: boolean[] = [];
    shell.onViewMode((isViewing) => heard.push(isViewing));
    await shell.start(editor, await link());
    const opened = editor.opened.length;
    shell.startEditing();
    expect(editor.opened.length).toBe(opened);
    expect(editor.status().readOnly).toBe(false);
    expect(shell.isViewing()).toBe(false);
    expect(heard.at(-1)).toBe(false);
    editor.edit();
    clock.advance(500);
    await settle();
    expect(await db.backups()).toHaveLength(1);
    // A share link's document was never saved (UX US1).
    await shell.newDocument();
    expect(editor.asked).toHaveLength(1);
    // A second "Edit" does nothing.
    shell.startEditing();
    expect(heard.filter((isViewing) => !isViewing)).toHaveLength(1);
  });

  it('T-0898: a damaged link at start says why and starts as usual', async () => {
    const db = memoryDb();
    await db.putBackup({ key: 'old', name: 'a.ns.svg', snapshot: snapshotNamed('a'), savedAt: 1 });
    const { shell, editor, logs } = setup({ db });
    const heard: boolean[] = [];
    shell.onViewMode((isViewing) => heard.push(isViewing));
    const fragment = await link();
    await shell.start(editor, fragment.slice(0, 20));
    // UX LG6: the reason, then the question about the backup, one after the other.
    expect(editor.confirmed[0]?.message).toMatch(
      /^This share link is damaged \(perhaps cut off\) and cannot be opened\.\nReason: the link does not unpack: /,
    );
    expect(editor.confirmed[1]?.message).toMatch(/Restore them\?$/);
    expect(logs.some((line) => line.startsWith('Cannot open the share link: damaged'))).toBe(true);
    expect(editor.opened.at(-1)?.restored).toBe(snapshotNamed('a'));
    expect(shell.isViewing()).toBe(false);
    expect(heard).toEqual([false]);
  });

  it('T-0899: a link whose model does not pass the file checks is not opened', async () => {
    const { shell, editor } = setup();
    await shell.start(editor);
    const opened = editor.opened.length;
    const pack = (value: unknown) =>
      `ns1.j.${toBase64Url(new TextEncoder().encode(JSON.stringify({ name: 'x', model: value })))}`;
    await shell.openShareLink(pack({ format: 'ariadne-nsd', version: 1 }));
    expect(editor.confirmed.at(-1)?.message).toMatch(
      /^This share link is damaged \(perhaps cut off\) and cannot be opened\.\nReason: settings: is not an object\n/,
    );
    await shell.openShareLink(pack({ ...(JSON.parse(model) as object), version: 99 }));
    expect(editor.confirmed.at(-1)?.message).toMatch(
      /^This share link was made by a newer version of AriadneNSD\. Reload the page to open it\.\nReason: version 99 /,
    );
    await shell.openShareLink('ns9.d.abc');
    expect(editor.confirmed.at(-1)?.message).toMatch(/newer version/);
    expect(editor.confirmed).toHaveLength(3);
    await shell.openShareLink('not-a-link');
    expect(editor.opened.length).toBe(opened);
  });

  it('T-3730 · QA-21 · R-WEB-11: a link or a pasted model that would draw too much is not opened, and says so', async () => {
    const { shell, editor } = setup();
    await shell.start(editor);
    const opened = editor.opened.length;
    const large = JSON.parse(model) as object;
    const blocks = Array.from({ length: 20_001 }, (_, index) => ({
      id: `b${String(index + 1)}`,
      kind: 'process',
      text: '',
    }));
    const value = { ...large, diagrams: [{ id: 'd1', body: blocks }] };
    const packed = toBase64Url(
      new TextEncoder().encode(JSON.stringify({ name: 'x', model: value })),
    );
    // Uncompressed it is longer than a link may be, so it is packed as the app packs it.
    expect(packed.length).toBeGreaterThan(1024 * 1024);
    await shell.openShareLink(
      await writeShareLink(JSON.stringify(value), 'x.ns.svg', browserDeflate()),
    );
    expect(editor.confirmed.at(-1)?.message).toMatch(
      /^This share link is too large to open\.\nReason: the diagram has more than 20000 blocks/,
    );
    await shell.pastedDocument.open(JSON.stringify(value));
    expect(editor.confirmed.at(-1)?.message).toMatch(/^This model JSON is too large to open\./);
    expect(editor.opened.length).toBe(opened);
  });

  it('T-3731 · QA-21: a link whose document cannot be drawn does not stop the start', async () => {
    const { shell, editor } = setup();
    const heard: boolean[] = [];
    shell.onViewMode((isViewing) => heard.push(isViewing));
    editor.open = () => {
      throw new RangeError('Maximum call stack size exceeded');
    };
    await shell.start(editor, await link());
    expect(editor.confirmed.at(-1)?.message).toMatch(/cannot be opened\.\nReason: RangeError/);
    expect(shell.isViewing()).toBe(false);
    expect(heard.at(-1)).toBe(false);
    expect(editor.status().readOnly).toBe(false);
  });

  it('T-0900: a link opened later asks before it replaces an edited new document, then shows view mode', async () => {
    const { shell, editor } = setup();
    await shell.start(editor);
    editor.edit();
    editor.choices.push('cancel');
    await shell.openShareLink(await link());
    expect(editor.asked).toHaveLength(1);
    expect(shell.isViewing()).toBe(false);
    editor.choices.push('other');
    await shell.openShareLink(await link('Second.ns.svg'));
    expect(shell.isViewing()).toBe(true);
    expect(editor.status().name).toBe('Second.ns.svg');
  });

  it('T-0901: opening another document ends view mode; a link without a usable name is untitled', async () => {
    const { shell, editor } = setup();
    await shell.start(editor, await link('  '));
    expect(editor.status().name).toBe('Untitled.ns.svg');
    expect(shell.isViewing()).toBe(true);
    await shell.newDocument();
    expect(shell.isViewing()).toBe(false);
    expect(editor.status().readOnly).toBe(false);
  });

  it('T-1129 · R-WEB-10 · UX LG6: a link that does not open shows the parser’s reason and copies it for the AI that made it', async () => {
    const { shell, editor, copied } = setup();
    await shell.start(editor);
    const opened = editor.opened.length;
    // What another AI wrote by hand from /llms.txt, with the last "}" missing.
    const envelope = JSON.stringify({ name: 'Max.ns.svg', model: JSON.parse(model) as unknown });
    await shell.openShareLink(`ns1.u.${encodeURIComponent(envelope.slice(0, -1))}`);
    expect(editor.opened.length).toBe(opened);
    const [asked] = editor.confirmed;
    expect(asked?.message).toMatch(
      /\nReason: the link's JSON does not read: .*; it has \d+ "\{" but \d+ "\}"\nIf an AI made this link, copy the reason and paste it to that AI: it can fix the link\.$/,
    );
    expect(asked).toMatchObject({ confirm: 'Copy Reason', cancel: 'Close', title: 'AriadneNSD' });
    expect(copied).toHaveLength(1);
    expect(copied[0]).toMatch(
      /^AriadneNSD could not open the share link \(damaged\): the link's JSON does not read: .*\nHow to make a link that opens: https:\/\/ariadnensd\.com\/llms\.txt$/,
    );
    expect(editor.notices.at(-1)).toBe('Copied the reason. Paste it to the AI that made the link.');
  });

  it('T-1130 · R-WEB-10 · UX LG6: closing the reason copies nothing; a refused clipboard shows the reason to copy by hand', async () => {
    const closing = setup({ confirm: false });
    await closing.shell.start(closing.editor);
    await closing.shell.openShareLink('ns1.u.%E0%A4%A');
    expect(closing.editor.confirmed.at(-1)?.message).toMatch(
      /Reason: the link is not percent-encoded/,
    );
    expect(closing.copied).toHaveLength(0);

    const refused = setup({ isClipboardRefused: true });
    await refused.shell.start(refused.editor);
    await refused.shell.openShareLink('ns1.u.%E0%A4%A');
    expect(refused.editor.prompted.at(-1)).toMatchObject({
      message: 'The clipboard is not available. Copy this reason:',
      value: expect.stringMatching(
        /^AriadneNSD could not open the share link \(damaged\)/,
      ) as unknown,
    });
    expect(refused.logs.some((line) => line.startsWith('Copying the reason failed'))).toBe(true);
  });
});

/** A browser document as an earlier page left it. */
function browserDocument(key: string, name: string, text = savedFile) {
  return { key, name, text, savedAt: 1, size: text.length };
}

/** A database whose document writes are counted, and can be made to report a full storage. */
function countingDb() {
  const base = memoryDb();
  const control = { puts: 0, result: 'ok' as 'ok' | 'full' | 'failed' };
  const db: BrowserDb = {
    ...base,
    putDocument: async (document) => {
      control.puts += 1;
      return control.result === 'ok' ? base.putDocument(document) : control.result;
    },
    updateDocument: async (document) => {
      control.puts += 1;
      return control.result === 'ok'
        ? base.updateDocument(document)
        : { result: control.result, name: document.name };
    },
  };
  return { db, control };
}

describe('web shell: documents in this browser (R-WEB-09)', () => {
  it('T-0941 · R-WEB-09 · UX BS1: a first save asks where, on this computer at first, named after the first diagram', async () => {
    const { shell, editor, db, titles, settings, placeAnswers, placeRequests } = setup();
    await shell.start(editor);
    const example = examples.find((item) => item.id === 'binary-search');
    editor.file = fileOf(example?.build({ headStyle: 'title', locale: 'en' }) ?? newDoc);
    editor.edit();
    placeAnswers.push({ kind: 'save', name: ' Merge Sort ' });
    expect(await editor.save()).toEqual({ ok: true, name: 'Merge Sort' });
    expect(placeRequests[0]).toMatchObject({
      mode: 'save',
      side: 'computer',
      name: 'main()',
      currentKey: null,
      isDownload: true,
    });
    const [saved] = await db.documents();
    expect(saved).toMatchObject({ name: 'Merge Sort', text: editor.file, savedAt: 1000 });
    expect(saved?.size).toBe(new TextEncoder().encode(editor.file).length);
    expect(editor.opened.at(-1)?.store.kind).toBe('browser');
    expect(titles.at(-1)).toBe('Merge Sort – AriadneNSD');
    await settle();
    expect(editor.commands.specs.get('file.recent.1')?.title).toBe('Merge Sort (Browser)');
    expect(await db.backups()).toHaveLength(0);
    expect(settings.get(placeSideKey)).toBe('browser');
    // The modal opens on the side used last, with the document's own name.
    placeAnswers.push(null);
    await editor.saveAs();
    expect(placeRequests[1]).toMatchObject({ side: 'browser', name: 'Merge Sort' });
    expect(placeRequests[1]?.currentKey).toBe(saved?.key);
  });

  it('T-0942 · UX BS2: Ctrl+S and auto save write the browser document, also where files cannot be written', async () => {
    const { db, control } = countingDb();
    const { shell, editor, clock, placeAnswers } = setup({ db });
    await shell.start(editor);
    editor.edit();
    placeAnswers.push({ kind: 'save', name: 'Merge Sort' });
    await editor.save();
    editor.edit();
    await editor.save();
    expect(control.puts).toBe(2);
    expect(await db.documents()).toHaveLength(1);
    editor.edit();
    clock.advance(autosaveDelay);
    await settle();
    expect(control.puts).toBe(3);
    expect(editor.status().dirty).toBe(false);
  });

  it('T-0943 · R-WEB-09: a taken name asks to replace it; no asks again for a name', async () => {
    const db = memoryDb();
    await db.putDocument(browserDocument('old', 'Merge Sort'));
    const { shell, editor, placeAnswers, placeRequests } = setup({ db, confirm: false });
    await shell.start(editor);
    editor.edit();
    placeAnswers.push({ kind: 'save', name: 'merge sort' }, { kind: 'save', name: 'Quick Sort' });
    await editor.save();
    expect(placeRequests[1]).toMatchObject({ name: 'merge sort' });
    expect((await db.documents()).map((item) => item.name).sort()).toEqual([
      'Merge Sort',
      'Quick Sort',
    ]);
  });

  it('T-0944 · R-WEB-09: replacing a taken name writes over that document', async () => {
    const db = memoryDb();
    await db.putDocument(browserDocument('old', 'Merge Sort'));
    const { shell, editor, placeAnswers } = setup({ db, confirm: true });
    await shell.start(editor);
    editor.edit();
    placeAnswers.push({ kind: 'save', name: 'MERGE SORT' });
    await editor.save();
    const documents = await db.documents();
    expect(documents.map((item) => [item.key, item.name])).toEqual([['old', 'MERGE SORT']]);
    expect(editor.opened.at(-1)?.store.name).toBe('MERGE SORT');
  });

  it('T-0945 · R-WEB-09: a full storage says so in its own words and the document stays unsaved', async () => {
    const { db, control } = countingDb();
    control.result = 'full';
    const { shell, editor, placeAnswers } = setup({ db });
    await shell.start(editor);
    editor.edit();
    placeAnswers.push({ kind: 'save', name: 'Merge Sort' });
    expect(await editor.save()).toEqual({
      ok: false,
      reason: 'failed',
      detail: 'browser storage is full',
      message:
        'The browser’s storage is full, so it could not be saved. Save it to a file instead.',
    });
    expect(editor.status().dirty).toBe(true);
    control.result = 'failed';
    placeAnswers.push({ kind: 'save', name: 'Merge Sort' });
    expect(await editor.save()).toMatchObject({ ok: false, reason: 'failed' });
  });

  it('T-0946: 06-web 1.3: the first save to this browser asks the browser to keep the storage, once', async () => {
    const persist = vi.fn(() => Promise.resolve(false));
    const { shell, editor, placeAnswers, logs } = setup({ persistStorage: persist });
    await shell.start(editor);
    editor.edit();
    placeAnswers.push({ kind: 'save', name: 'A' });
    await editor.save();
    editor.edit();
    await editor.save();
    expect(persist).toHaveBeenCalledTimes(1);
    expect(logs).toContain('Persistent storage not granted');
    const failing = setup({ persistStorage: () => Promise.reject(new Error('no')) });
    await failing.shell.start(failing.editor);
    failing.editor.edit();
    failing.placeAnswers.push({ kind: 'save', name: 'A' });
    expect((await failing.editor.save()).ok).toBe(true);
    expect(failing.logs).toContain('Persistent storage request failed: Error: no');
  });

  it('T-0947 · R-WEB-09 · UX BS1: Open… opens a document in this browser and remembers the side', async () => {
    const db = memoryDb();
    await db.putDocument(browserDocument('b1', 'Merge Sort'));
    const { shell, editor, settings, placeAnswers, placeRequests } = setup({ db });
    await shell.start(editor);
    placeAnswers.push({ kind: 'open', key: 'b1' });
    await shell.openFromPicker();
    expect(placeRequests[0]).toMatchObject({ mode: 'open', side: 'computer', currentKey: null });
    expect(editor.opened.at(-1)?.text).toBe(savedFile);
    expect(editor.opened.at(-1)?.store.kind).toBe('browser');
    expect(editor.status().name).toBe('Merge Sort');
    expect(settings.get(placeSideKey)).toBe('browser');
    placeAnswers.push(null);
    await shell.openFromPicker();
    expect(placeRequests[1]).toMatchObject({ side: 'browser', currentKey: 'b1' });
    // Recent files open it again from the browser; a deleted one is marked missing.
    await db.deleteDocument('b1');
    await editor.commands.specs.get('file.recent.1')?.run(undefined);
    expect(editor.notices.at(-1)).toBe('“Merge Sort” is no longer in this browser.');
    expect(editor.levels.at(-1)).toBe('warn');
    expect(editor.commands.specs.get('file.recent.1')?.when(undefined)).toBe(
      'The file was moved or deleted.',
    );
  });

  it('T-3658 · UX BS1: Open… remembers "Files on This Computer" after this browser was used', async () => {
    vi.mocked(chooseFileWithInput).mockResolvedValue(null);
    const { shell, editor, settings, placeRequests } = setup();
    await shell.start(editor);
    settings.set(placeSideKey, 'browser');
    await shell.openFromPicker();
    expect(placeRequests[0]).toMatchObject({ side: 'browser' });
    expect(chooseFileWithInput).toHaveBeenCalledTimes(1);
    await shell.openFromPicker();
    expect(placeRequests[1]).toMatchObject({ side: 'computer' });
  });

  it('T-0948 · UX BS3: renames a document, also the open one and its recent entry', async () => {
    const db = memoryDb();
    await db.putDocument(browserDocument('b1', 'Merge Sort'));
    await db.putDocument(browserDocument('b2', 'Quick Sort'));
    const { shell, editor, placeAnswers, titles } = setup({ db });
    await shell.start(editor);
    placeAnswers.push({ kind: 'open', key: 'b1' });
    await shell.openFromPicker();
    editor.prompts.push('Bubble Sort');
    await shell.places.rename('b1');
    expect((await db.document('b1'))?.name).toBe('Bubble Sort');
    expect(editor.opened.at(-1)?.store.name).toBe('Bubble Sort');
    expect(titles.at(-1)).toBe('Bubble Sort – AriadneNSD');
    expect(editor.commands.specs.get('file.recent.1')?.title).toBe('Bubble Sort (Browser)');
    editor.prompts.push('quick sort');
    await shell.places.rename('b1');
    expect(editor.notices.at(-1)).toBe('“Quick Sort” already exists in this browser.');
    expect(editor.levels.at(-1)).toBe('warn');
    editor.prompts.push(null);
    await shell.places.rename('b2');
    expect((await db.document('b2'))?.name).toBe('Quick Sort');
    const names = (await db.documents()).map((item) => item.name).sort();
    const notices = editor.notices.length;
    await shell.places.rename('missing');
    expect((await db.documents()).map((item) => item.name).sort()).toEqual(names);
    expect(editor.notices.length).toBe(notices);
  });

  it('T-0949 · UX BS3: deletes after asking; the open document stays as a new unsaved one', async () => {
    const db = memoryDb();
    await db.putDocument(browserDocument('b1', 'Merge Sort'));
    await db.putDocument(browserDocument('b2', 'Quick Sort'));
    await db.putBackup({ key: 'b2', name: 'Quick Sort', snapshot: '{}', savedAt: 1 });
    const { shell, editor, placeAnswers } = setup({ db });
    await shell.start(editor);
    placeAnswers.push({ kind: 'open', key: 'b1' });
    await shell.openFromPicker();
    await shell.places.remove('b2');
    expect(await db.document('b2')).toBeUndefined();
    expect(await db.backup('b2')).toBeUndefined();
    await shell.places.remove('b1');
    expect(await db.documents()).toEqual([]);
    const reopened = editor.opened.at(-1);
    expect(reopened?.restored).toBe('{"snapshot":true}');
    expect(reopened?.store.kind).toBe('new');
    expect(reopened?.store.name).toBe('Merge Sort.ns.svg');
    expect(editor.status().dirty).toBe(true);
    expect(editor.notices.at(-1)).toContain('“Merge Sort” was deleted from this browser.');
    expect(editor.levels.at(-1)).toBe('info');
    expect(editor.commands.specs.has('file.recent.empty')).toBe(true);
  });

  it('T-0950 · UX BS3: a delete that is not confirmed keeps the document', async () => {
    const db = memoryDb();
    await db.putDocument(browserDocument('b1', 'Merge Sort'));
    const { shell, editor } = setup({ db, confirm: false });
    await shell.start(editor);
    await shell.places.remove('b1');
    await shell.places.remove('missing');
    expect(await db.documents()).toHaveLength(1);
  });

  it('T-3740 · UX BC1: Clear Recent Files empties the list and keeps files, documents and backups', async () => {
    const db = memoryDb();
    await db.putDocument(browserDocument('b1', 'Merge Sort'));
    const { shell, editor, placeAnswers } = setup({ db, confirm: false });
    await shell.start(editor);
    const clear = () => editor.commands.specs.get('file.clearRecent');
    expect(clear()?.when({})).toBe('No recent files');
    placeAnswers.push({ kind: 'open', key: 'b1' });
    await shell.openFromPicker();
    await db.putBackup({ key: 'x', name: 'X', snapshot: '{}', savedAt: 1 });
    expect(clear()?.when({})).toBe(true);
    await clear()?.run({}, undefined);
    expect(await db.recentFiles()).toEqual([]);
    expect(editor.commands.specs.has('file.recent.1')).toBe(false);
    expect(editor.commands.specs.has('file.recent.empty')).toBe(true);
    expect(await db.documents()).toHaveLength(1);
    expect(await db.backups()).toHaveLength(1);
    expect(editor.notices.at(-1)).toBe('The list of recent files is empty now.');
  });

  it('T-3741 · UX BC1: Clear Data offers everything, the documents not ticked, and cancel removes nothing', async () => {
    const db = memoryDb();
    await db.putDocument(browserDocument('b1', 'Merge Sort'));
    const { shell, editor, settings, clock } = setup({ db });
    await shell.start(editor);
    settings.set('web.placeSide', 'browser');
    editor.edit();
    await editor.commands.specs.get('file.clearData')?.run({}, undefined);
    expect(editor.selected[0]?.map(({ id, detail, isChecked }) => [id, detail, isChecked])).toEqual(
      [
        ['recent', '0', true],
        ['backups', '1', true],
        ['settings', undefined, true],
        ['documents', '1', false],
      ],
    );
    clock.advance(1000);
    expect(await db.backups()).toHaveLength(1);
    expect(await db.documents()).toHaveLength(1);
    expect(settings.get('web.placeSide')).toBe('browser');
  });

  it('T-3742 · UX BC1: removes what is ticked; the open browser document stays as a new one and leaves no backup', async () => {
    const db = memoryDb();
    await db.putDocument(browserDocument('b1', 'Merge Sort'));
    await db.putDocument(browserDocument('b2', 'Quick Sort'));
    const { shell, editor, settings, placeAnswers, clock } = setup({ db });
    await shell.start(editor);
    placeAnswers.push({ kind: 'open', key: 'b1' });
    await shell.openFromPicker();
    editor.edit();
    editor.ticks.push(['recent', 'backups', 'settings', 'documents']);
    await editor.commands.specs.get('file.clearData')?.run({}, undefined);
    const last = editor.opened.at(-1);
    expect(last?.restored).toBe('{"snapshot":true}');
    expect(last?.store.kind).toBe('new');
    // Leaving the page writes nothing back, and auto save does not either.
    clock.advance(autosaveDelay * 2);
    shell.suspend();
    await settle();
    expect(await db.documents()).toEqual([]);
    expect(await db.recentFiles()).toEqual([]);
    expect(await db.backups()).toEqual([]);
    expect(settings.get(placeSideKey)).toBeUndefined();
    expect(editor.notices.at(-1)).toBe(
      'Removed from this browser: Recent files, Backups of work that is not saved, Preferences, Documents saved in this browser. The diagram on the screen is now a new document that is not saved.',
    );
    expect(editor.levels.at(-1)).toBe('info');
    // The next edit is kept again.
    editor.edit();
    clock.advance(1000);
    await settle();
    expect(await db.backups()).toHaveLength(1);
  });

  it('T-3743 · UX BC1: only the documents: their recent entries go, other recent files and backups stay', async () => {
    const db = memoryDb();
    await db.putDocument(browserDocument('b1', 'Merge Sort'));
    await db.touchRecent({ key: 'b1', name: 'Merge Sort', usedAt: 1, source: { kind: 'browser' } });
    await db.touchRecent({
      key: 'f1',
      name: 'a.ns.svg',
      usedAt: 2,
      source: { kind: 'copy', text: savedFile },
    });
    const { shell, editor } = setup({ db });
    await shell.start(editor);
    await db.putBackup({ key: 'f1', name: 'a.ns.svg', snapshot: '{}', savedAt: 1 });
    editor.ticks.push(['documents']);
    await editor.commands.specs.get('file.clearData')?.run({}, undefined);
    expect(await db.documents()).toEqual([]);
    expect((await db.recentFiles()).map((entry) => entry.key)).toEqual(['f1']);
    expect(await db.backups()).toHaveLength(1);
    expect(editor.notices.at(-1)).toBe(
      'Removed from this browser: Documents saved in this browser.',
    );
  });

  it('T-3744 · UX BC1: says what could not be removed, and the documents can still be saved', async () => {
    const base = memoryDb();
    const db: BrowserDb = { ...base, clear: () => Promise.resolve(false) };
    await db.putDocument(browserDocument('b1', 'Merge Sort'));
    const { shell, editor, placeAnswers } = setup({ db });
    await shell.start(editor);
    placeAnswers.push({ kind: 'open', key: 'b1' });
    await shell.openFromPicker();
    editor.ticks.push(['settings', 'documents']);
    await editor.commands.specs.get('file.clearData')?.run({}, undefined);
    expect(editor.notices.at(-1)).toBe(
      'Removed from this browser: Preferences. Could not remove: Documents saved in this browser. Clear this site’s data in the browser’s settings.',
    );
    expect(editor.levels.at(-1)).toBe('warn');
    editor.edit();
    expect(await editor.save()).toMatchObject({ ok: true });
    await editor.commands.specs.get('file.clearRecent')?.run({}, undefined);
    expect(editor.notices.at(-1)).toContain('Could not remove: Recent files.');
  });

  it('T-0951 · UX BS3: exports one document to a file of its name', async () => {
    const db = memoryDb();
    await db.putDocument(browserDocument('b1', 'Merge Sort'));
    const { shell, editor } = setup({ db });
    await shell.start(editor);
    await shell.places.exportDocument('b1');
    expect(vi.mocked(download)).toHaveBeenCalledWith(
      'Merge Sort.ns.svg',
      savedFile,
      'image/svg+xml',
    );
    expect(editor.notices.at(-1)).toBe('Exported “Merge Sort.ns.svg”.');
    expect(editor.levels.at(-1)).toBe('info');
    vi.mocked(download).mockImplementation(() => {
      throw new Error('blocked');
    });
    await shell.places.exportDocument('b1');
    expect(editor.notices.at(-1)).toBe('Could not export “Merge Sort”.');
    expect(editor.levels.at(-1)).toBe('warn');
    const downloads = vi.mocked(download).mock.calls.length;
    const notices = editor.notices.length;
    await shell.places.exportDocument('missing');
    expect(vi.mocked(download).mock.calls.length).toBe(downloads);
    expect(editor.notices.length).toBe(notices);
  });

  it('T-0952 · UX BS4: exports all to one zip and imports it back with numbered names', async () => {
    const db = memoryDb();
    await db.putDocument(browserDocument('b1', 'Merge Sort'));
    await db.putDocument(browserDocument('b2', 'Quick Sort'));
    const { shell, editor } = setup({ db });
    await shell.start(editor);
    expect((await shell.places.documents()).map((item) => item.name)).toEqual([
      'Merge Sort',
      'Quick Sort',
    ]);
    await shell.places.exportAll();
    const [name, blob, type] = vi.mocked(download).mock.calls[0] ?? [];
    expect(name).toBe('AriadneNSD-1970-01-01.zip');
    expect(type).toBe('application/zip');
    const bytes = new Uint8Array(await (blob as Blob).arrayBuffer());
    expect(Object.keys(unzipSync(bytes)).sort()).toEqual([
      'Merge Sort.ns.svg',
      'Quick Sort.ns.svg',
    ]);
    expect(editor.notices.at(-1)).toBe('Exported 2 documents to “AriadneNSD-1970-01-01.zip”.');
    expect(editor.levels.at(-1)).toBe('info');
    vi.mocked(chooseFilesWithInput).mockResolvedValue([
      new File([bytes], 'backup.zip'),
      new File(['<svg xmlns="http://www.w3.org/2000/svg"/>'], 'plain.svg'),
      new File([savedFile], 'Heap Sort.ns.svg'),
    ]);
    await shell.places.importFiles();
    expect((await db.documents()).map((item) => item.name).sort()).toEqual([
      'Heap Sort',
      'Merge Sort',
      'Merge Sort (2)',
      'Quick Sort',
      'Quick Sort (2)',
    ]);
    expect(editor.notices.at(-1)).toBe(
      'Imported 3 documents into this browser. Not imported, as they cannot be edited: plain.svg',
    );
    expect(editor.levels.at(-1)).toBe('warn');
  });

  it('T-0953 · UX BS4: nothing to export or import does nothing; a file that cannot be read is told', async () => {
    const { db, control } = countingDb();
    const { shell, editor } = setup({ db });
    await shell.start(editor);
    await shell.places.exportAll();
    expect(vi.mocked(download)).not.toHaveBeenCalled();
    vi.mocked(chooseFilesWithInput).mockResolvedValue([]);
    const notices = editor.notices.length;
    await shell.places.importFiles();
    expect(await db.documents()).toEqual([]);
    expect(editor.notices.length).toBe(notices);
    const broken = new File(['x'], 'broken.zip');
    vi.spyOn(broken, 'arrayBuffer').mockRejectedValue(new Error('gone'));
    vi.mocked(chooseFilesWithInput).mockResolvedValue([broken]);
    await shell.places.importFiles();
    expect(editor.notices.at(-1)).toBe('Could not read “broken.zip”.');
    expect(editor.levels.at(-1)).toBe('warn');
    control.result = 'full';
    vi.mocked(chooseFilesWithInput).mockResolvedValue([new File([savedFile], 'a.ns.svg')]);
    await shell.places.importFiles();
    expect(editor.notices.at(-1)).toBe(
      'The browser’s storage is full, so it could not be saved. Save it to a file instead.',
    );
    expect(editor.levels.at(-1)).toBe('warn');
    control.result = 'ok';
    await db.putDocument(browserDocument('b1', 'A'));
    vi.mocked(download).mockImplementation(() => {
      throw new Error('blocked');
    });
    await shell.places.exportAll();
    expect(editor.notices.at(-1)).toBe('Could not export “AriadneNSD-1970-01-01.zip”.');
    expect(editor.levels.at(-1)).toBe('warn');
  });

  it('T-0954 · UX US1: "Save in Browser" saves the new document without the modal, then opens the other', async () => {
    const db = memoryDb();
    await db.putDocument(browserDocument('b1', 'Untitled'));
    const { shell, editor, placeRequests } = setup({ db });
    await shell.start(editor);
    editor.edit();
    editor.choices.push('second');
    await shell.newDocument();
    expect(placeRequests).toEqual([]);
    expect((await db.documents()).map((item) => item.name).sort()).toEqual([
      'Untitled',
      'Untitled (2)',
    ]);
    expect(editor.notices.at(-1)).toBe('Saved “Untitled (2)” in this browser.');
    expect(editor.levels.at(-1)).toBe('info');
    expect(editor.status().name).toBe('Untitled.ns.svg');
  });

  it('T-0955 · UX US1: "Save in Browser" that fails keeps the new document', async () => {
    const { db, control } = countingDb();
    control.result = 'full';
    const { shell, editor } = setup({ db });
    await shell.start(editor);
    editor.edit();
    const before = editor.opened.length;
    editor.choices.push('second');
    await shell.newDocument();
    expect(editor.opened.length).toBe(before);
  });

  it('T-0956 · R-WEB-03: the backup of a browser document is restored as that browser document', async () => {
    const db = memoryDb();
    await db.putDocument(browserDocument('b1', 'Merge Sort'));
    await db.putBackup({
      key: 'b1',
      name: 'Merge Sort',
      snapshot: snapshotNamed('edited'),
      savedAt: 5,
    });
    const { shell, editor } = setup({ db, confirm: true });
    await shell.start(editor);
    expect(editor.opened.at(-1)?.restored).toBe(snapshotNamed('edited'));
    expect(editor.opened.at(-1)?.store.kind).toBe('browser');
  });

  it('T-0957 · R-WEB-09: a browser document open in another tab is view only here', async () => {
    const connect = hub();
    const db = memoryDb();
    await db.putDocument(browserDocument('b1', 'Merge Sort'));
    const first = setup({ db, channel: connect(), tabId: 'one' });
    await first.shell.start(first.editor);
    first.placeAnswers.push({ kind: 'open', key: 'b1' });
    await first.shell.openFromPicker();
    const second = setup({ db, channel: connect(), tabId: 'two' });
    await second.shell.start(second.editor);
    second.placeAnswers.push({ kind: 'open', key: 'b1' });
    await second.shell.openFromPicker();
    expect(second.editor.opened.at(-1)?.readOnly).toBe(true);
  });
});

describe('web shell: "Save in Browser" and its notice, once (UX US1)', () => {
  async function edited() {
    const context = setup();
    await context.shell.start(context.editor);
    context.editor.edit();
    context.editor.choices.push('second');
    return context;
  }
  const saved = 'Saved “Untitled” in this browser.';

  it('T-3649 · UX US1: "Save in Browser" that fails before asking where does not send the next save there', async () => {
    const { shell, editor, db, placeRequests } = await edited();
    const save = editor.save.bind(editor);
    editor.save = () => Promise.resolve({ ok: false, reason: 'failed' });
    await shell.newDocument();
    expect(editor.asked).toHaveLength(1);
    editor.save = save;
    await editor.save();
    expect(placeRequests).toHaveLength(1);
    expect(await db.documents()).toEqual([]);
  });

  it('T-3650 · UX US1 · UX BS1: after "Save in Browser", the next new document is asked where to save', async () => {
    const { shell, editor, db, placeRequests, placeAnswers } = await edited();
    await shell.newDocument();
    expect(await db.documents()).toHaveLength(1);
    expect(placeRequests).toEqual([]);
    editor.edit();
    placeAnswers.push(null);
    expect(await editor.save()).toMatchObject({ ok: false, reason: 'cancelled' });
    expect(placeRequests).toHaveLength(1);
    expect(await db.documents()).toHaveLength(1);
  });

  it('T-3651 · UX US1: "Saved in this browser" shows once, not again at the next document', async () => {
    const { shell, editor } = await edited();
    await shell.newDocument();
    await shell.openDocument(newDoc, 'Quicksort.ns.svg');
    await shell.newDocument();
    expect(editor.notices.filter((notice) => notice === saved)).toHaveLength(1);
  });

  it('T-3652 · UX US1 · UX US2: "Saved in this browser" is told when "Restore them?" goes unanswered, and only then', async () => {
    const { shell, editor, db } = await edited();
    await shell.openFile(new File([savedFile], 'a.ns.svg'));
    await settle();
    await shell.newDocument();
    const key = (await db.recentFiles()).find((entry) => entry.name === 'a.ns.svg')?.key ?? '';
    await db.putBackup({ key, name: 'a.ns.svg', snapshot: snapshotNamed('a'), savedAt: 5 });
    editor.edit();
    editor.choices.push('second');
    // No answer: Esc, or another question in its place.
    editor.confirm = () => Promise.resolve(null as unknown as boolean);
    editor.notices.length = 0;
    editor.levels.length = 0;
    await shell.openFile(new File([savedFile], 'a.ns.svg'));
    expect(editor.notices).toEqual(['Saved “Untitled (2)” in this browser.']);
    expect(editor.levels).toEqual(['info']);
    await shell.openDocument(newDoc, 'Quicksort.ns.svg');
    expect(editor.notices).toHaveLength(1);
    // Without a notice waiting, an unanswered question says nothing.
    await shell.openFile(new File([savedFile], 'a.ns.svg'));
    expect(editor.status().name).toBe('Quicksort.ns.svg');
    expect(editor.notices).toHaveLength(1);
  });
});

describe('web shell: documents pasted as text (R-WEB-11)', () => {
  const model = serializeModelJson(newDoc);
  const envelope = JSON.stringify({ name: 'Pasted.ns.svg', model: JSON.parse(model) as unknown });

  it('T-1396 · R-WEB-11 · UX JP1: tells the editor which pasted texts are documents', () => {
    const { shell } = setup();
    expect(shell.pastedDocument.isDocument(model)).toBe(true);
    expect(shell.pastedDocument.isDocument('x = 0\ny = 1')).toBe(false);
  });

  it('T-1397 · R-WEB-11 · UX JP2: opens the model JSON as an untitled new document, editable and clean, and the envelope by its name', async () => {
    const { shell, editor } = setup();
    await shell.start(editor);
    await shell.pastedDocument.open(model);
    expect(editor.opened.at(-1)).toMatchObject({ text: null });
    expect(editor.opened.at(-1)?.readOnly).toBeUndefined();
    expect(editor.opened.at(-1)?.doc?.content).toEqual(newDoc.content);
    expect(editor.status()).toMatchObject({
      name: 'Untitled.ns.svg',
      readOnly: false,
      dirty: false,
    });
    expect(shell.isViewing()).toBe(false);
    await shell.pastedDocument.open(envelope);
    expect(editor.status().name).toBe('Pasted.ns.svg');
  });

  it('T-1398 · R-WEB-11 · UX JP2: a pasted share link opens as an editable new document; an edited new document is asked about first', async () => {
    const { shell, editor } = setup();
    await shell.start(editor);
    editor.edit();
    editor.choices.push('cancel');
    const fragment = await writeShareLink(model, 'Linked.ns.svg', browserDeflate());
    const opened = editor.opened.length;
    await shell.pastedDocument.open(`https://ariadnensd.com/#${fragment}`);
    expect(editor.asked).toHaveLength(1);
    expect(editor.opened.length).toBe(opened);
    editor.choices.push('other');
    await shell.pastedDocument.open(`https://ariadnensd.com/#${fragment}`);
    expect(editor.status()).toMatchObject({ name: 'Linked.ns.svg', readOnly: false });
    expect(shell.isViewing()).toBe(false);
  });

  it('T-1399 · R-WEB-11 · UX JP2 · UX LG6: a pasted model that does not pass the file checks shows the reason to copy for the AI', async () => {
    const { shell, editor, copied } = setup();
    await shell.start(editor);
    const opened = editor.opened.length;
    await shell.pastedDocument.open('{"format":"ariadne-nsd","version":1}');
    expect(editor.opened.length).toBe(opened);
    expect(editor.confirmed.at(-1)).toMatchObject({
      confirm: 'Copy Reason',
      cancel: 'Close',
      title: 'AriadneNSD',
    });
    expect(editor.confirmed.at(-1)?.message).toMatch(
      /^This model JSON is damaged and cannot be opened\.\nReason: settings: is not an object\nIf an AI wrote this text, copy the reason and paste it to that AI: it can fix the JSON\.$/,
    );
    expect(copied.at(-1)).toMatch(
      /^AriadneNSD could not open the pasted text \(damaged\): settings: /,
    );
    expect(editor.notices.at(-1)).toBe(
      'Copied the reason. Paste it to the AI that wrote the text.',
    );
    await shell.pastedDocument.open(
      JSON.stringify({ ...(JSON.parse(model) as object), version: 99 }),
    );
    expect(editor.confirmed.at(-1)?.message).toMatch(/^This document was made by a newer version/);
  });

  it('T-1400 · R-WEB-11 · UX JP3: File › Open from Pasted JSON… asks in a box of several lines and opens what was pasted', async () => {
    const { shell, editor } = setup();
    await shell.start(editor);
    const spec = editor.commands.specs.get(shellCommandIds.openPasted);
    expect(spec).toMatchObject({
      title: 'Open from Pasted JSON…',
      menu: { menu: 'file', group: 1, order: 3 },
      edits: false,
    });
    editor.prompts.push(envelope);
    await spec?.run(undefined);
    expect(editor.prompted.at(-1)).toEqual({
      message: 'Paste the model JSON or the share link an AI gave you.',
      value: '',
      options: { title: 'Open from Pasted JSON', confirm: 'Open', isMultiline: true },
    });
    expect(editor.status().name).toBe('Pasted.ns.svg');
    // Cancelled or empty: nothing happens.
    const opened = editor.opened.length;
    editor.prompts.push(null, '  ');
    await spec?.run(undefined);
    await spec?.run(undefined);
    expect(editor.opened.length).toBe(opened);
    expect(editor.confirmed).toHaveLength(0);
  });

  it('T-1401 · R-WEB-11 · UX JP3: text that is not a document says why, with the brackets of JSON that does not read', async () => {
    const { shell, editor } = setup();
    await shell.start(editor);
    const spec = editor.commands.specs.get(shellCommandIds.openPasted);
    editor.prompts.push(model.trim().slice(0, -1));
    await spec?.run(undefined);
    expect(editor.confirmed.at(-1)?.message).toMatch(
      /^This text is not an AriadneNSD document \(model JSON or share link\)\.\nReason: the JSON does not read: .*; it has \d+ "\{" but \d+ "\}"\n/,
    );
  });
});

describe('web shell: Structorizer files (R-EXP-05)', () => {
  // A small file of our own: one instruction with a comment, a color and the disabled state.
  const nsd = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<root xmlns:nsd="https://structorizer.fisch.lu" version="3.32-35" text="&#34;sort&#34;" comment="" color="ffffff" type="program" style="nice">',
    '\t<children>',
    '\t\t<instruction text="&#34;a &lt;- 1&#34;" comment="&#34;note&#34;" color="ffff80" rotated="0" disabled="1"></instruction>',
    '\t</children>',
    '</root>',
  ].join('\n');

  it('T-2710 · R-EXP-05: opening a .nsd file imports it as a new unsaved document and tells what was left out', async () => {
    const { shell, editor, db } = setup();
    await shell.start(editor);
    await shell.openFile(new File([nsd], '과제.nsd'));
    const opened = editor.opened.at(-1);
    expect(opened?.doc?.content.diagrams).toHaveLength(1);
    expect(opened?.doc?.content.diagrams[0]?.body.blocks[0]?.comment).toBe('note');
    expect(opened?.text).toBeNull();
    expect(opened?.store.name).toBe('과제.ns.svg');
    expect(opened?.store.canWriteInPlace).toBe(false);
    expect(editor.status().name).toBe('과제.ns.svg');
    expect(editor.notices.at(-1)).toBe(
      'Imported “과제.nsd”. Not imported: colors, the disabled state of 1 element.',
    );
    expect(editor.levels.at(-1)).toBe('warn');
    // It is a copy in the recent files, and opening that entry imports it again.
    expect((await db.recentFiles()).map((entry) => entry.name)).toEqual(['과제.nsd']);
    await editor.commands.specs.get('file.recent.1')?.run({}, undefined);
    expect(editor.opened.at(-1)?.store.name).toBe('과제.ns.svg');
  });

  it('T-2711 · R-EXP-05: a dropped .nsd file imports the same way, in the screen language', async () => {
    const { shell, editor } = setup();
    await shell.start(editor);
    shell.setLocale('ko');
    shell.openDropped(dropOf([{ file: new File([nsd.replace('ffff80', 'ffffff')], 'task.nsd') }]));
    await settle();
    expect(editor.status().name).toBe('task.ns.svg');
    expect(editor.notices.at(-1)).toBe(
      '“task.nsd”를 가져왔습니다. 비활성 표시 1개는 가져오지 않았습니다.',
    );
  });

  it('T-2712 · R-EXP-05: a .nsd file that is not Structorizer leaves the open document as it is', async () => {
    const { shell, editor, logs } = setup();
    await shell.start(editor);
    const before = editor.opened.length;
    await shell.openFile(new File(['<svg xmlns="http://www.w3.org/2000/svg"/>'], '과제.nsd'));
    await shell.openFile(new File(['<root'], 'broken.nsd'));
    expect(editor.opened.length).toBe(before);
    expect(editor.notices.at(-2)).toBe('“과제.nsd” cannot be read as a Structorizer file.');
    expect(editor.levels.at(-2)).toBe('warn');
    expect(editor.notices.at(-1)).toBe('“broken.nsd” cannot be read as a Structorizer file.');
    expect(editor.levels.at(-1)).toBe('warn');
    expect(logs.at(-1)).toContain('Cannot import broken.nsd');
  });

  it('T-2713 · R-EXP-05: an edited new document is asked about before a .nsd file replaces it', async () => {
    const { shell, editor } = setup();
    await shell.start(editor);
    editor.edit();
    await shell.openFile(new File([nsd], 'a.nsd'));
    expect(editor.asked).toHaveLength(1);
    expect(editor.status().name).not.toBe('a.ns.svg');
  });

  it('T-2714 · R-EXP-05: the export command sits in the export submenu, named by what it exports', async () => {
    const { shell, editor } = setup();
    await shell.start(editor);
    const spec = editor.commands.specs.get(shellCommandIds.exportNsd);
    expect(spec?.menu).toMatchObject({ group: 3, order: 4, submenu: 'export' });
    const title = typeof spec?.title === 'function' ? spec.title() : spec?.title;
    expect(title).toBe('Structorizer (.nsd)…');
  });
});
