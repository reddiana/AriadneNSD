// Where a centered text and the box of its inline editor sit (UX IE2).
import { describe, expect, it } from 'vitest';

import type { Block } from '../model/types';
import { buildScene } from '../render/build-scene';
import { arm, branch, caseBlock, docOf, ifBlock, parallelBlock, process } from '../render/testing';
import { defaultTheme } from '../render/theme';
import { fontSizes, lineHeight } from '../text/measure-text';
import { layout } from './layout';
import { blockTextPlace } from './text-place';

const wide = 'total = total + price * count';

const blocksWith = (text: string): Record<'if' | 'case' | 'parallel', Block> => ({
  if: ifBlock('t', text, branch('y', [process('b1', wide)]), branch('n', [process('b2', 'x')])),
  case: caseBlock(
    't',
    text,
    [arm('a1', '1', [process('b1', wide)]), arm('a2', '2', [process('b2', 'x')])],
    branch('d', [process('b3', 'y')]),
  ),
  parallel: parallelBlock('t', text, [
    branch('p1', [process('b1', wide)]),
    branch('p2', [process('b2', 'x')]),
  ]),
});

const placeOf = (block: Block) => {
  const result = layout(docOf(block));
  const node = result.nodes.find((item) => 'id' in item && item.id === 't');
  const place = node === undefined ? null : blockTextPlace(node);
  if (place?.align !== 'center') {
    throw new Error('no centered text');
  }
  return { result, place };
};

/** Checks one line, two lines and a text wider than the branches. */
const expectAroundText = (kind: 'if' | 'case' | 'parallel'): void => {
  for (const text of ['count > 0', 'a\nb > 0', 'amount <= limit && customer.isActive && isOpen']) {
    const lines = text.split('\n').length;
    const { result, place } = placeOf(blocksWith(text)[kind]);
    const drawn = buildScene(result, defaultTheme).elements.flatMap((item) =>
      item.kind === 'text' && item.blockId === 't' && item.fontSize === fontSizes.body
        ? [item]
        : [],
    );
    expect(drawn).toHaveLength(lines);
    for (const line of drawn) {
      expect(line.x).toBeCloseTo(place.box.x + place.box.width / 2);
    }
    expect(place.box.height).toBe(lines * lineHeight + 6);
    expect(place.box.x).toBeGreaterThan(place.cell.x);
    expect(place.box.x + place.box.width).toBeLessThan(place.cell.x + place.cell.width);
    expect(place.box.y).toBeGreaterThan(place.cell.y);
    expect(place.box.y + place.box.height).toBeLessThan(place.cell.y + place.cell.height);
  }
};

describe('blockTextPlace of a centered text', () => {
  it('T-3300 · UX IE2: an If: the box is around the drawn condition and inside the header', () => {
    expectAroundText('if');
  });

  it('T-3301 · UX IE2: a Case: the box is around the drawn text and inside the header', () => {
    expectAroundText('case');
  });

  it('T-3302 · UX IE2: a parallel block: the box is around the drawn text and inside the top band', () => {
    expectAroundText('parallel');
  });

  it('T-3304 · UX IE2: without text the box is one line high and wide enough to be seen', () => {
    for (const block of Object.values(blocksWith(''))) {
      expect(placeOf(block).place.box).toMatchObject({ width: 60, height: lineHeight + 6 });
    }
  });
});
