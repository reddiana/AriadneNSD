// Layout of a diagram with a set width (ADR-0065, UX LT3): wrapping, sharing the width among
// branches, the smallest width.
import { describe, expect, it } from 'vitest';

import type { Block, Call, Doc } from '../model/types';
import {
  branch,
  caseBlock,
  arm,
  docOf,
  ifBlock,
  largeDoc,
  process,
  whileBlock,
} from '../render/testing';
import { measureText, wrapLine } from '../text/measure-text';
import { layout, smallestDiagramWidth, waterFill } from './layout';
import type { Box, LayoutNode, LayoutResult } from './types';

/** The document with its first diagram set to `width`. */
function withWidth(doc: Doc, width: number): Doc {
  const [first, ...rest] = doc.content.diagrams;
  if (first === undefined) {
    throw new Error('no diagram');
  }
  return { ...doc, content: { ...doc.content, diagrams: [{ ...first, width }, ...rest] } };
}

function boxOf(result: LayoutResult, id: string): Box {
  const box = result.boxes.get(id);
  if (box === undefined) {
    throw new Error(`no box for ${id}`);
  }
  return box;
}

function nodeOf<K extends LayoutNode['kind']>(
  result: LayoutResult,
  kind: K,
  id: string,
): Extract<LayoutNode, { kind: K }> {
  const node = result.nodes.find(
    (item): item is Extract<LayoutNode, { kind: K }> =>
      item.kind === kind && 'id' in item && item.id === id,
  );
  if (node === undefined) {
    throw new Error(`no ${kind} node ${id}`);
  }
  return node;
}

describe('text wrapping', () => {
  it('T-3106 · UX LT3: text wraps between words, and a continuation line starts two spaces in', () => {
    // 6.5px a Latin character: a 140px cap holds 21 of them.
    expect(measureText('aaaa bbbb cccc dddd eeee ffff', 13, 140).lines).toEqual([
      'aaaa bbbb cccc dddd',
      '  eeee ffff',
    ]);
  });

  it('T-3107 · UX LT3: a word wider than the cap breaks between characters', () => {
    expect(measureText('x'.repeat(30), 13, 140).lines).toEqual([
      'x'.repeat(21),
      `  ${'x'.repeat(9)}`,
    ]);
  });

  it('T-3108 · UX LT3: the user’s line breaks stay, a short line is not touched, no cap wraps nothing', () => {
    expect(measureText('a b\nc', 13, 140).lines).toEqual(['a b', 'c']);
    expect(measureText('x'.repeat(30)).lines).toEqual(['x'.repeat(30)]);
    // A cap below six characters counts as six (39px).
    expect(measureText('abcdefghij', 13, 1).lines).toEqual(['abcdef', '  ghij']);
  });

  it('T-3109: wrapped pieces point back into the line, spaces at a break dropped', () => {
    expect(wrapLine('ab cd', 26)).toEqual([
      { text: 'ab', start: 0, end: 2, isContinuation: false },
      { text: '  cd', start: 3, end: 5, isContinuation: true },
    ]);
  });
});

