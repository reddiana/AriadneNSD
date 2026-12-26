// Widening a selection to a range (R-EDIT-05, ADR-0008, interaction rules "여러 블록 선택"):
// Shift+↑ ↓, `v` then `j` `k`, and Shift+click. It walks the container tree, so a folded region
// counts as one block (UX T2) and a selected fold region widens whole (UX UM2).
import type { Id, Path } from '@ariadne-nsd/core';

import type { ContainerNode, ContainerTree } from '../model/container-tree';
import { ownerOf, regionsOn } from '../model/container-tree';
import { screenIdIn } from '../model/shown-index';
import type { Selection } from '../state/selection';
import { foldPath, selectFold } from '../state/selection';

/** Neighbouring blocks `lo..hi` of the sequence `owner` owns. */
type Span = {
  readonly owner: ContainerNode;
  readonly lo: number;
  readonly hi: number;
  /** The fold region these blocks are, when the range starts from it. */
  readonly region?: Id | null;
};

/** The two ends of what is selected, on one sequence: where it started and where it grows. */
type Ends = {
  readonly path: Path;
  readonly owner: ContainerNode;
  readonly anchor: Span;
  readonly focus: Span;
};

function spanOf(node: ContainerNode | undefined): Span | null {
  const owner = node === undefined ? null : ownerOf(node);
  return node === undefined || owner === null ? null : { owner, lo: node.lo, hi: node.hi };
}

/** The ids of what is selected when it is blocks or a fold region, by model id. */
function rangeOf(selection: Selection | null): {
  readonly path: Path;
  readonly from: Id;
  readonly to: Id;
  /** The fold region the range starts from, if it does. */
  readonly region: Id | null;
} | null {
  if (selection?.kind === 'blocks' || selection?.kind === 'peek') {
    // A branch label selected in an opened call is its If or Case itself once the range grows.
    return {
      path: selection.kind === 'peek' ? selection.path : [],
      from: selection.anchor,
      to: selection.focus,
      region: selection.anchorFold ?? null,
    };
  }
  return selection?.kind === 'fold'
    ? {
        path: foldPath(selection),
        from: selection.fold,
        to: selection.fold,
        region: selection.fold,
      }
    : null;
}

/** The ends of a selection, or `null` when it is not blocks or a fold region. */
function endsOf(tree: ContainerTree, selection: Selection | null): Ends | null {
  const range = rangeOf(selection);
  if (range === null) {
    return null;
  }
  const { path, from, to, region } = range;
  const spanAt = (id: Id): Span | null => spanOf(tree.nodes.get(screenIdIn(path, id)));
  const start = region === null ? null : spanAt(region);
  const anchor = start === null ? spanAt(from) : { ...start, region };
  const focus = spanAt(to);
  return anchor === null || focus?.owner !== anchor.owner
    ? null
    : { path, owner: anchor.owner, anchor, focus };
}

/** The folded regions a span touches, taken whole: each is drawn as one cell (UX T2). */
function wholeCells(span: Span): Span {
  let { lo, hi } = span;
  // Outer regions come first and regions nest, so one pass is enough.
  for (const region of regionsOn(span.owner)) {
    if (region.isFolded && region.lo <= hi && region.hi >= lo) {
      lo = Math.min(lo, region.lo);
      hi = Math.max(hi, region.hi);
    }
  }
  return { owner: span.owner, lo, hi };
}

/** Whether `outer` holds all blocks of `inner`, a span of the same sequence. */
function holds(outer: Span, inner: Span): boolean {
  return outer.lo <= inner.lo && outer.hi >= inner.hi;
}

/**
 * The selection from `anchor` to `focus`, both on one sequence, seen through `path`. It holds all
 * of both. The region it starts from is kept with it, so that it can be narrowed back to it.
 */
