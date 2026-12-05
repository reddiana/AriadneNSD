// Where a drag would drop (03-editor 3.2, interaction rules 7). Pure: layout and document only.
// In two steps, as the rules say it (C2): the pointer's zone names an element and a part of it
// (before, after, on), then the table of places the keys use gives the place.
import type {
  Box,
  DiagramLayout,
  Id,
  LayoutResult,
  NewBlockKind,
  Side,
  Target,
  WrapKind,
} from '@ariadne-nsd/core';
import { geometry, isControlKind } from '@ariadne-nsd/core';

import type { ContainerTree } from '../model/container-tree';
import type { DocIndex } from '../model/doc-index';
import { ancestorsOf, branchTarget, isEmptyBlock } from '../model/doc-index';
import type { PutSpot } from '../model/tree-place';
import { placeInsideEnd, placeLeavingFold, spotOf } from '../model/tree-place';
import { rowId } from '../model/shown-index';
import type { Selection } from '../state/selection';
import { selectBlock, selectFold, selectRange, selectedBlocks, targetOf } from '../state/selection';
import type { Hit, Point } from './hit-test';
import { contains, hitTest } from './hit-test';

/**
 * The part of a branch label, on each side, that means "a new branch beside it" (M101 Q1): a
 * quarter of the label's width, but at least `labelEdgeMin` and at most `labelEdgeMax` (px).
 */
export const labelEdgeMin = 8;
export const labelEdgeMax = 16;

/** The band at the top and bottom of a block that means "between blocks" (px). */
export const betweenBand = 8;

/** A block lower than this has only "between" halves, no "on the block" part (px). */
export const smallBlockHeight = 24;

/**
 * The band right under a diagram, as wide as its body, that means "at the end of the body" (px):
 * the whole paper margin under it (M99 Q2). Above another diagram it takes only the upper half of
 * the gap between them (`space.diagram`), so it never reaches the next one.
 */
export const bodyEndBand = geometry['space.paper'];

/**
 * How far outside a fold region's border the line of a drop next to the region is drawn (px,
 * M86 N2): the blocks go outside it. The same next to an opened call block (M87 F3).
 */
export const foldOutsideGap = 3;

/**
 * How far above a fold region's bottom edge the line of a drop at its inside end is drawn (px,
 * M86 N2): inside the border, which is `size.fold-edge` thick.
 */
export const foldInsideEndGap = 6;

/**
 * How much higher the line of a drop after an inner one of the ends meeting at one bottom is
 * drawn than the next outer one (px, M98): the same as the inside end of a fold region.
 */
export const endLineStep = foldInsideEndGap;

const foldEdge = geometry['size.fold-edge'];

/** What the shown id of a folded row starts with (`rowId`). */
const rowPrefix = rowId('');

/** What is dragged: blocks of the diagram (a range), or a new block from a toolbar icon. */
export type DragSource =
  | { readonly kind: 'blocks'; readonly target: Target; readonly blocks: ReadonlyArray<Id> }
  | { readonly kind: 'new'; readonly blockKind: NewBlockKind }
  /** A new call block from the toolbar: the Method it calls is chosen from a list when dropped. */
  | { readonly kind: 'newCall' };

/**
 * What a drop does. Each is one command, so one undo step. `at` is where the pointer let go
 * (client pixels): a list the drop opens (the Method to call) opens there.
 */
export type DropAction = { readonly at?: { readonly x: number; readonly y: number } } &
  /**
   * Put the new or dragged blocks at a spot of the table of places (interaction rules "삽입
   * 위치"): a new block is inserted there, dragged blocks move there.
   */
  (
    | { readonly kind: 'put'; readonly source: DragSource; readonly spot: PutSpot }
    /** Wrap blocks in a new control block. */
    | { readonly kind: 'wrap'; readonly target: Target; readonly blockKind: WrapKind }
    /**
     * Dragged blocks let go on the empty space: "새 Method로 빼기" on them, as the key `m` (M105).
     */
    | { readonly kind: 'extract'; readonly target: Target }
    /** A new block let go on the empty space: a new Method holding it (M105 Q5). */
    | { readonly kind: 'newMethod'; readonly blockKind: NewBlockKind }
    /** A new call block let go on the empty space: a new Method holding the call. */
    | { readonly kind: 'newMethodCall' }
  );

/** How the overlay shows the drop place (visual design 7.1). */
export type DropMark =
  /** Between blocks: a 2px line with 4px ticks at both ends. */
  | { readonly kind: 'line'; readonly x: number; readonly y: number; readonly width: number }
  /** On a block: a 2px border 1px inside it. */
  | { readonly kind: 'outline'; readonly box: Box }
  /**
   * Between branches (M101 Q1): the line turned upright, at the edge a new branch is made at,
   * from the top of the branch's label to the bottom of its column.
   */
  | { readonly kind: 'bar'; readonly x: number; readonly y: number; readonly height: number }
  /**
   * On the empty space (M105 Q2): a dashed box the shape of the new Method beside the pointer, a
   * header band `head` high over the outline of what is dragged.
   */
  | { readonly kind: 'ghost'; readonly box: Box; readonly head: number };

