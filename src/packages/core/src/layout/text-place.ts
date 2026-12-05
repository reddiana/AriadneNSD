// Where the text of a laid-out block and the label of a branch sit, from the layout alone
// (ADR-0055, ADR-0060, ADR-0030). The inline editor reads this instead of switching on block
// kinds.
import type { Id } from '../model/types';
import { geometry } from './geometry';
import type { Box, LayoutNode, LayoutResult } from './types';

/** Where a block's own text is drawn, for the inline editor. */
export type TextPlace = {
  readonly box: Box;
  readonly align: 'left' | 'center';
};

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
      return { box: node.head, align: 'center' };
    case 'parallel':
      return { box: node.top, align: 'center' };
    case 'endless':
    case 'try':
    case 'call':
    case 'peek':
    case 'foldedSeq':
    case 'foldCell':
    case 'foldFrame':
    case 'diagramHead':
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
