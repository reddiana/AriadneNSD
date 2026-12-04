// Places in the container tree (ADR-0054). A place is "between two items of a container"; said to
// core it is a block, a side, and the innermost fold region that takes the blocks in (`inside`,
// core `Place`). Here: where inserted and pasted blocks go (interaction rules "삽입 위치", C2),
// and the one step of the move command up and down. The keys and a drop name places this way.
import type { Id, Place as CorePlace, Side, Target } from '@ariadne-nsd/core';

import type { Selection, SelectionKind } from '../state/selection';
import { targetOf } from '../state/selection';
import type { ContainerNode, ContainerTree } from './container-tree';
import { ownerOf, regionsOn, shownParent } from './container-tree';
import { isEmptyBlock } from './doc-index';

/** A place with its fold region always said. */
export type Place = CorePlace & { readonly inside: Id | null };

/**
 * A place to put new or pasted blocks. `besideEmpty`: an empty block at `to` stays. Only an empty
 * block that is itself what is selected gives up its place, not one at the edge of a selected
 * fold region or of more than one selected block.
 */
export type Insertion = Place & { readonly besideEmpty: boolean };

/** The fold region a container stands for in core, `null` for a sequence's owner. */
function regionOf(container: ContainerNode | null): Id | null {
  return container?.kind === 'fold' ? container.ref : null;
}

/**
 * Beside a block range or a fold region, in the container holding it (T1): beside a block that is
 * the container the block lies in, drawn or not (UX MD1); beside a region it is the container
 * around the region, so a region around it that ends at the same edge takes the blocks in
 * (UX DF1).
 */
export function placeBeside(tree: ContainerTree, target: Target, side: Side): Insertion | null {
  const first = tree.nodes.get(target.kind === 'fold' ? target.fold : target.first);
  const last = tree.nodes.get(target.kind === 'fold' ? target.fold : target.last);
  const owner = first === undefined ? null : ownerOf(first);
  const blocks = owner?.seq?.blocks;
  if (first === undefined || last === undefined || blocks === undefined) {
    return null;
  }
  if (ownerOf(last) !== owner) {
    return null;
  }
  const lo = Math.min(first.lo, last.lo);
  const hi = Math.max(first.hi, last.hi);
  const edge = blocks[side === 'after' ? hi : lo];
  // The node at that edge: the region itself, or the first or last block of the range.
  const near = first.lo <= last.lo === (side === 'before') ? first : last;
  return edge === undefined
    ? null
    : {
        to: edge.id,
        side,
        inside: regionOf(near.parent),
        besideEmpty: target.kind === 'fold' || lo !== hi,
      };
}

/**
 * The very start of a diagram body, in no fold region (UX HD1). An empty first block stays when
 * the body has other blocks, as at the end (UX DE3); only a body that is just one empty block is
 * filled.
 */
export function placeAtStart(tree: ContainerTree, diagram: Id): Insertion | null {
  const blocks = tree.nodes.get(diagram)?.seq?.blocks;
  const first = blocks?.[0];
  if (blocks === undefined || first === undefined) {
    return null;
  }
  const isEmpty = first.kind === 'process' && first.text === '';
  const isOnly = isEmpty && blocks.length === 1;
  return {
    to: first.id,
    side: isOnly ? 'after' : 'before',
    inside: null,
    besideEmpty: isEmpty && !isOnly,
  };
}

/**
 * The very end of a diagram body, in no fold region (UX PS1). An empty last block stays, as next
 * to anything not itself selected (UX TG4); only a body that is just one empty block is filled
 * (UX DE1, M99 Q1).
 */
export function placeAtEnd(tree: ContainerTree, diagram: Id): Insertion | null {
  const blocks = tree.nodes.get(diagram)?.seq?.blocks;
  const last = blocks?.at(-1);
  if (blocks === undefined || last === undefined) {
    return null;
  }
  const isEmpty = last.kind === 'process' && last.text === '';
  return { to: last.id, side: 'after', inside: null, besideEmpty: isEmpty && blocks.length > 1 };
}

/**
 * The inside end of a fold region: after its last block, in the region but in no region inside it
 * that ends there. Only a drop names this place (UX DF1). An empty last block stays (UX TG4).
 */
export function placeInsideEnd(tree: ContainerTree, fold: Id): Insertion | null {
  const region = tree.nodes.get(fold);
  const last = region === undefined ? undefined : ownerOf(region)?.seq?.blocks[region.hi];
  return last === undefined
    ? null
    : { to: last.id, side: 'after', inside: fold, besideEmpty: true };
}

/**
 * Where blocks can be put: a place, a new branch beside a branch label that takes them (UX BL2,
 * BL3), or the default branch the empty default cell stands for, made first (UX CD1). Inserting,
 * pasting and dropping all end in one of these (C2).
 */
export type PutSpot =
  | { readonly kind: 'place'; readonly place: Insertion }
  | { readonly kind: 'newBranch'; readonly branch: Id; readonly side: Side }
  | { readonly kind: 'defaultCell'; readonly block: Id };

