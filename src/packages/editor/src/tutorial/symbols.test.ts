import { describe, expect, it } from 'vitest';

import type { Block, Doc, Seq } from '@ariadne-nsd/core';
import { checkInvariants, childSeqs, locales, renderDoc } from '@ariadne-nsd/core';

import { tutorialSymbols } from './symbols';

/** The kinds of the blocks and how they nest, without any text. */
function shape(doc: Doc): unknown {
  const seq = (s: Seq): unknown => ({ blocks: s.blocks.map(block), folds: s.folds.length });
  const block = (b: Block): unknown => [
    b.kind,
    childSeqs(b).map((child) => [child.slot, seq(child.seq)]),
  ];
  return doc.content.diagrams.map((diagram) => [diagram.head?.kind, seq(diagram.body)]);
}

describe('tutorial symbols', () => {
  it('T-3031: has unique file-name ids', () => {
    const ids = tutorialSymbols.map((symbol) => symbol.id);
    expect(ids.length).toBeGreaterThan(0);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  describe.each(tutorialSymbols)('$id', (symbol) => {
    it('T-3032: builds and renders in every language with either header shape', () => {
      for (const locale of locales) {
        for (const headStyle of ['title', 'shape'] as const) {
          const doc = symbol.build({ headStyle, locale });
          expect(checkInvariants(doc.content)).toEqual([]);
          const rendering = renderDoc(doc);
          expect(rendering.svg.width).toBeGreaterThan(0);
          expect(rendering.svg.height).toBeGreaterThan(0);
        }
      }
    });

    it('T-3033: has the same blocks in the same places in every language', () => {
      const english = shape(symbol.build({ headStyle: 'title', locale: 'en' }));
      for (const locale of locales) {
        expect(shape(symbol.build({ headStyle: 'title', locale }))).toEqual(english);
      }
    });
  });
});
