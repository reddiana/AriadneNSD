// Comments of blocks and diagrams (R-BLK-17, ADR-0069).
import type { Comment } from './types';

/** What may have a comment: a block or a diagram. */
type Commented = { readonly comment?: Comment };

/**
 * The comment of a block or diagram as a field to spread into another object, nothing when it has
 * none: a block that turns into another kind keeps its comment.
 */
export function commentField(of: Commented): Commented {
  return of.comment === undefined ? {} : { comment: of.comment };
}

/** The comment a text gives: `null` when it has only blank lines, which is no comment. */
export function commentOfText(text: string): Comment | null {
  return text.trim() === '' ? null : text;
}
