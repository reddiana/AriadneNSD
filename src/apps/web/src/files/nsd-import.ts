// Importing a Structorizer `.nsd` file (R-EXP-05): the note that tells what the file held that
// the model cannot. The file itself is read by core's `readNsd` (`@ariadne-nsd/core/nsd`).

import type { NsdLosses } from '@ariadne-nsd/core/nsd';

import type { ShellMessageKey } from '../shell/messages';

type Text = (key: ShellMessageKey, values?: Readonly<Record<string, string>>) => string;

/** What the notice lists with a count, in this order, after the colors. */
const counted = [
  ['disabled', 'nsd.loss.disabled.one', 'nsd.loss.disabled.other'],
  ['unknownElements', 'nsd.loss.unknownElements.one', 'nsd.loss.unknownElements.other'],
] as const satisfies ReadonlyArray<readonly [keyof NsdLosses, ShellMessageKey, ShellMessageKey]>;

/**
 * The status-bar notice after an import: "Imported “task.nsd”." and, when the file held what the
 * model cannot, a second sentence that lists it (R-EXP-05). The colors come first and are not
 * counted, then the rest.
 */
export function nsdImportNotice(text: Text, name: string, losses: NsdLosses): string {
  const items: string[] = losses.colors > 0 ? [text('nsd.loss.colors')] : [];
  for (const [field, one, other] of counted) {
    const count = losses[field];
    if (count > 0) {
      items.push(text(count === 1 ? one : other, { count: String(count) }));
    }
  }
  const imported = text('nsd.imported', { name });
  return items.length === 0
    ? imported
    : `${imported} ${text('nsd.notImported', { items: items.join(', ') })}`;
}
