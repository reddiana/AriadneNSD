import { childSeqs } from './block-kinds';
import type { Block, Content, Id, Seq } from './types';

/** What an id names. Each kind has its own prefix (01-model 1.7, 01-file-format 3.3). */
export type IdKind = 'diagram' | 'block' | 'branch' | 'fold';

const prefixes: Readonly<Record<IdKind, string>> = {
  diagram: 'd',
  block: 'b',
  branch: 'r',
  fold: 'f',
};

/**
 * The largest number an id may have (01-file-format 3.3): 15 digits, which a JavaScript number
 * still holds exactly and counts on from. A larger one would lose digits and give the same id twice.
 */
export const maxIdNumber = 999_999_999_999_999;

/** Whether a text is an id with this prefix: a whole number from 1, at most `maxIdNumber`. */
export function isIdOf(prefix: string, text: string): boolean {
  return text.startsWith(prefix) && /^[1-9]\d{0,14}$/.test(text.slice(prefix.length));
}

/** Issues new ids. Created from a document, so the same document always gives the same ids. */
export type IdGenerator = {
  /** Returns a new id of the given kind and remembers it, so the next call gives another. */
  readonly next: (kind: IdKind) => Id;
};

/**
 * Creates an id generator for a document. A new id is the largest number already used with that
 * prefix, plus one (01-model 1.7). No UUIDs, clocks, or random numbers, so commands stay
 * deterministic. `alsoAvoid` adds ids that must not be reused even though the content no longer
 * has them, for example ids still referred to by the view state. When the largest number is
 * `maxIdNumber` already, the smallest number not used is taken instead.
 */
export function createIdGenerator(content: Content, alsoAvoid: Iterable<Id> = []): IdGenerator {
  const largest = new Map<string, number>();
  const used = new Set<Id>();
  const note = (id: Id): void => {
    used.add(id);
    const parsed = parseId(id);
    if (parsed !== null && parsed.number > (largest.get(parsed.prefix) ?? 0)) {
      largest.set(parsed.prefix, parsed.number);
    }
  };
  for (const id of contentIds(content)) {
    note(id);
  }
  for (const id of alsoAvoid) {
    note(id);
  }
  /** The last number taken from below, once a prefix has reached `maxIdNumber`. */
  const smallest = new Map<string, number>();
  return {
    next: (kind) => {
      const prefix = prefixes[kind];
      let number = (largest.get(prefix) ?? 0) + 1;
      if (number <= maxIdNumber) {
        largest.set(prefix, number);
      } else {
        number = (smallest.get(prefix) ?? 0) + 1;
        while (used.has(`${prefix}${String(number)}`)) {
          number += 1;
        }
        smallest.set(prefix, number);
      }
      return `${prefix}${String(number)}`;
    },
  };
}

/** Splits an id into its prefix and number, or returns `null` if it is not in that form. */
export function parseId(id: Id): { readonly prefix: string; readonly number: number } | null {
  const match = /^([a-z]+)(\d+)$/.exec(id);
  if (match === null) {
    return null;
  }
  const [, prefix = '', digits = ''] = match;
  return { prefix, number: Number(digits) };
}

/**
 * Lists every id defined in the content, in document order: diagrams, blocks, branches,
 * fold regions and site fold regions. References (fold ranges, call targets) are not included.
 */
export function* contentIds(content: Content): Generator<Id> {
  for (const diagram of content.diagrams) {
    yield diagram.id;
    yield* seqIds(diagram.body);
  }
}

function* seqIds(seq: Seq): Generator<Id> {
  for (const block of seq.blocks) {
    yield* blockIds(block);
  }
  for (const fold of seq.folds) {
    yield fold.id;
  }
}

function* blockIds(block: Block): Generator<Id> {
  yield block.id;
  if (block.kind === 'call') {
    for (const fold of block.siteFolds) {
      yield fold.id;
    }
    return;
  }
  for (const child of childSeqs(block)) {
    if (child.branch !== null) {
      yield child.branch.id;
    }
    yield* seqIds(child.seq);
  }
}
