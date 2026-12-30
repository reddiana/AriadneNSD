import { describe, expect, it } from 'vitest';

import { makeMethod } from '../commands/call';
import { copy, paste, pasteDiagram } from '../commands/clipboard';
import { editHead } from '../commands/diagram';
import {
  blockOf,
  call,
  contentWith,
  diagram,
  diagramIds,
  diagramOf,
  event,
  expectRefused,
  inLanguage,
  method,
  proc,
  runOk,
} from '../commands/test-support';
import { headKey, nameClashes } from './head-names';
import type { TextKind } from './types';

const withOverloads: ReadonlyArray<TextKind> = ['plain', 'java', 'cpp'];
const nameOnly: ReadonlyArray<TextKind> = ['c', 'javascript', 'python', 'bash'];

const named = (name: string) => ({ kind: 'named', name }) as const;

/** An Event and two Methods called `sort`, one receiving `a` and one `a, lo, hi`. */
const sorts = contentWith(
  diagram('d1', event('Main'), [proc('b1')]),
  diagram('d2', method('sort(a)'), [proc('b2')]),
  diagram('d3', method('sort(a, lo, hi)'), [proc('b3')]),
);

describe('the name of a header depends on the language of the document (ADR-0068)', () => {
  it('T-3975 · R-BLK-11: a Method may take the name of another that receives something else, in the languages with overloads', () => {
    const args = { diagram: 'd3', text: 'sort(b)' };
    for (const language of withOverloads) {
      const result = runOk(editHead, inLanguage(sorts, language), args);
      expect(diagramOf(result.content, 'd3').head).toEqual(method('sort(b)'));
      expectRefused(
        editHead,
        inLanguage(sorts, language),
        { diagram: 'd3', text: 'sort( a )' },
        'duplicateHeadName',
      );
    }
    for (const language of nameOnly) {
      expectRefused(editHead, inLanguage(sorts, language), args, 'duplicateHeadName');
    }
  });

  it('T-3976 · R-BLK-11: spaces that separate no words do not count, and empty parentheses are none', () => {
    const key = (text: string) => headKey(method(text), 'java');
    expect(key('put(Map<K, V> m,  int  n)')).toBe(key('put( Map<K,V> m, int n )'));
    expect(key('put(int n)')).not.toBe(key('put(intn)'));
    expect(key('reset()')).toBe(key('reset'));
    expect(key('Sort(a)')).not.toBe(key('sort(a)'));
  });

  it('T-3977 · BUG-20 · R-BLK-11: the headers whose names clash follow the language, and all of them count', () => {
    expect(nameClashes(sorts)).toEqual([]);
    expect(nameClashes(inLanguage(sorts, 'python'))).toEqual([
      { name: 'sort', diagrams: ['d2', 'd3'] },
    ]);
    const twice = contentWith(
      ...sorts.diagrams,
      diagram('d4', method('sort(a,lo,hi)'), [proc('b4')]),
      diagram('d5', event('Main'), [proc('b5')]),
      diagram('d6', null, [proc('b6')]),
    );
    expect(nameClashes(twice)).toEqual([
      { name: 'Main', diagrams: ['d1', 'd5'] },
      { name: 'sort(a, lo, hi)', diagrams: ['d3', 'd4'] },
    ]);
  });
});

describe('finding the Method a call means (ADR-0068)', () => {
  const calling = (name: string, args = '') =>
    contentWith(
      diagram('d1', event('Main'), [call('b1', named(name), args)]),
      ...sorts.diagrams.slice(1),
    );

  it('T-3978 · R-EDIT-26: "Make the Method" links the one that receives as many things, or makes a new one', () => {
    for (const [args, target] of [
      ['x', 'd2'],
      ['xs, 0, max(m, n)', 'd3'],
      ['"a, b"', 'd2'],
    ] as const) {
      const result = runOk(makeMethod, calling('sort', args), { block: 'b1' });
      expect(diagramIds(result.content)).toEqual(['d1', 'd2', 'd3']);
      expect(blockOf(result.content, 'b1')).toEqual(call('b1', target, args));
    }
    const made = runOk(makeMethod, calling('sort', 'x, y'), { block: 'b1' });
    expect(diagramOf(made.content, 'd4').head).toEqual(method('sort(x, y)'));
    // By the name alone it is the first of them.
    const inPython = runOk(makeMethod, inLanguage(calling('sort', 'x, y'), 'python'), {
      block: 'b1',
    });
    expect(blockOf(inPython.content, 'b1')).toEqual(call('b1', 'd2', 'x, y'));
  });

  it('T-3979 · R-EDIT-26: other calls of the name follow only when they pass as many things', () => {
    const content = contentWith(
      diagram('d1', event('Main'), [
        call('b1', named('scan'), 'port'),
        call('b2', named('scan'), 'other'),
        call('b3', named('scan'), 'from, to'),
        call('b4', named('scan')),
      ]),
    );
    const result = runOk(makeMethod, content, { block: 'b1' });
    expect(result.touched).toEqual(['d2', 'b1', 'b2', 'b4']);
    expect(blockOf(result.content, 'b3')).toEqual(call('b3', named('scan'), 'from, to'));
    // A call that says nothing about its arguments means the only Method of the name.
    expect(blockOf(result.content, 'b4')).toEqual(call('b4', 'd2', 'port'));
  });

  it('T-3980 · UX CB11: a pasted call goes to the Method that receives the same, or to the only one of its name', () => {
    const source = contentWith(diagram('d1', event('Main'), [call('b1', 'd9', 'x')]));
    const copied = copy(source, { target: { kind: 'blocks', first: 'b1', last: 'b1' } });
    if (!copied.ok) {
      throw new Error('copy failed');
    }
    const pastedTo = (content: typeof sorts, header: string) => {
      const result = runOk(paste, content, {
        to: 'b1',
        side: 'after',
        clip: copied.clip,
        names: new Map([['d9', header]]),
      });
      const block = blockOf(result.content, result.touched[0] ?? '');
      return block.kind === 'call' ? block.target : null;
    };
    expect(pastedTo(sorts, 'sort(a,lo,hi)')).toEqual({ kind: 'local', diagram: 'd3' });
    expect(pastedTo(sorts, 'sort(b, c)')).toEqual(named('sort'));
    const one = contentWith(...sorts.diagrams.slice(0, 2));
    expect(pastedTo(one, 'sort(b, c)')).toEqual({ kind: 'local', diagram: 'd2' });
  });

  it('T-3981 · UX HC1: a pasted diagram keeps its name where its language has overloads', () => {
    const copied = diagram('d7', method('sort(x, y)'), [proc('b7')]);
    const header = (textKind: TextKind) => {
      const result = runOk(pasteDiagram, inLanguage(sorts, textKind), {
        diagram: copied,
        after: 'd3',
      });
      return diagramOf(result.content, result.touched[0] ?? '').head;
    };
    expect(header('java')).toEqual(method('sort(x, y)'));
    expect(header('c')).toEqual(method('sort 2(x, y)'));
  });
});
