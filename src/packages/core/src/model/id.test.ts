import { describe, expect, it } from 'vitest';

import { contentIds, createIdGenerator, isIdOf, maxIdNumber, parseId } from './id';
import type { Block, Content, Seq } from './types';

const seq = (...blocks: Block[]): Seq => ({ blocks, folds: [] });
const process = (id: string, text = ''): Block => ({ id, kind: 'process', text });

const sample: Content = {
  settings: { textKind: 'plain', theme: 'default', headStyle: 'shape', locale: 'en' },
  diagrams: [
    {
      id: 'd1',
      head: { kind: 'event', text: 'start' },
      body: {
        blocks: [
          process('b1', 'x ← 0'),
          {
            id: 'b7',
            kind: 'if',
            text: 'x > 0',
            yes: { id: 'r2', body: seq(process('b3')) },
            no: { id: 'r4', body: seq(process('b4')) },
          },
        ],
        folds: [{ id: 'f5', first: 'b1', last: 'b7' }],
      },
    },
  ],
};

describe('ids', () => {
  it('T-0185: 01-model 1.7: lists every defined id in document order', () => {
    expect([...contentIds(sample)]).toEqual(['d1', 'b1', 'b7', 'r2', 'b3', 'r4', 'b4', 'f5']);
  });

  it('T-0186: 01-model 1.7: a new id is the largest number of that kind plus one', () => {
    const ids = createIdGenerator(sample);
    expect(ids.next('block')).toBe('b8');
    expect(ids.next('block')).toBe('b9');
    expect(ids.next('branch')).toBe('r5');
    expect(ids.next('fold')).toBe('f6');
    expect(ids.next('diagram')).toBe('d2');
  });

  it('T-0187: 01-model 1.7: the same document gives the same ids', () => {
    const first = createIdGenerator(sample);
    const second = createIdGenerator(sample);
    expect([first.next('block'), first.next('block')]).toEqual([
      second.next('block'),
      second.next('block'),
    ]);
  });

  it('T-0188: does not reuse ids passed in alsoAvoid', () => {
    expect(createIdGenerator(sample, ['b20']).next('block')).toBe('b21');
  });

  it('T-3719: 01-model 1.7: after the largest number an id may have, the smallest free one is used', () => {
    const last = `b${String(maxIdNumber)}`;
    const ids = createIdGenerator(sample, [last, 'b2']);
    // The sample has b1, b3, b4 and b7.
    expect([1, 2, 3, 4].map(() => ids.next('block'))).toEqual(['b5', 'b6', 'b8', 'b9']);
    expect(ids.next('branch')).toBe('r5');
    expect(createIdGenerator(sample, [`b${String(maxIdNumber - 1)}`]).next('block')).toBe(last);
  });

  it('T-3720: 01-file-format 3.3: an id is its prefix and a number of at most 15 digits', () => {
    expect(isIdOf('b', `b${String(maxIdNumber)}`)).toBe(true);
    for (const wrong of ['b0', 'b01', 'b', 'd1', 'b1\n', `b1${'0'.repeat(15)}`]) {
      expect(isIdOf('b', wrong)).toBe(false);
    }
  });

  it('T-0189: parses ids and rejects other forms', () => {
    expect(parseId('b17')).toEqual({ prefix: 'b', number: 17 });
    expect(parseId('block')).toBeNull();
    expect(parseId('B1')).toBeNull();
  });
});