/** A possible drop. `wraps` names the block kind when the drop wraps, for the cursor's label. */
export type Drop = {
  readonly action: DropAction;
  readonly mark: DropMark;
  readonly wraps: WrapKind | null;
};

/**
 * Where the pointer is, as the rules name it (interaction rules 7): an element, said as the
 * selection a click on it makes, and which part of it.
 * - `beside`: before or after the element. The table of places gives the place, as for the keys.
 * - `on`: on the element. `near` is the half of it the pointer is in.
 * - `bodyEnd`: right under a diagram, on no element: the end of its body, the place the keys use
 *   with nothing selected.
 * - `insideEnd`: the inside end of an open fold region, a place only a drop has (UX DF1).
 */
export type DropZone =
  | { readonly kind: 'beside'; readonly element: Selection; readonly side: Side }
  | { readonly kind: 'on'; readonly element: Selection; readonly near: Side }
  | { readonly kind: 'bodyEnd'; readonly diagram: Id }
  | { readonly kind: 'insideEnd'; readonly fold: Id };

/** A zone with what its mark is drawn from. */
export type Pointed = {
  readonly zone: DropZone;
  /** The box of the element: the block, the region, the call block, the cell, the diagram body. */
  readonly box: Box;
  /**
   * How a line beside the element is drawn: on the edge of a block, just outside the border of a
   * container (a fold region, an opened call block: T1), on the edge of a diagram's body.
   */
  readonly line: 'edge' | 'outside' | 'body';
  /** How far above the edge an `edge` line is drawn, for the ends meeting at one bottom (M98). */
  readonly lift?: number;
  /** It is a folded row (M101 Q2): a drop on it goes into what is folded, which is unfolded. */
  readonly isRow?: true;
};

/**
 * Finds what dropping at a point would do, or `null` where nothing can be dropped (near a
 * diagram but on no zone, or inside the dragged blocks themselves). On the empty space a drop
 * makes a new Method (M105).
 */
export function findDrop(
  layout: LayoutResult,
  index: DocIndex,
  point: Point,
  source: DragSource,
  selection: Selection | null,
  tree: ContainerTree,
): Drop | null {
  const pointed = zoneAt(layout, index, point);
  if (pointed === null) {
    return isEmptySpace(layout, point) ? newMethodDrop(layout, point, source) : null;
  }
  return dropAt(layout, index, pointed, source, selection, tree);
}

/**
 * How far from every diagram the empty space starts (M105 Q1): the paper margin, so that a drop
 * just past the edge of a diagram is refused as before rather than making a Method.
 */
export const emptySpaceGap = geometry['space.paper'];

/** Where the ghost of a new Method is drawn from the pointer, and its largest size (M105 Q2). */
export const ghostOffset = { x: 16, y: 4 } as const;
export const ghostMax = { width: 200, height: 120 } as const;
/** The ghost's size when what is dragged has no box (a new block from the toolbar). */
const ghostNew = { width: 120, height: 32 } as const;
const ghostHead = geometry['size.band'];

/**
 * Whether a point is on the empty space: farther than `emptySpaceGap` from every diagram, in the
 * gaps between them, beyond the picture, anywhere on the canvas (M105 Q1).
 */
export function isEmptySpace(layout: LayoutResult, point: Point): boolean {
  return layout.diagrams.every(({ box }) => {
    const dx = Math.max(box.x - point.x, 0, point.x - (box.x + box.width));
    const dy = Math.max(box.y - point.y, 0, point.y - (box.y + box.height));
    return dx > emptySpaceGap || dy > emptySpaceGap;
  });
}

/**
 * A drop on the empty space (M105): dragged blocks are extracted into a new Method, a new block
 * from the toolbar goes into a new Method of its own. The mark is the ghost of that Method
 * beside the pointer, the outline of what is dragged under a header band.
 */
function newMethodDrop(layout: LayoutResult, point: Point, source: DragSource): Drop {
  const boxes = source.kind === 'blocks' ? source.blocks.map((id) => layout.boxes.get(id)) : [];
  const shown = boxes.filter((box) => box !== undefined);
  const size = shown.length === 0 ? ghostNew : union(shown);
  const box: Box = {
    x: point.x + ghostOffset.x,
    y: point.y + ghostOffset.y,
    width: Math.min(size.width, ghostMax.width),
    height: ghostHead + Math.min(size.height, ghostMax.height),
  };
  let action: DropAction;
  if (source.kind === 'blocks') {
    action = { kind: 'extract', target: source.target };
  } else if (source.kind === 'newCall') {
    action = { kind: 'newMethodCall' };
  } else {
    action = { kind: 'newMethod', blockKind: source.blockKind };
  }
  return { action, mark: { kind: 'ghost', box, head: ghostHead }, wraps: null };
}

