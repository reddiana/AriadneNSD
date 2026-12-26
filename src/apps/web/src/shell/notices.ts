// The shell's notices, told in the editor's status bar (06-web 7: one place for notices). The
// first part of a message's key is the kind of the notice (03-editor 2.7, ADR-0067), so a caller
// gives the key alone; the editor decides from the kind how long the notice stays.

import type { NoticeKind } from '../editor-contract';
import type { ShellMessageKey } from './messages';

/** The messages told in the status bar. */
export type NoticeKey = Extract<ShellMessageKey, `${NoticeKind}.${string}`>;

type Values = Readonly<Record<string, string>>;

export type Notices = {
  /** Tells a message of the catalog. */
  readonly show: (key: NoticeKey, values?: Values) => void;
  /** Tells a sentence put together from several messages; the caller says what it is. */
  readonly tell: (sentence: string, kind: NoticeKind) => void;
};

/** Makes the notices from the catalog in the screen language and the editor's `notify`. */
export function createNotices(
  text: (key: ShellMessageKey, values?: Values) => string,
  tell: Notices['tell'],
): Notices {
  return {
    show: (key, values) => {
      tell(text(key, values), noticeKindOf(key));
    },
    tell,
  };
}

function noticeKindOf(key: NoticeKey): NoticeKind {
  if (key.startsWith('reason.')) return 'reason';
  return key.startsWith('warning.') ? 'warning' : 'notice';
}
