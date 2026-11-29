// What comes after a command (interaction rules C3 and C4): the next selection, the view state
// changed with the content, and the field that opens at once. `EditorSession.commit` applies it.
// A command passes only what differs from the rule: nothing at all selects what it touched.
import type { Id, View } from '@ariadne-nsd/core';

import type { DocIndex } from '../model/doc-index';
import { placeOf } from '../model/doc-index';
import type { Caret, EditField, Extracted } from '../state/editor-state';
import type { Selection } from '../state/selection';
import { selectBlock, selectFold, selectRange } from '../state/selection';

/** A field to open and where its caret starts (`clear`: the field opens empty). */
export type Opening = { readonly field: EditField; readonly caret: Caret | 'clear' };

/** What to do after a command changed the content. Every part has a rule when left out. */
export type After = {
  /**
   * What is selected next (C3). Left out: what the command touched, or the selection as it is
   * when it touched nothing. `'keep'`: the selection as it is, or what the command touched when
   * the selection is gone with the change. A selection or `null` is taken as given.
   */
  readonly selection?: Selection | null | 'keep';
  /** The view state to show the new content with: the same undo step. Left out: as it is. */
  readonly view?: View;
  /**
   * Opens the inline editor at once. `'created'`: the field the table of fields opens on what
   * is selected next, when that was just made (`createdField`); nothing opens when it has none.
   * What is typed there joins this command's undo step (C4).
   */
  readonly edit?: 'created' | Opening;
  /** The field names the Method an extract just made (UX XM2). */
  readonly extracted?: Extracted;
};

/**
 * The selection stays (C3): the command moved or edited what is selected, or acted on what holds
 * it. What the command touched is selected instead when the selection is gone with the change.
 */
export const keep: After = { selection: 'keep' };

/** The command made something: it is selected and its field opens (C3, "새로 만든 직후"). */
export const created: After = { edit: 'created' };

/**
 * What the ids a command touched select (C3): blocks as one range when they share a sequence,
 * a branch by its label, a diagram by its header (its first block without one), a fold region
 * as a whole. `undefined` when the command touched nothing; `null` when what it touched is gone.
 */
export function touchedSelection(
  index: DocIndex,
  touched: ReadonlyArray<Id>,
): Selection | null | undefined {
  const [first] = touched;
  if (first === undefined) {
    return undefined;
  }
  if (index.blocks.has(first)) {
    const blocks = touched.filter((id) => index.blocks.has(id));
    const last = blocks.at(-1) ?? first;
    return placeOf(index, first).owner === placeOf(index, last).owner
      ? selectRange(index, first, last)
      : selectBlock(index, first);
  }
  if (index.branches.has(first)) {
    return { kind: 'branchLabel', branch: first };
  }
  const diagram = index.diagrams.get(first);
  if (diagram !== undefined) {
    if (diagram.head !== null) {
      return { kind: 'head', diagram: first };
    }
    const [block] = diagram.body.blocks;
    return block === undefined ? null : selectBlock(index, block.id);
  }
  if (index.folds.has(first) || index.siteFolds.has(first)) {
    return selectFold(first, []);
  }
  return null;
}
