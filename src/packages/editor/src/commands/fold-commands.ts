// The fold commands (interaction rules "접기 · 펼치기", R-EDIT-13, R-EDIT-14, R-EDIT-15,
// R-EDIT-16): fold and unfold, open call blocks in place, make and remove fold regions, and show
// or hide the name bands. Folding, opening and the name bands change the view state only; each
// change is an undo step (UX UN1, UN2). Making and removing a region changes the content.
import type { Content, Id, OkResult, Path, View } from '@ariadne-nsd/core';
import {
  hasUnlabeledBranches,
  headName,
  isControlKind,
  makeFold,
  makeSiteFold,
  removeFold,
} from '@ariadne-nsd/core';

import type { CommandSpec, ContextTitle } from '../contracts';
import type { NoticeMessage, RefusalMessage } from '../i18n/messages';
import { message } from '../i18n/messages';
import type { DocIndex } from '../model/doc-index';
import type { ContainerTree } from '../model/container-tree';
import type { FoldItem, FoldTarget } from '../model/tree-targets';
import { foldTargets } from '../model/tree-targets';
import type { After, EditorSession } from '../session/session';
import { keep } from '../session/session';
import type { EditorState } from '../state/editor-state';
import type { Selection } from '../state/selection';
import { foldBlocks, foldPath, selectFold, selectRange } from '../state/selection';
import type { Taken } from './command-table';
import { applies, blocksOf, rows, take, whyNot } from './command-table';
import type { Applies } from './spec';
import { always, spec } from './spec';

/** What the fold commands need. */
export type FoldDeps = { readonly session: EditorSession };

function itemKey(item: FoldItem): string {
  switch (item.kind) {
    case 'seq':
    case 'fold':
      return item.entry;
    case 'call':
      return item.path.join('/');
  }
}

function samePath(a: Path, b: Path): boolean {
  return a.length === b.length && a.every((id, at) => id === b[at]);
}

function isClosed(view: View, item: FoldItem): boolean {
  switch (item.kind) {
    case 'seq':
    case 'fold':
      return view.folded.includes(item.entry);
    case 'call':
      return !view.opened.some((path) => samePath(path, item.path));
  }
}

/** The view with the items of a target folded or closed (`close`), or unfolded or opened. */
function withItems(view: View, items: ReadonlyArray<FoldItem>, close: boolean): View {
  const ids = items.flatMap((item) => (item.kind === 'call' ? [] : [itemKey(item)]));
  const paths = items.flatMap((item) => (item.kind === 'call' ? [item.path] : []));
  const folded = close
    ? [...view.folded, ...ids.filter((id) => !view.folded.includes(id))]
    : view.folded.filter((id) => !ids.includes(id));
  const kept = view.opened.filter((path) => !paths.some((other) => samePath(path, other)));
  const opened = close ? kept : [...kept, ...paths];
  return { ...view, folded, opened };
}

/**
 * How many times the Method a newly opened call calls is now shown along its path: the diagram
 * itself counts once if it is that Method, and every call of it on the path once (UX Q14).
 */
function depthOf(
  index: DocIndex,
  path: Path,
): { readonly count: number; readonly method: Id } | null {
  const last = index.blocks.get(path.at(-1) ?? '')?.block;
  if (last?.kind !== 'call' || last.target.kind !== 'local') {
    return null;
  }
  const method = last.target.diagram;
  const home = index.blocks.get(path[0] ?? '')?.diagram;
  let count = home === method ? 1 : 0;
  for (const id of path) {
    const call = index.blocks.get(id)?.block;
    if (call?.kind === 'call' && call.target.kind === 'local' && call.target.diagram === method) {
      count += 1;
    }
  }
  return { count, method };
}

/** The region a "remove" acts on, or why there is none. */
type ToRemove = { readonly fold: Id } | { readonly reason: RefusalMessage };

