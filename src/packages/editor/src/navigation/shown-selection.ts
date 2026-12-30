// Between selections of the model and selections of the shown tree (03-editor 2.2): navigation
// walks what is shown, so a selection goes into the shown tree before a move key and comes back
// to the model after it. A click on the drawing names a screen id, which comes back the same way.
import type { Id } from '@ariadne-nsd/core';

import type { DocIndex } from '../model/doc-index';
import type { ContainerTree } from '../model/container-tree';
import { ownerOf } from '../model/container-tree';
import type { ShownIndex } from '../model/shown-index';
import { screenIdIn } from '../model/shown-index';
import type { Selection } from '../state/selection';
import {
  diagramOf,
  foldPath,
  selectBlock,
  focusOnly,
  selectedBlocks,
  selectFold,
  selectRange,
} from '../state/selection';
import { extendTo } from './extend-selection';
import { navigate } from './navigate';

/** The shown id drawn for a model or screen id: itself, or what it is folded into. */
export function visibleId(shown: ShownIndex, id: Id): Id | null {
  if (shown.index.blocks.has(id)) {
    return id;
  }
  return shown.hiddenBy.get(id) ?? null;
}

/** A model selection as a selection of the shown tree, or `null` when nothing of it is shown. */
export function toShown(
  shown: ShownIndex,
  real: DocIndex,
  selection: Selection | null,
): Selection | null {
  if (selection === null) {
    return null;
  }
  switch (selection.kind) {
    case 'blocks':
      return shownRange(shown, selection.anchor, selection.focus);
    case 'peek':
      if (
        selection.branch !== undefined &&
        shown.index.branches.has(screenIdIn(selection.path, selection.branch))
      ) {
        return { kind: 'branchLabel', branch: screenIdIn(selection.path, selection.branch) };
      }
      return shownRange(
        shown,
        screenIdIn(selection.path, selection.anchor),
        screenIdIn(selection.path, selection.focus),
      );
    case 'fold':
      return shownRange(shown, screenIdIn(foldPath(selection), selection.fold), null);
    case 'branchLabel': {
      if (shown.index.branches.has(selection.branch)) {
        return selection;
      }
      const block = real.branches.get(selection.branch)?.block.id;
      return block === undefined ? null : shownRange(shown, block, null);
    }
    case 'missingDefault':
      return shown.index.blocks.has(selection.block)
        ? selection
        : shownRange(shown, selection.block, null);
    case 'head':
      return selection;
  }
}

/** A range of the shown tree from two ids; a range over more than one place shrinks to `focus`. */
function shownRange(shown: ShownIndex, anchor: Id, focus: Id | null): Selection | null {
  const to = visibleId(shown, focus ?? anchor);
  if (to === null) {
    return null;
  }
  const from = visibleId(shown, anchor) ?? to;
  const owner = (id: Id): Id | undefined => shown.index.blocks.get(id)?.owner;
  return owner(from) === owner(to)
    ? selectRange(shown.index, from, to)
    : selectBlock(shown.index, to);
}

/** A selection of the shown tree as a model selection. */
export function fromShown(
  shown: ShownIndex,
  real: DocIndex,
  selection: Selection | null,
): Selection | null {
  if (selection === null) {
    return null;
  }
  switch (selection.kind) {
    case 'blocks': {
      const isRange = selection.anchor !== selection.focus;
      const plain = (id: Id): boolean => !shown.meanings.has(id) && real.blocks.has(id);
      if (isRange && plain(selection.anchor) && plain(selection.focus)) {
        const anchor = real.blocks.get(selection.anchor);
        const focus = real.blocks.get(selection.focus);
        if (anchor !== undefined && anchor.owner === focus?.owner) {
          return selectRange(real, selection.anchor, selection.focus);
        }
      }
      return selectionOfScreenId(shown, real, selection.focus);
    }
    case 'branchLabel': {
      const meaning = shown.meanings.get(selection.branch);
      if (meaning?.kind !== 'peek') {
        return selection;
      }
      const block = real.branches.get(meaning.id)?.block.id;
      return block === undefined ? null : { ...peekOf(meaning.path, block), branch: meaning.id };
    }
    case 'missingDefault': {
      const meaning = shown.meanings.get(selection.block);
      return meaning?.kind === 'peek' ? peekOf(meaning.path, meaning.id) : selection;
    }
    case 'head':
    case 'fold':
    case 'peek':
      return selection;
  }
}

function peekOf(path: ReadonlyArray<Id>, id: Id): Extract<Selection, { kind: 'peek' }> {
  return { kind: 'peek', path, anchor: id, focus: id };
}

/**
 * What selecting one shown thing selects in the model: a block, the blocks of a folded row,
 * a fold region, or blocks shown inside an opened call block. `null` for an unknown id.
 */
