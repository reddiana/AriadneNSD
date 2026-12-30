// The mark on what has a comment while comments are off (M128 Q5): a small speech balloon at the
// top right. On the editing layer only, so it is never saved or exported (R-LAY-12). Pure.
import type { Box, Id, LayoutResult } from '@ariadne-nsd/core';
import { geometry } from '@ariadne-nsd/core';

import type { Point } from '../input/hit-test';
import { contains } from '../input/hit-test';

/** The balloon with the room around it that shows its comment, and its distance to the edges. */
const mark = { width: 18, height: 16 } as const;

/** Where the mark of a block or diagram is; `null` when it is not drawn. */
function markBox(layout: LayoutResult, id: Id): Box | null {
  const block = layout.boxes.get(id);
  if (block !== undefined) {
    return { x: block.x + block.width - mark.width, y: block.y, ...mark };
  }
  const diagram = layout.diagrams.find((each) => each.id === id)?.box;
  if (diagram === undefined) {
    return null;
  }
  const head = layout.nodes.find((node) => node.kind === 'diagramHead' && node.id === id);
  const x = diagram.x + diagram.width - mark.width;
  if (head?.kind !== 'diagramHead') {
    // Above the body: its first block may have a mark of its own.
    return { x, y: diagram.y - mark.height, ...mark };
  }
  return { x, y: diagram.y + (head.style === 'shape' ? geometry['size.hat'] : 0), ...mark };
}

/** The marks of everything whose comment is not drawn. */
export function commentMarks(layout: LayoutResult, color: string, paper: string): string {
  return layout.hiddenComments
    .map((id) => {
      const box = markBox(layout, id);
      return box === null ? '' : balloon(box, color, paper);
    })
    .join('');
}

/** The block (a screen id) or diagram whose mark is at a point, or `null`. */
export function commentMarkAt(layout: LayoutResult, point: Point): Id | null {
  return (
    layout.hiddenComments.find((id) => {
      const box = markBox(layout, id);
      return box !== null && contains(box, point);
    }) ?? null
  );
}

function balloon({ x, y }: Box, color: string, paper: string): string {
  const path = `M${String(x + 3.5)} ${String(y + 2.5)}h11v8h-6l-3 3v-3h-2z`;
  return `<path d="${path}" fill="${paper}" stroke="${color}" stroke-linejoin="round"/>`;
}
