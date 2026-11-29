import { childSeqs, hasBranchList, withBranchList } from '../model/block-kinds';
import type { Branch, Content, Id } from '../model/types';
import { branchList } from './branch';
import { done, fail } from './common';
import { indexContent, replaceBlock } from './tree';
import type { Result } from './types';

/** Arguments of `moveBranch`. */
export type MoveBranchArgs = {
  readonly branch: Id;
  readonly direction: 'left' | 'right';
};

/**
 * Swaps a branch with the branch beside it, blocks and all (R-EDIT-11, interaction rules "이동").
 * - Case: the label goes with the branch. The default branch stays last and does not move.
 * - Parallel: the branch trades places with its neighbour (UX PB1).
 * - If: the blocks of the two branches trade places; the labels stay where they are and the
 *   condition is not negated, so the note `checkCondition` asks the user to fix it.
 *   The branch ids go with the blocks, so a folded branch stays folded.
 * Touched: the moved branch.
 */
export function moveBranch(content: Content, args: MoveBranchArgs): Result {
  const index = indexContent(content);
  const entry = index.branches.get(args.branch);
  if (entry === undefined) {
    return fail('notFound', args.branch);
  }
  const owner = index.blocks.get(entry.block.id);
  if (owner === undefined) {
    throw new Error(`Branch ${args.branch} has no indexed block`);
  }
  const right = args.direction === 'right';
  const block = entry.block;

  if (!hasBranchList(block)) {
    // An If's two branches are fixed: their blocks trade places and the labels stay.
    if (entry.slot === 'yes' ? !right : right) {
      return fail(right ? 'atRightmost' : 'atLeftmost', args.branch);
    }
    const swapped = (place: Branch, from: Branch): Branch =>
      place.label === undefined
        ? { id: from.id, body: from.body }
        : { id: from.id, label: place.label, body: from.body };
    const next = replaceBlock(content, owner, () => ({
      ...block,
      yes: swapped(block.yes, block.no),
      no: swapped(block.no, block.yes),
    }));
    return done(next, [args.branch], { kind: 'checkCondition', node: block.id });
  }

  // The other branching kinds have a list of branches: neighbours trade places, a Case's label
  // going with its branch. A default branch stays last and does not move.
  if (entry.slot === 'otherwise') {
    return fail('defaultBranchFixed', args.branch);
  }
  const i = entry.armIndex;
  const j = right ? i + 1 : i - 1;
  if (j < 0) {
    return fail('atLeftmost', args.branch);
  }
  if (j >= branchList(block).length) {
    const hasDefault = childSeqs(block).some((child) => child.slot === 'otherwise');
    return fail(hasDefault ? 'defaultBranchFixed' : 'atRightmost', args.branch);
  }
  const swapped = withBranchList(block, (list) => {
    const next = list.slice();
    const a = next[i];
    const b = next[j];
    if (a === undefined || b === undefined) {
      throw new Error('moveBranch: branch index out of range');
    }
    next[i] = b;
    next[j] = a;
    return next;
  });
  return done(
    replaceBlock(content, owner, () => swapped),
    [args.branch],
  );
}
