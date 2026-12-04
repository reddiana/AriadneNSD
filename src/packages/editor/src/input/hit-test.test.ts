import type { Box } from '@ariadne-nsd/core';
import { layout } from '@ariadne-nsd/core';
import { describe, expect, it } from 'vitest';

import {
  arm,
  branch,
  caseBlock,
  contentOf,
  docOf,
  empty,
  ifBlock,
  proc,
  whileBlock,
} from '../engine-test-support';
import { indexDoc } from '../model/doc-index';
import { containerTreeOf } from '../model/container-tree';
import { shownIndexOf } from '../model/shown-index';
import { selectBlock, selectRange } from '../state/selection';
import { findDrop, zoneOf } from './drop';
import { insertDrop, placeAt, putDrop } from './drop-test-support';
import { fieldBox, selectionBox } from '../dom/overlay';
import { hitTest, selectionOfHit } from './hit-test';

const content = contentOf([
  proc('p1', 'first'),
  ifBlock('b1', branch('r1', [proc('p2')]), branch('r2', [empty('e1')])),
  whileBlock('w1', [proc('p3')]),
  caseBlock('k1', [arm('r3', '1', [proc('p4')])], null),
]);
const index = indexDoc(content);
const result = layout(docOf(content));

const boxOf = (id: string): Box => {
  const box = result.boxes.get(id);
  if (box === undefined) {
    throw new Error(`no box ${id}`);
  }
  return box;
};
const middle = (box: Box) => ({ x: box.x + box.width / 2, y: box.y + box.height / 2 });

describe('hit testing (03-editor 3.1)', () => {
  it('T-0230 · R-EDIT-01: a click in a process block hits that block', () => {
    expect(hitTest(result, index, middle(boxOf('p1')))).toMatchObject({
      kind: 'block',
      block: 'p1',
    });
    expect(hitTest(result, index, middle(boxOf('p2')))).toMatchObject({
      kind: 'block',
      block: 'p2',
    });
  });

  it('T-0231 · R-EDIT-12: a branch label row beats the header around it', () => {
    const region = result.regions.find((r) => r.kind === 'branchLabel' && r.branchId === 'r1');
    expect(region).toBeDefined();
    if (region !== undefined) {
      expect(hitTest(result, index, middle(region.box))).toMatchObject({
        kind: 'branchLabel',
        branch: 'r1',
      });
    }
  });

  it('T-0232: 03-editor 3.1: the strip of a loop, which has no click region, hits the loop', () => {
    const box = boxOf('w1');
    const point = { x: box.x + 3, y: box.y + box.height - 3 };
    expect(hitTest(result, index, point)).toMatchObject({ kind: 'block', block: 'w1' });
  });

  it('T-0233 · UX CD1: the empty default cell of a Case is hit', () => {
    const cell = result.regions.find((r) => r.kind === 'missingDefault');
    expect(cell).toBeDefined();
    if (cell !== undefined) {
      expect(hitTest(result, index, middle(cell.box))).toMatchObject({
        kind: 'missingDefault',
        block: 'k1',
      });
    }
  });

  it('T-0234: 03-editor 3.1: outside the diagrams nothing is hit', () => {
    expect(hitTest(result, index, { x: 1, y: 1 })).toBeNull();
  });
});

