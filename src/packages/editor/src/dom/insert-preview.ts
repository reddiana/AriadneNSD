// Where a block icon of the context menu would put its block, marked like a drop place while the
// icon is pointed at (UX CM2). The place is the one the command takes: the table of places (C2).
import type { Box, LayoutResult } from '@ariadne-nsd/core';

import type { InsertPreview } from '../contracts';
import type { DropMark } from '../input/drop';
import type { ContainerTree } from '../model/container-tree';
import type { DocIndex } from '../model/doc-index';
import { isEmptyBlock } from '../model/doc-index';
import { spotOf } from '../model/tree-place';
import type { Selection } from '../state/selection';
import { selectionBox } from './overlay';

/** A line along the top or the bottom edge of a box. */
function lineAt(box: Box, side: 'before' | 'after'): DropMark {
  return {
    kind: 'line',
    x: box.x,
    y: side === 'before' ? box.y : box.y + box.height,
    width: box.width,
  };
}

/**
 * The mark of an icon on the selection: a line where the block goes in, or an outline round what
 * it wraps or fills. `null` where the icon does nothing, and for a new branch, which has no place
 * to mark yet.
 */
export function previewMark(
  layout: LayoutResult,
  index: DocIndex,
  tree: ContainerTree,
  selection: Selection | null,
  preview: InsertPreview,
): DropMark | null {
  const selected = selectionBox(layout, index, selection);
  if (selection === null || selected === null) {
    return null;
  }
  if (preview.mode === 'wrap') {
    return { kind: 'outline', box: selected };
  }
  const side = preview.mode === 'above' ? 'before' : 'after';
  const spot = spotOf(tree, selection, side, null);
  switch (spot.kind) {
    case 'nowhere':
    case 'newBranch':
      return null;
    case 'defaultCell':
      return { kind: 'outline', box: selected };
    case 'place': {
      const { place, isBeside } = spot;
      const to = index.blocks.get(place.to)?.block;
      // A new process block goes beside a selected empty block; any other block fills it (UX KP2).
      const isFilled =
        !place.besideEmpty &&
        to !== undefined &&
        isEmptyBlock(to) &&
        !(isBeside && preview.kind === 'process');
      if (selection.kind !== 'head') {
        return isFilled ? { kind: 'outline', box: selected } : lineAt(selected, place.side);
      }
      // Below a header the place is at the start of the body, before a fold region that starts
      // with the first block (UX HD1).
      const first = layout.boxes.get(place.to);
      if (isFilled && first !== undefined) {
        return { kind: 'outline', box: first };
      }
      const body = layout.diagrams.find((each) => each.id === selection.diagram)?.body;
      return body === undefined ? null : lineAt(body, 'before');
    }
  }
}
