// The move keys up and down (R-EDIT-11, interaction rules "이동", UX Q6 · FM1): one step found in
// the container tree and run with core `moveTo` (ADR-0054).
import type { Block, Content, Doc, FoldMark, Id, OkResult, Seq, Target } from '@ariadne-nsd/core';
import { checkInvariants, createIdGenerator, moveTo } from '@ariadne-nsd/core';
import { describe, expect, it } from 'vitest';

import { branch, contentOf as contentOfBodies, empty, ifBlock, proc } from '../engine-test-support';
import { containerTreeOf } from './container-tree';
import { indexDoc } from './doc-index';
import { moveStep } from './tree-place';

const seq = (blocks: ReadonlyArray<Block>, folds: ReadonlyArray<FoldMark> = []): Seq => ({
  blocks,
  folds,
});

const whileBlock = (id: Id, body: Seq | ReadonlyArray<Block>): Block => ({
  id,
  kind: 'while',
  text: 'w',
  body: 'blocks' in body ? body : seq(body),
});

/** One headerless diagram `d1` with this body. */
const contentOf = (body: Seq | ReadonlyArray<Block>): Content => {
  const made = contentOfBodies([]);
  return {
    ...made,
    diagrams: [{ id: 'd1', head: null, body: 'blocks' in body ? body : seq(body) }],
  };
};

const range = (first: string, last = first) => ({ kind: 'blocks', first, last }) as const;

type Move = { readonly target: Target; readonly direction: 'up' | 'down' };
type Shown = { readonly bands: boolean; readonly folded: ReadonlyArray<Id> };
const bandsOn: Shown = { bands: true, folded: [] };

/** The move command: the reason it is refused, or the content after the step. */
function move(content: Content, args: Move, shown: Shown): OkResult | string {
  const doc: Doc = { content, view: { ...shown, opened: [], comments: true, resultSymbol: '←' } };
  const step = moveStep(containerTreeOf(doc), args.target, args.direction);
  if ('reason' in step) {
    return step.reason;
  }
  const ids = createIdGenerator(content);
  const result = moveTo(content, { target: args.target, ...step.place, besideEmpty: true, ids });
  if (!result.ok) {
    return result.reason.code;
  }
  expect(checkInvariants(result.content)).toEqual([]);
  return result;
}

function moved(content: Content, args: Move, shown: Shown = bandsOn): OkResult {
  const result = move(content, args, shown);
  if (typeof result === 'string') {
    throw new Error(`expected a move, got ${result}`);
  }
  return result;
}

function refused(content: Content, args: Move, code: string, shown: Shown = bandsOn): void {
  expect(move(content, args, shown)).toBe(code);
}

const seqOf = (content: Content, owner: Id): Seq => {
  const found = indexDoc(content).seqs.get(owner);
  if (found === undefined) {
    throw new Error(`no sequence owned by ${owner}`);
  }
  return found.seq;
};
const idsIn = (content: Content, owner: Id): ReadonlyArray<Id> =>
  seqOf(content, owner).blocks.map((block) => block.id);
/** The fold regions of a sequence as `id:first-last`, in id order. */
const foldsIn = (content: Content, owner: Id): ReadonlyArray<string> =>
  seqOf(content, owner)
    .folds.map((fold) => `${fold.id}:${fold.first}-${fold.last}`)
    .sort();
const blockOf = (content: Content, id: Id): Block | undefined =>
  indexDoc(content).blocks.get(id)?.block;