/**
 * The zone a point is in (interaction rules 7, the table of zones), or `null` where there is
 * none: the rest of a header, a fold triangle, a folded row, the blocks shown inside an opened
 * call block, outside the diagrams. The ends of a body and the edges of containers come before
 * the block pointed at.
 */
export function zoneAt(layout: LayoutResult, index: DocIndex, point: Point): Pointed | null {
  const hit = labelUnder(layout, index, hitTest(layout, index, point), point);
  const atEnd = bodyEndOf(layout, hit, point);
  if (atEnd !== null) {
    return atEnd;
  }
  // Nothing is dropped on the rest of a diagram's header (blocks go into its body) or a fold
  // triangle.
  if (hit?.kind === 'diagramHead' || hit?.kind === 'toggle') {
    return null;
  }
  // Where an open fold region ends at the bottom of control blocks around the pointed block, its
  // edges join their stack (M101 C1), so they come before the region's own bottom bands.
  const stacked = hit?.kind === 'block' ? foldedStackAt(layout, index, hit.block, point) : null;
  if (stacked !== null) {
    return stacked;
  }
  const atFold = foldEdgeOf(layout, index, hit, point);
  if (atFold !== null) {
    return atFold;
  }
  const opened = openedCallOf(layout, index, point);
  if (opened !== null) {
    return openedCallZone(index, opened, point);
  }
  if (hit === null) {
    return null;
  }
  const atRow = foldedRowOf(index, hit, point);
  if (atRow !== null) {
    return atRow;
  }
  // The empty default of a Case, from its cell or its label (UX CD1).
  if (hit.kind === 'missingDefault' || (hit.kind === 'branchLabel' && hit.branch === null)) {
    return {
      zone: { kind: 'on', element: { kind: 'missingDefault', block: hit.block }, near: 'after' },
      box: hit.box,
      line: 'edge',
    };
  }
  const id = hit.block;
  const place = index.blocks.get(id);
  const box = layout.boxes.get(id);
  if (place === undefined || box === undefined) {
    return null;
  }
  const atEnds = endStackOf(layout, index, id, box, point);
  if (atEnds !== null) {
    return atEnds;
  }
  const element = selectBlock(index, id);
  const near: Side = point.y < box.y + box.height / 2 ? 'before' : 'after';
  // An empty block is "on" all over: what is dropped takes its place.
  const part = isEmptyBlock(place.block) ? 'on' : zoneOf(box, point);
  if (part !== 'on') {
    return { zone: { kind: 'beside', element, side: part }, box, line: 'edge' };
  }
  // A branch label is its branch, as for the keys (interaction rules T1, UX BL5); its left and
  // right edges are beside it: a new branch there (M101 Q1).
  if (hit.kind === 'branchLabel' && hit.branch !== null) {
    const element: Selection = { kind: 'branchLabel', branch: hit.branch };
    const side = labelEdgeOf(hit.box, point);
    return {
      zone: side === null ? { kind: 'on', element, near } : { kind: 'beside', element, side },
      box: hit.box,
      line: 'edge',
    };
  }
  return { zone: { kind: 'on', element, near }, box, line: 'edge' };
}

/**
 * Which edge of a branch label a point is on, `before` for the left one, or `null` in the middle
 * (M101 Q1).
 */
function labelEdgeOf(label: Box, point: Point): Side | null {
  const edge = Math.min(labelEdgeMax, Math.max(labelEdgeMin, label.width / 4));
  if (point.x < label.x + edge) {
    return 'before';
  }
  return point.x > label.x + label.width - edge ? 'after' : null;
}

/**
 * The corners of a parallel block's top bar are drawn over the labels of its first and last
 * branch (the fork and join marks), and a click there selects the block. For a drop they are
 * part of the label: its edge, a new branch beside it (M101 Q1).
 */
function labelUnder(
  layout: LayoutResult,
  index: DocIndex,
  hit: Hit | null,
  point: Point,
): Hit | null {
  if (hit?.kind !== 'block' || !hit.isHead || !index.blocks.has(hit.block)) {
    return hit;
  }
  for (const region of layout.regions) {
    if (
      region.kind === 'branchLabel' &&
      region.branchId !== null &&
      region.blockId === hit.block &&
      contains(region.box, point) &&
      hit.box.width < region.box.width
    ) {
      return { kind: 'branchLabel', block: hit.block, branch: region.branchId, box: region.box };
    }
  }
  return hit;
}

/**
 * What a drop in a zone does (interaction rules 7): before or after an element the table of
 * places gives the spot, as for the keys (C2); on an element the table of "on" results does.
 * Dragged blocks are not dropped on themselves or inside themselves.
 */
