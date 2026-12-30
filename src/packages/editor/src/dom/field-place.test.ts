import type { Block, Box, LayoutResult } from '@ariadne-nsd/core';
import { buildScene, geometry, themes } from '@ariadne-nsd/core';
import { describe, expect, it } from 'vitest';

import {
  arm,
  branch,
  caseBlock,
  contentOf,
  ifBlock,
  proc,
  testEngine,
} from '../engine-test-support';
import { fieldPlace } from './field-place';

const layoutOf = (...blocks: ReadonlyArray<Block>): LayoutResult =>
  testEngine(contentOf(blocks)).session.state.layout;

const boxOf = (layout: LayoutResult, id: string): Box => {
  const box = layout.boxes.get(id);
  if (box === undefined) throw new Error(`no box of ${id}`);
  return box;
};

const bottom = (box: Box): number => box.y + box.height;

describe('fieldPlace: rows lower than a line of block text', () => {
  const layout = layoutOf(
    ifBlock('i1', branch('y', [proc('p1')], 'yes'), branch('n', [proc('p2')], 'no')),
    caseBlock(
      'c1',
      [arm('a1', 'one', [proc('p3')]), arm('a2', 'two', [proc('p4')])],
      branch('o', [proc('p5')]),
    ),
  );
  const labels = [
    ['y', 'p1', 'left'],
    ['n', 'p2', 'right'],
    ['a1', 'p3', 'left'],
    ['a2', 'p4', 'left'],
    ['o', 'p5', 'right'],
  ] as const;

  it('T-3964 · BUG-52: the field of a branch label ends above the block under it, inside its column', () => {
    for (const [label, below] of labels) {
      const place = fieldPlace(layout, { kind: 'branchLabel', branch: label });
      if (place === null) throw new Error(`no field of ${label}`);
      const block = boxOf(layout, below);
      expect(bottom(place.box), label).toBeLessThan(block.y);
      expect(place.box.x, label).toBeGreaterThan(block.x);
      expect(place.box.x + place.box.width, label).toBeLessThan(block.x + block.width);
    }
  });

  it('T-3965 · BUG-52: the text of the field lies on the drawn label, on the side it is drawn at', () => {
    const [theme] = themes;
    if (theme === undefined) throw new Error('no theme');
    const texts = buildScene(layout, theme).elements.filter((e) => e.kind === 'text');
    for (const [label, , align] of labels) {
      const place = fieldPlace(layout, { kind: 'branchLabel', branch: label });
      const drawn = texts.find(
        (e) => e.runs[0]?.text === { y: 'yes', n: 'no', a1: 'one', a2: 'two', o: 'default' }[label],
      );
      if (place === null || drawn === undefined) throw new Error(`no label ${label}`);
      expect(place.align, label).toBe(align);
      const inset = 4;
      const edge = align === 'left' ? place.box.x + inset : place.box.x + place.box.width - inset;
      expect(edge, label).toBeCloseTo(drawn.x);
      expect(drawn.y, label).toBeGreaterThan(place.box.y);
      expect(drawn.y, label).toBeLessThan(bottom(place.box));
    }
  });

  it('T-3966 · BUG-53: the field of a title header starts under the word that says its kind', () => {
    const content = contentOf([proc('b1')]);
    const [diagram] = content.diagrams;
    if (diagram === undefined) throw new Error('no diagram');
    const headed = testEngine({
      ...content,
      diagrams: [{ ...diagram, head: { kind: 'method', text: 'm(a)' } }],
    }).session.state.layout;
    const place = fieldPlace(headed, { kind: 'head', diagram: 'd1' });
    const node = headed.nodes.find((n) => n.kind === 'diagramHead');
    if (place === null || node === undefined) throw new Error('no header');
    // The label's baseline is 4 above the end of its row.
    expect(place.box.y).toBeGreaterThan(node.box.y + geometry['size.title-tag'] - 4);
    expect(bottom(place.box)).toBeLessThan(boxOf(headed, 'b1').y);
  });
});
