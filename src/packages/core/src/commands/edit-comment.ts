import { commentOfText } from '../model/comment';
import type { Comment, Content, Id } from '../model/types';
import { done, fail, unchanged } from './common';
import { siteFoldOf } from './fold';
import { indexContent, replaceBlock } from './tree';
import type { Result } from './types';

/** Arguments of `editComment`. */
export type EditCommentArgs = {
  /** A block or a diagram. */
  readonly node: Id;
  /** The comment, one line or more. Only blank lines remove it. */
  readonly text: string;
};

/**
 * Sets the comment of a block or a diagram (R-BLK-17, ADR-0069). A text of only blank lines
 * removes the comment; otherwise the text is kept as it is, with line breaks as `\n`. Branches
 * and fold regions have no comment (`unsupported`). A diagram left with no header, no comment and
 * no content disappears unless it is the only one (invariant 7). The same comment as before
 * leaves the content as it is. Touched: the node.
 */
export function editComment(content: Content, args: EditCommentArgs): Result {
  const index = indexContent(content);
  const comment = commentOfText(args.text.replace(/\r\n?/g, '\n'));
  const entry = index.blocks.get(args.node);
  if (entry !== undefined) {
    if ((entry.block.comment ?? null) === comment) {
      return unchanged(content, [args.node]);
    }
    return done(
      replaceBlock(content, entry, (block) => withComment(block, comment)),
      [args.node],
    );
  }
  const diagram = index.diagrams.get(args.node);
  if (diagram === undefined) {
    const isOther =
      index.branches.has(args.node) ||
      index.folds.has(args.node) ||
      siteFoldOf(content, args.node) !== null;
    return fail(isOther ? 'unsupported' : 'notFound', args.node);
  }
  if ((diagram.comment ?? null) === comment) {
    return unchanged(content, [args.node]);
  }
  const next = withComment(diagram, comment);
  const diagrams = content.diagrams.map((each) => (each === diagram ? next : each));
  return done({ ...content, diagrams }, [args.node]);
}

function withComment<T extends { readonly comment?: Comment }>(of: T, comment: Comment | null): T {
  const next: T & { comment?: Comment } = { ...of };
  delete next.comment;
  return comment === null ? next : { ...next, comment };
}