function dropAt(
  layout: LayoutResult,
  index: DocIndex,
  pointed: Pointed,
  source: DragSource,
  selection: Selection | null,
  tree: ContainerTree,
): Drop | null {
  const { zone } = pointed;
  if (zone.kind === 'on') {
    const wrapped = wrapOn(layout, index, pointed, zone.element, source, selection);
    if (wrapped !== undefined) {
      return wrapped;
    }
  }
  const beside = besideOf(index, pointed, source);
  const aimed = spotAt(tree, beside.zone);
  if (aimed === null) {
    return null;
  }
  // Dragged blocks at the edge of a fold region, dropped just outside it, leave the region and
  // keep their order (M101 C2): that is not "next to themselves".
  const spot = isOnItself(index, aimed, source) ? leavingSpot(tree, beside.zone, source) : aimed;
  if (spot === null) {
    return null;
  }
  const put = besideEmptyOf(beside, source, spot);
  return {
    action: { kind: 'put', source, spot: put },
    mark: markOf(layout, index, beside, put),
    wraps: null,
  };
}

/**
 * A new process block dropped on a folded row stays beside an empty block there, as the key `o` or
 * `O` on the row does (M101 Q2); every other block takes its place.
 */
function besideEmptyOf(pointed: Pointed, source: DragSource, spot: PutSpot): PutSpot {
  const isProcess = source.kind === 'new' && source.blockKind === 'process';
  return pointed.isRow === true && isProcess && spot.kind === 'place'
    ? { kind: 'place', place: { ...spot.place, besideEmpty: true } }
    : spot;
}

/**
 * The zone of a point on the row of a folded loop body or branch (M101 Q2): its upper half is the
 * start of what is folded, its lower half the end of it, the places the keys use on the row
 * selected. There is no "on" part to wrap: a control block goes in too. The row of an opened call
 * block's Method is not the document's (C5).
 */
function foldedRowOf(index: DocIndex, hit: Hit, point: Point): Pointed | null {
  if (hit.kind !== 'block' || !hit.block.startsWith(rowPrefix)) {
    return null;
  }
  const blocks = index.seqs.get(hit.block.slice(rowPrefix.length))?.seq.blocks;
  const first = blocks?.[0];
  const last = blocks?.at(-1);
  if (first === undefined || last === undefined) {
    return null;
  }
  const side: Side = point.y < hit.box.y + hit.box.height / 2 ? 'before' : 'after';
  return {
    zone: { kind: 'beside', element: selectRange(index, first.id, last.id), side },
    box: hit.box,
    line: 'edge',
    isRow: true,
  };
}

/**
 * A drop on a block that goes beside it instead (interaction rules 7): dragged blocks go to the
 * nearer side (they hold their own blocks, so they wrap nothing), a kind that holds nothing goes
 * below (UX XB1). An empty block, a branch label and the empty default cell take what is dropped
 * on them.
 */
function besideOf(index: DocIndex, pointed: Pointed, source: DragSource): Pointed {
  const { zone } = pointed;
  if (zone.kind !== 'on' || zone.element.kind !== 'blocks') {
    return pointed;
  }
  const block = index.blocks.get(zone.element.anchor)?.block;
  if (block === undefined || isEmptyBlock(block)) {
    return pointed;
  }
  const side = source.kind === 'blocks' ? zone.near : 'after';
  return { ...pointed, zone: { kind: 'beside', element: zone.element, side } };
}

/** The spot of a zone: a row of the table of places (C2), or the inside end only a drop has. */
function spotAt(tree: ContainerTree, zone: DropZone): PutSpot | null {
  if (zone.kind === 'insideEnd') {
    const place = placeInsideEnd(tree, zone.fold);
    return place === null ? null : { kind: 'place', place };
  }
  const spot =
    zone.kind === 'bodyEnd'
      ? spotOf(tree, null, 'after', zone.diagram)
      : spotOf(tree, zone.element, zone.kind === 'beside' ? zone.side : 'after', null);
  switch (spot.kind) {
    case 'place':
      return { kind: 'place', place: spot.place };
    case 'newBranch':
    case 'defaultCell':
      return spot;
    case 'nowhere':
      return null;
  }
}

/**
 * The spot of dragged blocks dropped next to a fold region they are at the edge of: the same
 * order, out of the region (M101 C2). `null` elsewhere.
 */
function leavingSpot(tree: ContainerTree, zone: DropZone, source: DragSource): PutSpot | null {
  if (source.kind !== 'blocks' || zone.kind !== 'beside' || zone.element.kind !== 'fold') {
    return null;
  }
  const place = placeLeavingFold(tree, source.target, zone.element.fold, zone.side);
  return place === null ? null : { kind: 'place', place };
}

