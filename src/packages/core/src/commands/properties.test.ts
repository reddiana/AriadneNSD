// Property-based tests (02-test-architecture 2, QA-01): any sequence of commands keeps the invariants,
// never changes its input, and undo (going back to a kept snapshot) gives the same document.
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import { newBlockKinds } from '../model/block-kinds';
import { createIdGenerator } from '../model/id';
import { checkInvariants } from '../model/invariants';
import type { Content } from '../model/types';
import { convertCaseToIf, convertIfToCase, deleteBranch, insertBranch } from './branch';
import { copy, cut, paste } from './clipboard';
import { deleteBlocks } from './delete';
import { editText } from './edit-text';
import { extractMethod } from './extract';
import { insertBlock } from './insert';
import { moveBranch } from './move';
import { moveTo } from './move-to';
import { createContent } from './new-document';
import { deepFreeze } from './test-support';
import { indexContent, updateSeq } from './tree';
import type { Place, Result, Target } from './types';
import { unwrap, wrap } from './wrap';

// Every kind the table can make, so a kind added to it joins these tests by itself.
const kinds = newBlockKinds;
const sides = ['after', 'before'] as const;

type Op = {
  readonly name: (typeof opNames)[number];
  readonly pick: number;
  readonly span: number;
  readonly other: number;
  readonly kind: (typeof kinds)[number];
  readonly side: (typeof sides)[number];
  readonly useFold: boolean;
};

const opNames = [
  'insert',
  'insert',
  'insert',
  'delete',
  'edit',
  'moveTo',
  'moveTo',
  'wrap',
  'unwrap',
  'paste',
  'cut',
  'insertBranch',
  'deleteBranch',
  'moveBranch',
  // Twice: it succeeds only on an If or a one-arm Case with a default, about one try in eight,
  // and listed once it sometimes fell under the floor of T-0171 (50 successes in 300 runs).
  'convert',
  'convert',
  'addFold',
  'addFold',
  'extract',
] as const;

const opArbitrary: fc.Arbitrary<Op> = fc.record({
  name: fc.constantFrom(...opNames),
  pick: fc.nat(1000),
  span: fc.nat(3),
  other: fc.nat(1000),
  kind: fc.constantFrom(...kinds),
  side: fc.constantFrom(...sides),
  useFold: fc.boolean(),
});

/** A target picked from the content: a block range, or sometimes a fold region. */
function pickTarget(content: Content, op: Op, pick = op.pick): Target {
  const index = indexContent(content);
  const folds = [...index.folds.keys()];
  const fold = folds[pick % Math.max(folds.length, 1)];
  if (op.useFold && fold !== undefined) {
    return { kind: 'fold', fold };
  }
  const blocks = [...index.blocks.values()];
  const entry = blocks[pick % blocks.length];
  if (entry === undefined) {
    throw new Error('a content always has a block');
  }
  const seq = index.seqs.get(entry.owner)?.seq;
  const last = seq?.blocks[Math.min(entry.index + op.span, seq.blocks.length - 1)];
  return { kind: 'blocks', first: entry.block.id, last: last?.id ?? entry.block.id };
}

function pickBranch(content: Content, pick: number): string {
  const branches = [...indexContent(content).branches.keys()];
  return branches[pick % Math.max(branches.length, 1)] ?? 'r0';
}

/** Test-only: marks a fold region on a picked range when it nests with the others. */
function addFold(content: Content, op: Op): Result {
  const target = pickTarget(content, { ...op, useFold: false });
  if (target.kind !== 'blocks') {
    return { ok: false, reason: { code: 'wrongKind' } };
  }
  const owner = indexContent(content).blocks.get(target.first)?.owner;
  if (owner === undefined) {
    return { ok: false, reason: { code: 'notFound' } };
  }
  const id = createIdGenerator(content).next('fold');
  const next = updateSeq(content, owner, (seq) => ({
    ...seq,
    folds: [...seq.folds, { id, first: target.first, last: target.last }],
  }));
  return checkInvariants(next).length === 0
    ? { ok: true, content: next, touched: [id] }
    : { ok: false, reason: { code: 'notContiguous' } };
}

/**
 * A place beside a picked target, a fold region included. `inside` is left out, `null`, or one of
 * the fold regions of that sequence.
 */
function placeOf(content: Content, target: Target, op: Op, pick = op.pick): Place {
  const index = indexContent(content);
  const after = op.side === 'after';
  let to: string;
  if (target.kind === 'blocks') {
    to = after ? target.last : target.first;
  } else {
    const owner = index.folds.get(target.fold) ?? '';
    const mark = index.seqs.get(owner)?.seq.folds.find((fold) => fold.id === target.fold);
    to = (after ? mark?.last : mark?.first) ?? '';
  }
  const owner = index.blocks.get(to)?.owner ?? '';
  const folds = index.seqs.get(owner)?.seq.folds ?? [];
  const choice = (pick + op.other) % (folds.length + 2);
  if (choice === folds.length) {
    return { to, side: op.side };
  }
  return { to, side: op.side, inside: folds[choice]?.id ?? null };
}

