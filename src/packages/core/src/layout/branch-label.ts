// The label of a branch as the drawing shows it (ADR-0060): the fixed words a kind draws where a
// branch has no label of its own are the drawing's, so the editor asks here instead of switching
// on block kinds.
import { drawingMessage } from '../i18n/messages';
import type { Locale } from '../i18n/messages';
import { childSeqs } from '../model/block-kinds';
import type { BranchingBlock } from '../model/block-kinds';
import type { Id, Settings } from '../model/types';

/**
 * The fixed word of an If's branch without a label of its own. German Abitur materials write
 * `wahr` / `falsch` where the default is `ja` / `nein`, so a document may ask for the truth
 * values; in English and Korean the default already is the truth values.
 */
export function ifBranchWord(
  locale: Locale,
  ifLabels: Settings['ifLabels'],
  slot: 'yes' | 'no',
): string {
  if (ifLabels === undefined) {
    return drawingMessage(locale, slot === 'yes' ? 'if.yes' : 'if.no');
  }
  return drawingMessage(locale, slot === 'yes' ? 'if.yesTruth' : 'if.noTruth');
}

/**
 * The label of a branch as drawn: its own label, or the kind's fixed word. An If's branch without
 * a label says "true" or "false" and a Case's default "default", in the drawing language
 * (ADR-0041); a Try's finally is the word `finally`, and a catch's label may be empty (R-BLK-16).
 * A parallel block's branches have no label. `''` when the block has no such branch.
 */
export function drawnBranchLabel(
  block: BranchingBlock,
  branch: Id,
  settings: Pick<Settings, 'locale' | 'ifLabels'>,
): string {
  const { locale, ifLabels } = settings;
  const child = childSeqs(block).find((item) => item.branch?.id === branch);
  if (child === undefined) {
    return '';
  }
  const label = child.branch?.label ?? '';
  switch (block.kind) {
    case 'if':
      return label === ''
        ? ifBranchWord(locale, ifLabels, child.slot === 'yes' ? 'yes' : 'no')
        : label;
    case 'case':
      return label === '' && child.slot === 'otherwise'
        ? drawingMessage(locale, 'case.default')
        : label;
    case 'parallel':
      return '';
    case 'try':
      return child.slot === 'otherwise' ? 'finally' : label;
  }
}
