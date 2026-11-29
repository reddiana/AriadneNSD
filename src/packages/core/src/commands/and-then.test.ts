// Two commands as one (ADR-0056).
import { describe, expect, it } from 'vitest';

import { andThen } from './common';
import { contentOf, proc } from './test-support';
import type { OkResult, Result } from './types';

describe('andThen', () => {
  const content = contentOf([proc('b1')]);
  const made = (touched: ReadonlyArray<string>): OkResult => ({ ok: true, content, touched });
  const refused: Result = { ok: false, reason: { code: 'notFound' } };

  it('T-2407 · ADR-0056: runs the second command on what the first made; a refusal of either is the result, and the caller picks whose touched ids it carries', () => {
    let ran = 0;
    const next = (first: OkResult): Result => {
      ran += 1;
      return { ok: true, content: first.content, touched: ['second'] };
    };

    expect(andThen(made(['first']), next)).toMatchObject({ ok: true, touched: ['second'] });
    expect(andThen(made(['first']), next, 'first')).toMatchObject({ ok: true, touched: ['first'] });
    expect(andThen(refused, next)).toBe(refused);
    expect(ran).toBe(2);
    expect(andThen(made(['first']), () => refused, 'first')).toBe(refused);
  });
});
