import { describe, expect, it } from 'vitest';

import { forToWhile } from './migrations';
import { parseModel } from './parse-model';

const process = (id: string, text = ''): unknown => ({ id, kind: 'process', text });

const seq = (...blocks: unknown[]): unknown => blocks;

/** A version 1 file with a For in every kind of place. */
const versionOne = (): Record<string, unknown> => ({
  format: 'ariadne-nsd',
  version: 1,
  settings: { textKind: 'plain', theme: 'default', headStyle: 'shape', locale: 'en' },
  diagrams: [
    {
      id: 'd1',
      body: seq(
        {
          id: 'b1',
          kind: 'for',
          text: 'for i = 1 to n',
          body: seq({
            id: 'b2',
            kind: 'if',
            text: 'c',
            yes: {
              id: 'r3',
              body: seq({ id: 'b4', kind: 'for', text: 'for j in js', body: seq(process('b5')) }),
            },
            no: { id: 'r6', body: seq(process('b7')) },
          }),
        },
        {
          id: 'b8',
          kind: 'case',
          text: 'k',
          arms: [
            {
              id: 'r9',
              label: '1',
              body: seq({ id: 'b10', kind: 'for', text: 'for x', body: seq(process('b11')) }),
            },
          ],
          otherwise: {
            id: 'r12',
            body: seq({ id: 'b13', kind: 'for', text: 'for y', body: seq(process('b14')) }),
          },
        },
        {
          id: 'b15',
          kind: 'parallel',
          text: 'p',
          branches: [
            {
              id: 'r16',
              body: seq({ id: 'b17', kind: 'for', text: 'for z', body: seq(process('b18')) }),
            },
            { id: 'r19', body: seq(process('b20')) },
          ],
        },
      ),
    },
  ],
  view: { folded: [], opened: [], bands: true, resultSymbol: '←' },
});

describe('format migrations (ADR-0057)', () => {
  it('T-2549 · ADR-0057: version 1 to 2 turns every For into a While, at any nesting, keeping text and ids', () => {
    const result = parseModel(versionOne());
    expect(result).toMatchObject({ ok: true });
    if (!result.ok) {
      return;
    }
    expect(JSON.stringify(result.value.doc.content)).not.toContain('"for"');
    // Every block, wherever it sits in the parsed tree, as id:kind:text.
    const kinds: string[] = [];
    const walk = (node: unknown): void => {
      if (Array.isArray(node)) {
        node.forEach(walk);
      } else if (typeof node === 'object' && node !== null) {
        const { id, kind, text } = node as Record<string, unknown>;
        if (typeof id === 'string' && /^b\d+$/.test(id) && typeof kind === 'string') {
          kinds.push(`${id}:${kind}:${typeof text === 'string' ? text : ''}`);
        }
        Object.values(node).forEach(walk);
      }
    };
    walk(result.value.doc.content);
    expect(kinds).toEqual(
      expect.arrayContaining([
        'b1:while:for i = 1 to n',
        'b4:while:for j in js',
        'b10:while:for x',
        'b13:while:for y',
        'b17:while:for z',
      ]),
    );
  });

  it('T-2550 · ADR-0057: forToWhile changes only the kind of For blocks and leaves its input alone', () => {
    const input = versionOne();
    const before = JSON.stringify(input);
    const output = JSON.stringify(forToWhile(input));
    expect(JSON.stringify(input)).toBe(before);
    expect(output).toBe(before.replaceAll('"kind":"for"', '"kind":"while"'));
    expect(forToWhile('for')).toBe('for');
    expect(
      forToWhile([
        { kind: 'for', body: [] },
        { kind: 'process', text: 'for' },
      ]),
    ).toEqual([
      { kind: 'while', body: [] },
      { kind: 'process', text: 'for' },
    ]);
  });

  it('T-2551 · ADR-0057: a version 2 file with a "for" block is refused', () => {
    const file = { ...versionOne(), version: 2 };
    expect(parseModel(file)).toMatchObject({ ok: false, reason: 'damaged' });
  });
});