/** For an insert or a paste beside a fold region, how its place says `inside`; else `null`. */
function shapeOf(content: Content, op: Op): string | null {
  if (op.name !== 'insert' && op.name !== 'paste') {
    return null;
  }
  const pick = op.name === 'paste' ? op.other : op.pick;
  const target = pickTarget(content, op, pick);
  if (target.kind !== 'fold') {
    return null;
  }
  const { inside } = placeOf(content, target, op, pick);
  return inside === undefined ? 'fold omitted' : inside === null ? 'fold null' : 'fold region';
}

function apply(content: Content, op: Op): Result {
  const target = pickTarget(content, op);
  const branch = pickBranch(content, op.pick);
  switch (op.name) {
    case 'insert':
      return insertBlock(content, { ...placeOf(content, target, op), kind: op.kind });
    case 'delete':
      return deleteBlocks(content, { target });
    case 'edit': {
      const node = op.useFold ? branch : target.kind === 'blocks' ? target.first : branch;
      return editText(content, { node, text: `t${String(op.other)}` });
    }
    case 'moveTo': {
      const index = indexContent(content);
      const blocks = [...index.blocks.values()];
      const to = blocks[op.other % blocks.length];
      const folds = to === undefined ? [] : (index.seqs.get(to.owner)?.seq.folds ?? []);
      const fold = folds[op.pick % Math.max(folds.length, 1)]?.id;
      const how = op.useFold ? { inside: fold ?? null } : {};
      return moveTo(content, { target, to: to?.block.id ?? '', side: op.side, ...how });
    }
    case 'wrap':
      return wrap(content, { target, kind: op.kind });
    case 'unwrap':
      return unwrap(content, { target });
    case 'paste': {
      const copied = copy(content, { target });
      if (!copied.ok) {
        return copied;
      }
      const at = placeOf(content, pickTarget(content, op, op.other), op, op.other);
      return paste(content, { ...at, clip: copied.clip });
    }
    case 'cut':
      return cut(content, { target });
    case 'insertBranch':
      return insertBranch(content, { branch, side: op.side });
    case 'deleteBranch':
      return deleteBranch(content, { branch });
    case 'moveBranch':
      return moveBranch(content, { branch, direction: op.side === 'after' ? 'right' : 'left' });
    case 'convert': {
      const owner = indexContent(content).branches.get(branch)?.block;
      if (owner === undefined) {
        return { ok: false, reason: { code: 'notFound' } };
      }
      return owner.kind === 'if'
        ? convertIfToCase(content, { block: owner.id })
        : convertCaseToIf(content, { block: owner.id });
    }
    case 'addFold':
      return addFold(content, op);
    case 'extract':
      return extractMethod(content, { target });
  }
}

describe('commands, property-based', () => {
  it('T-0171 · QA-01: any sequence of commands keeps the invariants and never changes its input', () => {
    const succeeded = new Map<string, number>();
    const shapes = new Map<string, number>();
    fc.assert(
      fc.property(fc.array(opArbitrary, { minLength: 20, maxLength: 60 }), (ops) => {
        let content = deepFreeze(createContent());
        const history: { content: Content; json: string }[] = [];
        for (const op of ops) {
          const json = JSON.stringify(content);
          const result = apply(content, op);
          // Frozen input: any mutation would have thrown. Check it still reads the same.
          expect(JSON.stringify(content)).toBe(json);
          if (!result.ok) {
            continue;
          }
          succeeded.set(op.name, (succeeded.get(op.name) ?? 0) + 1);
          const shape = shapeOf(content, op);
          if (shape !== null) {
            shapes.set(shape, (shapes.get(shape) ?? 0) + 1);
          }
          expect(checkInvariants(result.content)).toEqual([]);
          // Redo: the same command on the same content gives the same content.
          expect(apply(content, op)).toEqual(result);
          if (result.content !== content) {
            history.push({ content, json });
          }
          content = deepFreeze(result.content);
        }
        // Undo all the way: every kept snapshot is still exactly what it was.
        for (const entry of history.reverse()) {
          expect(JSON.stringify(entry.content)).toBe(entry.json);
        }
      }),
      { numRuns: 300 },
    );
    // Inserts and pastes beside a fold region succeed with every shape of `inside`.
    for (const shape of ['fold omitted', 'fold null', 'fold region']) {
      expect(shapes.get(shape) ?? 0, shape).toBeGreaterThan(5);
    }
    // The generated operations must really exercise every command, not only fail.
    for (const name of new Set(opNames)) {
      expect(succeeded.get(name) ?? 0, name).toBeGreaterThan(50);
    }
    // A correctness test, not a timing budget: it is slow under load, so give it a generous timeout.
  }, 60_000);

  it('T-0172 · QA-01: ids stay unique even when the generator must avoid ids of the view state', () => {
    fc.assert(
      fc.property(fc.array(fc.constantFrom(...kinds), { maxLength: 15 }), (list) => {
        let content = createContent();
        for (const kind of list) {
          const ids = createIdGenerator(content, ['b50', 'r50']);
          const body = content.diagrams[0]?.body.blocks;
          const result = insertBlock(content, {
            to: body?.at(-1)?.id ?? '',
            side: 'after',
            kind,
            ids,
          });
          expect(result.ok).toBe(true);
          if (result.ok && result.content !== content) {
            expect(checkInvariants(result.content)).toEqual([]);
            expect(result.touched.every((id) => Number(id.slice(1)) > 50)).toBe(true);
            content = result.content;
          }
        }
      }),
      { numRuns: 100 },
    );
  });
});
