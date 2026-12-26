import { describe, expect, it } from 'vitest';

import type { Block, Doc, Seq } from '@ariadne-nsd/core';
import { checkInvariants, childSeqs, hasText, locales, renderDoc } from '@ariadne-nsd/core';

import { examples } from '../examples/examples';
import { gallery } from './gallery';
import { schoolExamples } from './school/school';

// Hangul syllables and jamo: an English diagram has none, as in the examples.
const hangul = /[ᄀ-ᇿ㄰-㆏가-힯]/u;

/** Every text of a document, headers and fold region names included, in document order. */
function texts(doc: Doc): string[] {
  const out: string[] = [];
  const seq = (s: Seq): void => {
    for (const block of s.blocks) {
      out.push(...blockTexts(block));
    }
    out.push(...s.folds.map((fold) => fold.name ?? ''));
  };
  const blockTexts = (block: Block): string[] => {
    if (block.kind === 'call') {
      return [block.args, block.result];
    }
    for (const child of childSeqs(block)) {
      // The default branch's label is not the document's own word.
      if (child.slot === 'arm') {
        out.push(child.branch?.label ?? '');
      }
      seq(child.seq);
    }
    return hasText(block) ? [block.text] : [];
  };
  for (const diagram of doc.content.diagrams) {
    out.push(diagram.head?.text ?? '');
    seq(diagram.body);
  }
  return out;
}

/** The kinds of the blocks and how they nest, without any text. */
function shape(doc: Doc): unknown {
  const seq = (s: Seq): unknown => ({ blocks: s.blocks.map(block), folds: s.folds.length });
  const block = (b: Block): unknown => [
    b.kind,
    childSeqs(b).map((child) => [child.slot, seq(child.seq)]),
  ];
  return doc.content.diagrams.map((diagram) => [diagram.head?.kind, seq(diagram.body)]);
}

