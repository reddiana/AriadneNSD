// File › Clear Data in This Browser… and Recent Files › Clear Recent Files (06-web 1.9, UX BC1):
// what the app keeps in this browser, removed from inside the app, for a computer that several
// people use. Web only: another shell keeps its data in its own place.

import type { DialogCheck } from '../editor-contract';
import type { BrowserDocuments } from './browser-documents';
import type { ShellMessageKey } from './messages';
import type { ShellContext } from './shell-context';
import type { Debounce } from './timers';

export type ClearDataDeps = {
  readonly backup: Pick<Debounce, 'flush' | 'cancel'>;
  readonly clearDocuments: BrowserDocuments['clearDocuments'];
  readonly registerRecent: () => void;
};

export type ClearData = {
  /** Empties the recent files at once. Files, documents and backups stay. */
  readonly clearRecent: () => Promise<void>;
  /** Asks what to remove, then removes it. The diagram on the screen stays. */
  readonly clearData: () => Promise<void>;
};

type Part = 'recent' | 'backups' | 'settings' | 'documents';

const partTitles: Readonly<Record<Part, ShellMessageKey>> = {
  recent: 'clear.recent',
  backups: 'clear.backups',
  settings: 'clear.settings',
  documents: 'clear.documents',
};

export function createClearData(ctx: ShellContext, deps: ClearDataDeps): ClearData {
  const { options, state, text, notices } = ctx;
  const { db, settings } = options;

  async function removeRecent(): Promise<boolean> {
    const isCleared = await db.clear('recent');
    state.missingKeys.clear();
    state.recent = await db.recentFiles();
    deps.registerRecent();
    return isCleared;
  }

  async function clearRecent(): Promise<void> {
    if (await removeRecent()) {
      notices.show('notice.recentCleared');
    } else {
      notices.show('warning.clearFailed', { items: text('clear.recent') });
    }
  }

  async function clearData(): Promise<void> {
    const { editor } = state;
    if (editor === null) {
      return;
    }
    // The last edits are in the backups that are counted.
    deps.backup.flush();
    const [recent, backups, documents] = await Promise.all([
      db.recentFiles(),
      db.backups(),
      db.documents(),
    ]);
    const count = (list: ReadonlyArray<unknown>): string =>
      text('clear.count', { count: String(list.length) });
    const checks: ReadonlyArray<DialogCheck & { readonly id: Part }> = [
      { id: 'recent', title: text(partTitles.recent), detail: count(recent), isChecked: true },
      { id: 'backups', title: text(partTitles.backups), detail: count(backups), isChecked: true },
      { id: 'settings', title: text(partTitles.settings), isChecked: true },
      {
        id: 'documents',
        title: text(partTitles.documents),
        detail: count(documents),
        // These may exist nowhere else, so removing them is the user's own tick.
        warning: text('clear.documentsWarning'),
        isChecked: false,
      },
    ];
    const answer = await editor.select(text('clear.message'), checks, {
      title: text('clear.title'),
      confirm: text('choice.clear'),
    });
    const chosen = checks.map(({ id }) => id).filter((id) => answer?.includes(id) === true);
    if (chosen.length === 0) {
      return;
    }
    // The documents first: the open one becomes a new document, whose backup may go next.
    const cleared = new Set<Part>();
    let isOpenDetached = false;
    if (chosen.includes('documents')) {
      const result = await deps.clearDocuments();
      isOpenDetached = result.isOpenDetached;
      if (result.ok) {
        cleared.add('documents');
      }
    }
    if (chosen.includes('recent') && (await removeRecent())) {
      cleared.add('recent');
    }
    if (chosen.includes('backups')) {
      // Not written again on leaving the page; the next edit starts a new backup.
      deps.backup.cancel();
      if (await db.clear('backups')) {
        cleared.add('backups');
      }
    }
    if (chosen.includes('settings') && settings.clear()) {
      cleared.add('settings');
    }
    tell(chosen, cleared, isOpenDetached);
  }

  function tell(
    chosen: ReadonlyArray<Part>,
    cleared: ReadonlySet<Part>,
    isOpenDetached: boolean,
  ): void {
    const names = (parts: ReadonlyArray<Part>): string =>
      parts.map((part) => text(partTitles[part])).join(', ');
    const done = chosen.filter((part) => cleared.has(part));
    const failed = chosen.filter((part) => !cleared.has(part));
    const sentences = [
      ...(done.length === 0 ? [] : [text('notice.dataCleared', { items: names(done) })]),
      ...(isOpenDetached ? [text('notice.openIsNew')] : []),
      ...(failed.length === 0 ? [] : [text('warning.clearFailed', { items: names(failed) })]),
    ];
    notices.tell(sentences.join(' '), failed.length === 0 ? 'notice' : 'warning');
  }

  return { clearRecent, clearData };
}