/** Where inserting or pasting on a selection puts the blocks: one row of the table each. */
export type Spot =
  | {
      readonly kind: 'place';
      readonly place: Insertion;
      /**
       * Next to what is selected, or at the end: a new process block goes beside an empty block
       * there instead of writing in it (UX KP2). Not so below a header, whose body it fills.
       */
      readonly isBeside: boolean;
    }
  | Exclude<PutSpot, { kind: 'place' }>
  /** There is no place: above a header, or nothing to put them next to. */
  | { readonly kind: 'nowhere'; readonly reason: 'aboveHead' | 'nothing' };

/**
 * The table of places to insert at (interaction rules "삽입 위치"): the selected element and the
 * side give the place. With nothing selected it is the end of `current`, the diagram used last.
 * Blocks shown inside an opened call block cannot be edited (C5).
 */
export function spotOf(
  tree: ContainerTree,
  selection: Selection | null,
  side: Side,
  current: Id | null,
): Spot {
  const at = (place: Insertion | null, isBeside: boolean): Spot =>
    place === null ? { kind: 'nowhere', reason: 'nothing' } : { kind: 'place', place, isBeside };
  switch (selection?.kind) {
    case undefined:
      return at(current === null ? null : placeAtEnd(tree, current), true);
    case 'branchLabel':
      return { kind: 'newBranch', branch: selection.branch, side };
    case 'missingDefault':
      return { kind: 'defaultCell', block: selection.block };
    case 'head':
      return side === 'before'
        ? { kind: 'nowhere', reason: 'aboveHead' }
        : at(placeAtStart(tree, selection.diagram), false);
    case 'blocks':
    case 'fold':
    case 'peek': {
      const target = targetOf(selection);
      return at(target === null ? null : placeBeside(tree, target, side), true);
    }
  }
}

/**
 * The nearest drawn region holding the blocks `lo..hi` and more; `null`: the sequence itself. A
 * region that is exactly those blocks goes with them, so it is not around them.
 */
function drawnAround(
  regions: ReadonlyArray<ContainerNode>,
  lo: number,
  hi: number,
): ContainerNode | null {
  let around: ContainerNode | null = null;
  for (const region of regions) {
    const holds = region.lo <= lo && hi <= region.hi && !(region.lo === lo && region.hi === hi);
    if (
      holds &&
      region.isShown &&
      (around === null || region.hi - region.lo < around.hi - around.lo)
    ) {
      around = region;
    }
  }
  return around;
}

/**
 * Whether a place is where the target already is (interaction rules 7): right before or after its
 * blocks, in the drawn container they are in. Moving them there changes nothing. A region that is
 * not drawn is as if it were not there (T4), so only drawn ones tell places with the same block
 * order apart: beside the last block of a drawn region is inside it, beside the region is not. A
 * drawn region that the blocks are only partly in is another place: it changes.
 * An empty block that gives up its place is another place: the blocks take it, and it goes.
 */
export function isSamePlace(tree: ContainerTree, target: Target, place: Insertion): boolean {
  const a = tree.nodes.get(target.kind === 'fold' ? target.fold : target.first);
  const b = tree.nodes.get(target.kind === 'fold' ? target.fold : target.last);
  const to = tree.nodes.get(place.to);
  const owner = a === undefined ? null : ownerOf(a);
  if (a === undefined || b === undefined || to === undefined || owner === null) {
    return false;
  }
  if (ownerOf(to) !== owner) {
    return false;
  }
  const lo = Math.min(a.lo, b.lo);
  const hi = Math.max(a.hi, b.hi);
  const isBeside = place.side === 'before' ? to.lo === hi + 1 : to.lo === lo - 1;
  const isReplaced = !place.besideEmpty && to.block !== null && isEmptyBlock(to.block);
  // A drawn region cut by the range gets smaller (or the range joins it) wherever they are put.
  const isCut = regionsOn(owner).some(
    (r) =>
      r.isShown &&
      r.lo <= hi &&
      lo <= r.hi &&
      !(lo <= r.lo && r.hi <= hi) &&
      !(r.lo <= lo && hi <= r.hi),
  );
  if (!isBeside || isReplaced || isCut) {
    return false;
  }
  const inside = place.inside === null ? undefined : tree.nodes.get(place.inside);
  const drawn = inside === undefined || inside.isShown ? inside : shownParent(inside);
  const container = drawn?.kind === 'fold' ? drawn : null;
  return container === drawnAround(regionsOn(owner), lo, hi);
}

/**
 * The kinds of selection that have a spot on a side: the rows of the table that are not refused.
 * The context menu shows the insert commands for these (interaction rules "컨텍스트 메뉴").
 * Above a header there is nothing; blocks shown inside an opened call block take nothing (C5).
 */
export function spotKinds(side: Side): ReadonlyArray<SelectionKind> {
  const both: ReadonlyArray<SelectionKind> = ['blocks', 'branchLabel', 'fold', 'missingDefault'];
  return side === 'after' ? [...both, 'head'] : both;
}

/**
 * The kinds of selection a paste shows for: those with a spot, and a header on either side, where
 * a copied diagram is pasted as a new diagram whatever is selected (UX HC1).
 */
