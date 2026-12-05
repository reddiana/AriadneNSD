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
  canHaveLastBranch,
  childSeqs,
  createBlock,
  descriptorOf,
  emptySeq,
  groupOf,
  groupOfKind,
  hasBody,
  hasBranchColumns,
  hasBranchStack,
  hasText,
  isBranching,
  newBlockKinds,
  ownBody,
  withChildSeqs,
  withLastBranch,
} from './block-kinds';
import { createIdGenerator } from './id';
import { checkInvariants } from './invariants';
import type { Block, BlockKind, Call, Case, Diagram, Doc } from './types';

/** A document whose only diagram holds one sample block of any kind (a named Call when `create` is `null`). */
function sampleWith(kind: BlockKind): { doc: Doc; block: Block } {
  const doc = createDoc();
  const [diagram] = doc.content.diagrams;
  if (diagram === undefined) {
    throw new Error('a new document has a diagram');
  }
  const ids = createIdGenerator(doc.content);
  const { create } = descriptorOf(kind);
  const block: Block =
    create !== null
      ? create(ids)
      : {
          id: ids.next('block'),
          kind: 'call',
          target: { kind: 'named', name: 'helper' },
          args: '',
          result: '',
          siteFolds: [],
        };
  const diagrams = [{ ...diagram, body: { blocks: [block], folds: [] } }];
  return { doc: { ...doc, content: { ...doc.content, diagrams } }, block };
}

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
    expect(childSeqs(block).length > 0).toBe(groupOfKind(kind) !== 'leaf');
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

  it('T-2311 · QA-12: a call block keeps the invariants, round-trips and is drawn', () => {
    const base = createDoc();
    const [first] = base.content.diagrams;
    if (first === undefined) {
      throw new Error('a new document has a diagram');
    }
    const ids = createIdGenerator(base.content);
    const method: Diagram = {
      id: ids.next('diagram'),
      head: { kind: 'method', text: 'sub(x)' },
      body: emptySeq(ids),
    };
    const localCall: Call = {
      id: ids.next('block'),
      kind: 'call',
      target: { kind: 'local', diagram: method.id },
      args: '1',
      result: 'y',
      siteFolds: [],
    };
    const namedCall: Call = {
      id: ids.next('block'),
      kind: 'call',
      target: { kind: 'named', name: 'helper' },
      args: 'a, b',
      result: '',
      siteFolds: [],
    };
    for (const call of [localCall, namedCall]) {
      const diagrams = [{ ...first, body: { blocks: [call], folds: [] } }, method];
      const doc: Doc = { ...base, content: { ...base.content, diagrams } };
      expect(checkInvariants(doc.content)).toEqual([]);
      expect(childSeqs(call)).toEqual([]);
      expect('text' in call).toBe(false);
      expect(withChildSeqs(call, (child) => ({ seq: child.seq }))).toBe(call);
      const opened = parseModelJson(serializeModelJson(doc));
      expect(opened.ok ? opened.value.doc.content : opened).toEqual(doc.content);
      const { layout, svg } = renderDoc(doc);
      expect(layout.boxes.has(call.id)).toBe(true);
      expect(svg.content.length).toBeGreaterThan(0);
    }
  });

  it.each(
    newBlockKinds.filter((kind) => blockDescriptors[kind].text !== null).map((kind) => ({ kind })),
  )(
    'T-2312 · QA-12: a block with non-empty text is written to the file and read back the same: $kind',
    ({ kind }) => {
      const { doc: base, block } = docWith(kind);
      if (!hasText(block)) {
        throw new Error(`${kind} has a text role`);
      }
      const filled: Block = { ...block, text: 'x + 1' };
      const [diagram] = base.content.diagrams;
      if (diagram === undefined) {
        throw new Error('a new document has a diagram');
      }
      const doc: Doc = {
        ...base,
        content: {
          ...base.content,
          diagrams: [{ ...diagram, body: { blocks: [filled], folds: [] } }],
        },
      };
      expect(checkInvariants(doc.content)).toEqual([]);
      const opened = parseModelJson(serializeModelJson(doc));
      expect(opened.ok ? opened.value.doc.content : opened).toEqual(doc.content);
    },
  );

  it('T-2313 · QA-12: changing one branch with withChildSeqs keeps unchanged sibling branches shared', () => {
    const branchingKinds = newBlockKinds.filter((kind) => groupOfKind(kind) === 'branching');
    for (const kind of branchingKinds) {
      const { doc, block } = docWith(kind);
      const ids = createIdGenerator(doc.content);
      const nextSeq = emptySeq(ids);
      const before = childSeqs(block);
      const updated = withChildSeqs(block, (child) =>
        child.owner === before[0]?.owner ? { seq: nextSeq } : { seq: child.seq },
      );
      expect(updated).not.toBe(block);
      const after = childSeqs(updated);
      expect(after[0]?.seq).toBe(nextSeq);
      for (let i = 1; i < before.length; i += 1) {
        expect(after[i]?.branch).toBe(before[i]?.branch);
        expect(after[i]?.seq).toBe(before[i]?.seq);
      }
    }
    // Changing only Case's `otherwise` keeps the `arms` array itself shared, and a Case without
    // `otherwise` shares unchanged arms too.
    const { doc, block } = docWith('case');
    if (!isBranching(block) || block.kind !== 'case' || block.otherwise === null) {
      throw new Error('a new Case has a default branch');
    }
    const ids = createIdGenerator(doc.content);
    const defaultSeq = emptySeq(ids);
    const defaultChanged = withChildSeqs(block, (child) =>
      child.slot === 'otherwise' ? { seq: defaultSeq } : { seq: child.seq },
    );
    expect((defaultChanged as Case).arms).toBe(block.arms);
    const noDefault: Case = { ...block, otherwise: null };
    const armSeq = emptySeq(ids);
    const armChanged = withChildSeqs(noDefault, (child) =>
      child.armIndex === 0 ? { seq: armSeq } : { seq: child.seq },
    ) as Case;
    expect(armChanged.arms[1]).toBe(noDefault.arms[1]);
  });

  it('T-2890 · QA-12: hasBody, ownBody and groupOfKind agree with the table and the shape of each block', () => {
    for (const kind of blockKinds) {
      const row = descriptorOf(kind);
      const expected = row.branches !== null ? 'branching' : row.hasBody ? 'loop' : 'leaf';
      expect(groupOfKind(kind)).toBe(expected);
    }
    for (const kind of newBlockKinds) {
      const { block } = docWith(kind);
      const row = descriptorOf(kind);
      expect(hasBody(block)).toBe(row.hasBody);
      expect('body' in block).toBe(row.hasBody);
      const bodies = childSeqs(block).filter((child) => child.slot === 'body');
      expect(bodies).toHaveLength(row.hasBody ? 1 : 0);
      expect(ownBody(block)).toBe(row.hasBody ? (bodies[0]?.seq ?? null) : null);
      expect(groupOf(block)).toBe(groupOfKind(kind));
    }
  });

  it('T-2891 · QA-12: canHaveLastBranch and withLastBranch follow the last-branch rule of the table', () => {
    for (const kind of blockKinds) {
      const { doc, block } = sampleWith(kind);
      const row = descriptorOf(kind);
      expect(canHaveLastBranch(block)).toBe(row.branches !== null && row.branches.last !== null);
      if (canHaveLastBranch(block)) {
        const without = withLastBranch(block, null);
        expect(childSeqs(without).some((child) => child.slot === 'otherwise')).toBe(false);
        const ids = createIdGenerator(doc.content);
        const id = ids.next('branch');
        const body = emptySeq(ids);
        const added = withLastBranch(block, { id, body });
        expect(childSeqs(added).at(-1)).toMatchObject({ slot: 'otherwise', owner: id, seq: body });
        // Taken out again, whether the new block came with one (a Case's default) or without
        // (a Try's finally).
        expect(
          childSeqs(withLastBranch(added, null)).some((child) => child.slot === 'otherwise'),
        ).toBe(false);
      } else {
        expect(childSeqs(block).some((child) => child.slot === 'otherwise')).toBe(false);
      }
    }
  });

  it('T-2892 · QA-12: hasBranchColumns and hasBranchStack follow the branch arrangement of the table', () => {
    for (const kind of blockKinds) {
      const { block } = sampleWith(kind);
      const { branches } = descriptorOf(kind);
      expect(hasBranchColumns(block)).toBe(branches?.arrangement === 'columns');
      expect(hasBranchStack(block)).toBe(branches?.arrangement === 'stack');
      if (branches === null) {
        expect(hasBranchColumns(block)).toBe(false);
        expect(hasBranchStack(block)).toBe(false);
      }
    }
  });
});
