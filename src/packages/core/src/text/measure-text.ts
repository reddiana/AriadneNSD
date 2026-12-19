// Text size from the bundled font's advance table (02-layout 1.2 and 2, ADR-0026).
// No browser text measurement: the same text has the same width everywhere.
import type { AdvanceTable } from '@ariadne-nsd/fonts';
import { advanceOf, blockFont } from '@ariadne-nsd/fonts';

/** Font sizes of the drawing (visual design 4.1). */
export const fontSizes = {
  /** Block text. */
  body: 13,
  /** Branch labels and other secondary text. */
  secondary: 12,
} as const;

/** The height of one line of block text (`space.line`). */
export const lineHeight = 18;

/** The measured size of a text, in whole px. */
export type TextSize = {
  /** The width of the longest line. */
  readonly width: number;
  /** Number of lines × `space.line`. */
  readonly height: number;
  /**
   * The lines: split at `\n`, and, with a width cap, wrapped inside it (ADR-0065, UX LT3). An
   * empty text is one empty line.
   */
  readonly lines: ReadonlyArray<string>;
};

/**
 * Splits a text into lines at `\n` only (UX LT1).
 * An empty text is one empty line, so an empty block is not flat (02-layout 1.2).
 */
export function splitLines(text: string): ReadonlyArray<string> {
  return text.split('\n');
}

/**
 * Returns the width of one line in px, rounded up to a whole px.
 * Adds advance widths with no kerning (ADR-0026). Characters missing from the table count as
 * full width (02-layout 2.1).
 */
export function measureLine(
  line: string,
  fontSize: number = fontSizes.body,
  table: AdvanceTable = blockFont.advances,
): number {
  const advances = advanceCache(table);
  let units = 0;
  for (const character of line) {
    const codePoint = character.codePointAt(0);
    if (codePoint !== undefined) {
      let advance = advances.get(codePoint);
      if (advance === undefined) {
        advance = advanceOf(table, codePoint);
        advances.set(codePoint, advance);
      }
      units += advance;
    }
  }
  // Integer arithmetic before the one division keeps the result exact (6.5px is 6.5, not 6.4999).
  return Math.ceil((units * fontSize) / table.unitsPerEm);
}

// Advances already looked up, per table. Layout runs on every edit (ADR-0037) and measures the
// same few hundred characters again and again; a map lookup is cheaper than the binary search.
const advanceCaches = new WeakMap<AdvanceTable, Map<number, number>>();

function advanceCache(table: AdvanceTable): Map<number, number> {
  let cache = advanceCaches.get(table);
  if (cache === undefined) {
    cache = new Map();
    advanceCaches.set(table, cache);
  }
  return cache;
}

/** How many characters of `0` a text cell holds at least when its diagram is narrowed (UX LT3). */
const minimumCharacters = 6;

/**
 * The narrowest width text is wrapped to: six `0` characters (UX LT3). A cap below this is raised
 * to it, so a continuation line (two spaces in) still holds a few characters.
 */
export function minimumTextWidth(fontSize: number = fontSizes.body): number {
  return minimumCharacters * measureLine('0', fontSize);
}

/**
 * Measures a possibly multi-line text (R-LAY-01): the longest line's width and lines × line height.
 * With a finite `cap`, lines wider than the cap wrap (ADR-0065): between words at spaces, or
 * between characters when a word alone is wider than the cap (M116 W1); a continuation line starts
 * with two spaces (M116 S1). A cap below `minimumTextWidth` counts as that. Without a cap the text
 * breaks at `\n` only, as when its diagram has no set width (UX LT1).
 */
export function measureText(
  text: string,
  fontSize: number = fontSizes.body,
  cap: number = Number.POSITIVE_INFINITY,
): TextSize {
  const lines: string[] = [];
  const limit = Math.max(cap, minimumTextWidth(fontSize));
  for (const line of splitLines(text)) {
    if (cap === Number.POSITIVE_INFINITY) {
      lines.push(line);
    } else {
      for (const piece of wrapLine(line, limit, fontSize)) {
        lines.push(piece.text);
      }
    }
  }
  let width = 0;
  for (const line of lines) {
    width = Math.max(width, measureLine(line, fontSize));
  }
  return { width, height: lines.length * lineHeight, lines };
}

