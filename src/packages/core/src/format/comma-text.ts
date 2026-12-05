// Structorizer's multi-line text ("comma text", R-EXP-05): the lines of a text kept in one
// attribute as `"line 1","line 2"`, a quote in a line doubled. `decodeCommaText` follows
// `StringList.setCommaText` of Structorizer, edge cases included.

/**
 * The lines of a comma text. An empty text and `""` are no lines at all (not one empty line); text
 * that is not quoted is one line. Characters outside the quotes are ignored.
 */
export function decodeCommaText(value: string): ReadonlyArray<string> {
  let text = value;
  if (text.length > 0) {
    if (!text.startsWith('"')) {
      text = `"${text}`;
    }
    if (!text.endsWith('"')) {
      text += '"';
    }
  }
  const lines: string[] = [];
  let item = '';
  let open = false;
  for (let at = 0; at < text.length; at += 1) {
    const char = text.charAt(at);
    if (char !== '"') {
      if (open) {
        item += char;
      }
    } else if (!open) {
      open = true;
    } else if (text[at + 1] === '"') {
      item += '"';
      at += 1;
    } else {
      // The closing quote. At the very end, with nothing before and nothing in it, it is no line.
      if (!(at === text.length - 1 && lines.length === 0 && item.trim() === '')) {
        lines.push(item);
      }
      item = '';
      open = false;
    }
  }
  if (item.trim() !== '') {
    lines.push(item);
  }
  return lines;
}

/** The comma text of some lines (no lines, no text). Not yet escaped for an XML attribute. */
export function encodeCommaText(lines: ReadonlyArray<string>): string {
  return lines.map((line) => `"${line.replaceAll('"', '""')}"`).join(',');
}

/** Escapes a value for an XML attribute the way Structorizer does. */
export function escapeAttribute(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&#60;')
    .replaceAll('>', '&#62;')
    .replaceAll('"', '&#34;');
}
