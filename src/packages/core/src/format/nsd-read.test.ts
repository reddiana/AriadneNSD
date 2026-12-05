import { describe, expect, it } from 'vitest';

import { checkInvariants } from '../model/invariants';
import type { Block, Content } from '../model/types';
import type { NsdLosses } from './nsd-read';
import { readNsd } from './nsd-read';

/** Attribute text for a list of lines, as the file holds it. */
const q = (...lines: string[]): string =>
  lines
    .map((line) => `&#34;${line.replaceAll('"', '&#34;&#34;')}&#34;`)
    .join(',')
    .replaceAll('<', '&#60;');

const el = (tag: string, text: string, inner = '', extra = ''): string =>
  `<${tag} text="${text}" comment="" color="ffffff"${extra} disabled="0">${inner}</${tag}>`;
const ins = (...lines: string[]): string => el('instruction', q(...lines), '', ' rotated="0"');
const queue = (tag: string, inner = ''): string => `<${tag}>${inner}</${tag}>`;

const file = (children: string, rootText = q('demo'), rootAttrs = 'type="program"'): string =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<root xmlns:nsd="https://structorizer.fisch.lu" version="3.32-35" text="${rootText}" comment="" color="ffffff" ${rootAttrs} style="nice"><children>${children}</children></root>`;

function read(xml: string): { content: Content; losses: NsdLosses } {
  const result = readNsd(xml);
  if (!result.ok) {
    throw new Error(`not read: ${result.reason}`);
  }
  expect(checkInvariants(result.content)).toEqual([]);
  return result;
}

const body = (xml: string): ReadonlyArray<Block> =>
  read(xml).content.diagrams[0]?.body.blocks ?? [];

describe('reading a Structorizer .nsd file', () => {
  it('T-2653 · R-EXP-05: a root becomes one diagram with a Method head', () => {
    const sub = read(file(ins('a'), q('hilbert(size: int; level: int)'), 'type="sub"'));
    expect(sub.content.diagrams).toHaveLength(1);
    expect(sub.content.diagrams[0]?.id).toBe('d1');
    expect(sub.content.diagrams[0]?.head).toEqual({
      kind: 'method',
      text: 'hilbert(size: int; level: int)',
    });
    const multi = read(file(ins('a'), q('first', 'second')));
    expect(multi.content.diagrams[0]?.head?.text).toBe('first second');
    const none = read(file(ins('a'), ''));
    expect(none.content.diagrams[0]?.head).toBeNull();
  });

  it('T-2654 · R-EXP-05: reads instruction, jump and a multi-line text', () => {
    const blocks = body(file(ins('x <- 1', 'y <- 2') + el('jump', q('return x'))));
    expect(blocks).toEqual([
      { id: 'b1', kind: 'process', text: 'x ← 1\ny ← 2' },
      { id: 'b2', kind: 'exit', text: 'return x' },
    ]);
  });

  it('T-2655 · R-EXP-05: an alternative becomes an If, qTrue yes and qFalse no', () => {
    const [block] = body(
      file(el('alternative', q('a < b'), queue('qTrue', ins('t')) + queue('qFalse', ins('f')))),
    );
    expect(block?.kind).toBe('if');
    if (block?.kind === 'if') {
      expect(block.text).toBe('a < b');
      expect(block.yes.label).toBeUndefined();
      expect(block.yes.body.blocks[0]).toMatchObject({ text: 't' });
      expect(block.no.body.blocks[0]).toMatchObject({ text: 'f' });
    }
  });

  it('T-2656 · R-EXP-05: loops: while, for, repeat and forever', () => {
    const blocks = body(
      file(
        el('while', q('i < 3'), queue('qWhile', ins('a'))) +
          el('for', q('for i <- 1 to n'), queue('qFor', ins('b')), ' style="COUNTER"') +
          el('repeat', q('i = 0'), queue('qRepeat', ins('c'))) +
          `<forever comment="" color="ffffff" disabled="0">${queue('qForever', ins('d'))}</forever>`,
      ),
    );
    expect(blocks.map((block) => block.kind)).toEqual(['while', 'while', 'doWhile', 'endless']);
    expect(blocks.map((block) => ('text' in block ? block.text : null))).toEqual([
      'i < 3',
      'for i ← 1 to n',
      'i = 0',
      null,
    ]);
  });

  it('T-2657 · R-EXP-05: a parallel block has one branch per qPara', () => {
    const [block] = body(
      file(el('parallel', q('2'), queue('qPara', ins('a')) + queue('qPara', ins('b')))),
    );
    expect(block?.kind).toBe('parallel');
    if (block?.kind === 'parallel') {
      expect(block.text).toBe('2');
      expect(block.branches).toHaveLength(2);
    }
  });

  it('T-2658 · R-EXP-05: a case with a default: labels, arms and the otherwise branch', () => {
    const [block] = body(
      file(
        el(
          'case',
          q('k', '1', '"two"', 'default'),
          queue('qCase', ins('one')) + queue('qCase', ins('two')) + queue('qCase', ins('other')),
        ),
      ),
    );
    expect(block?.kind).toBe('case');
    if (block?.kind === 'case') {
      expect(block.text).toBe('k');
      expect(block.arms.map((arm) => arm.label)).toEqual(['1', '"two"']);
      expect(block.otherwise?.body.blocks[0]).toMatchObject({ text: 'other' });
      expect(block.otherwise?.label).toBeUndefined();
    }
  });

  it('T-2659 · R-EXP-05: a case whose last line is % has no default, the placeholder is dropped', () => {
    const [block] = body(
      file(
        el(
          'case',
          q('k', 'a', 'b', '%'),
          queue('qCase', ins('A')) + queue('qCase', ins('B')) + '<qCase color="ffffff"></qCase>',
        ),
      ),
    );
    if (block?.kind !== 'case') {
      throw new Error('not a case');
    }
    expect(block.arms.map((arm) => arm.label)).toEqual(['a', 'b']);
    expect(block.otherwise).toBeNull();
  });

  it('T-2660 · R-EXP-05: a case with only a selector still has a branch', () => {
    const [block] = body(file(el('case', q('k'), '')));
    if (block?.kind !== 'case') {
      throw new Error('not a case');
    }
    expect(block.arms).toEqual([]);
    expect(block.otherwise).not.toBeNull();
  });

  it('T-2661 · R-EXP-05: a call with name(args) and an optional result becomes a Call block', () => {
    const blocks = body(
      file(
        el('call', q('r <- add(a, b)'), '', ' ismethoddecl="0"') +
          el('call', q('print(x)')) +
          el('call', q('a[i] := f(g(1))')) +
          el('call', q('no parentheses')) +
          el('call', q('f(x)', 'g(y)')),
      ),
    );
    expect(blocks[0]).toMatchObject({
      kind: 'call',
      target: { kind: 'named', name: 'add' },
      result: 'r',
      args: 'a, b',
    });
    expect(blocks[1]).toMatchObject({ kind: 'call', result: '', args: 'x' });
    expect(blocks[2]).toMatchObject({ kind: 'call', result: 'a[i]', args: 'g(1)' });
    expect(blocks[3]).toMatchObject({ kind: 'process', text: 'no parentheses' });
    expect(blocks[4]).toMatchObject({ kind: 'process', text: 'f(x)\ng(y)' });
  });

  it('T-2662 · R-EXP-05: an empty subqueue is one empty process block', () => {
    const [block] = body(
      file(
        el('alternative', q('c'), queue('qTrue', ins('t')) + '<qFalse color="ffffff"></qFalse>'),
      ),
    );
    if (block?.kind !== 'if') {
      throw new Error('not an if');
    }
    expect(block.no.body.blocks).toEqual([{ id: 'b3', kind: 'process', text: '' }]);
    expect(body(file(''))).toEqual([{ id: 'b1', kind: 'process', text: '' }]);
  });

  it('T-2663 · R-EXP-05: counts what the model cannot keep', () => {
    const xml = file(
      '<instruction text="" comment="&#34;note&#34;" color="ff8080" rotated="0" disabled="1"></instruction>' +
        '<instruction text="" comment="" color="FFFFFF" disabled="0"></instruction>' +
        '<instruction text="" comment="&#34;&#34;" color="" disabled="0"></instruction>' +
        el(
          'alternative',
          q('c'),
          '<qTrue color="00ff00"></qTrue><qFalse color="00ff00"></qFalse>',
        ) +
        '<try text="e" comment="" color="ffffff" disabled="0"><qTry></qTry></try>' +
        '<mystery><instruction text="x"></instruction></mystery>',
    ).replace('comment="" color="ffffff" type', 'comment="&#34;doc&#34;" color="0000ff" type');
    const { content, losses } = read(xml);
    expect(losses).toEqual({
      comments: 2,
      colors: 2,
      disabled: 1,
      unknownElements: 1,
    });
    expect(content.diagrams[0]?.body.blocks).toHaveLength(5);
  });

  it('T-2664 · R-EXP-05: tolerates missing attributes, unknown attributes and an old namespace', () => {
    const { content } = read(
      '<root xmlns:nsd="http://structorizer.fisch.lu/" shiny="yes"><children><instruction text="a"/><instruction/></children></root>',
    );
    expect(content.diagrams[0]?.head).toBeNull();
    expect(content.diagrams[0]?.body.blocks).toMatchObject([{ text: 'a' }, { text: '' }]);
    expect(read('<root/>').content.diagrams[0]?.body.blocks).toHaveLength(1);
  });

  it('T-2665 · R-EXP-05: turns <- into ← in texts, labels, head and call parts', () => {
    const { content } = read(
      file(
        ins('a <- 1') +
          el('case', q('k <- 2', 'x <- y', '%'), queue('qCase', ins('a')) + queue('qCase')) +
          el('call', q('r <- f(a <- 1)')),
        q('main <- 1'),
      ),
    );
    const [first, second, third] = content.diagrams[0]?.body.blocks ?? [];
    expect(content.diagrams[0]?.head?.text).toBe('main ← 1');
    expect(first).toMatchObject({ text: 'a ← 1' });
    expect(second).toMatchObject({ text: 'k ← 2', arms: [{ label: 'x ← y' }] });
    expect(third).toMatchObject({ result: 'r', args: 'a ← 1' });
  });

  it('T-2666 · R-EXP-05: ids are deterministic and the settings come from the parameter', () => {
    const xml = file(
      el('alternative', q('c'), queue('qTrue', ins('t')) + queue('qFalse', ins('f'))),
    );
    const a = readNsd(xml, { locale: 'ko', headStyle: 'shape' });
    const b = readNsd(xml, { locale: 'ko', headStyle: 'shape' });
    expect(a).toEqual(b);
    expect(a.ok).toBe(true);
    if (a.ok) {
      expect(a.content.settings).toMatchObject({
        locale: 'ko',
        headStyle: 'shape',
        theme: 'default',
      });
      expect(JSON.stringify(a.content)).toContain('"id":"r2"');
    }
  });

  it('T-2667 · R-EXP-05: a root that is not <root> is not an .nsd, broken XML is damaged', () => {
    expect(readNsd('<svg xmlns="http://www.w3.org/2000/svg"></svg>')).toEqual({
      ok: false,
      reason: 'notNsd',
    });
    expect(readNsd('<root><children></root>')).toEqual({ ok: false, reason: 'damaged' });
    expect(readNsd('')).toEqual({ ok: false, reason: 'damaged' });
    expect(readNsd('not xml at all')).toEqual({ ok: false, reason: 'damaged' });
  });
});