describe('drop place (03-editor 3.2)', () => {
  it('T-0235 · R-EDIT-09: the 8 px bands are between blocks, the rest is on the block', () => {
    const box = { x: 0, y: 0, width: 100, height: 40 };
    expect(zoneOf(box, { x: 50, y: 7 })).toBe('before');
    expect(zoneOf(box, { x: 50, y: 33 })).toBe('after');
    expect(zoneOf(box, { x: 50, y: 20 })).toBe('on');
    const small = { x: 0, y: 0, width: 100, height: 20 };
    expect(zoneOf(small, { x: 50, y: 9 })).toBe('before');
    expect(zoneOf(small, { x: 50, y: 11 })).toBe('after');
  });

  it('T-0236 · R-EDIT-09: a new control block dropped on a block wraps it; a process goes after', () => {
    const p1 = boxOf('p1');
    const on = { x: middle(p1).x, y: p1.y + p1.height / 2 };
    expect(p1.height).toBeGreaterThanOrEqual(24);
    const asIf = findDrop(
      result,
      index,
      on,
      { kind: 'new', blockKind: 'if' },
      null,
      containerTreeOf(docOf(content)),
    );
    expect(asIf?.action).toEqual({
      kind: 'wrap',
      target: { kind: 'blocks', first: 'p1', last: 'p1' },
      blockKind: 'if',
    });
    expect(asIf?.wraps).toBe('if');
    const asProcess = findDrop(
      result,
      index,
      on,
      { kind: 'new', blockKind: 'process' },
      null,
      containerTreeOf(docOf(content)),
    );
    expect(asProcess?.action).toMatchObject({
      kind: 'put',
      source: { kind: 'new', blockKind: 'process' },
      spot: { kind: 'place', place: { to: 'p1' } },
    });
  });

  it('T-0237 · R-EDIT-09: on one of the selected blocks the whole selection is wrapped', () => {
    const selection = selectRange(index, 'p1', 'b1');
    const p1 = boxOf('p1');
    const drop = findDrop(
      result,
      index,
      middle(p1),
      { kind: 'new', blockKind: 'while' },
      selection,
      containerTreeOf(docOf(content)),
    );
    expect(drop?.action).toEqual({
      kind: 'wrap',
      target: { kind: 'blocks', first: 'p1', last: 'b1' },
      blockKind: 'while',
    });
  });

  it('T-0238 · R-EDIT-09: dragged blocks go between blocks, even into a control block', () => {
    const source = {
      kind: 'blocks' as const,
      target: { kind: 'blocks' as const, first: 'p1', last: 'p1' },
      blocks: ['p1'],
    };
    const p3 = boxOf('p3');
    const drop = findDrop(
      result,
      index,
      { x: middle(p3).x, y: p3.y + 2 },
      source,
      selectBlock(index, 'p1'),
      containerTreeOf(docOf(content)),
    );
    expect(drop?.action).toEqual(putDrop(source, placeAt('p3', 'before')));
    expect(drop?.mark).toMatchObject({ kind: 'line', y: p3.y });
  });

  it('T-0239 · R-EDIT-09: an empty block takes a drop whole; nothing drops into the dragged blocks', () => {
    const drop = findDrop(
      result,
      index,
      middle(boxOf('e1')),
      { kind: 'new', blockKind: 'while' },
      null,
      containerTreeOf(docOf(content)),
    );
    expect(drop?.action).toEqual(insertDrop('while', placeAt('e1', 'after')));
    expect(drop?.mark.kind).toBe('outline');
    const source = {
      kind: 'blocks' as const,
      target: { kind: 'blocks' as const, first: 'b1', last: 'b1' },
      blocks: ['b1'],
    };
    expect(
      findDrop(result, index, middle(boxOf('p2')), source, null, containerTreeOf(docOf(content))),
    ).toBeNull();
  });

  it('T-0240 · UX CD1: a drop on the empty default cell makes the default branch', () => {
    const cell = result.regions.find((r) => r.kind === 'missingDefault');
    const point = cell === undefined ? { x: -1, y: -1 } : middle(cell.box);
    const drop = findDrop(
      result,
      index,
      point,
      { kind: 'new', blockKind: 'process' },
      null,
      containerTreeOf(docOf(content)),
    );
    expect(drop?.action).toMatchObject({
      kind: 'put',
      spot: { kind: 'defaultCell', block: 'k1' },
    });
  });
});

describe('diagram headers (R-BLK-10, R-BLK-11)', () => {
  const headed: typeof content = {
    ...content,
    diagrams: content.diagrams.map((d) => ({ ...d, head: { kind: 'method', text: 'f(a)' } })),
  };
  const headedIndex = indexDoc(headed);
  const headedLayout = layout(docOf(headed));
  const head = headedLayout.diagrams[0]?.head ?? { x: -1, y: -1, width: 0, height: 0 };

  it('T-0241 · R-BLK-10: a click on the header hits the header and selects it', () => {
    const hit = hitTest(headedLayout, headedIndex, middle(head));
    expect(hit).toMatchObject({ kind: 'diagramHead', diagram: 'd1' });
    expect(
      hit === null
        ? null
        : selectionOfHit(shownIndexOf(containerTreeOf(docOf(headed))), headedIndex, hit),
    ).toEqual({
      kind: 'head',
      diagram: 'd1',
    });
  });

  it('T-0242: visual design 7.1: the selected header is outlined whole; nothing drops on it', () => {
    // Like a title, the outline stands 4px outside so it does not cover the letters.
    expect(selectionBox(headedLayout, headedIndex, { kind: 'head', diagram: 'd1' })).toEqual({
      x: head.x - 4,
      y: head.y - 4,
      width: head.width + 8,
      height: head.height + 4,
    });
    const drop = findDrop(
      headedLayout,
      headedIndex,
      middle(head),
      { kind: 'new', blockKind: 'process' },
      null,
      containerTreeOf(docOf(headed)),
    );
    expect(drop).toBeNull();
  });

  it('T-0243: 03-editor 3.4: the header name field lies inside the header', () => {
    const box = fieldBox(headedLayout, { kind: 'head', diagram: 'd1' });
    expect(box).not.toBeNull();
    expect(box?.y).toBeGreaterThan(head.y);
    expect((box?.y ?? 0) + (box?.height ?? 0)).toBeLessThanOrEqual(head.y + head.height + 7);
  });
});
