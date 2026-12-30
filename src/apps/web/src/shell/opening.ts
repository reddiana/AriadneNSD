// Opening (03-editor 6.1): checking a file before it replaces the open document, asking to save a
// new document first (UX US1), the tab lock and the backup to restore. Any shell needs this flow
// (common candidate). File › Open…'s modal, the open dialog and drops below it are the web's.

import type { Doc, OpenFailureReason } from '@ariadne-nsd/core';
import { createDoc, openSvgFile, parseModelJson } from '@ariadne-nsd/core';
import type * as NsdModule from '@ariadne-nsd/core/nsd';

import type { DocStatus, DocumentKind, PlaceSide, ReadOnlyReason } from '../editor-contract';
import { chooseFileWithInput } from '../files/file-fallback';
import { importedDocumentName, isStructorizerName } from '../files/file-name';
import { nsdImportNotice } from '../files/nsd-import';
import { droppedHandle, isFileHandle, pickFileToOpen } from '../files/file-system-access';
import type { StoreOrigin, WebDocumentStore } from '../files/web-document-store';
import type { RecentFile } from '../storage/recent-files';
import type { NoticeKey } from './notices';
import type { Places } from './places';
import type { Leave, NewStore, ShellContext } from './shell-context';
import type { TabLock } from './tab-lock';
import type { AutosaveOutcome, Debounce } from './timers';
import { autosaveDelay, createAutosave } from './timers';

export type OpeningDeps = {
  readonly lock: Pick<TabLock, 'claim'>;
  readonly backup: Debounce;
  readonly autosaveOnce: () => Promise<AutosaveOutcome>;
  readonly onStatus: (status: DocStatus) => void;
  readonly setReadOnlyReason: (reason: ReadOnlyReason | null) => void;
  readonly newStore: NewStore;
  readonly remember: (entry: RecentFile) => Promise<void>;
  /** File › Open…'s modal and its "Documents in This Browser" side (UX BS1). Web only. */
  readonly places: Pick<Places, 'ask'>;
  readonly placeSide: () => PlaceSide;
  readonly rememberSide: (side: PlaceSide) => void;
  readonly openBrowserDocument: (key: string, fallbackName: string) => Promise<void>;
};

export type Opening = {
  /**
   * Checks the text first, so a file that cannot be edited never replaces the open document.
   * `readAt`: `state.saves.now()` from before `fileText` was read from the document's own place.
   * A save of this page that writes the document after that is shown instead (BUG-45). Absent for
   * a text of its own, a file from `<input type="file">`.
   */
  readonly openText: (
    fileText: string,
    knownKey: string | null,
    name: string,
    origin: StoreOrigin,
    readAt?: number,
  ) => Promise<void>;
  /**
   * Waits for the saves of a document that is about to open (BUG-45). `false`: another one opened
   * meanwhile, which the user asked for later, so this one must not replace it.
   */
  readonly savesEnded: (key: string) => Promise<boolean>;
  /**
   * Shows the document of `next` in the editor, after leaving the current one. `false`: it does
   * not open, and the current one stays.
   */
  readonly switchTo: (
    next: WebDocumentStore,
    fileText: string | null,
    restored: string | undefined,
    leave: Leave,
    doc?: Doc,
    isView?: boolean,
    readAt?: number,
  ) => Promise<boolean>;
  /** UX US1: how to leave the current document, or `null` to stay. */
  readonly mayLeave: () => Promise<Leave | null>;
  /**
   * "Restore last time's changes?" in the editor's modal. `null` without an answer (Esc, another
   * modal in its place, or the page closed): the backup must stay (UX US2).
   */
  readonly askRestore: (name: string) => Promise<boolean | null>;
  readonly newDocument: () => Promise<void>;
  readonly openDocument: (doc: Doc, name: string) => Promise<void>;
  readonly openFromPicker: () => Promise<void>;
  readonly openFile: (file: File) => Promise<void>;
  readonly openDropped: (transfer: DataTransfer) => void;
};

