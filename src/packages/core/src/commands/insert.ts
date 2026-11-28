import type { Content, Id, Seq } from '../model/types';
import { done, fail, idsFor, newBlock, unchanged } from './common';
import { foldRange, insertAt, replaceRange } from './seq-edit';
import { indexContent, isEmptyBlock, updateSeq } from './tree';
import type { BlockEntry } from './tree';
import type { NewBlockKind, Place, Result, WithIds } from './types';

/** Arguments of `insertBlock`. */
export type InsertBlockArgs = WithIds &
  Place & {
    readonly kind: NewBlockKind;
    /**
     * An empty block at `to` stays and the new block goes next to it, as next to any block.
     * Without this the empty block itself is the place to write.
     */
    readonly besideEmpty?: boolean;
  };

/**
 * Inserts a new block at a place (R-EDIT-01).
 * An empty block at `to` gives its place to the new block: a process block leaves the content as
 * it is (the editor opens the text field), a control block replaces it (interaction rules 2).
 * With `besideEmpty` the new block goes next to the empty block instead (UX KP2).
 * Touched: the new block (or the empty block that stays).
 */
export function insertBlock(content: Content, args: InsertBlockArgs): Result {
  const entry = indexContent(content).blocks.get(args.to);
  if (entry === undefined) {
    return fail('notFound', args.to);
  }
  const fills = args.besideEmpty !== true && isEmptyBlock(entry.block);
  if (fills && args.kind === 'process') {
    return unchanged(content, [entry.block.id]);
  }
  const ids = idsFor(content, args);
  const block = newBlock(args.kind, ids);
  const next = putBlocks(content, entry, args, { blocks: [block], folds: [] });
  return done(next, [block.id]);
}

/**
 * Puts blocks at a place whose block `to` is `entry`: in place of it when it is empty and does not
 * stay, otherwise after or before it, held by the fold regions the place names (`Place.inside`).
 */
export function putBlocks(
  content: Content,
  entry: BlockEntry,
  place: Place & { readonly besideEmpty?: boolean },
  insert: Seq,
): Content {
  return updateSeq(content, entry.owner, (seq) => {
    if (place.besideEmpty !== true && isEmptyBlock(entry.block)) {
      return replaceRange(seq, entry.index, entry.index, insert);
    }
    const index = place.side === 'after' ? entry.index + 1 : entry.index;
    return insertAt(seq, index, insert, place.side, barredFolds(seq, place.inside));
  });
}

/** The fold regions of `seq` that do not take in blocks put at their edge (`Place.inside`). */
export function barredFolds(seq: Seq, inside: Id | null | undefined): ReadonlySet<Id> {
  if (inside === undefined) {
    return new Set();
  }
  const held = inside === null ? null : rangeOfFold(seq, inside);
  return new Set(
    seq.folds.filter((fold) => !covers(foldRange(seq, fold), held)).map((fold) => fold.id),
  );
}

type IndexRange = readonly [number, number];

function rangeOfFold(seq: Seq, id: Id): IndexRange | null {
  const mark = seq.folds.find((fold) => fold.id === id);
  return mark === undefined ? null : foldRange(seq, mark);
}

/** Whether the index range `outer` holds the whole of `inner`. */
function covers(outer: IndexRange | null, inner: IndexRange | null): boolean {
  return outer !== null && inner !== null && outer[0] <= inner[0] && inner[1] <= outer[1];
}
