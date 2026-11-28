import type { Content, FoldMark, Id, Seq } from '../model/types';
import {
  done,
  failWith,
  idsFor,
  isReason,
  isSingleEmpty,
  newBlock,
  resolveTarget,
  unchanged,
} from './common';
import type { Range } from './common';
import { foldRange, insertAt, replaceRange } from './seq-edit';
import { indexContent, updateSeq } from './tree';
import type { NewBlockKind, Result, Side, Target, WithIds } from './types';

/** Arguments of `insertBlock`. */
export type InsertBlockArgs = WithIds & {
  readonly target: Target;
  readonly side: Side;
  readonly kind: NewBlockKind;
  /**
   * A process block on an empty block goes next to it, like on any block (`o` / `O`,
   * UX KP2). Without this the empty block itself is the place to write.
   */
  readonly besideEmpty?: boolean;
  /**
   * The block goes outside the fold regions that end at that side, as with `diagramEnd`: a drop
   * at the very start or end of a diagram body (interaction rules 7).
   */
  readonly outsideFolds?: boolean;
  /**
   * A fold region the block stays outside of when it goes at the region's edge (`Range.keepOut`):
   * a drop on a region's name band, cell or bottom edge (interaction rules 7).
   */
  readonly outsideFold?: Id;
};

/**
 * Inserts a new block after (or before) the target (R-EDIT-01).
 * On an empty block the new block takes its place: a process block leaves the content as it is
 * (the editor opens the text field), a control block replaces it (interaction rules 2).
 * With `besideEmpty` a process block goes next to the empty block instead (UX KP2).
 * Touched: the new block (or the empty block that stays).
 */
export function insertBlock(content: Content, args: InsertBlockArgs): Result {
  const range = resolveTarget(indexContent(content), args.target);
  if (isReason(range)) {
    return failWith(range);
  }
  const isBeside = args.besideEmpty === true && args.kind === 'process';
  if (isSingleEmpty(range) && args.kind === 'process' && !isBeside) {
    const empty = range.seq.blocks[range.lo];
    return unchanged(content, empty === undefined ? [] : [empty.id]);
  }
  const ids = idsFor(content, args);
  const block = newBlock(args.kind, ids);
  // With nothing selected the block always goes at the very end.
  const side = args.target.kind === 'diagramEnd' ? 'after' : args.side;
  const place = keepingOut(range, args);
  const next = putBlocks(content, place, side, { blocks: [block], folds: [] }, !isBeside);
  return done(next, [block.id]);
}

/**
 * Puts blocks next to a resolved range: in place of a single empty block, otherwise after or
 * before the range. Fold regions at that end take the blocks in when the range says so (UX MD1).
 * `fillsEmpty: false` keeps a single empty block and puts the blocks next to it.
 */
export function putBlocks(
  content: Content,
  range: Range,
  side: Side,
  insert: Seq,
  fillsEmpty = true,
): Content {
  return updateSeq(content, range.owner, (seq) => {
    if (fillsEmpty && isSingleEmpty(range)) {
      return replaceRange(seq, range.lo, range.hi, insert);
    }
    const index = side === 'after' ? range.hi + 1 : range.lo;
    return insertAt(seq, index, insert, side, barredFolds(seq, range));
  });
}

/** Where blocks go besides the block and side: which fold regions take them in at an edge. */
export type FoldPlace = {
  readonly outsideFolds?: boolean | undefined;
  readonly outsideFold?: Id | undefined;
  readonly inside?: Id | null | undefined;
};

/**
 * A range with the fold options of an insert or a move: the place as one value (`inside`, which
 * wins over the others), outside all folds, or outside one.
 */
export function keepingOut(range: Range, place: FoldPlace): Range {
  if (place.inside !== undefined) {
    return { ...range, join: true, inside: place.inside };
  }
  if (place.outsideFolds === true) {
    return { ...range, join: false };
  }
  return place.outsideFold === undefined ? range : { ...range, keepOut: place.outsideFold };
}

/** The fold regions of `seq` that do not take in blocks put at their edge next to `range`. */
export function barredFolds(seq: Seq, range: Range): ReadonlySet<Id> {
  const idsOf = (folds: ReadonlyArray<FoldMark>): ReadonlySet<Id> =>
    new Set(folds.map((fold) => fold.id));
  if (!range.join) {
    return idsOf(seq.folds);
  }
  if (range.inside !== undefined) {
    const held = range.inside === null ? null : rangeOfFold(seq, range.inside);
    return idsOf(seq.folds.filter((fold) => !covers(foldRange(seq, fold), held)));
  }
  if (range.keepOut === undefined) {
    return new Set();
  }
  const kept = rangeOfFold(seq, range.keepOut);
  return kept === null
    ? new Set([range.keepOut])
    : idsOf(seq.folds.filter((fold) => covers(kept, foldRange(seq, fold))));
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
