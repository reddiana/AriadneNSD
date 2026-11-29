// Helpers shared by the commands: resolving a target, making blocks, finishing a result.
import { createBlock } from '../model/block-kinds';
import { createIdGenerator } from '../model/id';
import type { IdGenerator } from '../model/id';
import type { Block, Content, Id, Seq } from '../model/types';
import { foldRange } from './seq-edit';
import { isEmptyBlock } from './tree';
import type { ContentIndex } from './tree';
import type {
  FailResult,
  NewBlockKind,
  Note,
  OkResult,
  Reason,
  Result,
  Target,
  WithIds,
} from './types';

/** A target resolved to an index range in one sequence. */
export type Range = {
  /** The owner id of the sequence. */
  readonly owner: Id;
  readonly seq: Seq;
  readonly lo: number;
  readonly hi: number;
};

/** Resolves a target, or returns why it cannot be used. */
export function resolveTarget(index: ContentIndex, target: Target): Range | Reason {
  switch (target.kind) {
    case 'blocks': {
      const first = index.blocks.get(target.first);
      const last = index.blocks.get(target.last);
      if (first === undefined || last === undefined) {
        return { code: 'notFound' };
      }
      if (first.owner !== last.owner) {
        return { code: 'notContiguous' };
      }
      const seq = seqOf(index, first.owner);
      return {
        owner: first.owner,
        seq,
        lo: Math.min(first.index, last.index),
        hi: Math.max(first.index, last.index),
      };
    }
    case 'fold': {
      const owner = index.folds.get(target.fold);
      if (owner === undefined) {
        return { code: 'notFound', node: target.fold };
      }
      const seq = seqOf(index, owner);
      const fold = seq.folds.find((mark) => mark.id === target.fold);
      const range = fold === undefined ? null : foldRange(seq, fold);
      if (range === null) {
        return { code: 'notFound', node: target.fold };
      }
      return { owner, seq, lo: range[0], hi: range[1] };
    }
  }
}

/** The sequence owned by `owner`. The owner must be in the index. */
export function seqOf(index: ContentIndex, owner: Id): Seq {
  const entry = index.seqs.get(owner);
  if (entry === undefined) {
    throw new Error(`No sequence owned by ${owner}`);
  }
  return entry.seq;
}

/** Whether a value is a reason rather than a resolved value. */
export function isReason(value: object): value is Reason {
  return 'code' in value;
}

/** Whether the range is one empty block. */
export function isSingleEmpty(range: Range): boolean {
  const block = range.seq.blocks[range.lo];
  return range.lo === range.hi && block !== undefined && isEmptyBlock(block);
}

/** The id generator to use for a command. */
export function idsFor(content: Content, args: WithIds): IdGenerator {
  return args.ids ?? createIdGenerator(content);
}

/** A failed result. */
export function fail(code: Reason['code'], node?: Id): FailResult {
  return { ok: false, reason: node === undefined ? { code } : { code, node } };
}

/** A failed result from a reason. */
export function failWith(reason: Reason): FailResult {
  return { ok: false, reason };
}

/**
 * A successful result. The content is normalized first: a diagram with neither a header nor
 * content is removed unless it is the only one (invariant 7).
 */
export function done(content: Content, touched: ReadonlyArray<Id>, note?: Note): OkResult {
  const normalized = dropBlankDiagrams(content);
  return note === undefined
    ? { ok: true, content: normalized, touched }
    : { ok: true, content: normalized, touched, note };
}

/** Nothing had to change. */
export function unchanged(content: Content, touched: ReadonlyArray<Id>): OkResult {
  return { ok: true, content, touched };
}

/**
 * Two commands as one: `next` runs on the content `first` made, and the caller takes the result
 * as a whole, so both are one undo step. A refusal of either is the result. `touched` says whose
 * touched ids the result carries: what `next` touched, or what `first` did.
 */
export function andThen(
  first: Result,
  next: (made: OkResult) => Result,
  touched: 'first' | 'next' = 'next',
): Result {
  if (!first.ok) {
    return first;
  }
  const second = next(first);
  return !second.ok || touched === 'next' ? second : { ...second, touched: first.touched };
}

function dropBlankDiagrams(content: Content): Content {
  if (content.diagrams.length < 2) {
    return content;
  }
  const kept = content.diagrams.filter(
    (diagram) =>
      !(
        diagram.head === null &&
        diagram.body.blocks.length === 1 &&
        diagram.body.blocks.every(isEmptyBlock)
      ),
  );
  if (kept.length === content.diagrams.length) {
    return content;
  }
  const first = content.diagrams[0];
  return { ...content, diagrams: kept.length > 0 || first === undefined ? kept : [first] };
}

/**
 * A new block of the given kind with empty text. Its inner sequences are one empty block each;
 * a new Case has two branches and a default (interaction rules "Case 블록"), a new parallel block
 * two empty branches (UX PB1): the kind's row of the table says how (`blockDescriptors`).
 */
export function newBlock(kind: NewBlockKind, ids: IdGenerator): Block {
  return createBlock(kind, ids);
}

export { freshArmLabel } from '../model/block-kinds';
