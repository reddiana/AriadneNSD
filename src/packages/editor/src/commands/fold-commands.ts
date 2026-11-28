// The fold commands (interaction rules "접기 · 펼치기", R-EDIT-13, R-EDIT-14, R-EDIT-15,
// R-EDIT-16): fold and unfold, open call blocks in place, make and remove fold regions, and show
// or hide the name bands. Folding, opening and the name bands change the view state only; each
// change is an undo step (UX UN1, UN2). Making and removing a region changes the content.
import type { Content, Id, Path, View } from '@ariadne-nsd/core';
import { headName, makeFold, makeSiteFold, removeFold } from '@ariadne-nsd/core';

import type { CommandSpec } from '../contracts';
import type { EditorMessage } from '../i18n/messages';
import { message } from '../i18n/messages';
import type { DocIndex } from '../model/doc-index';
import { branchTarget, indexDoc } from '../model/doc-index';
import type { ContainerTree } from '../model/container-tree';
import type { FoldItem, FoldTarget } from '../model/tree-targets';
import { chainOf, foldTargets, regionOf } from '../model/tree-targets';
import { kindNames } from './command-helpers';
import type { After, EditorSession } from '../session/session';
import type { EditorState } from '../state/editor-state';
import type { Selection } from '../state/selection';
import { foldBlocks, foldPath, selectFold, selectRange, targetOf } from '../state/selection';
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
type ToRemove = { readonly fold: Id } | { readonly reason: EditorMessage };

/**
 * The fold region a "remove" acts on (interaction rules "접기 · 펼치기" 풀기): the selected region,
 * or the smallest region holding the selection. Inside an opened call block the regions of that
 * call site go, the copies of the Method's included (ADR-0047); a region of the Method itself is
 * not drawn there, so it is refused only if a caller names one (R-EDIT-16).
 */
export function regionToRemove(
  tree: ContainerTree,
  index: DocIndex,
  selection: Selection | null,
): ToRemove {
  if (selection === null) {
    return { reason: 'reason.nothingSelected' };
  }
  if (selection.kind === 'fold') {
    if (foldPath(selection).length > 0 && !index.siteFolds.has(selection.fold)) {
      return { reason: 'reason.methodFoldHere' };
    }
    return { fold: selection.fold };
  }
  if (selection.kind === 'head') {
    return { reason: 'reason.notOnHead' };
  }
  const region = regionOf(chainOf(tree, selection));
  return region === null ? { reason: 'reason.noFoldRegion' } : { fold: region.ref };
}

/**
 * What the status bar says after folding or unfolding: just that it did, or, when it acted on
 * something other than what was selected, on what (interaction rules C1 and T4).
 */
