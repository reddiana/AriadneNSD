// Layout of a document arranged by hand (ADR-0066, UX DG1): places, no place, pushing overlaps.
import { describe, expect, it } from 'vitest';

import { geometry } from './geometry';
import type { Diagram, Doc } from '../model/types';
import { docOf, process } from '../render/testing';
import { layout, resolveDiagramOverlaps } from './layout';

const gap = geometry['space.diagram'];
const paper = geometry['space.paper'];

/** A document of diagrams that have these places (`null` for none), each with one block. */
function docWith(
  places: ReadonlyArray<{ x: number; y: number } | null>,
  texts: ReadonlyArray<string> = [],
): Doc {
  const base = docOf(process('b0', 'x'));
  const diagrams: Diagram[] = places.map((place, i) => ({
    id: `d${String(i + 1)}`,
    head: { kind: i % 2 === 0 ? 'event' : 'method', text: `n${String(i + 1)}` },
    ...(place === null ? {} : { position: place }),
    body: {
      blocks: [{ id: `b${String(i + 1)}`, kind: 'process', text: texts[i] ?? 'x' }],
      folds: [],
    },
  }));
  return { ...base, content: { ...base.content, diagrams } };
}

function boxOf(doc: Doc, id: string): { x: number; y: number; width: number; height: number } {
  const found = layout(doc).diagrams.find((d) => d.id === id);
  if (found === undefined) {
    throw new Error(`no diagram ${id}`);
  }
  return found.box;
}

describe('resolveDiagramOverlaps', () => {
  const item = (id: string, x: number, y: number) => ({ id, x, y, width: 100, height: 60 });

  it('T-3154 · ADR-0066: items that are far apart stay; the gap counts as part of the box', () => {
    const far = resolveDiagramOverlaps([item('a', 0, 0), item('b', 100 + gap, 0)]);
    expect(far.get('b')).toEqual({ x: 100 + gap, y: 0 });
    const near = resolveDiagramOverlaps([item('a', 0, 0), item('b', 100 + gap - 1, 0)]);
    expect(near.get('b')).not.toEqual({ x: 100 + gap - 1, y: 0 });
  });

  it('T-3155 · ADR-0066: an overlapping item goes the shorter way, right or down, a tie down', () => {
    // Close to the right edge of a: right is shorter.
    const right = resolveDiagramOverlaps([item('a', 0, 0), item('b', 90, 0)]);
    expect(right.get('b')).toEqual({ x: 100 + gap, y: 0 });
    // Close to the bottom edge of a: down is shorter.
    const down = resolveDiagramOverlaps([item('a', 0, 0), item('b', 0, 50)]);
    expect(down.get('b')).toEqual({ x: 0, y: 60 + gap });
    // The same distance both ways: down.
    const tie = resolveDiagramOverlaps([
      { id: 'a', x: 0, y: 0, width: 100, height: 100 },
      { id: 'b', x: 50, y: 50, width: 100, height: 100 },
    ]);
    expect(tie.get('b')).toEqual({ x: 50, y: 100 + gap });
  });

  it('T-3156 · ADR-0066: the first item keeps its place and pushes the others; it is deterministic', () => {
    const items = [item('a', 0, 0), item('b', 10, 10)];
    const bFirst = resolveDiagramOverlaps(items, 'b');
    expect(bFirst.get('b')).toEqual({ x: 10, y: 10 });
    expect(bFirst.get('a')).not.toEqual({ x: 0, y: 0 });
    expect(resolveDiagramOverlaps(items, 'b')).toEqual(bFirst);
    // Without a first item the upper one (then the left one) is placed first.
    expect(resolveDiagramOverlaps(items).get('a')).toEqual({ x: 0, y: 0 });
  });

  it('T-3157: pushing past one item can run into another, and goes on until none overlaps', () => {
    const result = resolveDiagramOverlaps([
      item('a', 0, 0),
      item('b', 100 + gap, 0),
      item('c', 50, 0),
    ]);
    const at = [...result.entries()];
    expect(at).toHaveLength(3);
    for (const [i, [, p]] of at.entries()) {
      for (const [, q] of at.slice(i + 1)) {
        const apart =
          q.x >= p.x + 100 + gap ||
          p.x >= q.x + 100 + gap ||
          q.y >= p.y + 60 + gap ||
          p.y >= q.y + 60 + gap;
        expect(apart).toBe(true);
      }
    }
  });
});

describe('layout of a document arranged by hand', () => {
  it('T-3158 · ADR-0066: each diagram is at its place inside the paper margin', () => {
    const doc = docWith([
      { x: 0, y: 0 },
      { x: 400, y: 300 },
    ]);
    const a = boxOf(doc, 'd1');
    const b = boxOf(doc, 'd2');
    expect(a).toMatchObject({ x: paper, y: paper });
    expect(b).toMatchObject({ x: paper + 400, y: paper + 300 });
    const result = layout(doc);
    expect(result.width).toBe(b.x + b.width + paper);
    expect(result.height).toBe(b.y + b.height + paper);
  });

  it('T-3159 · ADR-0066: a diagram without a place goes directly below the one before it', () => {
    const doc = docWith([{ x: 120, y: 40 }, null]);
    const a = boxOf(doc, 'd1');
    const b = boxOf(doc, 'd2');
    expect(b.x).toBe(a.x);
    expect(b.y).toBe(a.y + a.height + gap);
    // The first diagram without a predecessor is at 0, 0 (the leftmost and topmost sit on the margin).
    const first = docWith([null, { x: 500, y: 500 }]);
    expect(boxOf(first, 'd1')).toMatchObject({ x: paper, y: paper });
  });

  it('T-3160 · ADR-0066: a diagram that grows pushes its neighbour, and shrinking brings it back', () => {
    const places = [
      { x: 0, y: 0 },
      { x: 0, y: 200 },
    ];
    const small = docWith(places, ['x', 'x']);
    const smallB = boxOf(small, 'd2');
    expect(smallB.y).toBe(paper + 200);
    const tall = docWith(places, ['a\nb\nc\nd\ne\nf\ng\nh\ni\nj', 'x']);
    expect(boxOf(tall, 'd2').y).toBeGreaterThan(smallB.y);
    expect(boxOf(docWith(places, ['x', 'x']), 'd2')).toEqual(smallB);
  });

  it('T-3161 · ADR-0066: the same document gives the same picture', () => {
    const doc = docWith([{ x: 0, y: 0 }, { x: 5, y: 5 }, null], ['x', 'y', 'z']);
    expect(layout(doc)).toEqual(layout(doc));
  });

  it('T-3162 · ADR-0066: a document without any place is arranged as before', () => {
    const doc = docWith([null, null]);
    const [a, b] = layout(doc).diagrams;
    // An Event on the left and a Method on the right (02-layout 1.7), not stacked.
    expect(a?.box.x).toBe(paper);
    expect(b?.box.x).toBeGreaterThan(paper);
    expect(b?.box.y).toBe(paper);
  });
});