function rangeBetween(path: Path, anchor: Span, focus: Span): Selection | null {
  const { owner } = anchor;
  const start = wholeCells(anchor);
  const end = wholeCells(focus);
  if (holds(start, end)) {
    // Back to what it started from: a folded cell is its region, as a move key selects it.
    const cell = regionsOn(owner).find(
      (region) => region.isFolded && region.lo === start.lo && region.hi === start.hi,
    );
    const region = cell?.ref ?? anchor.region ?? null;
    if (region !== null) {
      return selectFold(region, path);
    }
  }
  const isDown = end.hi > start.hi || holds(start, end);
  const blocks = owner.seq?.blocks ?? [];
  const from = blocks[isDown ? Math.min(start.lo, end.lo) : start.hi]?.id;
  const to = blocks[isDown ? Math.max(start.hi, end.hi) : end.lo]?.id;
  if (from === undefined || to === undefined) {
    return null;
  }
  const region = anchor.region ?? null;
  const ends = { anchor: from, focus: to, ...(region === null ? {} : { anchorFold: region }) };
  return path.length === 0
    ? { kind: 'blocks', seq: { owner: owner.ref, slot: 'body' }, ...ends }
    : { kind: 'peek', path, ...ends };
}

/**
 * Moves the focus end one step up or down in its sequence. Returns `null` when there is nothing
 * further under this parent (a range stays under one parent), or the selection is not blocks or a
 * fold region. A folded body is one row: nothing in it is beside the row.
 */
export function extendBy(
  tree: ContainerTree,
  selection: Selection | null,
  direction: 'up' | 'down',
): Selection | null {
  const ends = endsOf(tree, selection);
  if (ends === null || ends.owner.isFolded) {
    return null;
  }
  const focus = wholeCells(ends.focus);
  const next = direction === 'down' ? focus.hi + 1 : focus.lo - 1;
  if (ends.owner.seq?.blocks[next] === undefined) {
    return null;
  }
  return rangeBetween(ends.path, ends.anchor, { owner: ends.owner, lo: next, hi: next });
}

/** Whether two call paths are the same. */
function isSamePath(a: Path, b: Path): boolean {
  return a.length === b.length && a.every((id, at) => id === b[at]);
}

/** A span, then the block around it, the block around that … within one call path. */
function outwards(path: Path, span: Span): ReadonlyArray<Span> {
  const spans: Span[] = [];
  let current: Span | null = span;
  while (current !== null) {
    spans.push(current);
    const { owner }: Span = current;
    const block: ContainerNode | null = owner.kind === 'branch' ? owner.parent : owner;
    // An opened call block holds its blocks at a longer path than its own: the walk ends there.
    current = block?.kind === 'block' && block.path.length === path.length ? spanOf(block) : null;
  }
  return spans;
}

/**
 * Widens a selection to also hold `to`, what a click there selects (Shift+click). The nearest
 * sequence that holds something around both gives the two ends. Nothing to widen from, another
 * diagram or another opened call block: only `to` is selected.
 */
export function extendTo(
  tree: ContainerTree,
  selection: Selection | null,
  to: Selection,
): Selection {
  const from = endsOf(tree, selection);
  const target = endsOf(tree, to);
  if (from === null || target === null || !isSamePath(from.path, target.path)) {
    return to;
  }
  const targetSpan: Span = {
    owner: target.owner,
    lo: Math.min(target.anchor.lo, target.focus.lo),
    hi: Math.max(target.anchor.hi, target.focus.hi),
  };
  const { anchor } = from;
  // What was clicked holds the start already (a region around it, or the block itself).
  if (anchor.owner === targetSpan.owner && holds(targetSpan, wholeCells(anchor))) {
    return to;
  }
  const around = outwards(target.path, targetSpan);
  for (const start of outwards(from.path, anchor)) {
    const end = around.find((span) => span.owner === start.owner);
    if (end !== undefined) {
      return rangeBetween(from.path, start, end) ?? to;
    }
  }
  return to;
}
