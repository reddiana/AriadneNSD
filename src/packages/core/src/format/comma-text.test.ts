import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import { decodeCommaText, encodeCommaText, escapeAttribute } from './comma-text';

describe('Structorizer comma text', () => {
  it('T-2643 · R-EXP-05: reads quoted lines, doubled quotes and unquoted text', () => {
    expect(decodeCommaText('"a <- 1","b <- ""x"""')).toEqual(['a <- 1', 'b <- "x"']);
    expect(decodeCommaText('plain text')).toEqual(['plain text']);
    expect(decodeCommaText('"one"')).toEqual(['one']);
    expect(decodeCommaText('"a, b"')).toEqual(['a, b']);
  });

  it('T-2644 · R-EXP-05: an empty text and "" are no lines at all', () => {
    expect(decodeCommaText('')).toEqual([]);
    expect(decodeCommaText('""')).toEqual([]);
  });

  it('T-2645 · R-EXP-05: keeps an empty line that is not alone', () => {
    expect(decodeCommaText('"","x"')).toEqual(['', 'x']);
    expect(decodeCommaText('"x",""')).toEqual(['x', '']);
    expect(decodeCommaText('"",""')).toEqual(['', '']);
  });

  it('T-2646 · R-EXP-05: ignores characters between the quoted lines', () => {
    expect(decodeCommaText('"a" , "b"')).toEqual(['a', 'b']);
  });

  it('T-2647 · R-EXP-05: writes quoted lines joined with commas, no lines as nothing', () => {
    expect(encodeCommaText(['a', 'say "hi"'])).toBe('"a","say ""hi"""');
    expect(encodeCommaText([])).toBe('');
  });

  it('T-2648 · R-EXP-05: escapes an attribute the way Structorizer does', () => {
    expect(escapeAttribute('"a < b & c > d"')).toBe('&#34;a &#60; b &amp; c &#62; d&#34;');
  });

  it('T-2649 · R-EXP-05: lines written and read again are the same lines', () => {
    const line = fc.string().filter((value) => !value.includes('\n'));
    fc.assert(
      fc.property(fc.array(line, { maxLength: 6 }), (lines) => {
        // One blank line is the only list a comma text cannot tell from no lines.
        fc.pre(!(lines.length === 1 && (lines[0] ?? '').trim() === ''));
        expect(decodeCommaText(encodeCommaText(lines))).toEqual(lines);
      }),
    );
  });
});