export const pasteKinds: ReadonlyArray<SelectionKind> = spotKinds('after');

/**
 * Where the target goes when it is dragged to just outside a fold region that it is at, or
 * reaches into, the edge of (M101 C2): the block order stays, the region gets smaller, as the
 * steps of the move command out of the region (`moveStep`) do. `side` is the side of the region
 * the drop is on. A target that starts at the region's first block or before it, and ends inside
 * the region, leaves it over its start; one that ends at its last block or after it, and starts
 * inside, over its end. `null` where the target does not reach the region that way, or holds all
 * of its blocks (it stays where it is then, UX TG5).
 */
export function placeLeavingFold(
  tree: ContainerTree,
  target: Target,
  fold: Id,
  side: Side,
): Insertion | null {
  const a = tree.nodes.get(target.kind === 'fold' ? target.fold : target.first);
  const b = tree.nodes.get(target.kind === 'fold' ? target.fold : target.last);
  const region = tree.nodes.get(fold);
  const owner = a === undefined ? null : ownerOf(a);
  const blocks = owner?.seq?.blocks;
  if (a === undefined || b === undefined || region === undefined || blocks === undefined) {
    return null;
  }
  if (ownerOf(b) !== owner || ownerOf(region) !== owner) {
    return null;
  }
  const lo = Math.min(a.lo, b.lo);
  const hi = Math.max(a.hi, b.hi);
  const isLeaving =
    side === 'before'
      ? lo <= region.lo && region.lo <= hi && hi < region.hi
      : region.lo < lo && lo <= region.hi && region.hi <= hi;
  const next = blocks[side === 'before' ? hi + 1 : lo - 1];
  return isLeaving && next !== undefined
    ? {
        to: next.id,
        side,
        inside: regionOf(shownParent(region)),
        besideEmpty: true,
      }
    : null;
}

/** One step of the move command: where the target goes, or why it cannot move. */
export type MoveStep =
  { readonly place: Place } | { readonly reason: 'atTop' | 'atBottom' | 'notFound' };

/**
 * One step up or down of the move command, found in the container tree (interaction rules "이동",
 * T1, T4, UX FM1). The moved blocks are items of the nearest drawn container around them:
 * - with an item beside them there, they go past it: a block, or a drawn fold region whole;
 * - at the end of a drawn fold region, they step out of it, to beside it;
 * - at the end of a loop body or branch, they leave the block, to beside it;
 * - at the end of a diagram body, the move is refused.
 * Regions that are not drawn hold the moved blocks only while they lie between their blocks,
 * which follows from naming the drawn container as `inside`.
 */
export function moveStep(tree: ContainerTree, target: Target, direction: 'up' | 'down'): MoveStep {
  const a = tree.nodes.get(target.kind === 'fold' ? target.fold : target.first);
  const b = tree.nodes.get(target.kind === 'fold' ? target.fold : target.last);
  const owner = a === undefined ? null : ownerOf(a);
  const blocks = owner?.seq?.blocks;
  if (a === undefined || b === undefined || owner === null || blocks === undefined) {
    return { reason: 'notFound' };
  }
  const lo = Math.min(a.lo, b.lo);
  const hi = Math.max(a.hi, b.hi);
  const down = direction === 'down';
  const regions = regionsOn(owner);
  const around = drawnAround(regions, lo, hi);
  const start = around?.lo ?? 0;
  const end = around?.hi ?? blocks.length - 1;
  const idAt = (index: number): Id => blocks[index]?.id ?? '';

  if (down ? hi < end : lo > start) {
    // Past the item beside them: a block, or the drawn region that starts (ends) there, whole. A
    // region the moved range reaches into counts as starting there: it loses those blocks.
    const near = down ? hi + 1 : lo - 1;
    let far = near;
    for (const region of regions) {
      if (!region.isShown || region === around) {
        continue;
      }
      const startsThere =
        region.lo === near || (lo < region.lo && region.lo <= hi && hi < region.hi);
      const endsThere = region.hi === near || (region.lo < lo && lo <= region.hi && region.hi < hi);
      if (down && startsThere && region.hi <= end) {
        far = Math.max(far, region.hi);
      }
      if (!down && endsThere && region.lo >= start) {
        far = Math.min(far, region.lo);
      }
    }
    return { place: { to: idAt(far), side: down ? 'after' : 'before', inside: regionOf(around) } };
  }

  if (around !== null) {
    // Out of the region, to beside it: the block order stays, the region gets smaller.
    return {
      place: {
        to: idAt(down ? lo - 1 : hi + 1),
        side: down ? 'after' : 'before',
        inside: regionOf(shownParent(around)),
      },
    };
  }

  // Out of the block holding the sequence, to beside that block.
  const holder = owner.kind === 'branch' ? owner.parent : owner.kind === 'block' ? owner : null;
  if (holder === null) {
    return { reason: down ? 'atBottom' : 'atTop' };
  }
  return {
    place: {
      to: holder.ref,
      side: down ? 'after' : 'before',
      inside: regionOf(shownParent(holder)),
    },
  };
}
