// The set width of a diagram (ADR-0065, UX LT3): the command, the invariant and copying.
import { describe, expect, it } from 'vitest';

import { checkInvariants } from '../model/invariants';
import { pasteDiagram } from './clipboard';
import { setDiagramWidth } from './diagram';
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

describe('setDiagramWidth', () => {
  const content = contentWith(diagram('d1', event('Main'), [proc('b1', 'x')]));

  it('T-3097 · UX LT3: sets a width, and null returns to the automatic width by leaving the key out', () => {
    const set = runOk(setDiagramWidth, content, { diagram: 'd1', width: 240 });
    expect(diagramOf(set.content, 'd1').width).toBe(240);
    expect(set.touched).toEqual(['d1']);
    const reset = runOk(setDiagramWidth, set.content, { diagram: 'd1', width: null });
    expect('width' in diagramOf(reset.content, 'd1')).toBe(false);
    expect(reset.content).toEqual(content);
  });

  it('T-3098 · UX LT3: the same width leaves the content as it is', () => {
    const set = runOk(setDiagramWidth, content, { diagram: 'd1', width: 240 });
    expect(runOk(setDiagramWidth, set.content, { diagram: 'd1', width: 240 }).content).toBe(
      set.content,
    );
    expect(runOk(setDiagramWidth, content, { diagram: 'd1', width: null }).content).toBe(content);
  });

  it('T-3099: a width that is not a positive integer, or a diagram that is not there, is refused', () => {
    for (const width of [0, -10, 12.5, Number.NaN, Number.POSITIVE_INFINITY]) {
      expectRefused(setDiagramWidth, content, { diagram: 'd1', width }, 'unsupported');
    }
    expectRefused(setDiagramWidth, content, { diagram: 'd9', width: 100 }, 'notFound');
  });

  it('T-3100: 01-model 3: invariant 8 holds a set width to a positive integer', () => {
    const bad = contentWith({ ...diagram('d1', event('Main'), [proc('b1')]), width: 0 });
    expect(checkInvariants(bad).map((v) => v.invariant)).toEqual([8]);
    const good = contentWith({ ...diagram('d1', event('Main'), [proc('b1')]), width: 300 });
    expect(checkInvariants(good)).toEqual([]);
  });

  it('T-3101 · UX HC1: a pasted diagram keeps the width of the copy', () => {
    const copied = { ...diagram('d2', method('sort(a)'), [proc('b2')]), width: 320 };
    const result = runOk(pasteDiagram, contentWith(copied), { diagram: copied, after: null });
    expect(diagramOf(result.content, result.touched[0] ?? '').width).toBe(320);
  });
});
