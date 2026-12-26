// The editor's message catalog: every screen string of the editor engine, in English, Korean and German
// (coding guide 8, R-NFR-04). The drawing's fixed words ("true", "false") are in core's catalog.
//
// Key rules (the UI and the shells use the same rules for their keys):
// - `area.name`, lower camelCase segments joined by dots: `notice.escAgain`.
// - A command's title is `command.<command id>`: `command.edit.cut`, `command.block.insert.if`.
// - A refusal is `reason.<code>`: core's `ReasonCode`s and the editor's own (`reason.readOnly`).
// - Status bar messages are `notice.*`, those about a problem of the document or the file
//   `warning.*`; how long a notice stays follows from this (`noticeLevel`).
// - Questions are `question.*` with buttons `choice.*`, what is selected `selection.*`, the mode
//   `mode.*`, settings `setting.<id>`, the key hint groups `keyHint.<first key>`, the drag label
//   `drag.*`, the list of Methods to call `picker.*`, the names of the call block's fields
//   `field.*`.
// - Placeholders are `{name}`; the values come in `params`.
// - The UI keeps its own strings (menus, dialogs) in `ui/messages.ts`. A key lives in one
//   catalog only; the UI formats a key with its catalog first, then with `formatMessage`.
import type {
  CatalogEntry,
  LastBranchKind,
  Locale,
  NewBlockKind,
  StackBranchingKind,
  WrapKind,
} from '@ariadne-nsd/core';
import { fillPlaceholders, lazyCatalog } from '@ariadne-nsd/core';

import type { MessageKey } from './messages.en';
import { english } from './messages.en';

export type { MessageKey } from './messages.en';

/** The command title keys of the block insert and wrap commands, derived from the kinds (ADR-0055). */
export type BlockCommandTitleKey =
  | `command.block.insert.${NewBlockKind}`
  | `command.block.insertBefore.${NewBlockKind}`
  | `command.block.wrap.${WrapKind}`;

/** The drag label keys when dropping a control block to wrap, derived from `WrapKind` (ADR-0055). */
export type DragWrapMessageKey = `drag.wrap.${WrapKind}`;

/**
 * What a kind whose branches are stacked says in its own words (ADR-0060): the titles of the
 * branch insert commands, why a branch does not move, what a selected branch is called.
 */
export type StackBranchMessageKey =
  | `command.branch.insert.${StackBranchingKind}`
  | `command.branch.insertBefore.${StackBranchingKind}`
  | `reason.atLeftmost.${StackBranchingKind}`
  | `reason.atRightmost.${StackBranchingKind}`
  | `reason.defaultBranchFixed.${StackBranchingKind}`
  | `selection.branchLabel.${StackBranchingKind}`
  | `selection.lastBranch.${StackBranchingKind}`;

/**
 * What is said of the branch that stands last on its own, in the words of each kind that may have
 * one (ADR-0060): a Case's default, a Try's finally.
 */
export type LastBranchMessageKey =
  `notice.defaultStaysLast.${LastBranchKind}` | `reason.defaultLabelFixed.${LastBranchKind}`;

type CheckedCatalogKeys<T extends MessageKey> = T;
/**
 * Compile-time check that the catalog has every key derived from the block kinds: the command
 * titles and wrap drag label of every kind, and the words of the kinds with stacked branches and
 * with a last branch.
 */
export type BlockKindMessageChecks = [
  CheckedCatalogKeys<BlockCommandTitleKey>,
  CheckedCatalogKeys<DragWrapMessageKey>,
  CheckedCatalogKeys<StackBranchMessageKey>,
  CheckedCatalogKeys<LastBranchMessageKey>,
];

const catalogs = lazyCatalog<MessageKey>(english, {
  ko: () => import('./messages.ko').then((module) => module.korean),
  de: () => import('./messages.de').then((module) => module.german),
});

/** Placeholder values of a message. */
export type MessageParams = Readonly<Record<string, string | number>>;

/**
 * A screen string as the editor's interfaces pass it: a catalog key, or a key with placeholder
 * values. Shells and the UI may pass keys of their own catalogs; `formatMessage` leaves a key it
 * does not know as it is, so the caller can look it up in its own catalog.
 */
export type Message = string | { readonly key: string; readonly params?: MessageParams };

/** A message of this catalog. The editor's own code uses this, so its keys are checked. */
export type EditorMessage =
  MessageKey | { readonly key: MessageKey; readonly params?: MessageParams };

/**
 * What a notice of the status bar is, written as the first part of its key (ADR-0067):
 * `reason` tells why a command changed nothing, `warning` a problem of the document or the file
 * the user has to look at, `notice` everything else (results, hints for the next key).
 */
export type NoticeKind = 'reason' | 'notice' | 'warning';

/** The keys that can be told in the status bar. */
export type NoticeKey = Extract<MessageKey, `${NoticeKind}.${string}`>;

/** A message that can be told in the status bar. */
export type NoticeMessage =
  NoticeKey | { readonly key: NoticeKey; readonly params?: MessageParams };

/** Why a command did nothing: a `reason`. */
export type RefusalMessage =
  | Extract<NoticeKey, `reason.${string}`>
  | { readonly key: Extract<NoticeKey, `reason.${string}`>; readonly params?: MessageParams };

/** The kind of a notice, from its key. */
export function noticeKindOf(value: NoticeMessage): NoticeKind {
  const key = typeof value === 'string' ? value : value.key;
  if (key.startsWith('reason.')) return 'reason';
  return key.startsWith('warning.') ? 'warning' : 'notice';
}

/**
 * How a notice is shown: `info` goes away on its own, `warn` stays until the next notice or
 * until closed. The only place that decides it (03-editor 2.7).
 */
export function noticeLevel(kind: NoticeKind): 'info' | 'warn' {
  switch (kind) {
    case 'reason':
    case 'warning':
      return 'warn';
    case 'notice':
      return 'info';
  }
}

/** Makes a message with placeholder values. */
export function message<Key extends MessageKey>(
  key: Key,
  params?: MessageParams,
): Key | { readonly key: Key; readonly params: MessageParams } {
  return params === undefined ? key : { key, params };
}

/** Whether a string is a key of the editor's catalog. */
export function isMessageKey(text: string): text is MessageKey {
  return Object.hasOwn(english, text);
}

/**
 * Turns a message into text in the screen language, filling `{name}` placeholders. A string that
 * is not a key of this catalog is returned as it is, so callers can chain their own catalog.
 */
export function formatMessage(locale: Locale, value: Message): string {
  const key = typeof value === 'string' ? value : value.key;
  const params = typeof value === 'string' ? {} : (value.params ?? {});
  if (!isMessageKey(key)) {
    return key;
  }
  const text = catalogs.table(locale)[key];
  return fillPlaceholders(text, params);
}

/** Every key with its text in every screen language, for checks (QA-13). */
export function catalogEntries(): ReadonlyArray<CatalogEntry> {
  return catalogs.entries();
}
