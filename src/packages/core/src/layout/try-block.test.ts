// Layout and drawing of the Try block (R-BLK-16).
import { describe, expect, it } from 'vitest';

import { renderDoc } from '../render/render-doc';
import { buildScene } from '../render/build-scene';
import { defaultTheme } from '../render/theme';
import { arm, branch, docOf, inLocale, process, tryBlock } from '../render/testing';
import { geometry } from './geometry';
import { layout } from './layout';
import type { LayoutNode, LayoutResult } from './types';
import { blockTextPlace } from './text-place';

const strip = geometry['size.loop-strip'];

const tryNode = (result: LayoutResult): Extract<LayoutNode, { kind: 'try' }> => {
  const node = result.nodes.find((item) => item.kind === 'try');
  if (node?.kind !== 'try') {
    throw new Error('no try node');
  }
  return node;
};

const sample = () =>
  docOf(
    tryBlock(
      'b1',
      [process('b2', 'a'), process('b3', 'b')],
      [arm('r1', 'IOException e', [process('b4', 'c')]), arm('r2', '', [process('b5', 'd')])],
      branch('r3', [process('b6', 'e')]),
    ),
  );

describe('Try layout', () => {
  it('T-2761 · R-BLK-16: the strip runs the whole height; bands and bodies alternate in order', () => {
    const result = layout(sample());
    const node = tryNode(result);
    expect(node.strip).toEqual({ ...node.box, width: strip });
    expect(node.bands.map((band) => band.keyword)).toEqual(['try', 'catch', 'catch', 'finally']);
    const rows = [
      node.bands[0],
      result.boxes.get('b2'),
      result.boxes.get('b3'),
      node.bands[1],
      result.boxes.get('b4'),
      node.bands[2],
      result.boxes.get('b5'),
      node.bands[3],
      result.boxes.get('b6'),
    ].map((item) => (item !== undefined && 'box' in item ? item.box : item));
    for (let at = 1; at < rows.length; at += 1) {
      const above = rows[at - 1];
      const here = rows[at];
      expect(here?.y).toBe((above?.y ?? 0) + (above?.height ?? 0));
    }
    const last = rows[rows.length - 1];
    expect((last?.y ?? 0) + (last?.height ?? 0)).toBe(node.box.y + node.box.height);
  });

  it('T-2762 · R-BLK-16: bands are full width and the bodies lie right of the strip', () => {
    const result = layout(sample());
    const node = tryNode(result);
    for (const band of node.bands) {
      expect(band.box.x).toBe(node.box.x);
      expect(band.box.width).toBe(node.box.width);
    }
    for (const id of ['b2', 'b4', 'b6']) {
      const box = result.boxes.get(id);
      expect(box?.x).toBe(node.box.x + strip);
      expect((box?.x ?? 0) + (box?.width ?? 0)).toBe(node.box.x + node.box.width);
    }
  });

  it('T-2763 · R-BLK-16: an empty label shows just catch, and the label box lies after the keyword', () => {
    const node = tryNode(layout(sample()));
    const [, first, second] = node.bands;
    expect(first?.label.lines).toEqual(['IOException e']);
    expect(second?.label.lines).toEqual(['']);
    const labelBox = first?.labelBox;
    expect(labelBox?.x).toBeGreaterThan(node.box.x + geometry['space.pad-x']);
    expect(labelBox?.y).toBe(first?.box.y);
    expect((labelBox?.x ?? 0) + (labelBox?.width ?? 0)).toBe(node.box.x + node.box.width);
    expect(blockTextPlace(node)).toBeNull();
  });

  it('T-2764 · R-BLK-16: the try band and the strip select the block, a catch band and the finally band their branch', () => {
    const result = layout(sample());
    const heads = result.regions.filter((region) => region.kind === 'head');
    expect(heads.map((region) => ('blockId' in region ? region.blockId : ''))).toEqual([
      'b1',
      'b1',
    ]);
    const labels = result.regions.filter((region) => region.kind === 'branchLabel');
    expect(labels.map((region) => ('branchId' in region ? region.branchId : ''))).toEqual([
      'r1',
      'r2',
      'r3',
    ]);
  });

  it('T-2765 · R-BLK-16: a Try without finally has no finally band', () => {
    const doc = docOf(tryBlock('b1', [process('b2')], [arm('r1', 'e', [process('b3')])]));
    expect(tryNode(layout(doc)).bands.map((band) => band.keyword)).toEqual(['try', 'catch']);
  });

  it('T-2766 · R-BLK-16: the try fill and the keywords are painted; no line between a band and the strip', () => {
    const result = layout(sample());
    const scene = buildScene(result, defaultTheme);
    const own = scene.elements.filter((item) => item.blockId === 'b1');
    const rects = own.filter((item) => item.kind === 'rect');
    expect(rects).toHaveLength(1);
    expect(rects[0]).toMatchObject({ fill: defaultTheme.colors['block.try'] });
    const words = own.flatMap((item) => (item.kind === 'text' ? item.runs : []));
    expect(words.filter((run) => run.weight === 600).map((run) => run.text)).toEqual([
      'try',
      'catch',
      'catch',
      'finally',
    ]);
    expect(words.filter((run) => run.weight === 400).map((run) => run.text)).toEqual([
      ' IOException e',
    ]);
  });

  it('T-2767 · R-BLK-16: the keywords stay English in every drawing language', () => {
    for (const locale of ['ko', 'de'] as const) {
      const svg = renderDoc(inLocale(sample(), locale)).svg.content;
      for (const word of ['>try<', '>catch<', '>finally<']) {
        expect(svg).toContain(word);
      }
    }
  });

  it('T-2768 · R-BLK-16: a folded catch body is one row and the band stays', () => {
    const doc = { ...sample(), view: { ...sample().view, folded: ['r1'] } };
    const result = layout(doc);
    expect(result.nodes.some((node) => node.kind === 'foldedSeq' && node.id === 'r1')).toBe(true);
    expect(tryNode(result).bands).toHaveLength(4);
  });
});

describe('Try painting order', () => {
  it('T-2897 · R-BLK-16: the try box is painted before its bodies, so the bodies show on top', () => {
    const doc = docOf(tryBlock('b1', [process('b2')], [arm('r1', '', [process('b3')])]));
    const scene = buildScene(layout(doc), defaultTheme);
    const at = (id: string) =>
      scene.elements.findIndex((item) => item.blockId === id && item.kind === 'rect');
    expect(at('b1')).toBeGreaterThanOrEqual(0);
    expect(at('b1')).toBeLessThan(at('b2'));
    expect(at('b1')).toBeLessThan(at('b3'));
  });
});
