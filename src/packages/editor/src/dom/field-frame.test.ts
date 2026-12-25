import { describe, expect, it } from 'vitest';

import { crispStrokeWidth } from './crisp-lines';
import { fieldFrame } from './field-frame';

const box = { x: 24, y: 57, width: 205, height: 32 };
const scales = [0.5, 0.9, 1, 1.1, 1.25, 1.375, 1.5, 1.75, 1.8, 2, 3];

/** The edges of a line in device pixels: its middle and its width in drawing units. */
const edges = (middle: number, width: number, scale: number) => ({
  start: (middle - width / 2) * scale,
  end: (middle + width / 2) * scale,
});

describe('fieldFrame', () => {
  it('T-3306 · UX IE3: the border is as many whole pixels inside the lines of the block on all four sides', () => {
    for (const scale of scales) {
      const frame = fieldFrame(box, scale, { isInCell: true, isRejected: false });
      const line = crispStrokeWidth(1, scale);
      const at = (middle: number) => edges(middle, line, scale);
      const border = (middle: number) => edges(middle, frame.strokeWidth, scale);
      const gaps = [
        border(frame.x).start - at(box.x + 0.5).end,
        border(frame.y).start - at(box.y + 0.5).end,
        at(box.x + box.width + 0.5).start - border(frame.x + frame.width).end,
        at(box.y + box.height + 0.5).start - border(frame.y + frame.height).end,
      ];
      for (const gap of gaps) {
        expect(gap).toBeCloseTo(Math.max(1, Math.round(2 * scale)), 6);
      }
    }
  });

  it('T-3307 · UX IE2 · IE3: around a text the border is the edge of the box; a refused field has a thicker one', () => {
    expect(fieldFrame(box, 1, { isInCell: false, isRejected: false })).toEqual({
      x: 24.5,
      y: 57.5,
      width: 204,
      height: 31,
      strokeWidth: 1,
    });
    expect(fieldFrame(box, 1, { isInCell: true, isRejected: true }).strokeWidth).toBe(2);
  });

  it('T-3309 · UX IE3: in a row without a line above, the border goes up to the edge and the other sides stay', () => {
    for (const scale of scales) {
      const closed = fieldFrame(box, scale, { isInCell: true, isRejected: false });
      const open = fieldFrame(box, scale, { isInCell: true, isRejected: false, isTopOpen: true });
      expect(open.y - open.strokeWidth / 2).toBeCloseTo(box.y);
      expect(open.y + open.height).toBeCloseTo(closed.y + closed.height);
      expect([open.x, open.width]).toEqual([closed.x, closed.width]);
    }
  });
});
