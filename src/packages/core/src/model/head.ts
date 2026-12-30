// Reading a header's name and parameters from its text (01-model 1.2, ADR-0022).
// They are derived values, so they are not stored.
import type { Head } from './types';

/**
 * The name of a header, without surrounding spaces. An Event's name is its whole text; a Method's
 * name is the text before the first '(' (ADR-0022). Whether two headers have
 * the same name depends on the document's language: `headKey` in `head-names.ts`.
 */
export function headName(head: Head): string {
  if (head.kind === 'event') {
    return head.text.trim();
  }
  const open = head.text.indexOf('(');
  return (open < 0 ? head.text : head.text.slice(0, open)).trim();
}

/**
 * What a Method receives: the text inside its parentheses, without surrounding spaces, or `null`
 * when it receives nothing: no parentheses, or nothing inside them (an Event never receives
 * anything). The inside runs from the first '(' to the last ')' after it, or to the end when the
 * ')' is missing.
 */
export function headParams(head: Head): string | null {
  if (head.kind === 'event') {
    return null;
  }
  const open = head.text.indexOf('(');
  if (open < 0) {
    return null;
  }
  const close = head.text.lastIndexOf(')');
  const inside = close > open ? head.text.slice(open + 1, close) : head.text.slice(open + 1);
  return inside.trim() === '' ? null : inside.trim();
}

/** The empty parentheses a written call name can end with (`reset()`). */
const emptyParentheses = /\(\s*\)$/;

/**
 * The written name of a call block that called a Method with this header, so that it goes on
 * showing the same text (ADR-0049): the name, with `()` when it showed empty parentheses.
 */
export function writtenName(head: Head, args: string): string {
  const name = headName(head);
  return name !== '' && args === '' && head.text.includes('(') ? `${name}()` : name;
}

/**
 * A written call name without the empty parentheses at its end: arguments bring their own.
 * Parentheses alone are the name.
 */
export function bareCallName(name: string): string {
  const bare = name.replace(emptyParentheses, '').trim();
  return bare === '' ? name : bare;
}
