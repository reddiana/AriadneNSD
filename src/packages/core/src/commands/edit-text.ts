import {
  branchRuleOf,
  hasBranchList,
  hasText,
  isBranching,
  withBranchList,
} from '../model/block-kinds';
import type { Block, Branch, Content, Id } from '../model/types';
import { done, fail, unchanged } from './common';
import { renameFold, siteFoldOf } from './fold';
import { indexContent, replaceBlock } from './tree';
import type { Result } from './types';

/** Arguments of `editText`. */
export type EditTextArgs = {
  /** A block (its text), a branch of an If or Case (its label), or a fold region (its name). */
  readonly node: Id;
  readonly text: string;
};

/**
 * Sets the text of a block or the label of a branch (R-EDIT-01, R-EDIT-12).
 * The editor runs this once when the inline editor closes, so one edit is one undo step
 * (01-model 4.4, UX MD2).
 * - An If branch label set to `''` is removed, so the editor shows its own "true" / "false".
 * - A Case branch label cannot be empty (the editor puts the label back), and the default
 *   branch's label cannot be edited.
 * - A fold region's name: `renameFold` (`''` removes it, R-EDIT-23).
 * - A parallel block's branches have no label, and an endless loop has no text (UX PB1, EL1).
 * - A catch's label may be empty; the finally branch has no label (R-BLK-16).
 * - Header text and call block arguments have commands of their own.
 * The same text as before leaves the content as it is. Touched: the node.
 */
export function editText(content: Content, args: EditTextArgs): Result {
  const index = indexContent(content);
  const block = index.blocks.get(args.node);
  if (block !== undefined) {
    if (!hasText(block.block)) {
      return fail('unsupported', args.node);
    }
    if (block.block.text === args.text) {
      return unchanged(content, [args.node]);
    }
    const next = replaceBlock(content, block, (old) =>
      hasText(old) ? { ...old, text: args.text } : old,
    );
    return done(next, [args.node]);
  }

  const branch = index.branches.get(args.node);
  if (branch === undefined) {
    if (index.folds.has(args.node) || siteFoldOf(content, args.node) !== null) {
      return renameFold(content, { fold: args.node, name: args.text });
    }
    return index.diagrams.has(args.node)
      ? fail('unsupported', args.node)
      : fail('notFound', args.node);
  }
  if (branch.slot === 'otherwise') {
    return fail('defaultLabelFixed', args.node);
  }
  if (!branchRuleOf(branch.block).hasLabels) {
    return fail('unsupported', args.node);
  }
  // A Case's label cannot be empty; an If's and a catch's may (`BranchRule.canLabelBeEmpty`).
  if (args.text === '' && !branchRuleOf(branch.block).canLabelBeEmpty) {
    return fail('emptyLabel', args.node);
  }
  if ((branch.branch.label ?? '') === args.text) {
    return unchanged(content, [args.node]);
  }
  const owner = index.blocks.get(branch.block.id);
  if (owner === undefined) {
    throw new Error(`Branch ${args.node} has no indexed block`);
  }
  const next = replaceBlock(content, owner, (old) => withLabel(old, args.node, args.text));
  return done(next, [args.node]);
}

function withLabel(block: Block, branch: Id, label: string): Block {
  if (!isBranching(block)) {
    return block;
  }
  if (hasBranchList(block)) {
    // A branch of a list keeps a label, empty or not (a Case's, a catch's).
    return withBranchList(block, (list) =>
      list.map((item) => (item.id === branch ? { ...item, label } : item)),
    );
  }
  // An If's two branches: an empty label is removed, and the drawing shows its own word.
  const relabel = (b: Branch): Branch => {
    if (b.id !== branch) {
      return b;
    }
    return label === '' ? { id: b.id, body: b.body } : { ...b, label };
  };
  return { ...block, yes: relabel(block.yes), no: relabel(block.no) };
}
