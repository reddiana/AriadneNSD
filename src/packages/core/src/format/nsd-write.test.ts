import { describe, expect, it } from 'vitest';

import { createContent } from '../commands/new-document';
import { checkInvariants } from '../model/invariants';
import type { Block, Content, Diagram, Seq } from '../model/types';
import { readNsd } from './nsd-read';
import { writeNsd } from './nsd-write';

const seq = (...blocks: Block[]): Seq => ({ blocks, folds: [] });
const process = (id: string, text: string): Block => ({ id, kind: 'process', text });
const withDiagrams = (...diagrams: Diagram[]): Content => ({
  ...createContent(),
  diagrams,
});

const small = withDiagrams({
  id: 'd1',
  head: { kind: 'method', text: 'f(x)' },
  body: seq(process('b1', 'a ← "q" & 1'), {
    id: 'b2',
    kind: 'if',
    text: 'a > 0',
    yes: { id: 'r1', body: seq(process('b3', 'b')) },
    no: { id: 'r2', body: seq(process('b4', '')) },
  }),
});

describe('writing a Structorizer .nsd file', () => {
  it('T-2668 · R-EXP-05: writes a small document the way Structorizer lays it out', () => {
    expect(writeNsd(small, 'd1', { documentName: 'small.ns.svg' }).text).toBe(
      [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<root xmlns:nsd="https://structorizer.fisch.lu" version="3.32-35" text="&#34;f(x)&#34;" comment="" color="ffffff" type="sub" style="nice">',
        '\t<children>',
        '\t\t<instruction text="&#34;a &#60;- &#34;&#34;q&#34;&#34; &amp; 1&#34;" comment="" color="ffffff" rotated="0" disabled="0"></instruction>',
        '\t\t<alternative text="&#34;a &#62; 0&#34;" comment="" color="ffffff" disabled="0">',
        '\t\t\t<qTrue>',
        '\t\t\t\t<instruction text="&#34;b&#34;" comment="" color="ffffff" rotated="0" disabled="0"></instruction>',
        '\t\t\t</qTrue>',
        '\t\t\t<qFalse color="ffffff">',
        '\t\t\t</qFalse>',
        '\t\t</alternative>',
        '\t</children>',
        '</root>',
        '',
      ].join('\n'),
    );
  });

  it('T-2669 · R-EXP-05: the root type follows the head, a missing head uses the document name', () => {
    const body = seq(process('b1', 'x'));
    const typeOf = (diagram: Diagram, name = 'doc.nsd'): string => {
      const text = writeNsd(withDiagrams(diagram), 'd1', { documentName: name }).text;
      return /<root [^>]*>/.exec(text)?.[0] ?? '';
    };
    expect(typeOf({ id: 'd1', head: { kind: 'method', text: 'run' }, body })).toContain(
      'type="program"',
    );
    expect(typeOf({ id: 'd1', head: { kind: 'method', text: 'run(a)' }, body })).toContain(
      'type="sub"',
    );
    expect(typeOf({ id: 'd1', head: { kind: 'event', text: 'click(x)' }, body })).toContain(
      'type="program"',
    );
    const headless = typeOf({ id: 'd1', head: null, body }, 'my chart.ns.svg');
    expect(headless).toContain('text="&#34;my chart&#34;"');
    expect(headless).toContain('type="program"');
  });

  it("T-2670 · R-EXP-05: writes loops, exit, parallel and Case in Structorizer's elements", () => {
    const leafBody = (id: string): Seq => seq(process(id, 'x'));
    const content = withDiagrams({
      id: 'd1',
      head: null,
      body: seq(
        { id: 'b1', kind: 'while', text: 'for i ← 1 to n', body: leafBody('b2') },
        { id: 'b3', kind: 'while', text: 'x < 3', body: leafBody('b4') },
        { id: 'b5', kind: 'doWhile', text: 'x = 0', body: leafBody('b6') },
        { id: 'b7', kind: 'endless', body: leafBody('b8') },
        { id: 'b9', kind: 'exit', text: 'return' },
        {
          id: 'b10',
          kind: 'parallel',
          text: '2',
          branches: [
            { id: 'r1', body: leafBody('b11') },
            { id: 'r2', body: leafBody('b12') },
          ],
        },
        {
          id: 'b13',
          kind: 'case',
          text: 'k',
          arms: [{ id: 'r3', label: '1', body: leafBody('b14') }],
          otherwise: { id: 'r4', body: leafBody('b15') },
        },
        {
          id: 'b16',
          kind: 'case',
          text: 'k',
          arms: [{ id: 'r5', label: 'a', body: leafBody('b17') }],
          otherwise: null,
        },
      ),
    });
    const text = writeNsd(content, 'd1', { documentName: 'n' }).text;
    expect(text).toContain(
      '<for text="&#34;for i &#60;- 1 to n&#34;" comment="" style="FREETEXT" color="ffffff" disabled="0">',
    );
    expect(text).toContain('<qFor>');
    expect(text).toContain(
      '<while text="&#34;x &#60; 3&#34;" comment="" color="ffffff" disabled="0">',
    );
    expect(text).toContain('<repeat text="&#34;x = 0&#34;"');
    expect(text).toContain('<forever comment="" color="ffffff" disabled="0">');
    expect(text).toContain('<qForever>');
    expect(text).toContain(
      '<jump text="&#34;return&#34;" comment="" color="ffffff" disabled="0"></jump>',
    );
    expect(text.match(/<qPara>/g)).toHaveLength(2);
    expect(text).toContain('text="&#34;k&#34;,&#34;1&#34;,&#34;default&#34;"');
    expect(text).toContain('text="&#34;k&#34;,&#34;a&#34;,&#34;%&#34;"');
    expect(text).toContain('<qCase color="ffffff">\n\t\t\t</qCase>');
  });

  it('T-2671 · R-EXP-05: a call is written as result <- name(args), a local one by its head name', () => {
    const content = withDiagrams(
      {
        id: 'd1',
        head: null,
        body: seq(
          {
            id: 'b1',
            kind: 'call',
            target: { kind: 'local', diagram: 'd2' },
            args: 'a, b',
            result: 'r',
            siteFolds: [],
          },
          {
            id: 'b2',
            kind: 'call',
            target: { kind: 'named', name: 'print' },
            args: 'x',
            result: '',
            siteFolds: [],
          },
        ),
      },
      { id: 'd2', head: { kind: 'method', text: 'add(a, b)' }, body: seq(process('b3', 'x')) },
    );
    const text = writeNsd(content, 'd1', { documentName: 'n' }).text;
    expect(text).toContain(
      '<call text="&#34;r &#60;- add(a, b)&#34;" comment="" color="ffffff" disabled="0" ismethoddecl="0"></call>',
    );
    expect(text).toContain('<call text="&#34;print(x)&#34;"');
    expect(text).not.toContain('add(a, b)</');
  });

  it('T-2672 · R-EXP-05: writes only the diagram asked for, and throws for one that is missing', () => {
    const content = withDiagrams(
      { id: 'd1', head: { kind: 'method', text: 'one' }, body: seq(process('b1', 'first')) },
      { id: 'd2', head: { kind: 'method', text: 'two' }, body: seq(process('b2', 'second')) },
    );
    const text = writeNsd(content, 'd2', { documentName: 'n' }).text;
    expect(text).toContain('second');
    expect(text).not.toContain('first');
    expect(() => writeNsd(content, 'd9', { documentName: 'n' })).toThrow();
  });

  it('T-2673 · R-EXP-05: is deterministic and an empty text is written as no lines', () => {
    const content = withDiagrams({
      id: 'd1',
      head: null,
      body: seq(process('b1', ''), process('b2', 'two\nlines')),
    });
    const text = writeNsd(content, 'd1', { documentName: 'n' }).text;
    expect(writeNsd(content, 'd1', { documentName: 'n' }).text).toBe(text);
    expect(text).toContain('<instruction text="" comment=""');
    expect(text).toContain('text="&#34;two&#34;,&#34;lines&#34;"');
  });
});