/** Whether dragged blocks would go next to, or into, one of themselves or a block inside them. */
function isOnItself(index: DocIndex, spot: PutSpot, source: DragSource): boolean {
  if (source.kind !== 'blocks') {
    return false;
  }
  const at =
    spot.kind === 'place'
      ? spot.place.to
      : spot.kind === 'defaultCell'
        ? spot.block
        : index.branches.get(spot.branch)?.block.id;
  return (
    at === undefined ||
    !index.blocks.has(at) ||
    ancestorsOf(index, at).some((a) => source.blocks.includes(a))
  );
}

/**
 * A new control block dropped on a block or a branch label wraps (interaction rules 7): the
 * blocks of the branch (UX BL5); the whole selection when the block is one of the selected ones;
 * otherwise the block. `undefined`: this drop does not wrap.
 */
function wrapOn(
  layout: LayoutResult,
  index: DocIndex,
  pointed: Pointed,
  element: Selection,
  source: DragSource,
  selection: Selection | null,
): Drop | null | undefined {
  if (source.kind !== 'new' || !isControlKind(source.blockKind)) {
    return undefined;
  }
  const kind = source.blockKind;
  if (element.kind === 'branchLabel') {
    const target = branchTarget(index, element.branch);
    const mark = labelMark(layout, pointed.box, element.branch);
    return target === null
      ? null
      : { action: { kind: 'wrap', target, blockKind: kind }, mark, wraps: kind };
  }
  if (element.kind !== 'blocks') {
    return undefined;
  }
  const id = element.anchor;
  const block = index.blocks.get(id)?.block;
  if (block === undefined || isEmptyBlock(block)) {
    return undefined;
  }
  // On one of the selected blocks, the whole selection is wrapped (interaction rules 7).
  const selected = selectedBlocks(index, selection);
  const target = targetOf(selection);
  if (target !== null && selected.includes(id)) {
    const boxes = selected.flatMap((s) => {
      const b = layout.boxes.get(s);
      return b === undefined ? [] : [b];
    });
    return {
      action: { kind: 'wrap', target, blockKind: kind },
      mark: { kind: 'outline', box: union(boxes) },
      wraps: kind,
    };
  }
  return {
    action: { kind: 'wrap', target: { kind: 'blocks', first: id, last: id }, blockKind: kind },
    mark: { kind: 'outline', box: pointed.box },
    wraps: kind,
  };
}

/** The outline of a drop on a branch label: around the branch, its label and its blocks. */
function labelMark(layout: LayoutResult, label: Box, branch: Id): DropMark {
  const column = layout.boxes.get(branch);
  return { kind: 'outline', box: union(column === undefined ? [label] : [label, column]) };
}

/** The label and the column of a branch, as one box. */
function branchSpan(layout: LayoutResult, branch: Id, label: Box | null): Box | null {
  const own = layout.regions.find((r) => r.kind === 'branchLabel' && r.branchId === branch);
  const boxes = [label ?? own?.box, layout.boxes.get(branch)].filter((b) => b !== undefined);
  return boxes.length === 0 ? null : union(boxes);
}

/**
 * The line of a new branch made beside a branch label (M101 Q1), upright where the new branch
 * will be: at the right edge of the branch, at the left edge of a default (the new branch is made
 * before it), and between the two branches of an If, whose new branch is made second.
 */
function branchBar(
  layout: LayoutResult,
  index: DocIndex,
  label: Box,
  spot: Extract<PutSpot, { kind: 'newBranch' }>,
): DropMark {
  const place = index.branches.get(spot.branch);
  const isIf = place?.block.kind === 'if';
  const isRight = isIf || (place?.isDefault !== true && spot.side === 'after');
  const edge = place?.block.kind === 'if' ? place.block.yes.id : spot.branch;
  const span = branchSpan(layout, edge, edge === spot.branch ? label : null) ?? label;
  return {
    kind: 'bar',
    x: isRight ? span.x + span.width : span.x,
    y: span.y,
    height: span.height,
  };
}

/**
 * How a drop at a spot is shown (visual design 7.1): an outline where what is dropped takes the
 * place of something (an empty block, a new branch, the empty default cell), otherwise a line
 * where the blocks go.
 */