describe('gallery', () => {
  it('T-1484: lists each algorithm once, on a shelf, named in both languages, with the algorithmic examples', () => {
    const ids = gallery.map((entry) => entry.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toHaveLength(35);
    for (const id of ['binary-search', 'quicksort', 'merge-sort', 'dijkstra', 'maze', 'raft']) {
      expect(gallery.find((entry) => entry.id === id)?.build).toBe(
        examples.find((example) => example.id === id)?.build,
      );
    }
    for (const entry of gallery) {
      expect(['school', 'classic', 'hard', 'fun']).toContain(entry.category);
      expect(entry.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      for (const locale of locales) {
        expect(entry.name[locale]).not.toBe('');
        expect(entry.what[locale]).not.toBe('');
      }
    }
  });

  describe.each(gallery)('$id', (entry) => {
    it('T-1485: builds in every language with either header shape and keeps every invariant', () => {
      for (const locale of locales) {
        for (const headStyle of ['title', 'shape'] as const) {
          expect(checkInvariants(entry.build({ headStyle, locale }).content)).toEqual([]);
        }
      }
    });

    it('T-1486: renders in every language', () => {
      for (const locale of locales) {
        const rendering = renderDoc(entry.build({ headStyle: 'title', locale }));
        expect(rendering.svg.width).toBeGreaterThan(0);
        expect(rendering.svg.height).toBeGreaterThan(0);
      }
    });

    it('T-1487: the English one has no Hangul, and the Korean one has the same blocks in the same places', () => {
      const english = entry.build({ headStyle: 'title', locale: 'en' });
      const korean = entry.build({ headStyle: 'title', locale: 'ko' });
      expect(texts(english).filter((text) => hangul.test(text))).toEqual([]);
      expect(shape(korean)).toEqual(shape(english));
    });
  });
});

describe('gallery and example comments (UX GL5)', () => {
  // A comment is a line of its own above the code, so it does not widen the code's line.
  const endOfLine = /\S {2,}(#|\/\/) /u;
  const pythonComment = /^# /mu;
  const cComment = /^\/\/ /mu;

  it('T-3129: a comment is on its own line above the code, and a diagram with comments is highlighted in its language', () => {
    for (const entry of [...gallery, ...examples]) {
      for (const locale of locales) {
        const doc = entry.build({ headStyle: 'title', locale });
        const all = texts(doc);
        const where = `${entry.id} ${locale}`;
        expect(
          all.filter((text) => endOfLine.test(text)),
          where,
        ).toEqual([]);
        if (all.some((text) => pythonComment.test(text))) {
          expect(doc.content.settings.textKind, where).toBe('python');
        }
        if (all.some((text) => cComment.test(text))) {
          expect(doc.content.settings.textKind, where).toBe('c');
        }
      }
    }
  });
});

describe('gallery classroom shelf (M113)', () => {
  const school = gallery.filter((entry) => entry.category === 'school');
  const ids = [
    'maximum',
    'sum-average',
    'linear-search',
    'bubble-sort',
    'selection-sort',
    'insertion-sort',
    'prime-test',
    'factorial',
    'fibonacci',
    'leap-year',
    'number-guessing',
    'grades',
  ];

  it('T-2983: the shelves come in the order school, classic, hard, fun, and the school shelf has its 12 examples in order', () => {
    const order = ['school', 'classic', 'hard', 'fun'];
    const shelves = gallery.map((entry) => order.indexOf(entry.category));
    expect(shelves).toEqual([...shelves].sort((a, b) => a - b));
    expect(school.map((entry) => entry.id)).toEqual(ids);
  });

  it('T-2984: every classroom example says how it works in two to four sentences in every language, and no other entry does', () => {
    for (const entry of gallery) {
      if (entry.category !== 'school') {
        expect(entry.how, entry.id).toBeUndefined();
        continue;
      }
      for (const locale of locales) {
        const how = entry.how?.[locale] ?? '';
        // A sentence ends in . ! ? followed by a space or the end, not in "0, 1, … The".
        const sentences = how.split(/(?<=[.!?])\s+(?=[\p{Lu}\p{Lo}])/u);
        expect(sentences.length, `${entry.id} ${locale}`).toBeGreaterThanOrEqual(2);
        expect(sentences.length, `${entry.id} ${locale}`).toBeLessThanOrEqual(4);
      }
    }
  });

  it.each(school)(
    'T-2985: $id has the same blocks in the same places in all three languages',
    (entry) => {
      const english = shape(entry.build({ headStyle: 'title', locale: 'en' }));
      for (const locale of locales) {
        expect(shape(entry.build({ headStyle: 'title', locale }))).toEqual(english);
      }
    },
  );

  it.each(school)('T-2986: $id is written as school text, not as code', (entry) => {
    const code = /==|!=|<=|>=|:=|\/\/|%|#|\brange\(|\bprint\(|\breturn\b|\bTrue\b|\bFalse\b|−/u;
    for (const locale of locales) {
      const words = texts(entry.build({ headStyle: 'title', locale }));
      expect(words.filter((text) => code.test(text))).toEqual([]);
    }
  });

  it('T-2987: each example is a Method named after the algorithm, except the factorial, whose Methods are called', () => {
    for (const example of schoolExamples) {
      for (const locale of locales) {
        const heads = example.diagrams[locale].map((diagram) => diagram.head);
        expect(heads.every((head) => head.kind === 'method')).toBe(true);
        if (example.id === 'factorial') {
          // One Method with a loop, one that calls itself.
          expect(heads.map((head) => head.text)).toEqual(
            {
              ko: ['팩토리얼(n)', '재귀팩토리얼(n)'],
              en: ['factorial(n)', 'factorialRec(n)'],
              de: ['fakultät(n)', 'fakultätRek(n)'],
            }[locale],
          );
        } else {
          expect(heads.map((head) => head.text)).toEqual([example.name[locale]]);
        }
      }
    }
    expect(gallery.find((entry) => entry.id === 'bubble-sort')?.name.de).toBe('Bubblesort');
  });
});
