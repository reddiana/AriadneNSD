// Finding and replacing nodes in the immutable content tree.
// Every sequence has exactly one owner with an id: a diagram (its body), a loop block (its body)
// or a branch (its body). So a sequence is named by its owner's id alone.
import { childSeqs, isBranching, isEmptyBlock, withChildSeqs } from '../model/block-kinds';
import type { BranchingBlock, ChildSeq } from '../model/block-kinds';
import type { Arm, Block, Branch, Call, Content, Diagram, Id, Seq } from '../model/types';

export { childSeqs, isControlBlock, isEmptyBlock } from '../model/block-kinds';
export type { ChildSeq } from '../model/block-kinds';

/** Where a block sits. */
export type BlockEntry = {
  readonly block: Block;
  /** The owner id of the sequence holding the block. */
  readonly owner: Id;
  readonly index: number;
  readonly diagram: Id;
};

/** A sequence and what holds it. */
export type SeqEntry = {
  readonly seq: Seq;
  readonly owner: Id;
  /** The control block holding this sequence (directly or through a branch). `null` for a body. */
  readonly holder: Id | null;
  readonly diagram: Id;
};

/** Where a branch sits. */
export type BranchEntry = {
  readonly branch: Branch | Arm;
  readonly block: BranchingBlock;
  readonly slot: Exclude<ChildSeq['slot'], 'body'>;
  /**
   * The position among the arms (or among a parallel block's branches); `-1` for `yes`, `no`
   * and `otherwise`.
   */
  readonly armIndex: number;
};

/** Lookup tables for one content, built in one walk. */
export type ContentIndex = {
  readonly blocks: ReadonlyMap<Id, BlockEntry>;
  readonly seqs: ReadonlyMap<Id, SeqEntry>;
  readonly branches: ReadonlyMap<Id, BranchEntry>;
  readonly diagrams: ReadonlyMap<Id, Diagram>;
  /** Fold region id → owner id of the sequence it is marked on. */
  readonly folds: ReadonlyMap<Id, Id>;
};

/** Builds the lookup tables for a content. */
export function indexContent(content: Content): ContentIndex {
  const blocks = new Map<Id, BlockEntry>();
  const seqs = new Map<Id, SeqEntry>();
  const branches = new Map<Id, BranchEntry>();
  const diagrams = new Map<Id, Diagram>();
  const folds = new Map<Id, Id>();

  const visitSeq = (seq: Seq, owner: Id, holder: Id | null, diagram: Id): void => {
    seqs.set(owner, { seq, owner, holder, diagram });
    for (const fold of seq.folds) {
      folds.set(fold.id, owner);
    }
    seq.blocks.forEach((block, index) => {
      blocks.set(block.id, { block, owner, index, diagram });
      for (const child of childSeqs(block)) {
        if (child.branch !== null && child.slot !== 'body' && isBranching(block)) {
          branches.set(child.branch.id, {
            branch: child.branch,
            block,
            slot: child.slot,
            armIndex: child.armIndex,
          });
        }
        visitSeq(child.seq, child.owner, block.id, diagram);
      }
    });
  };

  for (const diagram of content.diagrams) {
    diagrams.set(diagram.id, diagram);
    visitSeq(diagram.body, diagram.id, null, diagram.id);
  }
  return { blocks, seqs, branches, diagrams, folds };
}

/**
 * Returns a content whose sequence owned by `owner` is replaced by `update(seq)`.
 * Unchanged subtrees are shared with the old content (ADR-0029).
 */
export function updateSeq(content: Content, owner: Id, update: (seq: Seq) => Seq): Content {
  const diagrams = content.diagrams.map((diagram) => {
    const body = diagram.id === owner ? update(diagram.body) : inSeq(diagram.body, owner, update);
    return body === diagram.body ? diagram : { ...diagram, body };
  });
  return sameItems(diagrams, content.diagrams) ? content : { ...content, diagrams };
}

function inSeq(seq: Seq, owner: Id, update: (seq: Seq) => Seq): Seq {
  const blocks = seq.blocks.map((block) => inBlock(block, owner, update));
  return sameItems(blocks, seq.blocks) ? seq : { ...seq, blocks };
}

function inBlock(block: Block, owner: Id, update: (seq: Seq) => Seq): Block {
  return withChildSeqs(block, (child) => ({
    seq: child.owner === owner ? update(child.seq) : inSeq(child.seq, owner, update),
  }));
}

/** Whether two arrays hold the very same items. */
function sameItems<T>(a: ReadonlyArray<T>, b: ReadonlyArray<T>): boolean {
  return a.length === b.length && a.every((item, i) => item === b[i]);
}

/** Returns a content with one block replaced. The block must exist (look it up first). */
export function replaceBlock(
  content: Content,
  entry: BlockEntry,
  update: (block: Block) => Block,
): Content {
  return updateSeq(content, entry.owner, (seq) => {
    const blocks = seq.blocks.slice();
    const block = blocks[entry.index];
    if (block === undefined) {
      throw new Error(`Block ${entry.block.id} is not at its indexed place`);
    }
    blocks[entry.index] = update(block);
    return { ...seq, blocks };
  });
}

/** Whether every block of a sequence is an empty block. */
export function isEmptySeq(seq: Seq): boolean {
  return seq.blocks.every(isEmptyBlock);
}

/**
 * Returns a content in which every call block is replaced by `update(call)`, in every diagram.
 * Unchanged subtrees are shared with the old content (ADR-0029).
 */
export function mapCalls(content: Content, update: (call: Call) => Call): Content {
  const inCalls = (seq: Seq): Seq => {
    const blocks = seq.blocks.map(callsInBlock);
    return sameItems(blocks, seq.blocks) ? seq : { ...seq, blocks };
  };
  const callsInBlock = (block: Block): Block =>
    block.kind === 'call'
      ? update(block)
      : withChildSeqs(block, (child) => ({ seq: inCalls(child.seq) }));
  const diagrams = content.diagrams.map((diagram) => {
    const body = inCalls(diagram.body);
    return body === diagram.body ? diagram : { ...diagram, body };
  });
  return sameItems(diagrams, content.diagrams) ? content : { ...content, diagrams };
}
