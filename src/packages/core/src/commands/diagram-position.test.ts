// The place of a diagram (ADR-0066, UX DG1): the commands, the invariant and copying.
import { describe, expect, it } from 'vitest';

import { checkInvariants } from '../model/invariants';
import { pasteDiagram } from './clipboard';
import { clearDiagramPositions, setDiagramPositions, setDiagramWidth } from './diagram';
import {
  contentWith,
  diagram,
  diagramOf,
  event,
  expectRefused,
  method,
  proc,
  runOk,
} from './test-support';

const content = contentWith(
  diagram('d1', event('Main'), [proc('b1', 'x')]),
  diagram('d2', method('sort(a)'), [proc('b2', 'y')]),
);

describe('setDiagramPositions', () => {
  it('T-3143 · UX DG1: sets places, rounds them, and moves all so the smallest x and y are 0', () => {
    const set = runOk(setDiagramPositions, content, {
      positions: new Map([
        ['d1', { x: 100.4, y: 50 }],
        ['d2', { x: 300, y: 80.6 }],
      ]),
    });
    expect(diagramOf(set.content, 'd1').position).toEqual({ x: 0, y: 0 });
    expect(diagramOf(set.content, 'd2').position).toEqual({ x: 200, y: 31 });
    expect(set.touched).toEqual(['d1', 'd2']);
    // Moving one far left shifts the other positioned diagram too.
    const moved = runOk(setDiagramPositions, set.content, {
      positions: new Map([['d2', { x: -50, y: 31 }]]),
    });
    expect(diagramOf(moved.content, 'd1').position).toEqual({ x: 50, y: 0 });
    expect(diagramOf(moved.content, 'd2').position).toEqual({ x: 0, y: 31 });
  });

  it('T-3144 · UX DG1: the same places leave the content as it is', () => {
    const set = runOk(setDiagramPositions, content, {
      positions: new Map([
        ['d1', { x: 0, y: 0 }],
        ['d2', { x: 10, y: 20 }],
      ]),
    });
    const again = runOk(setDiagramPositions, set.content, {
      positions: new Map([['d2', { x: 10, y: 20 }]]),
    });
    expect(again.content).toBe(set.content);
  });

  it('T-3145: a diagram that is not there, or a place that is not a number, is refused', () => {
    expectRefused(
      setDiagramPositions,
      content,
      { positions: new Map([['d9', { x: 1, y: 1 }]]) },
      'notFound',
    );
    expectRefused(
      setDiagramPositions,
      content,
      { positions: new Map([['d1', { x: Number.NaN, y: 1 }]]) },
      'unsupported',
    );
  });

  it('T-3146 · 01-model 3: invariant 9 holds a place to two non-negative integers', () => {
    for (const position of [
      { x: -1, y: 0 },
      { x: 0, y: 1.5 },
    ]) {
      const bad = contentWith({ ...diagram('d1', event('Main'), [proc('b1')]), position });
      expect(checkInvariants(bad).map((v) => v.invariant)).toEqual([9]);
    }
    const good = contentWith({
      ...diagram('d1', event('Main'), [proc('b1')]),
      position: { x: 0, y: 7 },
    });
    expect(checkInvariants(good)).toEqual([]);
  });
});

describe('clearDiagramPositions', () => {
  it('T-3147 · UX DG1: takes every place away, and is refused when there is none', () => {
    const set = runOk(setDiagramPositions, content, {
      positions: new Map([['d1', { x: 5, y: 5 }]]),
    });
    const cleared = runOk(clearDiagramPositions, set.content, undefined);
    expect(cleared.content).toEqual(content);
    expectRefused(clearDiagramPositions, content, undefined, 'unsupported');
  });

  it('T-3148: setting a width back to automatic keeps the place', () => {
    const set = runOk(setDiagramPositions, content, {
      positions: new Map([['d1', { x: 5, y: 5 }]]),
    });
    const wide = runOk(setDiagramWidth, set.content, { diagram: 'd1', width: 300 });
    const auto = runOk(setDiagramWidth, wide.content, { diagram: 'd1', width: null });
    expect(auto.content).toEqual(set.content);
  });
});

describe('pasting a diagram', () => {
  it('T-3149 · UX HC1: a pasted diagram does not take the place of the copy', () => {
    const copied = { ...diagram('d3', method('copy(a)'), [proc('b3')]), position: { x: 9, y: 9 } };
    const result = runOk(pasteDiagram, contentWith(copied), { diagram: copied, after: null });
    expect(diagramOf(result.content, result.touched[0] ?? '').position).toBeUndefined();
  });
});
