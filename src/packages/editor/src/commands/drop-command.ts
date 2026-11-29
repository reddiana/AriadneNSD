// The drop command (03-editor 3.2): what a drag does when it is let go. A command of the command
// list like any other, so it is one undo step and passes the same checks (view only, a closed
// inline editor, errors). Its place comes from the pointer, not from the selection, so the lists
// of commands leave it out. Dragging itself is not a command; Esc before the drop does nothing.
import type { Id, OkResult } from '@ariadne-nsd/core';
import { insertBlock, moveTo, wrap } from '@ariadne-nsd/core';

import type { DropAction } from '../input/drop';
import { indexDoc } from '../model/doc-index';
import { isSamePlace } from '../model/tree-place';
import type { After, EditorSession } from '../session/session';
import { created } from '../session/session';
import { selectFold } from '../state/selection';
import type { CommandContext } from './command-helpers';
import { always, spec } from './spec';

/** The id of the drop command. It runs with a `DropAction` as its arguments. */
export const dropCommandId = 'edit.drop';

/** After a fold region is dropped: the region stays selected, wherever it went (M87 F2). */
const afterFoldDrop =
  (fold: Id) =>
  (ok: OkResult): After =>
    indexDoc(ok.content).folds.has(fold) ? { selection: selectFold(fold, []) } : {};

function isDropAction(args: unknown): args is DropAction {
  return (
    typeof args === 'object' &&
    args !== null &&
    'kind' in args &&
    (args.kind === 'put' || args.kind === 'wrap')
  );
}

/** Makes the drop command. */
export function dropCommands(ctx: CommandContext) {
  const { session, content, putAt } = ctx;

  const run = (action: DropAction): void => {
    if (action.kind === 'wrap') {
      session.commit(
        wrap(content(), { target: action.target, kind: action.blockKind, ids: session.ids() }),
        created,
      );
      return;
    }
    // The spot is a row of the table of places, put at as an insert or a paste is (C2). A drop
    // on a branch label is always beside it on the right (UX BL5). What is dropped is selected,
    // not the label of a new branch.
    const { source, spot } = action;
    if (source.kind === 'new') {
      const kind = source.blockKind;
      putAt(
        spot,
        'after',
        (made, place, ids) => insertBlock(made, { ...place, kind, ids }),
        created,
        'filled',
      );
      return;
    }
    const { target } = source;
    // Where they already are, the blocks stay as they are: core is not told the regions.
    const stays = spot.kind === 'place' && isSamePlace(session.tree(), target, spot.place);
    putAt(
      spot,
      'after',
      (made, { inside, ...beside }, ids) =>
        moveTo(made, {
          target,
          ...beside,
          ...(stays || inside === undefined ? {} : { inside }),
          ids,
        }),
      target.kind === 'fold' ? afterFoldDrop(target.fold) : {},
      'filled',
    );
  };

  const dropSpec = spec(dropCommandId, {
    edits: true,
    // It acts where the pointer is, whatever is selected.
    onPeek: true,
    isHidden: true,
    when: always,
    run: (_state, args) => {
      if (isDropAction(args)) {
        run(args);
      }
    },
  });

  return { dropSpec };
}

/**
 * Runs what a drop does, through the command list. Returns whether the document changed: `false`
 * when the drop was refused or left the blocks where they were (no undo step).
 */
export function runDrop(session: EditorSession, action: DropAction): boolean {
  const before = session.state.doc.content;
  session.runCommand(dropCommandId, action);
  return session.state.doc.content !== before;
}