function markOf(layout: LayoutResult, index: DocIndex, pointed: Pointed, spot: PutSpot): DropMark {
  const { zone, box } = pointed;
  if (spot.kind === 'newBranch') {
    return zone.kind === 'beside'
      ? branchBar(layout, index, box, spot)
      : labelMark(layout, box, spot.branch);
  }
  if (spot.kind === 'defaultCell') {
    return { kind: 'outline', box };
  }
  const { to, besideEmpty } = spot.place;
  const at = index.blocks.get(to)?.block;
  if (!besideEmpty && at !== undefined && isEmptyBlock(at)) {
    return { kind: 'outline', box: layout.boxes.get(to) ?? box };
  }
  if (zone.kind === 'insideEnd') {
    return insideEndLine(box);
  }
  const side = zone.kind === 'beside' ? zone.side : 'after';
  const edge = side === 'before' ? box.y : box.y + box.height;
  switch (pointed.line) {
    case 'body':
      // After the header is the body's top; the end of the body its bottom.
      return {
        kind: 'line',
        x: box.x,
        y: zone.kind === 'bodyEnd' ? box.y + box.height : box.y,
        width: box.width,
      };
    case 'outside':
      return {
        kind: 'line',
        x: box.x,
        y: side === 'before' ? edge - foldOutsideGap : edge + foldOutsideGap,
        width: box.width,
      };
    case 'edge': {
      // After the last block of an open fold region the blocks join it (UX MD1), so the line is
      // drawn inside its border (M86 N2).
      const frame = side === 'after' ? frameEndingAt(layout, index, to) : null;
      return frame === null
        ? { kind: 'line', x: box.x, y: edge - (pointed.lift ?? 0), width: box.width }
        : insideEndLine(frame);
    }
  }
}

/** The line of a drop at the inside end of a bordered fold region: inside its border (M86 N2). */
function insideEndLine(frame: Box): DropMark {
  return {
    kind: 'line',
    x: frame.x + foldEdge,
    y: frame.y + frame.height - foldInsideEndGap,
    width: frame.width - 2 * foldEdge,
  };
}

/**
 * Whether a point means the very start or end of a diagram body (M75 P2): the bottom band of the
 * header inside it (`betweenBand`), which is after the header, or the band right under the
 * diagram (`bodyEndBand`) where nothing else is hit. A diagram without a header has only the end;
 * its start is the first block's top band, as before. The line is drawn on the body's top (the
 * header's bottom) or the diagram's bottom.
 */
function bodyEndOf(layout: LayoutResult, hit: Hit | null, point: Point): Pointed | null {
  if (hit?.kind === 'diagramHead') {
    const diagram = layout.diagrams.find((d) => d.id === hit.diagram);
    const isLow = point.y >= hit.box.y + hit.box.height - betweenBand;
    return diagram !== undefined && isLow
      ? {
          zone: { kind: 'beside', element: { kind: 'head', diagram: diagram.id }, side: 'after' },
          box: diagram.body,
          line: 'body',
        }
      : null;
  }
  if (hit !== null) {
    return null;
  }
  const under = diagramAbove(layout, point);
  return under === null
    ? null
    : { zone: { kind: 'bodyEnd', diagram: under.id }, box: under.body, line: 'body' };
}

/**
 * The diagram whose body ends right above the point, within its end band, or `null`. The band is
 * `bodyEndBand` high, or half the gap down to a diagram below it if that is less (M99 Q2).
 */
function diagramAbove(layout: LayoutResult, point: Point): DiagramLayout | null {
  for (const diagram of layout.diagrams) {
    const { body } = diagram;
    const bottom = body.y + body.height;
    if (
      point.x >= body.x &&
      point.x <= body.x + body.width &&
      point.y > bottom &&
      point.y <= bottom + endBandOf(layout, diagram)
    ) {
      return diagram;
    }
  }
  return null;
}

/** How high the end band under a diagram is: `bodyEndBand`, or half the gap to one below it. */
export function endBandOf(layout: LayoutResult, diagram: DiagramLayout): number {
  const { body } = diagram;
  const bottom = body.y + body.height;
  let band: number = bodyEndBand;
  for (const other of layout.diagrams) {
    const { box } = other;
    const isBelow =
      other !== diagram &&
      box.y >= bottom &&
      box.x < body.x + body.width &&
      body.x < box.x + box.width;
    if (isBelow) {
      band = Math.min(band, (box.y - bottom) / 2);
    }
  }
  return band;
}

/** The pointed block, if it is one that shows in the layout, and its box. */
function blockAt(layout: LayoutResult, index: DocIndex, id: Id) {
  const box = layout.boxes.get(id);
  return index.blocks.has(id) && box !== undefined ? { id, box } : null;
}

/** The stack of a pointed block when a fold region ends in it (M101 C1), or `null`. */
function foldedStackAt(
  layout: LayoutResult,
  index: DocIndex,
  id: Id,
  point: Point,
): Pointed | null {
  const at = blockAt(layout, index, id);
  return at === null ? null : endStackOf(layout, index, id, at.box, point, true);
}

/** One end that meets at a block's bottom: a block, or an edge of an open fold region. */
type End =
  | { readonly kind: 'block'; readonly id: Id }
  | { readonly kind: 'foldInside'; readonly fold: Id; readonly box: Box }
  | { readonly kind: 'foldAfter'; readonly fold: Id; readonly box: Box };

