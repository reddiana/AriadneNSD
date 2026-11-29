// Shorthands for the drop actions the tests of the drop place compare with: a place of the table
// of places, a new block put there, dragged blocks put there.
import type { Id, NewBlockKind, Side } from '@ariadne-nsd/core';

import type { Insertion } from '../model/tree-place';
import type { DragSource } from './drop';

/** A place: `inside` and `besideEmpty` are always there (null and false unless the test says). */
export function placeAt(
  to: Id,
  side: Side,
  inside: Id | null = null,
  besideEmpty = false,
): Insertion {
  return { to, side, inside, besideEmpty };
}

/** A drop that puts `source` at a place of the table of places. */
export function putDrop(source: DragSource, place: Insertion) {
  return { kind: 'put', source, spot: { kind: 'place', place } } as const;
}

/** A drop that inserts a new block at a place. */
export function insertDrop(blockKind: NewBlockKind, place: Insertion) {
  return putDrop({ kind: 'new', blockKind }, place);
}
