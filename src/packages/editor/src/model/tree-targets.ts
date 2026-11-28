// What a command acts on, found in the container tree (ADR-0054, interaction rules "명령마다 받는
// 대상", C1). Table 1 is one function: the selected thing and the containers around it, nearest
// first (`chainOf`). A command says which links it takes (table 2) and takes the first. Inside an
// opened call block the same walk runs on the nodes drawn there, so there is no second copy for
// call sites.
import type { Id, Path, Seq, Target } from '@ariadne-nsd/core';

import type { Selection } from '../state/selection';
import { foldPath, selectBlock, selectFold, selectRange } from '../state/selection';
import type { ContainerNode, ContainerTree } from './container-tree';
import { ownerOf } from './container-tree';
import type { DocIndex } from './doc-index';
import { isControl, isOpenable } from './doc-index';
import { screenIdIn } from './shown-index';

/**
 * What a link is to the selection: the selected thing itself, what it stands for without being it
 * (the Case of the empty default cell), or a container around it.
 */
export type Role = 'selected' | 'standsFor' | 'around';

/**
 * One link of the chain of a selection (table 1).
 * - `range`: the selected blocks, `lo..hi` of the sequence `owner` owns.
 * - `block`: a block: the only selected one, the Case of the empty default cell, or one holding
 *   the selection.
 * - `region`: a fold region: the selected one, or one holding the selection.
 * - `body`: a branch or loop body: the selected label's, or one holding the selection.
 * - `call`: the opened call block the selection is seen in.
 * - `diagram`: the diagram.
 */
export type Link =
  | {
      readonly kind: 'range';
      readonly owner: ContainerNode;
      readonly lo: number;
      readonly hi: number;
    }
  | {
      readonly kind: 'block' | 'region' | 'body' | 'call' | 'diagram';
      readonly node: ContainerNode;
      readonly role: Role;
    };

const around = (kind: Exclude<Link['kind'], 'range'>, node: ContainerNode): Link => ({
  kind,
  node,
  role: 'around',
});

/** The containers around the blocks `lo..hi` of `owner`'s sequence, nearest first. */
function containersAround(owner: ContainerNode, lo: number, hi: number): Link[] {
  const links: Link[] = [];
  let at: ContainerNode | null = owner;
  let from = lo;
  let to = hi;
  while (at !== null) {
    const regions: ContainerNode[] = [];
    const visit = (items: ReadonlyArray<ContainerNode>): void => {
      for (const item of items) {
        if (item.kind === 'fold' && item.lo <= from && to <= item.hi) {
          // Inner regions are met later and come first: smallest first.
          regions.unshift(item);
          visit(item.items);
        }
      }
    };
    visit(at.items);
    links.push(...regions.map((node) => around('region', node)));
    if (at.kind === 'diagram') {
      links.push(around('diagram', at));
      break;
    }
    if (at.isOpened) {
      links.push(around('call', at));
      break;
    }
    links.push(around('body', at));
    const holder: ContainerNode | null = at.kind === 'branch' ? at.parent : at;
    if (holder === null) {
      break;
    }
    links.push(around('block', holder));
    from = holder.lo;
    to = holder.hi;
    at = ownerOf(holder);
  }
  return links;
}

/** The chain of a branch label: the branch, its block, then what is around the block. */
function labelChain(branch: ContainerNode): ReadonlyArray<Link> {
  const block = branch.parent;
  const owner = block === null ? null : ownerOf(block);
  if (block === null || owner === null) {
    return [];
  }
  return [
    { kind: 'body', node: branch, role: 'selected' },
    around('block', block),
    ...containersAround(owner, block.lo, block.hi),
  ];
}

/** The chain of a selection: what is selected, then the containers around it (table 1). */
export function chainOf(tree: ContainerTree, selection: Selection | null): ReadonlyArray<Link> {
  if (selection === null) {
    return [];
  }
  const node = (path: Path, id: Id): ContainerNode | undefined =>
    tree.nodes.get(screenIdIn(path, id));
  switch (selection.kind) {
    case 'head': {
      const diagram = tree.nodes.get(selection.diagram);
      return diagram === undefined ? [] : [{ kind: 'diagram', node: diagram, role: 'selected' }];
    }
    case 'fold': {
      const region = node(foldPath(selection), selection.fold);
      const owner = region === undefined ? null : ownerOf(region);
      if (region === undefined || owner === null) {
        return [];
      }
      return [
        { kind: 'region', node: region, role: 'selected' },
        ...containersAround(owner, region.lo, region.hi).filter(
          (link) => !('node' in link) || link.node !== region,
        ),
      ];
    }
    case 'branchLabel': {
      const branch = tree.nodes.get(selection.branch);
      return branch === undefined ? [] : labelChain(branch);
    }
    case 'missingDefault': {
      // The empty default cell stands for its Case.
      const block = tree.nodes.get(selection.block);
      const owner = block === undefined ? null : ownerOf(block);
      return block === undefined || owner === null
        ? []
        : [
            { kind: 'block', node: block, role: 'standsFor' },
            ...containersAround(owner, block.lo, block.hi),
          ];
    }
    case 'blocks':
    case 'peek': {
      const path = selection.kind === 'peek' ? selection.path : [];
      if (selection.kind === 'peek' && selection.branch !== undefined) {
        const branch = node(path, selection.branch);
        if (branch !== undefined) {
          return labelChain(branch);
        }
      }
      const a = node(path, selection.anchor);
      const b = node(path, selection.focus);
      const owner = a === undefined ? null : ownerOf(a);
      if (a === undefined || b === undefined || owner === null || ownerOf(b) !== owner) {
        return [];
      }
      const lo = Math.min(a.lo, b.lo);
      const hi = Math.max(a.hi, b.hi);
      return [
        { kind: 'range', owner, lo, hi },
        ...(a === b ? [{ kind: 'block', node: a, role: 'selected' } as const] : []),
        ...containersAround(owner, lo, hi),
      ];
    }
  }
}

