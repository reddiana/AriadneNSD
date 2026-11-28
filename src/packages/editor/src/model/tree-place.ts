// Places in the container tree (ADR-0054). A place is "between two items of a container"; said to
// core it is a block, a side, and the innermost fold region that takes the blocks in (`inside`).
// Here: the one step of the move command up and down, run with core `moveTo`.
import type { Id, Side, Target } from '@ariadne-nsd/core';

import type { ContainerNode, ContainerTree } from './container-tree';
import { ownerOf, regionsOn, shownParent } from './container-tree';

/** A place as core takes it: next to block `to`, held by fold region `inside` (and those around it). */
export type Place = { readonly to: Id; readonly side: Side; readonly inside: Id | null };

/** The fold region a container stands for in core, `null` for a sequence's owner. */
function regionOf(container: ContainerNode | null): Id | null {
  return container?.kind === 'fold' ? container.ref : null;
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
  if (target.kind === 'diagramEnd') {
    return { reason: 'notFound' };
  }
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

  // The nearest drawn region holding the moved blocks and more; `null`: the sequence itself.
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
