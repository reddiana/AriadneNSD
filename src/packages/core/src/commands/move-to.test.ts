import { describe, expect, it } from 'vitest';

import { moveTo } from './move-to';
import {
  blockOf,
  branch,
  contentOf,
  empty,
  expectRefused,
  foldsIn,
  idsIn,
  ifBlock,
  proc,
  runOk,
  seq,
  whileBlock,
} from './test-support';

describe('moveTo (drag and drop)', () => {
  const content = contentOf([
    proc('b1'),
    proc('b2'),
    whileBlock('b3', [proc('b4'), proc('b5')]),
    ifBlock('b6', branch('r1', [empty('b7')]), branch('r2', [proc('b8')])),
  ]);
  const range = (first: string, last = first) => ({ kind: 'blocks' as const, first, last });

  it('T-0151 · R-EDIT-09: moves blocks into a neighbouring loop, keeping their ids', () => {
    const result = runOk(moveTo, content, { target: range('b1', 'b2'), to: 'b4', side: 'after' });
    expect(idsIn(result.content, 'd1')).toEqual(['b3', 'b6']);
    expect(idsIn(result.content, 'b3')).toEqual(['b4', 'b1', 'b2', 'b5']);
    expect(result.touched).toEqual(['b1', 'b2']);
  });

  it('T-0152 · R-EDIT-09: a block dropped on an empty block takes its place', () => {
    const result = runOk(moveTo, content, { target: range('b1'), to: 'b7', side: 'after' });
    expect(idsIn(result.content, 'r1')).toEqual(['b1']);
  });

  it('T-0153 · R-EDIT-09: a sequence left with no blocks gets an empty block', () => {
    const result = runOk(moveTo, content, { target: range('b8'), to: 'b1', side: 'before' });
    expect(idsIn(result.content, 'd1')[0]).toBe('b8');
    const [left] = idsIn(result.content, 'r2');
    expect(left === undefined ? null : blockOf(result.content, left)).toEqual(empty('b9'));
  });

  it('T-0154 · R-EDIT-09: dropping blocks where they are changes nothing', () => {
    for (const [to, side] of [
      ['b1', 'after'],
      ['b3', 'before'],
      ['b2', 'before'],
    ] as const) {
      const result = runOk(moveTo, content, { target: range('b1', 'b2'), to, side });
      expect(result.content).toBe(content);
    }
  });

  it('T-1501: interaction rules 7: blocks dropped at a body end stay outside the folds ending there', () => {
    const folded = contentOf(
      seq([proc('b1'), proc('b2'), proc('b3')], [{ id: 'f1', first: 'b2', last: 'b3' }]),
    );
    const toEnd = runOk(moveTo, folded, {
      target: range('b1'),
      to: 'b3',
      side: 'after',
      outsideFolds: true,
    });
    expect(idsIn(toEnd.content, 'd1')).toEqual(['b2', 'b3', 'b1']);
    expect(foldsIn(toEnd.content, 'd1')).toEqual(['f1:b2-b3']);
    const joined = runOk(moveTo, folded, { target: range('b1'), to: 'b3', side: 'after' });
    expect(foldsIn(joined.content, 'd1')).toEqual(['f1:b2-b1']);
  });

  it('T-1584: interaction rules 7: blocks dropped at a fold edge stay outside it, inside the folds around it', () => {
    const folded = contentOf(
      seq(
        [proc('b1'), proc('b2'), proc('b3')],
        [
          { id: 'f1', first: 'b2', last: 'b3' },
          { id: 'f2', first: 'b3', last: 'b3' },
        ],
      ),
    );
    const afterF2 = runOk(moveTo, folded, {
      target: range('b1'),
      to: 'b3',
      side: 'after',
      outsideFold: 'f2',
    });
    expect(idsIn(afterF2.content, 'd1')).toEqual(['b2', 'b3', 'b1']);
    expect(foldsIn(afterF2.content, 'd1')).toEqual(['f1:b2-b1', 'f2:b3-b3']);
    const afterF1 = runOk(moveTo, folded, {
      target: range('b1'),
      to: 'b3',
      side: 'after',
      outsideFold: 'f1',
    });
    expect(foldsIn(afterF1.content, 'd1')).toEqual(['f1:b2-b3', 'f2:b3-b3']);
  });

  it('T-1900 · ADR-0054: blocks moved within a sequence keep the fold regions the result keeps apart', () => {
    // f1 = b1..b3 with f2 = b1 inside it. b2 and b3 go before f2, outside it: a drop on the name
    // band of f2 (UX DF1). Taken out first, f1 would be b1 alone like f2, and one would be lost.
    const outer = { id: 'f1', first: 'b1', last: 'b3' };
    const inner = { id: 'f2', first: 'b1', last: 'b1' };
    for (const folds of [
      [outer, inner],
      [inner, outer],
    ]) {
      const before = contentOf(seq([proc('b1'), proc('b2'), proc('b3')], folds));
      for (const how of [{ outsideFold: 'f2' }, { inside: 'f1' }]) {
        const result = runOk(moveTo, before, {
          target: range('b2', 'b3'),
          to: 'b1',
          side: 'before',
          ...how,
        });
        expect(idsIn(result.content, 'd1')).toEqual(['b2', 'b3', 'b1']);
        expect([...foldsIn(result.content, 'd1')].sort()).toEqual(['f1:b2-b1', 'f2:b1-b1']);
      }
    }
  });

  it('T-1901 · ADR-0054: of two regions the result makes equal, one goes; a region that did not take the blocks in is not stretched', () => {
    // b2 leaves f2 = b1..b2 and goes before f1 = b1, outside it and f2: both end up b1 alone.
    const before = contentOf(
      seq(
        [proc('b1'), proc('b2'), proc('b3')],
        [
          { id: 'f1', first: 'b1', last: 'b1' },
          { id: 'f2', first: 'b1', last: 'b2' },
        ],
      ),
    );
    const result = runOk(moveTo, before, {
      target: range('b2'),
      to: 'b1',
      side: 'before',
      outsideFold: 'f2',
    });
    expect(idsIn(result.content, 'd1')).toEqual(['b2', 'b1', 'b3']);
    expect(foldsIn(result.content, 'd1')).toEqual(['f1:b1-b1']);
  });

  it('T-1902 · ADR-0054: with the place as one value, blocks next to where they are can leave or enter a region, and an empty block can stay', () => {
    const before = contentOf(
      seq([proc('b1'), proc('b2'), empty('b3')], [{ id: 'f1', first: 'b1', last: 'b2' }]),
    );
    // Out of the region without changing the order.
    const out = runOk(moveTo, before, {
      target: range('b2'),
      to: 'b1',
      side: 'after',
      inside: null,
    });
    expect(foldsIn(out.content, 'd1')).toEqual(['f1:b1-b1']);
    // And back in.
    const back = runOk(moveTo, out.content, {
      target: range('b2'),
      to: 'b1',
      side: 'after',
      inside: 'f1',
    });
    expect(foldsIn(back.content, 'd1')).toEqual(['f1:b1-b2']);
    // The same place again changes nothing.
    const same = runOk(moveTo, back.content, {
      target: range('b2'),
      to: 'b1',
      side: 'after',
      inside: 'f1',
    });
    expect(same.content).toBe(back.content);
    const beside = runOk(moveTo, before, {
      target: range('b1'),
      to: 'b3',
      side: 'after',
      inside: null,
      besideEmpty: true,
    });
    expect(idsIn(beside.content, 'd1')).toEqual(['b2', 'b3', 'b1']);
  });

  it('T-0155 · R-EDIT-09: refuses to drop blocks inside themselves', () => {
    expectRefused(moveTo, content, { target: range('b3'), to: 'b4', side: 'after' }, 'intoItself');
    expectRefused(moveTo, content, { target: range('b1'), to: 'b99', side: 'after' }, 'notFound');
  });
});