/**
 * Whether a point means one of the ends that meet at a block's bottom (UX DE2, M98): the block
 * itself (unless it is empty, which takes what is dropped on it) and each control block around it
 * whose bottom is the same line (If, Case, While, For: no band under their insides), innermost
 * first. The blocks of a diagram body are left out: after them is the next block's top band or
 * the band under the diagram (UX DE1). An empty block takes only one, the innermost, in its
 * bottom band (UX DE4). Where an open fold region ends with one of those control blocks, the
 * region's two edges are ends too (M101 C1): its inside end (after the control block, in the
 * region) and then its outside (after the region), the outermost of all, in place of the control
 * block itself. Each end takes a
 * `betweenBand` from the bottom up, the outermost lowest, and its line is drawn `endLineStep`
 * higher than the next outer one. Only as many as fit above the block's top band take part, the
 * innermost first. `null` where no control block ends there, or the point is above them.
 * `needsFold`: only a stack with a fold region's edges in it counts.
 */
function endStackOf(
  layout: LayoutResult,
  index: DocIndex,
  block: Id,
  box: Box,
  point: Point,
  needsFold = false,
): Pointed | null {
  const bottom = box.y + box.height;
  const place = index.blocks.get(block);
  const ends: End[] =
    place !== undefined && !isEmptyBlock(place.block) ? [{ kind: 'block', id: block }] : [];
  const own = ends.length;
  let folds = 0;
  for (let current = block; ;) {
    const owner = index.blocks.get(current)?.owner;
    const holder = owner === undefined ? null : (index.seqs.get(owner)?.holder ?? null);
    const around = holder === null ? undefined : layout.boxes.get(holder);
    if (
      holder === null ||
      around === undefined ||
      Math.abs(around.y + around.height - bottom) > 0.5
    ) {
      break;
    }
    // The innermost open region that ends with this control block takes its place in the stack.
    const region = own > 0 ? foldEndingAt(layout, index, holder) : null;
    if (region !== null) {
      ends.push({ kind: 'foldInside', ...region }, { kind: 'foldAfter', ...region });
      folds += 1;
    }
    if (isTopLevel(index, holder)) {
      break;
    }
    if (region === null) {
      ends.push({ kind: 'block', id: holder });
    }
    current = holder;
  }
  if (ends.length === own || (needsFold && folds === 0)) {
    return null;
  }
  // An empty block keeps all but its bottom band for taking what is dropped on it (M100): its
  // middle, where its mark is, is never after a control block.
  const room =
    own === 0
      ? betweenBand
      : box.height < smallBlockHeight
        ? box.height / 2
        : box.height - betweenBand;
  const fit = ends.slice(0, Math.max(1, Math.floor(room / betweenBand)));
  const level = Math.floor((bottom - point.y) / betweenBand);
  const end = fit[fit.length - 1 - level];
  if (end === undefined || level < 0) {
    return null;
  }
  switch (end.kind) {
    case 'foldInside':
      return { zone: { kind: 'insideEnd', fold: end.fold }, box: end.box, line: 'outside' };
    case 'foldAfter':
      return {
        zone: { kind: 'beside', element: selectFold(end.fold, []), side: 'after' },
        box: end.box,
        line: 'outside',
      };
    case 'block': {
      const endBox = layout.boxes.get(end.id);
      return endBox === undefined
        ? null
        : {
            zone: { kind: 'beside', element: selectBlock(index, end.id), side: 'after' },
            box: endBox,
            line: 'edge',
            lift: level * endLineStep,
          };
    }
  }
}

/** Whether a block sits in a diagram body, held by no control block. */
function isTopLevel(index: DocIndex, block: Id): boolean {
  const owner = index.blocks.get(block)?.owner;
  return owner === undefined || (index.seqs.get(owner)?.holder ?? null) === null;
}

/** Which part of a block a point is in: the top band, the bottom band, or on the block. */
export function zoneOf(box: Box, point: Point): 'before' | 'after' | 'on' {
  if (box.height < smallBlockHeight) {
    return point.y < box.y + box.height / 2 ? 'before' : 'after';
  }
  if (point.y < box.y + betweenBand) {
    return 'before';
  }
  if (point.y > box.y + box.height - betweenBand) {
    return 'after';
  }
  return 'on';
}

/** The whole box of a fold region drawn with its border and name band, or `null`. */
function frameOf(layout: LayoutResult, fold: Id): Box | null {
  const isFramed = layout.regions.some(
    (region) => region.kind === 'fold' && region.foldId === fold && !region.isFolded,
  );
  return isFramed ? (layout.boxes.get(fold) ?? null) : null;
}