export function selectionOfScreenId(shown: ShownIndex, real: DocIndex, id: Id): Selection | null {
  const meaning = shown.meanings.get(id);
  if (meaning === undefined) {
    return real.blocks.has(id) ? selectBlock(real, id) : null;
  }
  switch (meaning.kind) {
    case 'row': {
      const seq = real.seqs.get(meaning.owner)?.seq;
      const first = seq?.blocks[0];
      const last = seq?.blocks.at(-1);
      if (first === undefined || last === undefined) {
        return null;
      }
      return meaning.path.length === 0
        ? selectRange(real, first.id, last.id)
        : { kind: 'peek', path: meaning.path, anchor: first.id, focus: last.id };
    }
    case 'fold':
      return selectFold(meaning.fold, meaning.path);
    case 'peek': {
      if (real.blocks.has(meaning.id)) {
        return peekOf(meaning.path, meaning.id);
      }
      const block = real.branches.get(meaning.id)?.block.id;
      return block === undefined ? null : peekOf(meaning.path, block);
    }
  }
}

/**
 * The selection one level out (`Esc`, UX ES1), walked on the shown tree like the move keys. Out
 * of the top level it goes to the whole body (all top-level blocks, without the header), then
 * to the header, which stands for the header and the diagram (M102 Q3). `null` when nothing is
 * further out (the header, or the whole body of a diagram without a header) or nothing is
 * selected.
 */
export function parentSelection(
  shown: ShownIndex,
  real: DocIndex,
  selection: Selection | null,
): Selection | null {
  const from = toShown(shown, real, selection);
  if (from === null || selection === null || selection.kind === 'head') {
    return null;
  }
  const result = navigate(shown.index, from, null, { kind: 'parent' });
  if (result.kind === 'select') {
    return fromShown(shown, real, result.selection);
  }
  // At the top level: the whole body, then the header.
  const diagram = diagramOf(real, selection);
  const body = diagram === null ? undefined : real.diagrams.get(diagram);
  const first = body?.body.blocks[0];
  const last = body?.body.blocks.at(-1);
  if (diagram === null || body === undefined || first === undefined || last === undefined) {
    return null;
  }
  const isWhole = selectedBlocks(real, selection).length >= body.body.blocks.length;
  if (!isWhole) {
    return selectRange(real, first.id, last.id);
  }
  return body.head === null ? null : { kind: 'head', diagram };
}

/**
 * A selection as it can be drawn: blocks inside something folded are the folded cell or row, and
 * a fold region that is not drawn (its band is off, or it is inside something folded) is its
 * blocks. `null` when nothing of it is shown.
 */
export function drawnSelection(
  shown: ShownIndex,
  real: DocIndex,
  tree: ContainerTree,
  selection: Selection,
): Selection | null {
  if (selection.kind !== 'fold') {
    return fromShown(shown, real, toShown(shown, real, selection));
  }
  const path = foldPath(selection);
  const screenId = screenIdIn(path, selection.fold);
  if (shown.meanings.has(screenId)) {
    return selection;
  }
  const node = tree.nodes.get(screenId);
  const blocks = (node === undefined ? null : ownerOf(node))?.seq?.blocks ?? [];
  const first = blocks[node?.lo ?? 0]?.id;
  const last = blocks[node?.hi ?? 0]?.id;
  if (first === undefined || last === undefined) {
    return null;
  }
  const range: Selection =
    path.length === 0
      ? selectRange(real, first, last)
      : { kind: 'peek', path, anchor: first, focus: last };
  return fromShown(shown, real, toShown(shown, real, range));
}

/**
 * A selection after what is folded has changed under it (undo, redo; BUG-54). One with an end
 * inside something folded becomes what is drawn there: the folded cell or row, or for a range
 * that also holds something beside it, the range with all of the cell. Any other stays as it is.
 */
export function selectionOnScreen(
  shown: ShownIndex,
  real: DocIndex,
  tree: ContainerTree,
  selection: Selection,
): Selection | null {
  if (selection.kind !== 'blocks' && selection.kind !== 'peek') {
    return drawnSelection(shown, real, tree, selection);
  }
  const path = selection.kind === 'peek' ? selection.path : [];
  const ends = [selection.anchor, selection.focus].map((id) => screenIdIn(path, id));
  if (!ends.some((id) => shown.hiddenBy.has(id))) {
    return selection;
  }
  const [anchor, focus] = ends.map((id) => visibleId(shown, id));
  const ownerOfShown = (id: Id | null | undefined): Id | undefined =>
    id === null || id === undefined ? undefined : shown.index.blocks.get(id)?.owner;
  if (
    anchor === null ||
    anchor === undefined ||
    focus === null ||
    focus === undefined ||
    anchor === focus ||
    ownerOfShown(anchor) !== ownerOfShown(focus)
  ) {
    return drawnSelection(shown, real, tree, selection);
  }
  const from = selectionOfScreenId(shown, real, anchor);
  const to = selectionOfScreenId(shown, real, focus);
  return from === null || to === null ? (to ?? from) : extendTo(tree, from, to);
}

/** The focus end of a range as it is drawn: a block inside a folded region is the region. */
export function drawnFocus(shown: ShownIndex, real: DocIndex, selection: Selection): Selection {
  const focus = focusOnly(selection);
  return fromShown(shown, real, toShown(shown, real, focus)) ?? focus;
}
