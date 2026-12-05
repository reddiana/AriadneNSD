// Where the text of a laid-out block sits and how its lines are aligned, from the layout node
// alone (ADR-0055, ADR-0030). The inline editor reads this instead of switching on block kinds.
import { geometry } from './geometry';
import type { Box, LayoutNode } from './types';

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
