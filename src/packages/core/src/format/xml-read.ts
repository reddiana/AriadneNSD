// A minimal XML reader, enough for Structorizer `.nsd` files (R-EXP-05). Core has no DOM and runs
// in Node, so this reads the tree itself: the XML declaration, comments, elements, attributes,
// entities and CDATA. Text between elements is ignored. Malformed input is a result, not a throw.

/** An element: its name, its attributes (a later duplicate wins) and its child elements. */
export type XmlElement = {
  readonly name: string;
  readonly attrs: ReadonlyMap<string, string>;
  readonly children: ReadonlyArray<XmlElement>;
};

export type XmlResult = { readonly ok: true; readonly root: XmlElement } | { readonly ok: false };

/** How deep elements may nest before the file is called damaged (keeps readers off the stack limit). */
const maxDepth = 200;

const namedEntities: Readonly<Record<string, string>> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
};

/**
 * Decodes `&amp; &lt; &gt; &quot; &apos; &#N; &#xN;`. A reference it does not know stays as written.
 */
export function decodeEntities(text: string): string {
  if (!text.includes('&')) {
    return text;
  }
  return text.replace(/&(#x[0-9a-fA-F]+|#[0-9]+|[a-z]+);/g, (whole, body: string) => {
    if (body.startsWith('#')) {
      const code = body[1] === 'x' ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10);
      return code <= 0x10ffff && !(code >= 0xd800 && code <= 0xdfff)
        ? String.fromCodePoint(code)
        : whole;
    }
    return namedEntities[body] ?? whole;
  });
}

const isSpace = (char: string | undefined): boolean =>
  char === ' ' || char === '\t' || char === '\n' || char === '\r';

/** Reads an XML text into its root element, or says it is damaged. */
export function parseXml(source: string): XmlResult {
  const text = source.startsWith('﻿') ? source.slice(1) : source;
  const length = text.length;
  const stack: { name: string; attrs: Map<string, string>; children: XmlElement[] }[] = [];
  let root: XmlElement | null = null;
  let at = 0;
  const bad: XmlResult = { ok: false };

  const skipSpaces = (): void => {
    while (isSpace(text[at])) {
      at += 1;
    }
  };
  const readName = (): string => {
    const start = at;
    while (at < length && !/[\s/>=<"'&]/.test(text[at] ?? '')) {
      at += 1;
    }
    return text.slice(start, at);
  };
  /** Skips to just after `end`, or returns false when it never comes. */
  const skipPast = (end: string): boolean => {
    const found = text.indexOf(end, at);
    if (found < 0) {
      return false;
    }
    at = found + end.length;
    return true;
  };

  while (at < length) {
    if (text[at] !== '<') {
      const next = text.indexOf('<', at);
      const stop = next < 0 ? length : next;
      if (stack.length === 0 && text.slice(at, stop).trim() !== '') {
        return bad;
      }
      at = stop;
      continue;
    }
    if (text.startsWith('<!--', at)) {
      at += 4;
      if (!skipPast('-->')) {
        return bad;
      }
    } else if (text.startsWith('<![CDATA[', at)) {
      at += 9;
      if (stack.length === 0 || !skipPast(']]>')) {
        return bad;
      }
    } else if (text.startsWith('<?', at)) {
      at += 2;
      if (!skipPast('?>')) {
        return bad;
      }
    } else if (text.startsWith('<!', at)) {
      // A DOCTYPE, with an internal subset in brackets at most.
      let brackets = 0;
      at += 2;
      while (at < length && !(text[at] === '>' && brackets === 0)) {
        brackets += text[at] === '[' ? 1 : text[at] === ']' ? -1 : 0;
        at += 1;
      }
      if (at >= length) {
        return bad;
      }
      at += 1;
    } else if (text.startsWith('</', at)) {
      at += 2;
      const name = readName();
      skipSpaces();
      const open = stack.pop();
      if (text[at] !== '>' || open?.name !== name) {
        return bad;
      }
      at += 1;
      const element: XmlElement = { name, attrs: open.attrs, children: open.children };
      const parent = stack[stack.length - 1];
      if (parent === undefined) {
        root = element;
      } else {
        parent.children.push(element);
      }
    } else {
      at += 1;
      const name = readName();
      if (name === '') {
        return bad;
      }
      const attrs = new Map<string, string>();
      let selfClosing = false;
      for (;;) {
        skipSpaces();
        if (text.startsWith('/>', at)) {
          selfClosing = true;
          at += 2;
          break;
        }
        if (text[at] === '>') {
          at += 1;
          break;
        }
        const key = readName();
        skipSpaces();
        if (key === '' || text[at] !== '=') {
          return bad;
        }
        at += 1;
        skipSpaces();
        const quote = text[at];
        if (quote !== '"' && quote !== "'") {
          return bad;
        }
        const close = text.indexOf(quote, at + 1);
        if (close < 0) {
          return bad;
        }
        attrs.set(key, decodeEntities(text.slice(at + 1, close)));
        at = close + 1;
      }
      if (selfClosing) {
        const element: XmlElement = { name, attrs, children: [] };
        const parent = stack[stack.length - 1];
        if (parent === undefined) {
          if (root !== null) {
            return bad;
          }
          root = element;
        } else {
          parent.children.push(element);
        }
      } else {
        if (stack.length === 0 && root !== null) {
          return bad;
        }
        if (stack.length >= maxDepth) {
          return bad;
        }
        stack.push({ name, attrs, children: [] });
      }
    }
  }
  return stack.length === 0 && root !== null ? { ok: true, root } : bad;
}