describe('move up and down with the name bands off (UX FM1)', () => {
  // f1 and f2 are not drawn; f3 is folded, so it is.
  const off = { bands: false, folded: ['f3'] };
  const region = (id: string, first: string, last: string) => ({ id, first, last });
  const blocks = (...folds: ReturnType<typeof region>[]) =>
    contentOf(seq([proc('b1'), proc('b2'), proc('b3'), proc('b4')], folds));

  it('T-1638 · UX FM1: stepping out of a hidden region and trading places happen at once', () => {
    const content = blocks(region('f1', 'b1', 'b2'));
    const down = moved(content, { target: range('b2'), direction: 'down' }, off);
    expect(idsIn(down.content, 'd1')).toEqual(['b1', 'b3', 'b2', 'b4']);
    expect(foldsIn(down.content, 'd1')).toEqual(['f1:b1-b1']);
  });

  it('T-1639 · UX FM1: blocks trade places with one block of a hidden region at a time, in it only while between its blocks', () => {
    const content = blocks(region('f1', 'b2', 'b3'));
    const args = { target: range('b1'), direction: 'down' } as const;
    const first = moved(content, args, off);
    expect(idsIn(first.content, 'd1')).toEqual(['b2', 'b1', 'b3', 'b4']);
    expect(foldsIn(first.content, 'd1')).toEqual(['f1:b2-b3']);
    const second = moved(first.content, args, off);
    expect(idsIn(second.content, 'd1')).toEqual(['b2', 'b3', 'b1', 'b4']);
    expect(foldsIn(second.content, 'd1')).toEqual(['f1:b2-b3']);
    // And back up.
    const back = moved(second.content, { ...args, direction: 'up' }, off);
    expect(back.content).toEqual(first.content);
  });

  it('T-1640 · UX FM1: nested hidden regions are left in one press, and a drawn folded region is jumped over whole', () => {
    const nested = blocks(
      region('f1', 'b1', 'b2'),
      region('f2', 'b2', 'b2'),
      region('f3', 'b3', 'b4'),
    );
    const result = moved(nested, { target: range('b2'), direction: 'down' }, off);
    expect(idsIn(result.content, 'd1')).toEqual(['b1', 'b3', 'b4', 'b2']);
  });

  it('T-1641 · UX FM1: at the end of a diagram nothing would be seen to change, so the move is refused; at the end of a control block the blocks leave it at once', () => {
    const top = blocks(region('f1', 'b3', 'b4'));
    refused(top, { target: range('b4'), direction: 'down' }, 'atBottom', off);
    const inner = contentOf([
      whileBlock('b1', seq([proc('b2'), proc('b3')], [region('f1', 'b2', 'b3')])),
    ]);
    const out = moved(inner, { target: range('b3'), direction: 'down' }, off);
    expect(idsIn(out.content, 'd1')).toEqual(['b1', 'b3']);
    expect(idsIn(out.content, 'b1')).toEqual(['b2']);
  });
});