/**
 * The block unwrap takes off (table 2, "풀기": a control block or a call block, going up): the
 * first one in the chain. Blocks shown inside an opened call block cannot be edited there (C5).
 */
export function unwrapBlockOf(
  chain: ReadonlyArray<Link>,
): { readonly node: ContainerNode; readonly role: Role } | null {
  for (const link of chain) {
    if (
      link.kind === 'block' &&
      !link.node.isReadOnly &&
      link.node.block !== null &&
      (link.node.block.kind === 'call' || isControl(link.node.block))
    ) {
      return link;
    }
  }
  return null;
}

/**
 * The branch a branch command acts on, and a move to the left or right: the selected label's, or
 * the nearest around the selection. Branches shown inside an opened call block cannot be edited
 * there, so they do not count (C5).
 */
export function branchOf(chain: ReadonlyArray<Link>): Id | null {
  for (const link of chain) {
    if (link.kind === 'body' && link.node.kind === 'branch' && !link.node.isReadOnly) {
      return link.node.ref;
    }
  }
  return null;
}

/**
 * The fold region "접기 영역 풀기" acts on (table 2: a fold region, going up): the selected one,
 * or the smallest one holding the selection. Inside an opened call block only the regions of that
 * call site are drawn there (ADR-0047).
 */
export function regionOf(chain: ReadonlyArray<Link>): ContainerNode | null {
  for (const link of chain) {
    if (link.kind === 'region' && (!link.node.isReadOnly || link.node.isSite)) {
      return link.node;
    }
  }
  return null;
}

/** The blocks of the fold region `fold` drawn at the call path `path`, as a target. */
export function regionBlocks(tree: ContainerTree, fold: Id, path: Path): Target | null {
  const region = tree.nodes.get(screenIdIn(path, fold));
  const blocks = region === undefined ? undefined : ownerOf(region)?.seq?.blocks;
  const first = region === undefined ? undefined : blocks?.[region.lo];
  const last = region === undefined ? undefined : blocks?.[region.hi];
  return first === undefined || last === undefined
    ? null
    : { kind: 'blocks', first: first.id, last: last.id };
}

// What folds (table 2, "접기 · 펴기": the inside of a control block, a branch, a fold region, a
// call block opened in place; going up).

/** One thing that folds. */
export type FoldItem =
  | {
      readonly kind: 'seq';
      /** Its entry in `View.folded`: a Method's branch seen in an opened call is `b4/r3`. */
      readonly entry: Id;
    }
  | {
      readonly kind: 'fold';
      readonly fold: Id;
      /** Its entry in `View.folded`: a Method's region seen in an opened call is `b4/f1`. */
      readonly entry: Id;
    }
  | { readonly kind: 'call'; readonly path: Path };

/** The inside of a control block, one branch, one fold region, or a call block. */
export type FoldSubject =
  | { readonly kind: 'block'; readonly block: Id }
  | { readonly kind: 'branch'; readonly branch: Id }
  | { readonly kind: 'fold'; readonly fold: Id }
  | { readonly kind: 'call' };

/**
 * What one fold command acts on: one thing, or the branches of a control block together. The
 * selection after folding is what is drawn in its place (`null`: keep the selection).
 */
export type FoldTarget = {
  /** What the target is, to name it in the notice when it is not what was selected. */
  readonly of: FoldSubject;
  readonly items: ReadonlyArray<FoldItem>;
  readonly afterClose: Selection | null;
  /** The target is what is selected, so the notice need not name it (C1, UX FD13). */
  readonly isSelected: boolean;
};

/**
 * Whether a branch or loop body can fold (UX Q20): one that shows more than a single simple
 * block. A body of one process or call block stays open; one control block alone folds.
 */
export function isFoldableSeq(seq: Seq): boolean {
  const [only] = seq.blocks;
  return seq.blocks.length > 1 || (only !== undefined && isControl(only));
}

/** The region that is all of a body, if there is one: then it folds in the body's place. */
function wholeRegion(body: ContainerNode): ContainerNode | null {
  const [only] = body.items;
  return body.items.length === 1 && only?.kind === 'fold' ? only : null;
}

