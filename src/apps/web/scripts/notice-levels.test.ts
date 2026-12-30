// The level of every notice of the editor and the web shell, read from the source (ADR-0067 2B,
// bureau/test-diagnosis.md). The first part of a key is the kind of the notice, and the kind gives
// the level: this table shows which message changes its level when a key or a call changes.
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

import { noticeTable, scanNotices } from './notice-scan';

/** The source files of a folder, without tests and test support. */
const sources = (folder: string): [string, string][] => {
  const root = fileURLToPath(new URL(folder, import.meta.url));
  return readdirSync(root, { recursive: true, encoding: 'utf8' })
    .map((name) => name.replaceAll('\\', '/'))
    .filter(
      (name) =>
        /\.tsx?$/.test(name) && !/\.test\.tsx?$|test-support|(^|\/)testing\/|test-setup/.test(name),
    )
    .map((name) => [name, readFileSync(`${root}/${name}`, 'utf8')]);
};

/** Fails with the lines to add to the table and the lines to take out. */
const expectTable = (folder: string, table: ReadonlyArray<string>): void => {
  const found = noticeTable(sources(folder));
  expect(
    {
      add: found.filter((line) => !table.includes(line)),
      remove: table.filter((line) => !found.includes(line)),
    },
    'A notice call or its level changed. Put each line of `add` into the table of this test ' +
      '(sorted) and take out each line of `remove`, if the level shown to the user is meant.',
  ).toEqual({ add: [], remove: [] });
};

const editorNotices = [
  '`notice.${result.reason}` (commands/cursor-commands.ts) -> info',
  '`notice.defaultStaysLast.${block.kind}` (commands/command-helpers.ts) -> info',
  '`notice.unwrapped.${block.kind}` (commands/insert-wrap-commands.ts) -> info',
  '`reason.${reason.code}` (session/session.ts) -> warn',
  '`warning.${note.kind}` (session/session.ts) -> warn',
  'applies (commands/registry.ts) -> warn',
  'copied.reason (commands/clipboard-commands.ts) -> warn',
  "default kind of notify (create-editor.ts) -> 'notice'",
  'deleted.reason (commands/clipboard-commands.ts) -> warn',
  'first.message (create-editor.ts) -> by its key',
  'notice (commands/clipboard-commands.ts) -> by its key',
  'notice (commands/cursor-commands.ts) -> by its key',
  'notice (commands/fold-commands.ts) -> by its key',
  'notice.clipboardLocal -> info',
  'notice.closed -> info',
  'notice.commentsShown -> info',
  'notice.convertedIfToCase -> info',
  'notice.diagramDeleted -> info',
  'notice.escAgain -> info',
  'notice.escParentAgain -> info',
  'notice.extracted -> info',
  'notice.extractedFoldsRemoved -> info',
  'notice.extractedNamed -> info',
  'notice.foldMade -> info',
  'notice.foldRemoved -> info',
  'notice.inlined -> info',
  'notice.keyCancelled -> info',
  'notice.methodInlined -> info',
  'notice.noParent -> info',
  'notice.opened -> info',
  'notice.openedAgain -> info',
  'notice.sameParentOnly -> info',
  'notice.saved -> info',
  'notice.selectionCleared -> info',
  'notice.siteFoldMade -> info',
  'notice.unknownKey -> info',
  'notice.visual -> info',
  'read.message (create-editor.ts) -> by its key',
  'reason (create-editor.ts) -> warn',
  'reason.cannotPasteOnHead -> warn',
  'reason.emptyClip -> warn',
  'reason.nothingSelected -> warn',
  'reason.nothingToCopy -> warn',
  'reason.nothingToRedo -> warn',
  'reason.nothingToUndo -> warn',
  'reason.peekReadOnly -> warn',
  'reason.readOnly -> warn',
  'result.message (create-editor.ts) -> warn',
  'result.reason (commands/call-commands.ts) -> warn',
  'result.reason (commands/clipboard-commands.ts) -> warn',
  'result.reason (commands/insert-wrap-commands.ts) -> warn',
  'result.reason (commands/method-commands.ts) -> warn',
  'result.reason (session/session.ts) -> warn',
  'result.reason (session/text-editing.ts) -> warn',
  'stackRefusal(branch, moved.reason.code) (commands/cursor-commands.ts) -> by its key',
  'started (commands/cursor-commands.ts) -> by its key',
  'started (dom/canvas-input.ts) -> by its key',
  'value (create-editor.ts) -> passed on',
  'value (session/session.ts) -> noticeKindOf(value)',
  'warning.drawingEdited -> warn',
  'warning.internalError -> warn',
  'warning.saveDenied -> warn',
  'warning.saveFailed -> warn',
  'warning.saveFailedLeft -> warn',
  'warning.windowNotLoaded -> warn',
  '{ code: step.reason } (commands/cursor-commands.ts) -> warn',
];

