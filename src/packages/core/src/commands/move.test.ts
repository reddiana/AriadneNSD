import { describe, expect, it } from 'vitest';

import { move, moveBranch } from './move';
import {
  arm,
  blockOf,
  branch,
  caseBlock,
  contentOf,
  expectRefused,
  ifBlock,
  proc,
  runOk,
  seq,
  whileBlock,
} from './test-support';

const range = (first: string, last = first) => ({ kind: 'blocks', first, last }) as const;

describe('move left and right (branches)', () => {
  const twoArms = contentOf([
    caseBlock(
      'b1',
      [arm('r1', 'A', [proc('b2')]), arm('r2', 'B', [whileBlock('b3', [proc('b4')])])],
      branch('r3', [proc('b5')]),
    ),
  ]);

  it('T-0164 · R-EDIT-11: a Case branch trades places with its neighbour, label and all', () => {
    const result = runOk(moveBranch, twoArms, { branch: 'r1', direction: 'right' });
    const moved = blockOf(result.content, 'b1');
    expect(moved.kind === 'case' ? moved.arms.map((a) => a.label) : null).toEqual(['B', 'A']);
    expect(result.touched).toEqual(['r1']);
  });

  it('T-0165 · R-EDIT-11: moving a block sideways moves the nearest branch holding it', () => {
    const result = runOk(move, twoArms, { target: range('b4'), direction: 'left' });
    const moved = blockOf(result.content, 'b1');
    expect(moved.kind === 'case' ? moved.arms.map((a) => a.id) : null).toEqual(['r2', 'r1']);
    expectRefused(
      move,
      contentOf([proc('b1')]),
      { target: range('b1'), direction: 'left' },
      'notInBranch',
    );
  });

  it('T-0166 · R-EDIT-11: the default branch stays last; edges are refused', () => {
    expectRefused(moveBranch, twoArms, { branch: 'r3', direction: 'left' }, 'defaultBranchFixed');
    expectRefused(moveBranch, twoArms, { branch: 'r2', direction: 'right' }, 'defaultBranchFixed');
    expectRefused(moveBranch, twoArms, { branch: 'r1', direction: 'left' }, 'atLeftmost');
    expectRefused(moveBranch, twoArms, { branch: 'r9', direction: 'left' }, 'notFound');
  });

  it('T-0167 · R-EDIT-11: swapping If branches swaps the blocks, keeps labels in place, and notes the condition', () => {
    const content = contentOf([
      ifBlock('b1', branch('r1', [proc('b2')], 'yes'), branch('r2', [proc('b3')]), 'x > 0'),
    ]);
    const result = runOk(moveBranch, content, { branch: 'r1', direction: 'right' });
    expect(blockOf(result.content, 'b1')).toEqual({
      id: 'b1',
      kind: 'if',
      text: 'x > 0',
      yes: { id: 'r2', label: 'yes', body: seq([proc('b3')]) },
      no: { id: 'r1', body: seq([proc('b2')]) },
    });
    expect(result.note).toEqual({ kind: 'checkCondition', node: 'b1' });
    expectRefused(moveBranch, content, { branch: 'r1', direction: 'left' }, 'atLeftmost');
    expectRefused(moveBranch, content, { branch: 'r2', direction: 'right' }, 'atRightmost');
  });
});