/**
 * What "접기 영역 풀기" takes (interaction rules "접기 · 펼치기" 풀기; table 2: a fold region, going
 * up): the selected region, or the smallest region holding the selection. Inside an opened call
 * block the regions of that call site go, the copies of the Method's included (ADR-0047); a
 * region of the Method itself is not drawn there, so it is refused only if a caller names one
 * (R-EDIT-16).
 */
function regionTaken(
  tree: ContainerTree,
  index: DocIndex,
  selection: Selection | null,
): Taken | { readonly reason: RefusalMessage } {
  if (
    selection?.kind === 'fold' &&
    foldPath(selection).length > 0 &&
    !index.siteFolds.has(selection.fold)
  ) {
    return { reason: 'reason.methodFoldHere' };
  }
  return take(rows.removeFold, tree, selection);
}

/** The fold region a "remove" acts on, or why there is none. */
export function regionToRemove(
  tree: ContainerTree,
  index: DocIndex,
  selection: Selection | null,
): ToRemove {
  const found = regionTaken(tree, index, selection);
  if ('reason' in found) {
    return found;
  }
  return found.link.kind === 'region'
    ? { fold: found.link.node.ref }
    : { reason: 'reason.noFoldRegion' };
}

/**
 * What the status bar says after folding or unfolding: just that it did, or, when it acted on
 * something other than what was selected, on what (interaction rules C1 and T4).
 */
function foldNotice(session: EditorSession, target: FoldTarget, close: boolean): NoticeMessage {
  const index = session.index();
  const of = target.of;
  if (of.kind === 'call' || target.isSelected) {
    return close ? 'notice.folded' : 'notice.unfolded';
  }
  switch (of.kind) {
    case 'fold':
      return message(close ? 'notice.foldedRegion' : 'notice.unfoldedRegion', {
        name: session.foldName(of.fold),
      });
    case 'branch': {
      // A branch without a label is named by its block's kind.
      const holder = index.branches.get(of.branch)?.block;
      if (holder !== undefined && hasUnlabeledBranches(holder)) {
        return close
          ? `notice.foldedUnlabeledBranch.${holder.kind}`
          : `notice.unfoldedUnlabeledBranch.${holder.kind}`;
      }
      return message(close ? 'notice.foldedBranch' : 'notice.unfoldedBranch', {
        label: session.labelText(of.branch),
      });
    }
    case 'block': {
      // Each control kind has its own words.
      const kind = index.blocks.get(of.block)?.block.kind;
      if (kind === undefined || !isControlKind(kind)) {
        return close ? 'notice.folded' : 'notice.unfolded';
      }
      return close ? `notice.foldedInside.${kind}` : `notice.unfoldedInside.${kind}`;
    }
  }
}

/** What the context menu calls folding or unfolding a target: it says what, as it goes up (C1). */
function foldTitle(index: DocIndex, view: View, target: FoldTarget): ContextTitle | null {
  const way = target.items.some((item) => isClosed(view, item)) ? 'open' : 'close';
  const { of, isSelected } = target;
  switch (of.kind) {
    case 'call':
      return { title: `command.view.fold.${way}.call` };
    case 'branch':
      return { title: `command.view.fold.${way}.branch` };
    case 'fold':
      return { title: `command.view.fold.${way}.${isSelected ? 'region' : 'outerRegion'}` };
    case 'block': {
      const kind = index.blocks.get(of.block)?.block.kind;
      return kind === undefined || !isControlKind(kind)
        ? null
        : { title: `command.view.fold.${way}.${isSelected ? 'named' : 'outer'}`, of: kind };
    }
  }
}