describe('move up and down', () => {
  it('T-0156 · R-EDIT-11: a block trades places with the block below or above', () => {
    const content = contentOf([proc('b1'), proc('b2'), proc('b3')]);
    const down = moved(content, { target: range('b1'), direction: 'down' });
    expect(idsIn(down.content, 'd1')).toEqual(['b2', 'b1', 'b3']);
    expect(down.touched).toEqual(['b1']);
    const up = moved(content, { target: range('b2', 'b3'), direction: 'up' });
    expect(idsIn(up.content, 'd1')).toEqual(['b2', 'b3', 'b1']);
    expect(up.touched).toEqual(['b2', 'b3']);
  });

  it('T-0157 · R-EDIT-11: a block jumps over a control block and does not enter it', () => {
    const content = contentOf([proc('b1'), whileBlock('b2', [proc('b3')])]);
    const result = moved(content, { target: range('b1'), direction: 'down' });
    expect(idsIn(result.content, 'd1')).toEqual(['b2', 'b1']);
    expect(idsIn(result.content, 'b2')).toEqual(['b3']);
  });

  it('T-0158 · R-EDIT-11: at the end of a sequence, blocks leave the control block holding them', () => {
    const content = contentOf([
      proc('b1'),
      ifBlock('b2', branch('r1', [proc('b3'), proc('b4')]), branch('r2', [proc('b5')])),
    ]);
    const down = moved(content, { target: range('b4'), direction: 'down' });
    expect(idsIn(down.content, 'd1')).toEqual(['b1', 'b2', 'b4']);
    expect(idsIn(down.content, 'r1')).toEqual(['b3']);
    const up = moved(content, { target: range('b5'), direction: 'up' });
    expect(idsIn(up.content, 'd1')).toEqual(['b1', 'b5', 'b2']);
    expect(idsIn(up.content, 'r2')).toEqual(['b6']);
    expect(blockOf(up.content, 'b6')).toEqual(empty('b6'));
  });

  it('T-0159 · R-EDIT-11: at the top or bottom of a diagram the move is refused', () => {
    const content = contentOf([proc('b1'), proc('b2')]);
    refused(content, { target: range('b1'), direction: 'up' }, 'atTop');
    refused(content, { target: range('b2'), direction: 'down' }, 'atBottom');
    refused(content, { target: range('b9'), direction: 'up' }, 'notFound');
  });

  it('T-0160: 01-model 4.3: a block at the end of a fold region first steps out of it', () => {
    const content = contentOf(
      seq([proc('b1'), proc('b2'), proc('b3')], [{ id: 'f1', first: 'b1', last: 'b2' }]),
    );
    const out = moved(content, { target: range('b2'), direction: 'down' });
    expect(idsIn(out.content, 'd1')).toEqual(['b1', 'b2', 'b3']);
    expect(foldsIn(out.content, 'd1')).toEqual(['f1:b1-b1']);
    const again = moved(out.content, { target: range('b2'), direction: 'down' });
    expect(idsIn(again.content, 'd1')).toEqual(['b1', 'b3', 'b2']);
  });

  it('T-0161: 01-model 4.3: a block jumps over a whole fold region next to it', () => {
    const content = contentOf(
      seq(
        [proc('b1'), proc('b2'), proc('b3'), proc('b4')],
        [{ id: 'f1', first: 'b2', last: 'b3' }],
      ),
    );
    const down = moved(content, { target: range('b1'), direction: 'down' });
    expect(idsIn(down.content, 'd1')).toEqual(['b2', 'b3', 'b1', 'b4']);
    expect(foldsIn(down.content, 'd1')).toEqual(['f1:b2-b3']);
    const up = moved(content, { target: range('b4'), direction: 'up' });
    expect(idsIn(up.content, 'd1')).toEqual(['b1', 'b4', 'b2', 'b3']);
  });

  it('T-0162: 01-model 4.3: a whole fold region moves with its name; a region around it keeps its ends', () => {
    const content = contentOf(
      seq(
        [proc('b1'), proc('b2'), proc('b3')],
        [
          { id: 'f1', first: 'b1', last: 'b3' },
          { id: 'f2', first: 'b1', last: 'b1' },
        ],
      ),
    );
    const result = moved(content, {
      target: { kind: 'fold', fold: 'f2' },
      direction: 'down',
    });
    expect(idsIn(result.content, 'd1')).toEqual(['b2', 'b1', 'b3']);
    expect(foldsIn(result.content, 'd1')).toEqual(['f1:b2-b3', 'f2:b1-b1']);
  });

  it('T-0163: 01-model 4.3: blocks leaving a control block stay in the regions that hold it', () => {
    const content = contentOf(
      seq(
        [proc('b1'), whileBlock('b2', [proc('b3'), proc('b4')])],
        [{ id: 'f1', first: 'b1', last: 'b2' }],
      ),
    );
    const result = moved(content, { target: range('b4'), direction: 'down' });
    expect(idsIn(result.content, 'd1')).toEqual(['b1', 'b2', 'b4']);
    expect(foldsIn(result.content, 'd1')).toEqual(['f1:b1-b4']);
  });
});

describe('move up and down in a state only undo leaves', () => {
  it('T-1905 · ADR-0054: moving a block hidden in a folded fold region keeps the fold regions apart', () => {
    // f1 = b1..b3 holds f2 = b2..b3, folded. b3 is a loop whose body ends with b5. Undo can
    // leave b5 selected while f2 is folded; widening only f2 would cross f1.
    const content = contentOf(
      seq(
        [proc('b1'), proc('b2'), whileBlock('b3', [proc('b4'), proc('b5')])],
        [
          { id: 'f1', first: 'b1', last: 'b3' },
          { id: 'f2', first: 'b2', last: 'b3' },
        ],
      ),
    );
    const out = moved(
      content,
      { target: range('b5'), direction: 'down' },
      { bands: false, folded: ['f2'] },
    );
    expect(idsIn(out.content, 'd1')).toEqual(['b1', 'b2', 'b3', 'b5']);
    expect(foldsIn(out.content, 'd1')).toEqual(['f1:b1-b5', 'f2:b2-b5']);
  });
});
