// The border and the paper of the inline editor (visual design 7.1). It is drawn like the lines of
// the diagram, as an SVG rectangle with whole device pixels (crisp-lines.ts), because a CSS border
// cannot follow them: at 125% the browser rounds each line of the block on its own, and the space
// between a line and the border came out as 2 pixels on one side and 3 on another (UX IE3).
//
// The border's lines lie a whole number of device pixels from the block's lines, so both round the
// same way and the space is the same on all four sides at any scale.

import type { Box } from '@ariadne-nsd/core';

/** The border (drawing units), as thin as the block's own lines. */
const fieldBorder = 1;
/** The border of a refused field: an error stands out more. */
const refusedBorder = 2;
/** The space between the block's lines and the border. */
const fieldGap = 2;
/** The width of the block's lines (visual design 9.1). */
const blockLine = 1;

export type FieldFrame = Box & { readonly strokeWidth: number };

/**
 * The rectangle of the border at `scale` (device pixels per drawing unit).
 *
 * @param isInCell - The field fills a cell: the border lies inside the cell's lines. Otherwise the
 * field is a small box around its text, and the border is its edge.
 * @param isTopOpen - The cell has no line above it (a branch label's row): the border is its edge
 * there, so the drawn label does not show above the paper.
 */
export function fieldFrame(
  box: Box,
  scale: number,
  {
    isInCell,
    isRejected,
    isTopOpen = false,
  }: {
    readonly isInCell: boolean;
    readonly isRejected: boolean;
    readonly isTopOpen?: boolean;
  },
): FieldFrame {
  const pixels = (length: number): number => Math.max(1, Math.round(length * scale));
  const border = pixels(isRejected ? refusedBorder : fieldBorder);
  // From the middle of the block's line (or the edge of the box) to the middle of the border.
  const inset =
    (isInCell ? pixels(blockLine) / 2 + pixels(fieldGap) + border / 2 : border / 2) / scale;
  // A cell's lines are 1 wide, from the edges of its box to the right and down.
  const middle = isInCell ? blockLine / 2 : 0;
  const top = isTopOpen ? border / 2 / scale : middle + inset;
  return {
    x: box.x + middle + inset,
    y: box.y + top,
    width: Math.max(0, box.width - 2 * inset),
    height: Math.max(0, box.height + middle - inset - top),
    strokeWidth: border / scale,
  };
}
