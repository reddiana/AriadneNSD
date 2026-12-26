// The level of every notice of the editor and the web shell, read from the source (ADR-0067 2B,
// bureau/test-diagnosis.md). The refactoring will take the level from the key's prefix: this table
// shows which message then changes its level.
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
  '`notice.${note.kind}` (session/session.ts) -> warn',
  '`notice.${result.reason}` (commands/cursor-commands.ts) -> info',
  '`notice.defaultStaysLast.${block.kind}` (commands/command-helpers.ts) -> info',
  '`notice.unwrapped.${block.kind}` (commands/insert-wrap-commands.ts) -> info',
  'applies (commands/registry.ts) -> warn',
  'copied.reason (commands/clipboard-commands.ts) -> warn',
  "default level of notify (create-editor.ts) -> 'info'",
  "default level of notify (session/session.ts) -> 'info'",
  "default level of notifyMessage (session/session.ts) -> 'info'",
  'deleted.reason (commands/clipboard-commands.ts) -> warn',
  'first.message (create-editor.ts) -> warn',
  'key (session/session.ts) -> warn',
  'notice (commands/clipboard-commands.ts) -> info',
  'notice (commands/cursor-commands.ts) -> info',
  'notice (commands/fold-commands.ts) -> info',
  'notice.clipboardLocal -> info',
  'notice.closed -> info',
  'notice.convertedIfToCase -> info',
  'notice.diagramDeleted -> info',
  'notice.drawingEdited -> warn',
  'notice.escAgain -> info',
  'notice.escParentAgain -> info',
  'notice.extracted -> info',
  'notice.extractedFoldsRemoved -> info',
  'notice.extractedNamed -> info',
  'notice.foldMade -> info',
  'notice.foldRemoved -> info',
  'notice.inlined -> info',
  'notice.internalError -> warn',
  'notice.keyCancelled -> info',
  'notice.methodInlined -> info',
  'notice.noParent -> info',
  'notice.opened -> info',
  'notice.openedAgain -> warn',
  'notice.sameParentOnly -> info',
  'notice.saveDenied -> warn',
  'notice.saveFailed -> warn',
  'notice.saved -> info',
  'notice.selectionCleared -> info',
  'notice.siteFoldMade -> info',
  'notice.unknownKey -> info',
  'notice.visual -> info',
  'read.message (create-editor.ts) -> warn',
  'reason (create-editor.ts) -> warn',
  'reason.cannotPasteOnHead -> warn',
  'reason.emptyClip -> warn',
  'reason.nothingSelected -> warn',
  'reason.nothingToCopy -> warn',
  'reason.nothingToRedo -> info',
  'reason.nothingToUndo -> info',
  'reason.peekReadOnly -> warn',
  'reason.readOnly -> warn',
  'result.message (create-editor.ts) -> warn',
  'result.reason (commands/call-commands.ts) -> warn',
  'result.reason (commands/clipboard-commands.ts) -> warn',
  'result.reason (commands/insert-wrap-commands.ts) -> warn',
  'result.reason (commands/method-commands.ts) -> warn',
  'result.reason (session/session.ts) -> warn',
  'result.reason (session/text-editing.ts) -> warn',
  'stackRefusal(branch, moved.reason.code) (commands/cursor-commands.ts) -> warn',
  'started (commands/cursor-commands.ts) -> warn',
  'started (dom/canvas-input.ts) -> warn',
  'value (create-editor.ts) -> passed on',
  'value (session/session.ts) -> passed on',
  '{ code: step.reason } (commands/cursor-commands.ts) -> warn',
];

const webNotices = [
  'failures[kind] (files/export-command.ts) -> warn',
  'file.recent.missing -> warn',
  'leaving (shell/opening.ts) -> info',
  'message (shell/web-shell.ts) -> passed on',
  'notice.autosaveStopped -> warn',
  'notice.browserFull -> warn',
  'notice.browserMissing -> warn',
  'notice.deletedOpen -> info',
  'notice.downloadInstead -> warn',
  'notice.dropOne -> info',
  'notice.exportDocumentFailed -> warn',
  'notice.exported -> info',
  'notice.exportedAll -> info',
  "notice.importSkipped -> skipped.length === 0 ? 'info' : 'warn'",
  "notice.imported -> skipped.length === 0 ? 'info' : 'warn'",
  'notice.nameTaken -> warn',
  'notice.otherTab -> warn',
  'notice.otherTabClosed -> info',
  'notice.pasteReasonCopied -> info',
  'notice.printFailed -> warn',
  'notice.readFailed -> warn',
  'notice.reasonCopied -> info',
  'notice.shareCopied -> info',
  'notice.shareFailed -> warn',
  'notice.shareLong -> warn',
  'notice.shareTooLong -> warn',
  'open.nsdUnreadable -> warn',
  'openFailureMessage(opened.reason) (shell/opening.ts) -> warn',
  'openFailureMessage(read.reason) (shell/opening.ts) -> warn',
  'state.pendingNotice (shell/opening.ts) -> info',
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
      session.notify('notice.a', 'warn');
      session.notify('notice.a');
      notices.show(text(ok ? 'notice.b' : 'notice.c'), 'info');
      session.refuse(result.reason);
      const notify = (value, level = 'warn') => value;
    `;
    expect(noticeTable([['a.ts', after]])).toEqual([
      "default level of notify (a.ts) -> 'warn'",
      'notice.a -> info',
      'notice.a -> warn',
      'notice.b -> info',
      'notice.c -> info',
      'result.reason (a.ts) -> warn',
    ]);
  });
});
