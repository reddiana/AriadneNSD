// When two headers have the same name, and which Method a written call means (ADR-0068). It depends
// on the language of the block text: some languages tell Methods apart by what they receive.
import { bareCallName, headName, headParams } from './head';
import type { Content, Diagram, Head, Id, TextKind } from './types';

/**
 * Whether Methods of one name may differ in what they receive (overloads). Plain text allows it:
 * the language the reader has in mind is not known, so nothing is refused for it. TypeScript's
 * overloads share one body, so two diagrams of one name are a clash there too.
 */
const overloads: Readonly<Record<TextKind, boolean>> = {
  plain: true,
  java: true,
  cpp: true,
  c: false,
  javascript: false,
  python: false,
  bash: false,
};

/**
 * What headers are compared by: two headers with the same key have the same name in a document of
 * this language. It is the name, and with overloads also the text inside a Method's parentheses,
 * where spaces that separate no words do not count. Types are not understood, so `sort(int a)`
 * and `sort(int b)` differ.
 */
export function headKey(head: Head, textKind: TextKind): string {
  const name = headName(head);
  const params = overloads[textKind] ? headParams(head) : null;
  return params === null ? name : `${name}(${squeezed(params)})`;
}

/** The text without the spaces that separate no words: `a,  b` and `a,b` read the same. */
function squeezed(text: string): string {
  return text.replace(/\s+/g, ' ').replace(/ ?([^\p{L}\p{N}_ ]) ?/gu, '$1');
}

/** Headers of one name in a document whose language does not allow it. */
export type NameClash = {
  /** The name as it is written, with what a Method receives where that counts. */
  readonly name: string;
  /** All of them, in document order. */
  readonly diagrams: ReadonlyArray<Id>;
};

/** The names more than one header has, in document order. */
export function nameClashes(content: Content): ReadonlyArray<NameClash> {
  const { textKind } = content.settings;
  const byKey = new Map<string, { name: string; diagrams: Id[] }>();
  for (const { id, head } of content.diagrams) {
    if (head === null || headName(head) === '') {
      continue;
    }
    const key = headKey(head, textKind);
    const same = byKey.get(key);
    if (same === undefined) {
      const name = overloads[textKind] ? head.text.trim() : headName(head);
      byKey.set(key, { name, diagrams: [id] });
    } else {
      same.diagrams.push(id);
    }
  }
  return [...byKey.values()].filter((each) => each.diagrams.length > 1);
}

/** The Methods of this name, whatever they receive, in document order. */
function methodsNamed(content: Content, name: string): ReadonlyArray<Diagram> {
  return content.diagrams.filter((d) => d.head?.kind === 'method' && headName(d.head) === name);
}

/**
 * The Method a call written as `written` and `args` means, or `null` when there is none. With
 * overloads it receives as many things as the call passes; a call that says nothing about them
 * (`sort`, not `sort()`) means the only Method of its name.
 */
export function methodForCall(content: Content, written: string, args: string): Diagram | null {
  const name = bareCallName(written.trim());
  const methods = methodsNamed(content, name);
  if (!overloads[content.settings.textKind]) {
    return methods[0] ?? null;
  }
  const isBare = args.trim() === '' && name === written.trim();
  if (isBare && methods.length === 1) {
    return methods[0] ?? null;
  }
  const count = countItems(args, '([{', ')]}');
  return (
    methods.find(
      ({ head }) =>
        // `<` opens a type's parameters here (`Map<K, V> m`), not a comparison.
        head !== null && countItems(headParams(head) ?? '', '([{<', ')]}>') === count,
    ) ?? null
  );
}

/**
 * The Method a call to a Method with this header goes to in another document, or `null`: the one
 * that receives the same, or else the only one of that name.
 */
export function methodLike(content: Content, head: Head): Diagram | null {
  const methods = methodsNamed(content, headName(head));
  // 'plain' compares what is received in every language.
  const same = methods.find(
    (d) => d.head !== null && headKey(d.head, 'plain') === headKey(head, 'plain'),
  );
  return same ?? (methods.length === 1 ? (methods[0] ?? null) : null);
}

/** How many things a list separated by commas holds; commas in brackets and quotes do not count. */
function countItems(text: string, opening: string, closing: string): number {
  if (text.trim() === '') {
    return 0;
  }
  let count = 1;
  let depth = 0;
  let quote = '';
  for (const char of text) {
    if (quote !== '') {
      quote = char === quote ? '' : quote;
    } else if (char === '"' || char === "'") {
      quote = char;
    } else if (opening.includes(char)) {
      depth += 1;
    } else if (closing.includes(char)) {
      depth = Math.max(0, depth - 1);
    } else if (char === ',' && depth === 0) {
      count += 1;
    }
  }
  return count;
}