/** Makes the fold commands. */
export function foldCommands(deps: FoldDeps): ReadonlyArray<CommandSpec> {
  const { session } = deps;
  const index = (): DocIndex => session.index();
  const content = (): Content => session.state.doc.content;
  const targetsOf = (selection: Selection | null): ReadonlyArray<FoldTarget> =>
    foldTargets(session.tree(), index(), selection);

  /** What folds in whose place is `foldTargets`; why nothing does is the row of the table. */
  const whenFolding = (state: EditorState): Applies =>
    targetsOf(state.selection).length > 0 ? true : whyNot(rows.fold, state.selection);

  /** Folds or closes (`close`), or unfolds or opens, a target and says so. */
  const fold = (state: EditorState, target: FoldTarget, close: boolean): void => {
    const view = withItems(state.doc.view, target.items, close);
    let selection = state.selection;
    if (close && target.afterClose !== null) {
      selection = target.afterClose;
    } else if (!close && selection?.kind === 'fold' && !view.bands) {
      // Without name bands an unfolded region is not drawn: its blocks stay selected.
      const blocks = foldBlocks(index(), selection.fold);
      const [first] = blocks;
      const last = blocks.at(-1);
      const path = foldPath(selection);
      if (first === undefined || last === undefined) {
        selection = null;
      } else {
        selection =
          path.length === 0
            ? selectRange(index(), first, last)
            : { kind: 'peek', path, anchor: first, focus: last };
      }
    }
    // Said about the document as it was, before the change.
    const notice = foldNotice(session, target, close);
    session.setView(view, selection);
    const [only] = target.items;
    if (only?.kind === 'call' && target.items.length === 1) {
      notifyCall(only.path, close);
      return;
    }
    session.notify(notice);
  };

  /** Opening the same Method a third time along the path tells so, after opening (UX Q14). */
  const notifyCall = (path: Path, close: boolean): void => {
    if (close) {
      session.notify('notice.closed');
      return;
    }
    const depth = depthOf(index(), path);
    const head = depth === null ? null : (index().diagrams.get(depth.method)?.head ?? null);
    if (depth !== null && head !== null && depth.count >= 3) {
      session.notify(message('notice.openedAgain', { name: headName(head), count: depth.count }));
      return;
    }
    session.notify('notice.opened');
  };

  const toggleSpec = spec('view.fold.toggle', {
    edits: false,
    when: whenFolding,
    run: (state) => {
      const [target] = targetsOf(state.selection);
      if (target !== undefined) {
        const isFolded = target.items.some((item) => isClosed(state.doc.view, item));
        fold(state, target, !isFolded);
      }
    },
    menu: { menu: 'view', group: 1, order: 1 },
    row: rows.fold,
    contextTitle: (state) => {
      const [target] = targetsOf(state.selection);
      return target === undefined ? null : foldTitle(index(), state.doc.view, target);
    },
  });

  const openSpec = spec('view.fold.open', {
    edits: false,
    when: (state) => {
      const applies = whenFolding(state);
      if (applies !== true) {
        return applies;
      }
      return targetsOf(state.selection).some((target) =>
        target.items.some((item) => isClosed(state.doc.view, item)),
      )
        ? true
        : 'reason.nothingToUnfold';
    },
    run: (state) => {
      const target = targetsOf(state.selection).find((t) =>
        t.items.some((item) => isClosed(state.doc.view, item)),
      );
      if (target !== undefined) {
        fold(state, target, false);
      }
    },
  });

  const closeSpec = spec('view.fold.close', {
    edits: false,
    when: (state) => {
      const applies = whenFolding(state);
      if (applies !== true) {
        return applies;
      }
      return targetsOf(state.selection).some((target) =>
        target.items.some((item) => !isClosed(state.doc.view, item)),
      )
        ? true
        : 'reason.nothingToFold';
    },
    run: (state) => {
      const target = targetsOf(state.selection).find((t) =>
        t.items.some((item) => !isClosed(state.doc.view, item)),
      );
      if (target !== undefined) {
        fold(state, target, true);
      }
    },
  });

  /** After making a region: select it, fold it and open its name (interaction rules 4). */
  const afterMade = (state: EditorState, made: Id | undefined, path: Path, owner?: Id): After => {
    if (made === undefined) {
      return {};
    }
    const view = state.doc.view;
    return {
      selection: selectFold(made, path),
      // A folded branch or loop body (`owner`) opens, so the new region and its name show.
      view: { ...view, folded: [...view.folded.filter((id) => id !== owner), made] },
      edit: 'created',
    };
  };

  const makeSpec = spec('fold.make', {
    edits: true,
    // A region of an opened call site is made on its blocks (R-EDIT-16).
    onPeek: true,
    // On a branch label the blocks of the branch (UX BL4).
    row: rows.makeFold,
    when: (state) => applies(rows.makeFold, session.tree(), state.selection),
    run: (state) => {
      const found = take(rows.makeFold, session.tree(), state.selection);
      const target = 'reason' in found ? null : blocksOf(found.link);
      if ('reason' in found || target?.kind !== 'blocks') {
        return;
      }
      // The branch or loop body the blocks are in, by its id as drawn: folded, it opens so that
      // the new region shows (interaction rules 4), also inside an opened call block.
      const owner = found.link.kind === 'range' ? found.link.owner.id : found.link.node.id;
      // Blocks shown inside an opened call block: the region is of that call site.
      const path = found.link.kind === 'range' ? found.link.path : found.link.node.path;
      const [call] = path;
      if (call !== undefined) {
        const result = makeSiteFold(content(), {
          call,
          via: path.slice(1),
          first: target.first,
          last: target.last,
          ids: session.ids(),
        });
        if (session.commit(result, (ok) => afterMade(state, ok.touched[0], path, owner))) {
          session.notify('notice.siteFoldMade');
        }
        return;
      }
      const result = makeFold(content(), { target, ids: session.ids() });
      const isMade = session.commit(result, (ok) => afterMade(state, ok.touched[0], [], owner));
      if (isMade) {
        session.notify('notice.foldMade');
      }
    },
    menu: { menu: 'view', group: 2, order: 1 },
  });

  const removeSpec = spec('fold.remove', {
    edits: true,
    onPeek: true,
    row: rows.removeFold,
    when: (state) => {
      const found = regionTaken(session.tree(), index(), state.selection);
      return 'reason' in found ? found.reason : true;
    },
    run: (state) => {
      const found = regionTaken(session.tree(), index(), state.selection);
      if ('reason' in found || found.link.kind !== 'region') {
        return;
      }
      const fold = found.link.node.ref;
      const name = session.foldName(fold);
      // The selected region goes: its blocks are selected in its place, where it was seen.
      const { isSelected } = found;
      const path = isSelected ? found.link.node.path : [];
      const after = (ok: OkResult): After => {
        const [first, last] = ok.touched;
        return first === undefined || last === undefined
          ? keep
          : { selection: { kind: 'peek', path, anchor: first, focus: last } };
      };
      const isApplied = session.commit(
        removeFold(content(), { fold }),
        !isSelected ? keep : path.length === 0 ? {} : after,
      );
      if (isApplied) {
        session.notify(message('notice.foldRemoved', { name }));
      }
    },
    menu: { menu: 'view', group: 2, order: 2 },
  });

  const bandsSpec = spec('view.bands', {
    edits: false,
    when: always,
    run: (state) => {
      const view = state.doc.view;
      session.setView({ ...view, bands: !view.bands });
    },
    checked: (state) => state.doc.view.bands,
    menu: { menu: 'view', group: 3, order: 1 },
  });

  const commentsSpec = spec('view.comments', {
    edits: false,
    when: always,
    run: (state) => {
      const view = state.doc.view;
      session.setView({ ...view, comments: !view.comments });
    },
    checked: (state) => state.doc.view.comments,
    menu: { menu: 'view', group: 3, order: 2 },
  });

  return [toggleSpec, openSpec, closeSpec, makeSpec, removeSpec, bandsSpec, commentsSpec];
}
