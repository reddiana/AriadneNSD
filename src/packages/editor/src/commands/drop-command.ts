// Running a drop (03-editor 3.2): one insert, wrap or move, so one undo step. Dragging itself is
// not a command; Esc before the drop does nothing.
import type { Content, Id, IdGenerator, Result } from '@ariadne-nsd/core';
import {
  addDefaultBranch,
  convertIfToCase,
  insertBlock,
  insertBranch,
  moveTo,
  wrap,
} from '@ariadne-nsd/core';

import type { DragSource, DropAction } from '../input/drop';
import type { DocIndex } from '../model/doc-index';
import { indexDoc, placeOf } from '../model/doc-index';
import type { After, EditorSession } from '../session/session';
import { foldBlocks, selectBlock, selectFold, selectRange } from '../state/selection';
import { emptyOfNewBranch } from './command-helpers';

/** The dropped or new blocks become the selection; a new block opens its text field. */
function afterDrop(isNew: boolean) {
  return (ok: { readonly content: Content; readonly touched: ReadonlyArray<Id> }): After => {
    const index = indexDoc(ok.content);
    const blocks = ok.touched.filter((id) => index.blocks.has(id));
    const [first] = blocks;
    const last = blocks.at(-1);
    if (first === undefined || last === undefined) {
      return { selection: null };
    }
    const selection =
      placeOf(index, first).owner === placeOf(index, last).owner
        ? selectRange(index, first, last)
        : selectBlock(index, first);
    return isNew
      ? {
          selection,
          edit: { field: { kind: 'block', block: first }, caret: 'end', joinsLast: true },
        }
      : { selection };
  };
}

/** After a fold region is dropped: the region stays selected, wherever it went. */
function afterFoldDrop(fold: Id) {
  return (ok: { readonly content: Content }): After =>
    indexDoc(ok.content).folds.has(fold)
      ? { selection: selectFold(fold, []) }
      : afterDrop(false)({ content: ok.content, touched: [] });
}

/** What a source does when it lands on block `to` (`side` of it). */
function land(content: Content, source: DragSource, to: Id, ids: IdGenerator): Result {
  return source.kind === 'new'
    ? insertBlock(content, { to, side: 'after', kind: source.blockKind, ids })
    : moveTo(content, { target: source.target, to, side: 'after', ids });
}

/**
 * Whether a move drops blocks right where they are: next to the block just before or after them.
 * Nothing changes then, whatever regions the place names (interaction rules 7).
 */
function isDroppedBack(index: DocIndex, action: Extract<DropAction, { kind: 'move' }>): boolean {
  const { target } = action;
  const ids = target.kind === 'fold' ? foldBlocks(index, target.fold) : [target.first, target.last];
  const ends = ids.flatMap((id) => index.blocks.get(id) ?? []);
  const to = index.blocks.get(action.to);
  const [first] = ends;
  if (to === undefined || to.owner !== first?.owner) {
    return false;
  }
  const at = ends.map((place) => place.index);
  return action.side === 'before'
    ? to.index === Math.max(...at) + 1
    : to.index === Math.min(...at) - 1;
}

/**
 * Drops into a branch made beside `branch` (UX BL5), one undo step. As with an insert on a label,
 * an If becomes a Case and the status bar says so, and a branch put beside the default goes on
 * its left (M87 F6).
 */
function intoNewBranch(
  session: EditorSession,
  action: Extract<DropAction, { kind: 'intoNewBranch' }>,
  content: Content,
): boolean {
  const place = session.index().branches.get(action.branch);
  if (place === undefined) {
    return false;
  }
  const isIf = place.block.kind === 'if';
  // One generator for both steps, so the second never reuses an id of the first.
  const ids = session.ids();
  const made = isIf
    ? convertIfToCase(content, { block: place.block.id, ids })
    : insertBranch(content, { branch: action.branch, side: 'after', ids });
  const [branch] = made.ok ? made.touched : [];
  if (!made.ok || branch === undefined) {
    if (!made.ok) {
      session.refuse(made.reason);
    }
    return false;
  }
  const empty = emptyOfNewBranch(made.content, branch);
  const { source } = action;
  // A process block is the empty block of the new branch.
  const filled: Result =
    source.kind === 'new' && source.blockKind === 'process'
      ? { ok: true, content: made.content, touched: [empty] }
      : land(made.content, source, empty, ids);
  const isApplied = session.commit(
    filled,
    source.kind === 'blocks' && source.target.kind === 'fold'
      ? afterFoldDrop(source.target.fold)
      : afterDrop(source.kind === 'new'),
  );
  if (isApplied && isIf) {
    session.notify('notice.convertedIfToCase');
  } else if (isApplied && place.isDefault) {
    session.notify('notice.defaultStaysLast');
  }
  return isApplied;
}

/**
 * Runs what a drop does. Returns whether the document changed: `false` when the drop was refused
 * or left the blocks where they were (dropped back in their own place, no undo step).
 */
export function runDrop(session: EditorSession, action: DropAction): boolean {
  if (session.state.readOnly) {
    session.notify('reason.readOnly', 'warn');
    return false;
  }
  const content = session.state.doc.content;
  return runAction(session, action, content) && session.state.doc.content !== content;
}

/** Commits the drop's command. Returns whether it was taken, even when nothing moved. */
function runAction(session: EditorSession, action: DropAction, content: Content): boolean {
  switch (action.kind) {
    case 'insert':
      return session.commit(
        insertBlock(content, {
          to: action.to,
          side: action.side,
          ...(action.inside === undefined ? {} : { inside: action.inside }),
          besideEmpty: action.besideEmpty === true,
          kind: action.blockKind,
          ids: session.ids(),
        }),
        afterDrop(true),
      );
    case 'wrap':
      return session.commit(
        wrap(content, { target: action.target, kind: action.blockKind, ids: session.ids() }),
        afterDrop(true),
      );
    case 'move':
      return session.commit(
        moveTo(content, {
          target: action.target,
          to: action.to,
          side: action.side,
          ...(action.inside === undefined || isDroppedBack(session.index(), action)
            ? {}
            : { inside: action.inside }),
          besideEmpty: action.besideEmpty === true,
          ids: session.ids(),
        }),
        // A dragged fold region stays selected as a region (M87 F2).
        action.target.kind === 'fold' ? afterFoldDrop(action.target.fold) : afterDrop(false),
      );
    case 'intoNewBranch':
      return intoNewBranch(session, action, content);
    case 'intoMissingDefault': {
      // One generator for both steps, so the second never reuses an id of the first.
      const ids = session.ids();
      const made = addDefaultBranch(content, { block: action.caseBlock, ids });
      if (!made.ok) {
        session.refuse(made.reason);
        return false;
      }
      const empty = made.touched[1];
      if (empty === undefined) {
        return false;
      }
      return session.commit(
        land(made.content, action.source, empty, ids),
        afterDrop(action.source.kind === 'new'),
      );
    }
  }
}
