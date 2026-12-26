// The drop command (03-editor 3.2): what a drag does when it is let go. A command of the command
// list like any other, so it is one undo step and passes the same checks (view only, a closed
// inline editor, errors). Its place comes from the pointer, not from the selection, so the lists
// of commands leave it out. Dragging itself is not a command; Esc before the drop does nothing.
import type { Id, NewBlockKind, OkResult } from '@ariadne-nsd/core';
import { insertBlock, moveTo, newDiagram, wrap } from '@ariadne-nsd/core';

import type { DropAction } from '../input/drop';
import { indexDoc } from '../model/doc-index';
import type { PutSpot } from '../model/tree-place';
import { isSamePlace } from '../model/tree-place';
import type { After, EditorSession } from '../session/session';
import { created } from '../session/session';
import { selectFold } from '../state/selection';
import type { CommandContext } from './command-helpers';
import { callPutting } from './call-commands';
import { extractInto } from './method-commands';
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
    (args.kind === 'put' ||
      args.kind === 'wrap' ||
      args.kind === 'extract' ||
      args.kind === 'newMethod' ||
      args.kind === 'newMethodCall')
  );
}

/** Makes the drop command. */
export function dropCommands(ctx: CommandContext) {
  const { session, index, content, putAt } = ctx;
  const { pickMethod, putCall, putCallInNewMethod } = callPutting(ctx);

  /** The diagram a spot is in: a Method made by the dropped call goes after it (UX NP1). */
  const diagramOfSpot = (spot: PutSpot): Id | null => {
    switch (spot.kind) {
      case 'place':
        return index().blocks.get(spot.place.to)?.diagram ?? null;
      case 'newBranch': {
        const branch = index().branches.get(spot.branch);
        return branch === undefined ? null : (index().blocks.get(branch.block.id)?.diagram ?? null);
      }
      case 'defaultCell':
        return index().blocks.get(spot.block)?.diagram ?? null;
    }
  };

  /**
   * A new call block dropped at a spot, or on the empty space (`null`): the list of Methods
   * opens there, and the choice goes in as the insert command puts it. Esc puts nothing in.
   */
  const runCall = async (spot: PutSpot | null, at?: DropAction['at']): Promise<void> => {
    const picked = await pickMethod(null, at);
    if (picked === null) {
      return;
    }
    if (spot === null) {
      putCallInNewMethod(picked);
    } else {
      putCall(picked, spot, 'after', diagramOfSpot(spot));
    }
  };

  /**
   * A new block on the empty space (M105 Q5): a new Method at the end of the Methods holding it,
   * in one undo step. Its name field opens as for a new Method, and closing it selects the block.
   */
  const runNewMethod = (blockKind: NewBlockKind): void => {
    const ids = session.ids();
    const made = newDiagram(content(), { kind: 'method', after: null, ids });
    const [diagram] = made.ok ? made.touched : [];
    const empty = made.ok
      ? made.content.diagrams.find((d) => d.id === diagram)?.body.blocks[0]
      : undefined;
    if (!made.ok || diagram === undefined || empty === undefined) {
      return;
    }
    const filled = insertBlock(made.content, { to: empty.id, side: 'after', kind: blockKind, ids });
    const [block] = filled.ok ? filled.touched : [];
    if (!filled.ok || block === undefined) {
      return;
    }
    session.commit(
      { ...filled, touched: [diagram, block] },
      { edit: 'created', extracted: { call: block, count: 0 } },
    );
  };

  const run = (action: DropAction): Promise<void> | void => {
    if (action.kind === 'newMethodCall') {
      return runCall(null, action.at);
    }
    if (action.kind === 'extract') {
      extractInto(session, content(), action.target);
      return;
    }
    if (action.kind === 'newMethod') {
      runNewMethod(action.blockKind);
      return;
    }
    if (action.kind === 'wrap') {
      session.commit(
        wrap(content(), { target: action.target, kind: action.blockKind, ids: session.ids() }),
        created,
      );
      return;
    }
    // The spot is a row of the table of places, put at as an insert or a paste is (C2). A drop
    // on a branch label is always beside it on the right (UX BL5). A new block there opens the
    // label of its new branch, as the insert commands do (UX UM2); dragged blocks stay selected.
    const { source, spot } = action;
    if (source.kind === 'newCall') {
      return runCall(spot, action.at);
    }
    if (source.kind === 'new') {
      const kind = source.blockKind;
      putAt(
        spot,
        'after',
        (made, place, ids) => insertBlock(made, { ...place, kind, ids }),
        created,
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
    run: (_state, args): Promise<void> | void => {
      if (isDropAction(args)) {
        return run(args);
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