/** The structure of a block or sequence without ids, to compare a document with its copy. */
function bare(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(bare);
  }
  if (typeof value === 'object' && value !== null) {
    return Object.fromEntries(
      Object.entries(value)
        .filter(([key]) => key !== 'id')
        .map(([key, inner]) => [key, bare(inner)]),
    );
  }
  return value;
}

describe('writing then reading a .nsd file', () => {
  it('T-2674 · R-EXP-05: every supported block kind comes back with the same structure', () => {
    const body = (id: string, text = 'x'): Seq => seq(process(id, text));
    const original = withDiagrams({
      id: 'd1',
      head: { kind: 'method', text: 'main(a ← 1)' },
      body: seq(
        process('b1', 'a ← 1\nb ← "two" & <3>'),
        {
          id: 'b2',
          kind: 'if',
          text: 'a < b',
          yes: { id: 'r1', body: body('b3', 'yes') },
          no: { id: 'r2', body: seq(process('b4', 'no'), process('b5', '')) },
        },
        {
          id: 'b6',
          kind: 'case',
          text: 'k',
          arms: [
            { id: 'r3', label: '1', body: body('b7') },
            { id: 'r4', label: "'a'..'z'", body: body('b8') },
          ],
          otherwise: { id: 'r5', body: body('b9') },
        },
        {
          id: 'b10',
          kind: 'case',
          text: 'k',
          arms: [{ id: 'r6', label: 'only', body: body('b11') }],
          otherwise: null,
        },
        { id: 'b12', kind: 'while', text: 'a < 3', body: body('b13') },
        { id: 'b14', kind: 'while', text: 'for i ← 1 to n', body: body('b15') },
        { id: 'b16', kind: 'doWhile', text: 'a = 0', body: body('b17') },
        { id: 'b18', kind: 'endless', body: body('b19') },
        { id: 'b20', kind: 'exit', text: 'return a' },
        {
          id: 'b21',
          kind: 'parallel',
          text: '2',
          branches: [
            { id: 'r7', body: body('b22') },
            { id: 'r8', body: body('b23') },
          ],
        },
        {
          id: 'b24',
          kind: 'call',
          target: { kind: 'named', name: 'add' },
          args: 'a, b',
          result: 'r',
          siteFolds: [],
        },
        {
          id: 'b25',
          kind: 'call',
          target: { kind: 'named', name: 'print' },
          args: '',
          result: '',
          siteFolds: [],
        },
      ),
    });
    const written = writeNsd(original, 'd1', { documentName: 'round' }).text;
    const read = readNsd(written, original.settings);
    expect(read.ok).toBe(true);
    if (read.ok) {
      expect(checkInvariants(read.content)).toEqual([]);
      expect(bare(read.content)).toEqual(bare(original));
      expect(read.losses).toEqual({
        comments: 0,
        colors: 0,
        disabled: 0,
        unknownElements: 0,
      });
      expect(writeNsd(read.content, 'd1', { documentName: 'round' }).text).toBe(written);
    }
  });
});
