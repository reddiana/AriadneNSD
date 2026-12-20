// Where diagrams go when one is moved (UX DG1, ADR-0066): the places the editor hands to core's
// `setDiagramPositions`, found with the same overlap resolver the layout uses.
import type { Box, Id, LayoutResult } from '@ariadne-nsd/core';
import { geometry, resolveDiagramOverlaps } from '@ariadne-nsd/core';

/** A place in drawing px inside the paper margin. */
export type Place = { readonly x: number; readonly y: number };

/** The box of every drawn diagram in the coordinates of `position` (without the paper margin). */
export function drawnBoxes(layout: LayoutResult): Map<Id, Box> {
  const paper = geometry['space.paper'];
  return new Map(
    layout.diagrams.map((each) => [
      each.id,
      {
        x: each.box.x - paper,
        y: each.box.y - paper,
        width: each.box.width,
        height: each.box.height,
      },
    ]),
  );
}

/**
 * The places of all diagrams when `held` is put at `at` and the others stay where `boxes` has
 * them: the held one keeps its place, the others are pushed apart as the layout does it. The
 * places are whole px.
 */
export function placesAfterMove(boxes: ReadonlyMap<Id, Box>, held: Id, at: Place): Map<Id, Place> {
  const items = [...boxes].map(([id, box]) => ({
    id,
    x: id === held ? Math.round(at.x) : box.x,
    y: id === held ? Math.round(at.y) : box.y,
    width: box.width,
    height: box.height,
  }));
  return resolveDiagramOverlaps(items, held);
}