/** The innermost bordered fold region whose last block is `block`, or `null`. */
function foldEndingAt(
  layout: LayoutResult,
  index: DocIndex,
  block: Id,
): { readonly fold: Id; readonly box: Box } | null {
  const place = index.blocks.get(block);
  const seq = place === undefined ? undefined : index.seqs.get(place.owner)?.seq;
  let inner: { readonly fold: Id; readonly box: Box } | null = null;
  for (const fold of seq?.folds ?? []) {
    const box = fold.last === block ? frameOf(layout, fold.id) : null;
    if (box !== null && (inner === null || area(box) < area(inner.box))) {
      inner = { fold: fold.id, box };
    }
  }
  return inner;
}

/** The box of the innermost bordered fold region whose last block is `block`, or `null`. */
const frameEndingAt = (layout: LayoutResult, index: DocIndex, block: Id): Box | null =>
  foldEndingAt(layout, index, block)?.box ?? null;

const area = (box: Box): number => box.width * box.height;

/**
 * Whether a point means an edge of a fold region (M86 N1, N3): the name band of an open region
 * (before it), the upper or lower half of a folded cell (before or after it), the bottom band
 * inside an open region's box (after it), or the band above that (its inside end). Beside a
 * region is outside it (T1). Of the open regions whose box holds the point the innermost
 * answers. Regions without a name band are not drawn as regions, so they have no edge here (T4),
 * and the regions shown inside an opened call block are not the document's.
 */
function foldEdgeOf(
  layout: LayoutResult,
  index: DocIndex,
  hit: Hit | null,
  point: Point,
): Pointed | null {
  const beside = (fold: Id, box: Box, side: Side): Pointed => ({
    zone: { kind: 'beside', element: selectFold(fold, []), side },
    box,
    line: 'outside',
  });
  if (hit?.kind === 'block' && index.folds.has(hit.block)) {
    const fold = hit.block;
    if (hit.isHead) {
      const box = layout.boxes.get(fold);
      return box === undefined ? null : beside(fold, box, 'before');
    }
    const isUpper = point.y < hit.box.y + hit.box.height / 2;
    return beside(fold, hit.box, isUpper ? 'before' : 'after');
  }
  let inner: { readonly fold: Id; readonly box: Box } | null = null;
  for (const region of layout.regions) {
    if (region.kind !== 'fold' || region.isFolded || !index.folds.has(region.foldId)) {
      continue;
    }
    const box = layout.boxes.get(region.foldId);
    if (
      box !== undefined &&
      contains(box, point) &&
      point.y >= box.y + box.height - 2 * betweenBand &&
      (inner === null || area(box) < area(inner.box))
    ) {
      inner = { fold: region.foldId, box };
    }
  }
  if (inner === null) {
    return null;
  }
  const isInside = point.y <= inner.box.y + inner.box.height - betweenBand;
  return isInside
    ? { zone: { kind: 'insideEnd', fold: inner.fold }, box: inner.box, line: 'outside' }
    : beside(inner.fold, inner.box, 'after');
}

/** An opened (peeked) call block of the model: its whole box and its band. */
type OpenedCall = { readonly call: Id; readonly box: Box; readonly band: Box };

/** The opened call block of the model whose box holds the point, or `null`. */
function openedCallOf(layout: LayoutResult, index: DocIndex, point: Point): OpenedCall | null {
  let inner: OpenedCall | null = null;
  for (const region of layout.regions) {
    if (region.kind !== 'peekBand' || !index.blocks.has(region.blockId)) {
      continue;
    }
    const box = layout.boxes.get(region.blockId);
    if (
      box !== undefined &&
      contains(box, point) &&
      (inner === null || area(box) < area(inner.box))
    ) {
      inner = { call: region.blockId, box, band: region.box };
    }
  }
  return inner;
}

/**
 * The zone of a point on an opened call block, which counts like an open fold region (M87 F3):
 * its band is before the call block, the bottom band inside its box after it, and the line is
 * drawn just outside its border. The blocks shown inside are the Method's: nothing is dropped
 * there, and nothing goes into the Method.
 */
function openedCallZone(index: DocIndex, opened: OpenedCall, point: Point): Pointed | null {
  const { call, box, band } = opened;
  const side: Side | null = contains(band, point)
    ? 'before'
    : point.y > box.y + box.height - betweenBand
      ? 'after'
      : null;
  return side === null
    ? null
    : { zone: { kind: 'beside', element: selectBlock(index, call), side }, box, line: 'outside' };
}

/** The smallest box holding all the boxes. */
export function union(boxes: ReadonlyArray<Box>): Box {
  const [first] = boxes;
  if (first === undefined) {
    return { x: 0, y: 0, width: 0, height: 0 };
  }
  let left = first.x;
  let top = first.y;
  let right = first.x + first.width;
  let bottom = first.y + first.height;
  for (const box of boxes) {
    left = Math.min(left, box.x);
    top = Math.min(top, box.y);
    right = Math.max(right, box.x + box.width);
    bottom = Math.max(bottom, box.y + box.height);
  }
  return { x: left, y: top, width: right - left, height: bottom - top };
}
