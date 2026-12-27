// How deep a document may nest (01-model 3, invariant 10). Reading, checking, laying out and drawing
// walk the blocks recursively, so the depth of a document someone else made must have an end.
import { childSeqs, shapeProblem } from './block-kinds';
import type { Id, Seq } from './types';

/**
 * The most levels a diagram may nest: every control block and every fold region around a block is
 * one. The same as the Structorizer reader's (`xml-read.ts`). Far above any diagram that can be read.
 */
export const maxNesting = 200;

/**
 * How many of the ranges hold each index of a sequence of `length` blocks. Ranges with an end
 * outside the sequence are left out.
 */
export function rangesAround(
  length: number,
  ranges: Iterable<{ readonly lo: number; readonly hi: number }>,
): ReadonlyArray<number> {
  const steps = new Array<number>(length + 1).fill(0);
  for (const { lo, hi } of ranges) {
    if (lo >= 0 && lo <= hi && hi < length) {
      steps[lo] = (steps[lo] ?? 0) + 1;
      steps[hi + 1] = (steps[hi + 1] ?? 0) - 1;
    }
  }
  let around = 0;
  return steps.slice(0, length).map((step) => {
    around += step;
    return around;
  });
}

/**
 * The most control blocks and fold regions around one block of a sequence. Stops counting at
 * `limit + 1`, so a sequence nested deeper than the call stack is safe to ask about.
 */
export function nestingOf(seq: Seq, limit: number = maxNesting): number {
  const position = new Map<Id, number>(seq.blocks.map((block, index) => [block.id, index]));
  const around = rangesAround(
    seq.blocks.length,
    seq.folds.map((fold) => ({
      lo: position.get(fold.first) ?? -1,
      hi: position.get(fold.last) ?? -1,
    })),
  );
  let deepest = 0;
  for (const [index, block] of seq.blocks.entries()) {
    const folds = around[index] ?? 0;
    deepest = Math.max(deepest, folds);
    // A block without the branches its kind needs (a broken file) is invariant 4's to report.
    if (shapeProblem(block) !== null) {
      continue;
    }
    for (const child of childSeqs(block)) {
      if (deepest > limit || folds + 1 > limit) {
        return limit + 1;
      }
      deepest = Math.max(deepest, folds + 1 + nestingOf(child.seq, limit - folds - 1));
    }
  }
  return Math.min(deepest, limit + 1);
}