/** Folding a fold region. A region of the Method seen in an opened call folds at that site. */
function foldRegion(region: ContainerNode, isSelected: boolean): FoldTarget {
  return {
    of: { kind: 'fold', fold: region.ref },
    items: [{ kind: 'fold', fold: region.ref, entry: region.isSite ? region.ref : region.id }],
    afterClose: selectFold(region.ref, region.path),
    isSelected,
  };
}

/** Folding a whole branch or loop body to its row: it is then selected as that row. */
function foldRow(index: DocIndex, body: ContainerNode, isSelected: boolean): FoldTarget | null {
  const first = body.seq?.blocks[0];
  const last = body.seq?.blocks.at(-1);
  if (first === undefined || last === undefined) {
    return null;
  }
  return {
    // A loop's body is the inside of the loop, whose id is its owner.
    of:
      body.kind === 'branch'
        ? { kind: 'branch', branch: body.ref }
        : { kind: 'block', block: body.ref },
    items: [{ kind: 'seq', entry: body.id }],
    afterClose:
      body.path.length === 0
        ? selectRange(index, first.id, last.id)
        : { kind: 'peek', path: body.path, anchor: first.id, focus: last.id },
    isSelected,
  };
}

/**
 * Folding a branch or loop body: the region that is all of it, or itself. A selected branch label
 * is that region only while the region is drawn as part of the branch, with the name bands on.
 */
function foldBody(
  index: DocIndex,
  body: ContainerNode,
  isSelected: boolean,
  bands: boolean,
): FoldTarget | null {
  const whole = wholeRegion(body);
  if (whole !== null) {
    return foldRegion(whole, isSelected && bands);
  }
  return body.seq !== null && isFoldableSeq(body.seq) ? foldRow(index, body, isSelected) : null;
}

/** Opening or closing a call block. */
function foldCall(index: DocIndex, call: ContainerNode): FoldTarget {
  return {
    of: { kind: 'call' },
    items: [{ kind: 'call', path: [...call.path, call.ref] }],
    afterClose:
      call.path.length === 0
        ? selectBlock(index, call.ref)
        : { kind: 'peek', path: call.path, anchor: call.ref, focus: call.ref },
    // Opening and closing say the same whatever was selected.
    isSelected: true,
  };
}

/**
 * What one block alone does when folded: a call block of a Method of this document opens in
 * place, a control block folds its inside (every branch, or the loop body).
 */
function foldBlock(
  index: DocIndex,
  block: ContainerNode,
  isSelected: boolean,
  bands: boolean,
): FoldTarget | null {
  if (isOpenable(index, block.ref)) {
    return foldCall(index, block);
  }
  const bodies = block.seq === null ? block.items : [block];
  const items = bodies.flatMap((body) => foldBody(index, body, false, bands)?.items ?? []);
  return items.length === 0
    ? null
    : { of: { kind: 'block', block: block.ref }, items, afterClose: null, isSelected };
}

/**
 * Everything a fold command could act on for the selection, nearest first (UX Q20): what is
 * selected when it folds or opens, otherwise what holds it. A folded row or cell that is selected
 * comes first, so folding it again unfolds it. Inside an opened call block the same order holds
 * at that call site, and the opened call block holding it comes last (UX 4.1, UX CB13).
 */
export function foldTargets(
  tree: ContainerTree,
  index: DocIndex,
  selection: Selection | null,
): ReadonlyArray<FoldTarget> {
  const { bands } = tree.doc.view;
  const targets: (FoldTarget | null)[] = [];
  for (const link of chainOf(tree, selection)) {
    switch (link.kind) {
      case 'range': {
        // The row of a folded branch or body is selected: folding it again unfolds it.
        const { owner, lo, hi } = link;
        const isWhole = lo === 0 && hi === (owner.seq?.blocks.length ?? 0) - 1;
        if (isWhole && owner.isFolded && !owner.isOpened) {
          targets.push(foldRow(index, owner, true));
        }
        break;
      }
      case 'block':
        // The selected block opens in place or folds its inside; one around it does not.
        if (link.role !== 'around') {
          targets.push(foldBlock(index, link.node, link.role === 'selected', bands));
        }
        break;
      case 'region':
        targets.push(foldRegion(link.node, link.role === 'selected'));
        break;
      case 'body':
        targets.push(foldBody(index, link.node, link.role === 'selected', bands));
        break;
      case 'call':
        targets.push(foldCall(index, link.node));
        break;
      case 'diagram':
        break;
    }
  }
  return unique(targets.filter((target) => target !== null));
}

/** The nearest of the targets that fold the same things. */
function unique(targets: ReadonlyArray<FoldTarget>): ReadonlyArray<FoldTarget> {
  const seen = new Set<string>();
  return targets.filter((target) => {
    const key = target.items
      .map((item) => (item.kind === 'call' ? item.path.join('/') : item.entry))
      .join(' ');
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
}