export function createOpening(ctx: ShellContext, deps: OpeningDeps): Opening {
  const { options, state, text, notices, untitledName } = ctx;
  const { db } = options;
  const { lock, backup } = deps;

  /**
   * The key of a file: the open document's or its recent entry's, so its backup, its running save
   * and its tab lock match.
   */
  async function keyOf(origin: StoreOrigin, name: string): Promise<string> {
    const { store } = state;
    if (origin.kind === 'handle' && store.handle !== null) {
      if (await origin.handle.isSameEntry(store.handle)) {
        return store.key;
      }
    }
    for (const entry of state.recent) {
      if (origin.kind === 'handle' && entry.source.kind === 'handle') {
        if (await origin.handle.isSameEntry(entry.source.handle)) {
          return entry.key;
        }
      } else if (origin.kind === 'copy' && entry.source.kind === 'copy' && entry.name === name) {
        return entry.key;
      }
    }
    return options.newKey();
  }

  /**
   * A Structorizer file becomes a new document that was never saved (R-EXP-05): it has no handle,
   * so saving asks where, and the `.nsd` file is never written. The new document gets the screen
   * language and the header shape chosen last, like any new document. Not undoable: it is opening.
   */
  async function importNsd(fileText: string, name: string): Promise<boolean> {
    const settings = { locale: state.locale, headStyle: options.headStyle?.() ?? 'title' } as const;
    // Loaded when a Structorizer file is opened, so the reader stays out of the first download.
    // Offline before it was ever loaded, the file cannot be read: said like a failed read.
    let nsd: typeof NsdModule;
    try {
      nsd = await import('@ariadne-nsd/core/nsd');
    } catch (error) {
      options.log(`Loading the .nsd reader for ${name} failed: ${String(error)}`);
      notices.show('warning.readFailed', { name });
      return false;
    }
    const read = nsd.readNsd(fileText, settings);
    if (!read.ok) {
      options.log(`Cannot import ${name}: ${read.reason}`);
      notices.show('warning.nsdUnreadable', { name });
      return false;
    }
    const leave = await mayLeave();
    if (leave === null) {
      return false;
    }
    state.pendingNotice = {
      sentence: nsdImportNotice(text, name, read.losses),
      // What was left out is not on the screen: the user has to hear of it.
      kind: Object.values(read.losses).some((count) => count > 0) ? 'warning' : 'notice',
    };
    await switchTo(
      deps.newStore(options.newKey(), importedDocumentName(name, untitledName()), { kind: 'none' }),
      null,
      undefined,
      leave,
      { ...createDoc(settings), content: read.content },
    );
    return true;
  }

  async function openText(
    fileText: string,
    knownKey: string | null,
    name: string,
    origin: StoreOrigin,
    readAt?: number,
  ): Promise<void> {
    if (isStructorizerName(name)) {
      // A recent `.nsd` entry is a copy: opening it imports it again.
      const imported = await importNsd(fileText, name);
      if (imported) {
        await deps.remember({
          key: knownKey ?? (await keyOf({ kind: 'copy', text: fileText }, name)),
          name,
          usedAt: options.now(),
          source: { kind: 'copy', text: fileText },
        });
      }
      return;
    }
    const opened = openSvgFile(fileText);
    if (!opened.ok) {
      options.log(`Cannot open ${name}: ${opened.reason}: ${opened.detail}`);
      notices.show(openFailureMessage(opened.reason), { name });
      return;
    }
    let key = knownKey ?? (await keyOf(origin, name));
    // Its save may still be running: what it writes is what opens, with nothing to restore.
    if (readAt !== undefined && !(await savesEnded(key))) {
      return;
    }
    const writes = state.saves.now();
    const leave = await mayLeave();
    if (leave === null) {
      return;
    }
    if (knownKey === null && state.saves.now() !== writes) {
      // The new document may have been saved over this very file, which is then the open one.
      key = await keyOf(origin, name);
    }
    // No auto save of the open document while it opens again: "Discard" must find the file as it
    // was (BUG-45). It goes on if the document stays.
    const release = key === state.store.key ? state.autosave.hold() : () => undefined;
    try {
      await openKey(fileText, key, name, origin, leave, readAt);
    } finally {
      release();
    }
  }

  async function savesEnded(key: string): Promise<boolean> {
    const { store } = state;
    while (state.saves.isRunning(key)) {
      await state.saves.ended(key);
      if (state.store !== store) {
        return false;
      }
    }
    return true;
  }

  /** `openText`, once the document's key is known and none of its saves runs. */
  async function openKey(
    fileText: string,
    key: string,
    name: string,
    origin: StoreOrigin,
    leave: Leave,
    readAt: number | undefined,
  ): Promise<void> {
    // The file may be the open one: its last edits must be in the backup that is read now.
    backup.flush();
    const isEdited = editWatch(key);
    const saved = await db.backup(key);
    let restored: string | undefined;
    let leaving = leave;
    if (saved !== undefined) {
      const isRestoring = await askRestore(name);
      if (isRestoring === null) {
        // Not an answer, so nothing opens and the backup is asked about next time. What was done
        // before the question (saved in this browser) is still told.
        if (state.pendingNotice !== null) {
          notices.tell(state.pendingNotice.sentence, state.pendingNotice.kind);
          state.pendingNotice = null;
        }
        return;
      }
      if (isRestoring) {
        restored = saved.snapshot;
      } else {
        await db.deleteBackup(key);
        if (key === state.store.key) {
          // The discarded edits are the ones on the screen: not kept, and not said to be.
          leaving = 'discard';
        }
      }
    }
    if (leaving === 'keep' && isEdited()) {
      state.pendingNotice = null;
      return;
    }
    const next = deps.newStore(key, name, origin);
    if (!(await switchTo(next, fileText, restored, leaving, undefined, false, readAt))) {
      return;
    }
    await deps.remember({
      key,
      name,
      usedAt: options.now(),
      source:
        origin.kind === 'handle'
          ? origin
          : origin.kind === 'browser'
            ? { kind: 'browser' }
            : { kind: 'copy', text: savedText(key, readAt) ?? fileText },
    });
  }

  /**
   * Tells whether the open document, when it is the one of `key` that opens again, was edited since
   * this call: then what is on the screen is the newest, and it stays (BUG-45).
   */
  function editWatch(key: string): () => boolean {
    const { store } = state;
    const revision = state.editor?.status().revision;
    return () =>
      key === store.key && state.store === store && state.editor?.status().revision !== revision;
  }

  /** What a save of this page wrote to the document after its text was read, or `undefined`. */
  function savedText(key: string, readAt: number | undefined): string | undefined {
    return readAt === undefined ? undefined : state.saves.writtenSince(key, readAt);
  }

  async function switchTo(
    next: WebDocumentStore,
    fileText: string | null,
    restored: string | undefined,
    leave: Leave,
    doc?: Doc,
    isView = false,
    readAt?: number,
  ): Promise<boolean> {
    const { editor } = state;
    if (editor === null) {
      return false;
    }
    if (restored !== undefined) {
      // The one thing not checked yet. A backup that cannot be read changes nothing: otherwise the
      // shell would go on with `next` while the editor keeps the current document (BUG-27).
      const read = parseModelJson(restored, { locale: state.locale });
      if (!read.ok) {
        options.log(`Cannot restore ${next.name}: ${read.reason}: ${read.detail}`);
        state.pendingNotice = null;
        notices.show(openFailureMessage(read.reason), { name: next.name });
        return false;
      }
    }
    // The current document stays on the screen, and in `state.store`, while the other tabs are
    // asked. From here to `editor.open` nothing waits: the store and the editor change together,
    // so a backup or a save never pairs one document with the other's place (BUG-27).
    const isEdited = editWatch(next.key);
    const isOwner = await lock.claim(next.key);
    // A save may have begun while the user or the other tabs were asked.
    if (readAt !== undefined && state.saves.isRunning(next.key) && !(await savesEnded(next.key))) {
      return false;
    }
    if (leave === 'keep' && isEdited()) {
      state.pendingNotice = null;
      return false;
    }
    const leaving = leaveCurrent(leave);
    state.store = next;
    // A share link's document has a key of its own, so no other tab holds it.
    const readOnlyReason = isView ? 'view' : isOwner ? null : 'otherTab';
    deps.setReadOnlyReason(readOnlyReason);
    state.autosave.dispose();
    state.autosave = createAutosave(deps.autosaveOnce, autosaveDelay, options.clock);
    state.lastRevision = -1;
    editor.open({
      store: next,
      text: savedText(next.key, readAt) ?? fileText,
      ...(readOnlyReason === null ? {} : { readOnly: true, readOnlyReason }),
      ...(restored === undefined ? {} : { restored }),
      ...(doc === undefined ? {} : { doc }),
    });
    // Told after `open`, which takes the notices away. Each warning has its own toast (BUG-49);
    // the last one told is on top and in the status bar.
    if (state.pendingNotice !== null) {
      notices.tell(state.pendingNotice.sentence, state.pendingNotice.kind);
    }
    if (leaving !== null) {
      notices.tell(leaving, 'warning');
    }
    if (!isOwner) {
      notices.show('warning.otherTab');
    }
    state.pendingNotice = null;
    deps.onStatus(editor.status());
    return true;
  }

  /**
   * Before another document replaces this one: keeps its edits in the backup, unless the user
   * chose to discard them. Returns what to tell the user when they were not saved to the file,
   * or `null`.
   */
  function leaveCurrent(leave: Leave): string | null {
    if (state.editor === null) {
      return null;
    }
    const status = state.editor.status();
    if (leave === 'discard') {
      backup.cancel();
      void db.deleteBackup(state.store.key);
    } else {
      backup.flush();
    }
    return status.dirty && !status.readOnly && leave === 'keep'
      ? text('warning.notSavedToFile', { name: status.name })
      : null;
  }

  /**
   * UX US1: before another document replaces a new document that was never saved and has
   * changes, asks to save it first, since its local backup could not be opened again.
   * Resolves how to leave it, or `null` to stay (cancelled, or the save did not finish).
   * A document opened from a file is left without asking: opening the file restores it.
   */
  async function mayLeave(): Promise<Leave | null> {
    const { editor } = state;
    if (editor === null || !losesEditsWhenLeft(state.store.kind)) {
      return 'keep';
    }
    const status = editor.status();
    if (!status.dirty || status.readOnly) {
      return 'keep';
    }
    const answer = await editor.choose(text('notice.saveNewFirst', { name: status.name }), {
      confirm: text('choice.save'),
      other: text('choice.discardAndOpen'),
      second: text('choice.saveInBrowser'),
    });
    switch (answer) {
      case 'cancel':
        return null;
      case 'other':
        return 'discard';
      case 'confirm':
        return (await editor.save()).ok ? 'keep' : null;
      case 'second': {
        state.isNextSaveToBrowser = true;
        const saved = await editor.save();
        state.isNextSaveToBrowser = false;
        if (!saved.ok) {
          return null;
        }
        state.pendingNotice = {
          sentence: text('notice.savedInBrowser', { name: saved.name }),
          kind: 'notice',
        };
        return 'keep';
      }
    }
  }

  async function askRestore(name: string): Promise<boolean | null> {
    if (state.editor === null) {
      return null;
    }
    return state.editor.confirm(text('notice.restore', { name }), {
      confirm: text('choice.restore'),
      cancel: text('choice.discard'),
    });
  }

  async function newDocument(): Promise<void> {
    const leave = await mayLeave();
    if (leave === null) {
      return;
    }
    await switchTo(
      deps.newStore(options.newKey(), ctx.untitledName(), { kind: 'none' }),
      null,
      undefined,
      leave,
    );
  }

  async function openDocument(doc: Doc, name: string): Promise<void> {
    const leave = await mayLeave();
    if (leave === null) {
      return;
    }
    await switchTo(
      deps.newStore(options.newKey(), name, { kind: 'none' }),
      null,
      undefined,
      leave,
      doc,
    );
  }

  /** File › Open… (UX BS1): asks where first, then a file or a document in this browser. */
  async function openFromPicker(): Promise<void> {
    const answer = await deps.places.ask({
      mode: 'open',
      side: deps.placeSide(),
      name: '',
      currentKey: state.store.kind === 'browser' ? state.store.key : null,
      isDownload: false,
    });
    if (answer === null || answer.kind === 'save') {
      return;
    }
    if (answer.kind === 'open') {
      deps.rememberSide('browser');
      const entry = (await db.documents()).find((document) => document.key === answer.key);
      await deps.openBrowserDocument(answer.key, entry?.name ?? '');
      return;
    }
    deps.rememberSide('computer');
    await openFromComputer();
  }

  /** The operating system's open dialog (06-web 1), behind "Files on This Computer". */
  async function openFromComputer(): Promise<void> {
    if (options.canWriteInPlace) {
      const handle = await pickFileToOpen();
      if (handle !== null) {
        await openHandle(handle);
      }
      return;
    }
    const file = await chooseFileWithInput();
    if (file !== null) {
      await openFile(file);
    }
  }

  async function openHandle(handle: FileSystemFileHandle): Promise<void> {
    const readAt = state.saves.now();
    let fileText: string;
    try {
      fileText = await (await handle.getFile()).text();
    } catch (error) {
      options.log(`Reading ${handle.name} failed: ${String(error)}`);
      notices.show('warning.readFailed', { name: handle.name });
      return;
    }
    await openText(fileText, null, handle.name, { kind: 'handle', handle }, readAt);
  }

  async function openFile(file: File): Promise<void> {
    let fileText: string;
    try {
      fileText = await file.text();
    } catch (error) {
      options.log(`Reading ${file.name} failed: ${String(error)}`);
      notices.show('warning.readFailed', { name: file.name });
      return;
    }
    await openText(fileText, null, file.name, { kind: 'copy', text: fileText });
  }

  function openDropped(transfer: DataTransfer): void {
    const items = [...transfer.items].filter((item) => item.kind === 'file');
    if (items.length !== 1) {
      if (items.length > 1) {
        notices.show('reason.dropOne');
      }
      return;
    }
    const [item] = items;
    if (item === undefined) {
      return;
    }
    // Both must be read now: the transfer is emptied when the drop event ends.
    const handlePromise = options.canWriteInPlace ? droppedHandle(item) : null;
    const file = item.getAsFile();
    void (async () => {
      const handle = handlePromise === null ? null : await handlePromise;
      if (handle !== null && isFileHandle(handle)) {
        await openHandle(handle);
      } else if (file !== null) {
        await openFile(file);
      }
    })();
  }

  return {
    openText,
    savesEnded,
    switchTo,
    mayLeave,
    askRestore,
    newDocument,
    openDocument,
    openFromPicker,
    openFile,
    openDropped,
  };
}

/**
 * Whether opening another document could lose the edits of a document of this kind: a new one's
 * local backup could not be opened again (11-documents-and-files "문서의 종류와 생애").
 */
function losesEditsWhenLeft(kind: DocumentKind): boolean {
  switch (kind) {
    case 'new':
      return true;
    case 'file':
    case 'browser':
      return false;
  }
}

function openFailureMessage(reason: OpenFailureReason): NoticeKey {
  switch (reason) {
    case 'noModel':
      return 'warning.openNoModel';
    case 'prototype':
      return 'warning.openPrototype';
    case 'damaged':
      return 'warning.openDamaged';
    case 'newerVersion':
      return 'warning.openNewerVersion';
  }
}