function foldNotice(session: EditorSession, target: FoldTarget, close: boolean): EditorMessage {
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
    case 'branch':
      // A parallel block's branches have no label.
      if (index.branches.get(of.branch)?.block.kind === 'parallel') {
        return close ? 'notice.foldedParallelBranch' : 'notice.unfoldedParallelBranch';
      }
      return message(close ? 'notice.foldedBranch' : 'notice.unfoldedBranch', {
        label: session.labelText(of.branch),
      });
    case 'block': {
      const kind = index.blocks.get(of.block)?.block.kind ?? '';
      if (kind === 'endless') {
        return close ? 'notice.foldedEndless' : 'notice.unfoldedEndless';
      }
      if (kind === 'parallel') {
        return close ? 'notice.foldedParallel' : 'notice.unfoldedParallel';
      }
      return message(close ? 'notice.foldedInside' : 'notice.unfoldedInside', {
        kind: kindNames[kind] ?? kind,
      });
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

  const whenFolding = (state: EditorState): Applies => {
    const selection = state.selection;
    if (selection === null) {
      return 'reason.nothingSelected';
    }
    if (selection.kind === 'head') {
      return 'reason.notOnHead';
    }
    return targetsOf(selection).length > 0 ? true : 'reason.nothingToFold';
  };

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
      session.notify(
        message('notice.openedAgain', { name: headName(head), count: depth.count }),
        'warn',
      );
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
    context: ['blocks', 'branchLabel', 'fold', 'missingDefault', 'peek'],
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
      return { selection: state.selection };
    }
    const view = state.doc.view;
    return {
      selection: selectFold(made, path),
      // A folded branch or loop body (`owner`) opens, so the new region and its name show.
      view: { ...view, folded: [...view.folded.filter((id) => id !== owner), made] },
      edit: {
        field: { kind: 'fold', fold: made, ...(path.length === 0 ? {} : { path }) },
        caret: 'selectAll',
        joinsLast: true,
      },
    };
  };

  const makeSpec = spec('fold.make', {
    edits: true,
    // A region of an opened call site is made on its blocks (R-EDIT-16).
    onPeek: true,
    when: (state) => {
      const selection = state.selection;
      if (selection === null) {
        return 'reason.nothingSelected';
      }
      switch (selection.kind) {
        // On a branch label the blocks of the branch (UX BL4).
        case 'blocks':
        case 'peek':
        case 'branchLabel':
          return true;
        case 'fold':
          return 'reason.foldExists';
        case 'head':
        case 'missingDefault':
          return 'reason.selectBlocksToFold';
      }
    },
    run: (state) => {
      const selection = state.selection;
      if (selection?.kind === 'peek') {
        const [call] = selection.path;
        if (call === undefined) {
          return;
        }
        const result = makeSiteFold(content(), {
          call,
          via: selection.path.slice(1),
          first: selection.anchor,
          last: selection.focus,
          ids: session.ids(),
        });
        if (session.commit(result, (ok) => afterMade(state, ok.touched[0], selection.path))) {
          session.notify('notice.siteFoldMade');
        }
        return;
      }
      const target =
        selection?.kind === 'branchLabel'
          ? branchTarget(index(), selection.branch)
          : targetOf(selection);
      if (target === null) {
        return;
      }
      const result = makeFold(content(), { target, ids: session.ids() });
      const isMade = session.commit(result, (ok) => {
        const [made] = ok.touched;
        const owner = made === undefined ? undefined : indexDoc(ok.content).folds.get(made);
        return afterMade(state, made, [], owner);
      });
      if (isMade) {
        session.notify('notice.foldMade');
      }
    },
    menu: { menu: 'view', group: 2, order: 1 },
    context: ['blocks', 'peek', 'branchLabel'],
  });

  const removeSpec = spec('fold.remove', {
    edits: true,
    onPeek: true,
    when: (state) => {
      const found = regionToRemove(session.tree(), index(), state.selection);
      return 'fold' in found ? true : found.reason;
    },
    run: (state) => {
      const found = regionToRemove(session.tree(), index(), state.selection);
      if (!('fold' in found)) {
        return;
      }
      const fold = found.fold;
      const name = session.foldName(fold);
      const selection = state.selection;
      const isSelected = selection?.kind === 'fold';
      const path = selection === null ? [] : selection.kind === 'fold' ? foldPath(selection) : [];
      const isApplied = session.commit(removeFold(content(), { fold }), (ok) => {
        const [first, last] = ok.touched;
        if (!isSelected || first === undefined || last === undefined) {
          return { selection };
        }
        return {
          selection:
            path.length === 0
              ? selectRange(indexDoc(ok.content), first, last)
              : { kind: 'peek', path, anchor: first, focus: last },
        };
      });
      if (isApplied) {
        session.notify(message('notice.foldRemoved', { name }));
      }
    },
    menu: { menu: 'view', group: 2, order: 2 },
    context: ['blocks', 'fold', 'peek'],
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

  return [toggleSpec, openSpec, closeSpec, makeSpec, removeSpec, bandsSpec];
}
