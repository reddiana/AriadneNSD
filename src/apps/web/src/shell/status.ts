// Status: the window title, the local backup and auto save (03-editor 6.2). Any shell needs
// this (common candidate); only "can it write" reads the web store's kind and handle.

import { openSvgFile, serializeModelJson } from '@ariadne-nsd/core';

import type { DocStatus } from '../editor-contract';
import type { Written } from '../files/web-document-store';
import { windowTitle } from '../files/file-name';
import type { RecentFile } from '../storage/recent-files';
import type { ShellContext } from './shell-context';
import { appName } from './shell-context';
import type { TabLock } from './tab-lock';
import type { AutosaveOutcome, Debounce } from './timers';
import { backupDelay, createDebounce } from './timers';

/** The user setting that turns auto save off (06-web 7 "환경 설정"). On by default (UX W3-b). */
export const autosaveSettingKey = 'file.autoSave';

export type StatusDeps = {
  /** The tab lock follows a document whose key changed when it was saved. */
  readonly lock: Pick<TabLock, 'rename'>;
  /** Puts a written document first in the recent files. */
  readonly remember: (entry: RecentFile) => Promise<void>;
};

export type Status = {
  /** Writes the local backup a moment after the last change. */
  readonly backup: Debounce;
  /** The editor's status changed: the title, then the backup and auto save after an edit. */
  readonly onStatus: (status: DocStatus) => void;
  /** One auto save, for `createAutosave`. */
  readonly autosaveOnce: () => Promise<AutosaveOutcome>;
  /** A store wrote its document. `isOpen`: that document is still the open one. */
  readonly onWritten: (written: Written, isOpen: boolean) => Promise<void>;
};

/** The editor's `snapshot()` of a saved file's document, or `null` when it cannot be read. */
function snapshotOf(svg: string): string | null {
  const opened = openSvgFile(svg);
  return opened.ok ? serializeModelJson(opened.value.doc, opened.value.kept) : null;
}

export function createStatus(ctx: ShellContext, deps: StatusDeps): Status {
  const { options, state, notices } = ctx;
  const { db, settings } = options;
  const backup: Debounce = createDebounce(writeBackup, backupDelay, options.clock);

  function onStatus(status: DocStatus): void {
    options.setTitle(tabTitle(status));
    if (status.revision !== state.lastRevision) {
      state.lastRevision = status.revision;
      if (status.dirty && !status.readOnly) {
        backup.poke();
        if (isAutosaveOn()) {
          state.autosave.changed();
        }
      }
    }
  }

  // The page's own title (06-web 5.4) stays in the tab until the first change: an edit, a save, or
  // another document (a file, an example, a share link). It never comes back after that.
  const firstStore = state.store;
  let firstRevision: number | undefined;
  let showsPageTitle = options.pageTitle !== undefined;

  /** The page's title while the start's new document is untouched, otherwise its name (UX W3). */
  function tabTitle(status: DocStatus): string {
    if (showsPageTitle && state.store === firstStore && !status.dirty) {
      firstRevision ??= status.revision;
      if (status.revision === firstRevision && options.pageTitle !== undefined) {
        return options.pageTitle;
      }
    }
    showsPageTitle = false;
    return windowTitle(status.name, status.dirty, appName);
  }

  /** Whether the document has an original place that auto save can write to (06-web 2). */
  function canAutosaveKind(): boolean {
    const { kind, handle } = state.store;
    switch (kind) {
      case 'new':
        return false;
      case 'file':
        return options.canWriteInPlace && handle !== null;
      case 'browser':
        return true;
    }
  }

  function isAutosaveOn(): boolean {
    return canAutosaveKind() && settings.get<boolean>(autosaveSettingKey) !== false;
  }

  function writeBackup(): void {
    const { editor, store } = state;
    if (editor === null) {
      return;
    }
    const status = editor.status();
    if (!status.dirty || status.readOnly) {
      return;
    }
    const { handle } = store;
    void db.putBackup({
      key: store.key,
      name: status.name,
      snapshot: editor.snapshot(),
      savedAt: options.now(),
      ...(handle === null ? {} : { handle }),
    });
  }

  async function autosaveOnce(): Promise<AutosaveOutcome> {
    const { editor, store } = state;
    if (
      editor === null ||
      !editor.status().dirty ||
      state.readOnlyReason !== null ||
      !isAutosaveOn()
    ) {
      return 'skipped';
    }
    if (!(await store.canAutosave())) {
      // Not granted yet (opened, never saved) or lost: wait for Ctrl+S (06-web 2).
      return 'skipped';
    }
    if (state.store !== store || state.autosave.isHeld()) {
      // Another document opened meanwhile (BUG-27), or this one is being opened again (BUG-45);
      // the edits are in its backup.
      return 'skipped';
    }
    const result = await store.quietly(() => editor.save());
    if (result.ok) {
      return 'saved';
    }
    if (result.reason === 'denied') {
      if (state.store === store) {
        notices.show('warning.autosaveStopped');
      }
      return 'stop';
    }
    options.log(`Auto save failed: ${result.reason} ${result.detail ?? ''}`);
    return 'stop';
  }

  async function onWritten(written: Written, isOpen: boolean): Promise<void> {
    if (isOpen) {
      // Not cancelled: edits made while it was being written are only on the screen (BUG-27).
      backup.poke();
      state.autosave.resume();
      // All before the first wait: another document can open during it.
      const deleting = [db.deleteBackup(written.previousKey)];
      if (written.key !== written.previousKey) {
        deleting.push(db.deleteBackup(written.key));
        deps.lock.rename(written.previousKey, written.key);
      }
      await Promise.all(deleting);
    } else {
      await settleLeftBackup(written);
    }
    await deps.remember({
      key: written.key,
      name: written.name,
      usedAt: options.now(),
      source:
        written.isBrowser === true
          ? { kind: 'browser' }
          : written.handle === undefined
            ? { kind: 'copy', text: written.svg }
            : { kind: 'handle', handle: written.handle },
    });
  }

  /**
   * A document was left while it was being written (BUG-27): its backup goes, unless it holds
   * edits made after that save began. Those stay, under the file the document is in now, so
   * opening that file offers them. The timer, auto save and tab lock belong to the open document,
   * and so does the backup under its key (this file opened again, or its browser document deleted).
   */
  async function settleLeftBackup(written: Written): Promise<void> {
    const { previousKey, key, name, svg, handle } = written;
    const left = await db.backup(previousKey);
    if (key !== previousKey && key !== state.store.key) {
      await db.deleteBackup(key);
    }
    if (left === undefined || previousKey === state.store.key) {
      return;
    }
    if (left.snapshot === snapshotOf(svg)) {
      await db.deleteBackup(previousKey);
    } else if (key !== previousKey) {
      const { snapshot, savedAt } = left;
      await db.putBackup({ key, name, snapshot, savedAt, ...(handle ? { handle } : {}) });
      await db.deleteBackup(previousKey);
    }
  }

  return { backup, onStatus, autosaveOnce, onWritten };
}
