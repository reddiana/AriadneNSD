// Where the text of a laid-out block and the label of a branch sit, from the layout alone
// (ADR-0055, ADR-0060, ADR-0030). The inline editor reads this instead of switching on block
// kinds.
import type { Id } from '../model/types';
import { lineHeight } from '../text/measure-text';
import { geometry } from './geometry';
import type { Box, LayoutNode, LayoutResult } from './types';

/**
 * Where a block's own text is drawn, for the inline editor. A left-aligned text has a cell of its
 * own, and `box` is that cell. A centered text shares its header with the lines that show the
 * block's kind, so `box` is only the room around the text and `cell` is the header (UX IE2).
 */
export type TextPlace =
  | { readonly align: 'left'; readonly box: Box }
  | {
      readonly align: 'center';
      readonly box: Box;
      readonly cell: Box;
      /** The drawn lines: more than the text has where a set width wraps it (ADR-0065). */
      readonly lineCount: number;
    };

/** The room between a centered text and the edge of its box, on each side. */
export const centeredTextInset = { x: 7, y: 3 } as const;
/** The narrowest box of a centered text, so an empty condition still shows where to type. */
const centeredBoxMinWidth = 60;
/** How far the box of a centered text stays inside the header's edges. */
const centeredBoxMargin = 2;
/** The condition text sits this much higher than block text (the prototype's drawing). */
const conditionRaise = 2;

/** A header whose text is centered over the lines that show the block's kind. */
type CenteredNode = Extract<LayoutNode, { kind: 'if' | 'case' | 'parallel' }>;

/**
 * The middle and the top of a centered text. A condition is centered over the diagonals' vertex
 * but kept inside the header's padding; a parallel block's text is centered in its top band.
 */
export function centeredTextAt(node: CenteredNode): { readonly x: number; readonly top: number } {
  const padX = geometry['space.pad-x'];
  const padY = geometry['space.pad-y'];
  if (node.kind === 'parallel') {
    return { x: node.box.x + node.box.width / 2, top: node.top.y + padY };
  }
  const { head } = node;
  const vertex =
    node.kind === 'if'
      ? node.splitX
      : (node.columns[node.columns.length - 1]?.label.column.x ?? head.x);
  const half = node.text.width / 2;
  return {
    x: Math.min(Math.max(vertex, head.x + half + padX), head.x + head.width - half - padX),
    top: head.y + padY - conditionRaise,
  };
}

/** The box around a centered text, inside its header. */
function centeredTextPlace(node: CenteredNode): TextPlace {
  const cell = node.kind === 'parallel' ? node.top : node.head;
  const at = centeredTextAt(node);
  const width = Math.max(node.text.width + 2 * centeredTextInset.x, centeredBoxMinWidth);
  const height = Math.max(node.text.lines.length, 1) * lineHeight + 2 * centeredTextInset.y;
  const left = cell.x + centeredBoxMargin;
  const right = cell.x + cell.width - centeredBoxMargin - width;
  return {
    align: 'center',
    box: {
      x: Math.max(Math.min(at.x - width / 2, right), left),
      // The top band without text is lower than a line: the box is centered on it.
      y:
        node.kind === 'parallel'
          ? cell.y + (cell.height - height) / 2
          : at.top - centeredTextInset.y,
      width,
      height,
    },
    cell,
    lineCount: node.text.lines.length,
  };
}

/**
 * The text box and alignment of a block's layout node, or `null` when the node has no single
 * block text (an endless loop, a Try with its catch labels in `bands`, a call block with its own fields, a fold or diagram node).
 */
export function blockTextPlace(node: LayoutNode): TextPlace | null {
  switch (node.kind) {
    case 'process':
      return { box: node.box, align: 'left' };
    case 'exit': {
      // The text starts right of the wedge (UX XB1).
      const wedge = geometry['size.exit-wedge'];
      return {
        box: { ...node.box, x: node.box.x + wedge, width: node.box.width - wedge },
        align: 'left',
      };
    }
    case 'loop':
      return { box: node.head, align: 'left' };
    case 'if':
    case 'case':
    case 'parallel':
      return centeredTextPlace(node);
    case 'endless':
    case 'try':
    case 'call':
    case 'peek':
    case 'foldedSeq':
    case 'foldCell':
    case 'foldFrame':
    case 'diagramHead':
    case 'diagramComment':
    case 'missingDefault':
      return null;
  }
}

/**
 * Where the label of a branch is drawn, and edited: the label row of an If's or Case's branch, or
 * right of the word `catch` in a catch's band (R-BLK-16). A branch with no label to edit has the
 * part of a band that selects it: a Try's finally band, or the top band above a parallel block's
 * branch. `null` when the branch is not drawn.
 */
export function branchLabelBox(layout: LayoutResult, branch: Id): Box | null {
  for (const node of layout.nodes) {
    if (node.kind !== 'try') {
      continue;
    }
    const band = node.bands.find((item) => item.branchId === branch);
    if (band?.keyword === 'catch') {
      return band.labelBox;
    }
  }
  return (
    layout.regions.find((region) => region.kind === 'branchLabel' && region.branchId === branch)
      ?.box ?? null
  );
}
