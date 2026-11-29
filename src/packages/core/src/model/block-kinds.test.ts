// Tests made from the table of block kinds (ADR-0055): a kind added to the table is
// covered without anyone listing it. They are the net under what the compiler cannot see: the
// file reader switches on a string, so a kind it does not read is found only by reading one.
import { describe, expect, it } from 'vitest';

import { createDoc } from '../commands/new-document';
import { serializeModelJson } from '../format/model-json';
import { parseModelJson } from '../format/parse-model';
import { renderDoc } from '../render/render-doc';
import {
  blockDescriptors,
  blockKinds,
  childSeqs,
  createBlock,
  newBlockKinds,
  withChildSeqs,
} from './block-kinds';
import { createIdGenerator } from './id';
import { checkInvariants } from './invariants';
import type { Block, Doc } from './types';

/** A document whose only diagram holds one new block of the kind. */
function docWith(kind: (typeof newBlockKinds)[number]): { doc: Doc; block: Block } {
  const doc = createDoc();
  const [diagram] = doc.content.diagrams;
  if (diagram === undefined) {
    throw new Error('a new document has a diagram');
  }
  const block = createBlock(kind, createIdGenerator(doc.content));
  const diagrams = [{ ...diagram, body: { blocks: [block], folds: [] } }];
  return { doc: { ...doc, content: { ...doc.content, diagrams } }, block };
}

const kinds = newBlockKinds.map((kind) => ({ kind }));

describe('every kind of the table of block kinds', () => {
  it('T-2200 · QA-12: the table lists the kinds of the model, the call block among them', () => {
    expect(blockKinds).toContain('call');
    expect(newBlockKinds).toEqual(blockKinds.filter((kind) => kind !== 'call'));
    expect(blockDescriptors.call.create).toBeNull();
  });

  it.each(kinds)('T-2201 · QA-12: a new block keeps the invariants: $kind', ({ kind }) => {
    const { doc, block } = docWith(kind);
    expect(block.kind).toBe(kind);
    expect(checkInvariants(doc.content)).toEqual([]);
    // The group says whether it holds blocks, and the text role whether it has a text.
    expect(childSeqs(block).length > 0).toBe(blockDescriptors[kind].group !== 'leaf');
    expect('text' in block).toBe(blockDescriptors[kind].text !== null);
    // Asked to change nothing, it stays the very same block.
    expect(withChildSeqs(block, (child) => ({ seq: child.seq }))).toBe(block);
  });

  it.each(kinds)(
    'T-2202 · QA-12: a block is written to the file and read back the same: $kind',
    ({ kind }) => {
      const { doc } = docWith(kind);
      const opened = parseModelJson(serializeModelJson(doc));
      expect(opened.ok ? opened.value.doc.content : opened).toEqual(doc.content);
    },
  );

  it.each(kinds)('T-2203 · QA-12: a block is laid out and drawn: $kind', ({ kind }) => {
    const { doc, block } = docWith(kind);
    const { layout, svg } = renderDoc(doc);
    expect(layout.boxes.has(block.id)).toBe(true);
    for (const child of childSeqs(block)) {
      expect(layout.boxes.has(child.owner), child.owner).toBe(true);
    }
    expect(svg.content.length).toBeGreaterThan(0);
  });
});
