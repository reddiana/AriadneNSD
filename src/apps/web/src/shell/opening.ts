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
import type { ShellMessageKey } from './messages';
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
  /** Checks the text first, so a file that cannot be edited never replaces the open document. */
  readonly openText: (
    fileText: string,
    knownKey: string | null,
    name: string,
    origin: StoreOrigin,
  ) => Promise<void>;
  /** Shows the document of `next` in the editor, after leaving the current one. */
  readonly switchTo: (
    next: WebDocumentStore,
    fileText: string | null,
    restored: string | undefined,
    leave: Leave,
    doc?: Doc,
    isView?: boolean,
  ) => Promise<void>;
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

  /** The key of a file: the same as its recent entry, so its backup and tab lock match. */
  async function keyOf(origin: StoreOrigin, name: string): Promise<string> {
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
      notices.show(text('notice.readFailed', { name }), 'warn');
      return false;
    }
    const read = nsd.readNsd(fileText, settings);
    if (!read.ok) {
      options.log(`Cannot import ${name}: ${read.reason}`);
      notices.show(text('open.nsdUnreadable', { name }), 'warn');
      return false;
    }
    const leave = await mayLeave();
    if (leave === null) {
      return false;
    }
    state.pendingNotice = nsdImportNotice(text, name, read.losses);
    await switchTo(
      deps.newStore(options.newKey(), importedDocumentName(name, untitledName), { kind: 'none' }),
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
      notices.show(text(openFailureMessage(opened.reason), { name }), 'warn');
      return;
    }
    const leave = await mayLeave();
    if (leave === null) {
      return;
    }
    const key = knownKey ?? (await keyOf(origin, name));
    // The file may be the open one: its last edits must be in the backup that is read now.
    backup.flush();
    const saved = await db.backup(key);
    let restored: string | undefined;
    if (saved !== undefined) {
      const isRestoring = await askRestore(name);
      if (isRestoring === null) {
        // Not an answer, so nothing opens and the backup is asked about next time. What was done
        // before the question (saved in this browser) is still told.
        if (state.pendingNotice !== null) {
          notices.show(state.pendingNotice, 'info');
          state.pendingNotice = null;
        }
        return;
      }
      if (isRestoring) {
        restored = saved.snapshot;
      } else {
        await db.deleteBackup(key);
      }
    }
    await switchTo(deps.newStore(key, name, origin), fileText, restored, leave);
    await deps.remember({
      key,
      name,
      usedAt: options.now(),
      source:
        origin.kind === 'handle'
          ? origin
          : origin.kind === 'browser'
            ? { kind: 'browser' }
            : { kind: 'copy', text: fileText },
    });
  }

  async function switchTo(
    next: WebDocumentStore,
    fileText: string | null,
    restored: string | undefined,
    leave: Leave,
    doc?: Doc,
    isView = false,
  ): Promise<void> {
    const { editor } = state;
    if (editor === null) {
      return;
    }
    if (restored !== undefined) {
      // The one thing not checked yet. A backup that cannot be read changes nothing: otherwise the
      // shell would go on with `next` while the editor keeps the current document (BUG-27).
      const read = parseModelJson(restored, { locale: state.locale });
      if (!read.ok) {
        options.log(`Cannot restore ${next.name}: ${read.reason}: ${read.detail}`);
        state.pendingNotice = null;
        notices.show(text(openFailureMessage(read.reason), { name: next.name }), 'warn');
        return;
      }
    }
    // The current document stays on the screen, and in `state.store`, while the other tabs are
    // asked. From here to `editor.open` nothing waits: the store and the editor change together,
    // so a backup or a save never pairs one document with the other's place (BUG-27).
    const isOwner = await lock.claim(next.key);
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
      text: fileText,
      ...(readOnlyReason === null ? {} : { readOnly: true, readOnlyReason }),
      ...(restored === undefined ? {} : { restored }),
      ...(doc === undefined ? {} : { doc }),
    });
    // Told after `open`, which empties the status bar.
    if (!isOwner) {
      notices.show(text('notice.otherTab'), 'warn');
    } else if (leaving !== null) {
      notices.show(leaving, 'info');
    } else if (state.pendingNotice !== null) {
      notices.show(state.pendingNotice, 'info');
    }
    state.pendingNotice = null;
    deps.onStatus(editor.status());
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
      ? text('notice.notSavedToFile', { name: status.name })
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
        state.pendingNotice = text('notice.savedInBrowser', { name: saved.name });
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
      deps.newStore(options.newKey(), ctx.untitledName, { kind: 'none' }),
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
    let fileText: string;
    try {
      fileText = await (await handle.getFile()).text();
    } catch (error) {
      options.log(`Reading ${handle.name} failed: ${String(error)}`);
      notices.show(text('notice.readFailed', { name: handle.name }), 'warn');
      return;
    }
    await openText(fileText, null, handle.name, { kind: 'handle', handle });
  }

  async function openFile(file: File): Promise<void> {
    let fileText: string;
    try {
      fileText = await file.text();
    } catch (error) {
      options.log(`Reading ${file.name} failed: ${String(error)}`);
      notices.show(text('notice.readFailed', { name: file.name }), 'warn');
      return;
    }
    await openText(fileText, null, file.name, { kind: 'copy', text: fileText });
  }

  function openDropped(transfer: DataTransfer): void {
    const items = [...transfer.items].filter((item) => item.kind === 'file');
    if (items.length !== 1) {
      if (items.length > 1) {
        notices.show(text('notice.dropOne'), 'info');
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

function openFailureMessage(reason: OpenFailureReason): ShellMessageKey {
  switch (reason) {
    case 'noModel':
      return 'open.noModel';
    case 'prototype':
      return 'open.prototype';
    case 'damaged':
      return 'open.damaged';
    case 'newerVersion':
      return 'open.newerVersion';
  }
}
