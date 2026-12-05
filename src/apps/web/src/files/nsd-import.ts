// Importing a Structorizer `.nsd` file (R-EXP-05): the note that tells what the file held that
// the model cannot. The file itself is read by core's `readNsd`.

import type { NsdLosses } from '@ariadne-nsd/core';

import type { ShellMessageKey } from '../shell/messages';

type Text = (key: ShellMessageKey, values?: Readonly<Record<string, string>>) => string;

/** What the notice lists, in this order: the losses with a count, and the colors without one. */
const counted = [
  ['comments', 'nsd.loss.comments.one', 'nsd.loss.comments.other'],
  ['disabled', 'nsd.loss.disabled.one', 'nsd.loss.disabled.other'],
  ['tryBlocks', 'nsd.loss.tryBlocks.one', 'nsd.loss.tryBlocks.other'],
  ['unknownElements', 'nsd.loss.unknownElements.one', 'nsd.loss.unknownElements.other'],
] as const satisfies ReadonlyArray<readonly [keyof NsdLosses, ShellMessageKey, ShellMessageKey]>;

/**
 * The status-bar notice after an import: "Imported “task.nsd”." and, when the file held what the
 * model cannot, a second sentence that lists it (R-EXP-05). Comments come first, then the
 * colors (which are not counted), then the rest.
 */
export function nsdImportNotice(text: Text, name: string, losses: NsdLosses): string {
  const items: string[] = [];
  for (const [field, one, other] of counted) {
    const count = losses[field];
    if (count > 0) {
      items.push(text(count === 1 ? one : other, { count: String(count) }));
    }
    if (field === 'comments' && losses.colors > 0) {
      items.push(text('nsd.loss.colors'));
    }
  }
  const imported = text('nsd.imported', { name });
  return items.length === 0
    ? imported
    : `${imported} ${text('nsd.notImported', { items: items.join(', ') })}`;
}