const webNotices = [
  'failures[kind] (files/export-command.ts) -> by its key',
  'file.recent.missing -> warn',
  'leaving (shell/opening.ts) -> warn',
  'notice.deletedOpen -> info',
  'reason.dropOne -> warn',
  'notice.exported -> info',
  'notice.exportedAll -> info',
  'notice.imported -> info',
  'notice.imported -> warn',
  'notice.otherTabClosed -> info',
  'notice.pasteReasonCopied -> info',
  'notice.reasonCopied -> info',
  'notice.shareCopied -> info',
  'openFailureMessage(opened.reason) (shell/opening.ts) -> by its key',
  'openFailureMessage(read.reason) (shell/opening.ts) -> by its key',
  'notice.recentCleared -> info',
  'sentence (shell/web-shell.ts) -> passed on',
  "sentences.join(' ') (shell/clear-data.ts) -> failed.length === 0 ? 'notice' : 'warning'",
  'state.pendingNotice.sentence (shell/opening.ts) -> state.pendingNotice.kind',
  'warning.autosaveStopped -> warn',
  'warning.browserFull -> warn',
  'warning.browserMissing -> warn',
  'warning.clearFailed -> warn',
  'warning.downloadInstead -> warn',
  'warning.exportDocumentFailed -> warn',
  'warning.importSkipped -> warn',
  'warning.nameTaken -> warn',
  'warning.nsdUnreadable -> warn',
  'warning.otherTab -> warn',
  'warning.printFailed -> warn',
  'warning.readFailed -> warn',
  'warning.shareFailed -> warn',
  'warning.shareLong -> warn',
  'warning.shareTooLong -> warn',
];

describe('the level of every notice', () => {
  it('T-3660: in the editor, each message has the level of the table', () => {
    expectTable('../../../packages/editor/src', editorNotices);
  });

  it('T-3661: in the web shell, each message has the level of the table', () => {
    expectTable('../src', webNotices);
  });

  it('T-3662: the table shows a new call, a second level of a key, a branch and a changed default', () => {
    const before = "session.notify('notice.a');";
    expect(scanNotices('a.ts', before)).toEqual(['notice.a -> info']);
    const after = `
      session.notifyMessage('notice.a', 'warning');
      session.notify('notice.a');
      notices.show(ok ? 'notice.b' : 'warning.c', { name });
      notices.tell(\`\${text('notice.d')} \${text('notice.e')}\`, 'warning');
      session.notify(found.reason);
      session.refuse(result.reason);
      const notify = (value, kind = 'warning') => value;
    `;
    expect(noticeTable([['a.ts', after]])).toEqual([
      "default kind of notify (a.ts) -> 'warning'",
      'found.reason (a.ts) -> by its key',
      'notice.a -> info',
      'notice.a -> warn',
      'notice.b -> info',
      'notice.d -> warn',
      'notice.e -> warn',
      'result.reason (a.ts) -> warn',
      'warning.c -> warn',
    ]);
  });
});