/** The indent of a continuation line: two spaces (M116 S1). */
export const continuationIndent = '  ';

/**
 * One line of wrapped text: the characters `start` to `end` (code point offsets, end excluded) of
 * the source line, after `continuationIndent` when `isContinuation`.
 */
export type WrappedPiece = {
  readonly text: string;
  readonly start: number;
  readonly end: number;
  readonly isContinuation: boolean;
};

/**
 * Wraps one line (no `\n` in it) to `cap` px (ADR-0065): each piece takes as many characters as
 * fit, then goes back to just after the last space when there is one; spaces at a break are
 * dropped. A piece holds at least one character, so a character wider than the cap is not lost.
 */
export function wrapLine(
  line: string,
  cap: number,
  fontSize: number = fontSizes.body,
  table: AdvanceTable = blockFont.advances,
): ReadonlyArray<WrappedPiece> {
  const characters = Array.from(line);
  if (measureLine(line, fontSize, table) <= cap) {
    return [{ text: line, start: 0, end: characters.length, isContinuation: false }];
  }
  const advances = advanceCache(table);
  const unitsOf = (character: string): number => {
    const codePoint = character.codePointAt(0) ?? 0;
    let advance = advances.get(codePoint);
    if (advance === undefined) {
      advance = advanceOf(table, codePoint);
      advances.set(codePoint, advance);
    }
    return advance;
  };
  const fits = (units: number): boolean => Math.ceil((units * fontSize) / table.unitsPerEm) <= cap;
  const indentUnits = Array.from(continuationIndent).reduce((total, c) => total + unitsOf(c), 0);
  const pieces: WrappedPiece[] = [];
  let start = 0;
  while (start < characters.length) {
    const isContinuation = pieces.length > 0;
    let units = isContinuation ? indentUnits : 0;
    let end = start;
    while (end < characters.length && fits(units + unitsOf(characters[end] ?? ''))) {
      units += unitsOf(characters[end] ?? '');
      end += 1;
    }
    if (end < characters.length) {
      if (end === start) {
        end = start + 1;
      } else {
        // Back to just after the last space, so a word moves to the next line whole (M116 W1).
        // Spaces before the first word (the line's own indent) are not a place to break.
        let firstWord = start;
        while (firstWord < end && characters[firstWord] === ' ') {
          firstWord += 1;
        }
        for (let space = end; space > firstWord; space -= 1) {
          if (characters[space] === ' ') {
            end = space + 1;
            break;
          }
        }
      }
    }
    let last = end;
    while (last > start && characters[last - 1] === ' ' && end < characters.length) {
      last -= 1;
    }
    const body = characters.slice(start, last).join('');
    pieces.push({
      text: isContinuation ? continuationIndent + body : body,
      start,
      end: last,
      isContinuation,
    });
    start = end;
    while (start < characters.length && characters[start] === ' ' && pieces.length > 0) {
      start += 1;
    }
  }
  return pieces;
}

/** The mark put after text cut to fit. */
export const cutMark = '…';

/**
 * Cuts a one-line text to `cap` px with `…` at the end, for one-line texts that do not wrap (branch
 * labels, band names) in a diagram with a set width (ADR-0065). A cap below `minimumTextWidth`
 * counts as that. A text that fits is returned as it is.
 */
export function fitLine(text: string, cap: number, fontSize: number = fontSizes.body): string {
  if (measureLine(text, fontSize) <= cap) {
    return text;
  }
  const limit = Math.max(cap, minimumTextWidth(fontSize));
  const characters = Array.from(text);
  let end = characters.length;
  while (end > 0 && measureLine(characters.slice(0, end).join('') + cutMark, fontSize) > limit) {
    end -= 1;
  }
  return characters.slice(0, end).join('') + cutMark;
}
