// The Try block's commands (R-BLK-16): create, wrap, unwrap, catches, finally.
import { describe, expect, it } from 'vitest';

import { checkInvariants } from '../model/invariants';
import { blockDescriptors, childSeqs, groupOfKind } from '../model/block-kinds';
import { addFinally, deleteBranch, insertBranch } from './branch';
import { editText } from './edit-text';
import { insertBlock } from './insert';
import { moveBranch } from './move';
import {
  arm,
  blockOf,
  branch,
  contentOf,
  empty,
  expectRefused,
  idsIn,
  proc,
  runOk,
  tryBlock,
} from './test-support';
import { unwrap, wrap } from './wrap';

const two = () =>
  contentOf([
    tryBlock(
      'b1',
      [proc('b2')],
      [arm('r1', 'IOException e', [proc('b3')]), arm('r2', 'e', [proc('b4')])],
      branch('r3', [proc('b5')]),
    ),
  ]);

const labels = (content: Parameters<typeof blockOf>[0]): ReadonlyArray<string> => {
  const block = blockOf(content, 'b1');
  return block.kind === 'try' ? block.catches.map((item) => item.label) : [];
};

describe('Try block commands', () => {
  it('T-2750 · R-BLK-16: the descriptor says branching, no text, catches may change, finally may be removed', () => {
    const row = blockDescriptors.try;
    expect(groupOfKind('try')).toBe('branching');
    expect(row.hasBody).toBe(true);
    expect(row.text).toBeNull();
    expect(row.branches).toEqual({
      arrangement: 'stack',
      hasLabels: true,
      canLabelBeEmpty: true,
      isFixed: false,
      minimum: 1,
      last: { isDeletable: true },
    });
  });

  it('T-2751 · R-BLK-16: a new Try has an empty body, one catch with an empty label, no finally', () => {
    const result = runOk(insertBlock, contentOf([empty('b1')]), {
      to: 'b1',
      side: 'after',
      kind: 'try',
    });
    const made = blockOf(result.content, result.touched[0] ?? '');
    expect(made).toMatchObject({ kind: 'try', finally: null });
    if (made.kind === 'try') {
      expect(made.body.blocks).toHaveLength(1);
      expect(made.catches).toHaveLength(1);
      expect(made.catches[0]?.label).toBe('');
      expect(made.catches[0]?.body.blocks).toHaveLength(1);
    }
  });

  it('T-2752 · R-BLK-16: childSeqs lists the body, the catches, then the finally', () => {
    const slots = childSeqs(blockOf(two(), 'b1')).map((child) => `${child.slot}:${child.owner}`);
    expect(slots).toEqual(['body:b1', 'arm:r1', 'arm:r2', 'otherwise:r3']);
  });

  it('T-2753 · R-BLK-16: wrapping puts the selection in the try body, one empty catch, no finally', () => {
    const result = runOk(wrap, contentOf([proc('b1'), proc('b2')]), {
      target: { kind: 'blocks', first: 'b1', last: 'b2' },
      kind: 'try',
    });
    const made = blockOf(result.content, result.touched[0] ?? '');
    expect(made).toMatchObject({ kind: 'try', finally: null });
    if (made.kind === 'try') {
      expect(made.body.blocks.map((block) => block.id)).toEqual(['b1', 'b2']);
      expect(made.catches).toHaveLength(1);
      expect(made.catches[0]?.body.blocks).toHaveLength(1);
    }
  });

  it('T-2754 · R-BLK-16: unwrapping keeps the try body only', () => {
    const result = runOk(unwrap, two(), { target: { kind: 'blocks', first: 'b1', last: 'b1' } });
    expect(idsIn(result.content, 'd1')).toEqual(['b2']);
  });

  it('T-2755 · R-BLK-16: a catch is inserted after or before a catch, never after the finally', () => {
    const after = runOk(insertBranch, two(), { branch: 'r1', side: 'after' });
    expect(labels(after.content)).toEqual(['IOException e', '', 'e']);
    const before = runOk(insertBranch, two(), { branch: 'r1', side: 'before' });
    expect(labels(before.content)).toEqual(['', 'IOException e', 'e']);
    const atFinally = runOk(insertBranch, two(), { branch: 'r3', side: 'after' });
    expect(labels(atFinally.content)).toEqual(['IOException e', 'e', '']);
    const block = blockOf(atFinally.content, 'b1');
    expect(block.kind === 'try' ? block.finally?.id : null).toBe('r3');
  });

  it('T-2756 · R-BLK-16: a catch is deleted, but the last catch is refused', () => {
    const gone = runOk(deleteBranch, two(), { branch: 'r1' });
    expect(labels(gone.content)).toEqual(['e']);
    expectRefused(deleteBranch, gone.content, { branch: 'r2' }, 'tooFewBranches.try');
  });

  it('T-2757 · R-BLK-16: catches move and take their label along; the finally stays last', () => {
    const moved = runOk(moveBranch, two(), { branch: 'r1', direction: 'right' });
    expect(labels(moved.content)).toEqual(['e', 'IOException e']);
    expectRefused(moveBranch, two(), { branch: 'r2', direction: 'right' }, 'defaultBranchFixed');
    expectRefused(moveBranch, two(), { branch: 'r3', direction: 'left' }, 'defaultBranchFixed');
    expectRefused(moveBranch, two(), { branch: 'r1', direction: 'left' }, 'atLeftmost');
  });

  it('T-2758 · R-BLK-16: the finally is added with one empty block and deleted like a branch', () => {
    const plain = contentOf([tryBlock('b1', [proc('b2')], [arm('r1', 'e', [proc('b3')])])]);
    const added = runOk(addFinally, plain, { block: 'b1' });
    const block = blockOf(added.content, 'b1');
    expect(block.kind === 'try' ? block.finally?.body.blocks : null).toHaveLength(1);
    expectRefused(addFinally, added.content, { block: 'b1' }, 'wrongKind');
    expectRefused(addFinally, contentOf([proc('b1')]), { block: 'b1' }, 'wrongKind');
    const finallyId = block.kind === 'try' ? (block.finally?.id ?? '') : '';
    const removed = runOk(deleteBranch, added.content, { branch: finallyId });
    expect(blockOf(removed.content, 'b1')).toMatchObject({ finally: null });
    expect(checkInvariants(removed.content)).toEqual([]);
  });

  it('T-2759 · R-BLK-16: a catch label may be empty and is edited like a Case label', () => {
    const edited = runOk(editText, two(), { node: 'r2', text: 'Exception ex' });
    expect(labels(edited.content)).toEqual(['IOException e', 'Exception ex']);
    const cleared = runOk(editText, two(), { node: 'r2', text: '' });
    expect(labels(cleared.content)).toEqual(['IOException e', '']);
    expectRefused(editText, two(), { node: 'r3', text: 'x' }, 'defaultLabelFixed');
    expectRefused(editText, two(), { node: 'b1', text: 'x' }, 'unsupported');
  });

  it('T-2760 · R-BLK-16: the invariants need a catch', () => {
    const none = contentOf([{ ...tryBlock('b1', [proc('b2')], []) }]);
    expect(checkInvariants(none).map((v) => v.invariant)).toEqual([4]);
    expect(checkInvariants(two())).toEqual([]);
  });
});