describe('layout of a diagram with a set width', () => {
  it('T-3110 · R-FMT-03: a set width as wide as the automatic one changes nothing', () => {
    const doc = largeDoc(120);
    const natural = layout(doc);
    const width = natural.diagrams[0]?.box.width ?? 0;
    const fixed = layout(withWidth(doc, width));
    expect(fixed.nodes).toEqual(natural.nodes);
    expect([...fixed.boxes]).toEqual([...natural.boxes]);
  });

  it('T-3111 · UX LT3: the diagram is exactly the set width and its text wraps inside it', () => {
    const result = layout(withWidth(docOf(process('b1', 'aaaa bbbb cccc dddd eeee ffff')), 160));
    expect(boxOf(result, 'd1').width).toBe(160);
    expect(boxOf(result, 'b1')).toMatchObject({ width: 160, height: 2 * 18 + 14 });
    expect(nodeOf(result, 'process', 'b1').text.lines).toEqual([
      'aaaa bbbb cccc dddd',
      '  eeee ffff',
    ]);
  });

  it('T-3112 · UX LT3: a set width wider than the text leaves room, as a fixed width (M116 F1)', () => {
    const result = layout(withWidth(docOf(process('b1', 'abc')), 400));
    expect(boxOf(result, 'd1').width).toBe(400);
    expect(boxOf(result, 'b1').width).toBe(400);
  });

  it('T-3113 · UX LT3: narrowing an If shrinks the wider branch first (M116 D1)', () => {
    const doc = docOf(
      ifBlock(
        'b1',
        'c',
        branch('r1', [process('b2', 'y'.repeat(40))]),
        branch('r2', [process('b3', 'n'.repeat(10))]),
      ),
    );
    // Natural: 280 + 85. At 300 the narrow branch keeps its 85px.
    const result = layout(withWidth(doc, 300));
    expect(boxOf(result, 'r2').width).toBe(85);
    expect(boxOf(result, 'r1').width).toBe(215);
    expect(nodeOf(result, 'process', 'b2').text.lines.length).toBe(2);
    expect(nodeOf(result, 'process', 'b3').text.lines).toEqual(['n'.repeat(10)]);
  });

  it('T-3114 · UX LT3: the width is shared widest first among the columns of a Case', () => {
    const doc = docOf(
      caseBlock(
        'b1',
        'k',
        [
          arm('r1', '1', [process('b2', 'a'.repeat(40))]),
          arm('r2', '2', [process('b3', 'b'.repeat(30))]),
        ],
        branch('r3', [process('b4', 'c')]),
      ),
    );
    const result = layout(withWidth(doc, 400));
    const widths = ['r1', 'r2', 'r3'].map((id) => boxOf(result, id).width);
    expect(widths.reduce((a, b) => a + b, 0)).toBe(400);
    // The two wide arms end up level; the narrow default keeps its natural width.
    expect(Math.abs((widths[0] ?? 0) - (widths[1] ?? 0))).toBeLessThanOrEqual(1);
    expect(widths[2]).toBe(layout(doc).boxes.get('r3')?.width);
  });

  it('T-3115: water-filling cuts the widest down to a level and hands out the px left one by one', () => {
    expect(waterFill(300, [280, 85], [59, 59])).toEqual([215, 85]);
    expect(waterFill(201, [150, 150, 10], [20, 20, 10])).toEqual([96, 95, 10]);
    expect(waterFill(100, [100, 100], [60, 20])).toEqual([60, 40]);
  });

  it('T-3116 · UX LT3: a set width below the smallest draws the diagram at its smallest width', () => {
    const doc = docOf(
      whileBlock('b1', 'i < n', [
        ifBlock('b2', 'x', branch('r1', [process('b3', 'long text here')]), branch('r2', [])),
      ]),
    );
    const smallest = smallestDiagramWidth(doc, 'd1') ?? 0;
    expect(smallest).toBeGreaterThanOrEqual(160);
    const result = layout(withWidth(doc, 1));
    expect(boxOf(result, 'd1').width).toBe(smallest);
    expect(smallestDiagramWidth(doc, 'd9')).toBeNull();
  });

  it('T-3117 · UX LT3: a call block wraps, keeping the bold name in its line', () => {
    const call: Call = {
      id: 'b1',
      kind: 'call',
      target: { kind: 'named', name: 'Compute' },
      args: 'alpha, beta, gamma, delta, epsilon',
      result: 'total',
      siteFolds: [],
    };
    const blocks: Block[] = [call];
    const result = layout(withWidth(docOf(...blocks), 160));
    const node = nodeOf(result, 'call', 'b1');
    expect(node.lines?.length).toBeGreaterThan(1);
    const joined = (node.lines ?? []).map((each) => each.before + each.name + each.after);
    // The name moves whole to the next line and stays the bold part.
    expect(joined[0]).toBe('total ←');
    expect(node.lines?.[1]?.name).toBe('Compute');
    expect(node.lines?.[1]?.before).toBe('  ');
    expect(joined.slice(1).every((each) => each.startsWith('  '))).toBe(true);
    expect(boxOf(result, 'b1').height).toBe((node.lines?.length ?? 0) * 18 + 14);
  });

  it('T-3118 · UX LT3: a branch label does not wrap but is cut with an ellipsis', () => {
    const doc = docOf(
      ifBlock(
        'b1',
        'c',
        branch('r1', [process('b2', 'y'.repeat(40))], 'a label far too long for a narrow column'),
        branch('r2', [process('b3', 'n')]),
      ),
    );
    const node = nodeOf(layout(withWidth(doc, 200)), 'if', 'b1');
    expect(node.yes.text.endsWith('…')).toBe(true);
    expect(nodeOf(layout(doc), 'if', 'b1').yes.text).toBe(
      'a label far too long for a narrow column',
    );
  });
});
