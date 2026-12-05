// The Try block in Structorizer `.nsd` files (R-EXP-05, R-BLK-16).
import { describe, expect, it } from 'vitest';

import { createContent } from '../commands/new-document';
import { checkInvariants } from '../model/invariants';
import type { Block, Content, Seq, Try } from '../model/types';
import { readNsd } from './nsd-read';
import { writeNsd } from './nsd-write';

const q = (text: string): string => (text === '' ? '' : `&#34;${text}&#34;`);
const ins = (text: string): string =>
  `<instruction text="${q(text)}" comment="" color="ffffff" rotated="0" disabled="0"></instruction>`;
const queue = (tag: string, inner = ''): string => `<${tag}>${inner}</${tag}>`;
const tryEl = (label: string, inner: string): string =>
  `<try text="${q(label)}" comment="" color="ffffff" disabled="0">${inner}</try>`;
const file = (children: string): string =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<root xmlns:nsd="https://structorizer.fisch.lu" version="3.32-35" text="${q('demo')}" comment="" color="ffffff" type="program" style="nice"><children>${children}</children></root>`;

function read(xml: string): Content {
  const result = readNsd(xml);
  if (!result.ok) {
    throw new Error(result.reason);
  }
  expect(checkInvariants(result.content)).toEqual([]);
  return result.content;
}

const firstBlock = (content: Content): Block | undefined => content.diagrams[0]?.body.blocks[0];

const seq = (...blocks: Block[]): Seq => ({ blocks, folds: [] });
const process = (id: string, text: string): Block => ({ id, kind: 'process', text });
const contentWith = (block: Block): Content => ({
  ...createContent(),
  diagrams: [{ id: 'd1', head: null, body: seq(block) }],
});
const multi: Try = {
  id: 'b1',
  kind: 'try',
  body: seq(process('b2', 'a')),
  catches: [
    { id: 'r1', label: 'IOException e', body: seq(process('b3', 'b')) },
    { id: 'r2', label: 'Exception e', body: seq(process('b4', 'c')) },
    { id: 'r3', label: '', body: seq(process('b5', 'd')) },
  ],
  finally: { id: 'r4', body: seq(process('b6', 'f')) },
};

describe('Try in .nsd', () => {
  it('T-2775 · R-EXP-05 · R-BLK-16: reads a try with a finally as one catch', () => {
    const xml = file(
      tryEl(
        'e',
        queue('qTry', ins('a')) + queue('qCatch', ins('b')) + queue('qFinally', ins('close(f)')),
      ),
    );
    const block = firstBlock(read(xml));
    expect(block).toMatchObject({
      kind: 'try',
      catches: [{ label: 'e', body: { blocks: [{ text: 'b' }] } }],
      finally: { body: { blocks: [{ text: 'close(f)' }] } },
    });
    expect(block?.kind === 'try' ? block.body.blocks : []).toMatchObject([{ text: 'a' }]);
  });

  it('T-2776 · R-EXP-05 · R-BLK-16: an empty finally is none, an empty text an empty label', () => {
    const xml = file(
      tryEl('', queue('qTry', ins('a')) + queue('qCatch', ins('b')) + queue('qFinally')),
    );
    expect(firstBlock(read(xml))).toMatchObject({ kind: 'try', finally: null });
    expect(firstBlock(read(xml))).toMatchObject({ catches: [{ label: '' }] });
  });

  it('T-2777 · R-EXP-05: the catch text joins its lines with a space and turns <- into ←', () => {
    const xml = file(
      tryEl('', queue('qTry', ins('a')) + queue('qCatch', ins('b'))).replace(
        'text=""',
        `text="${q('Exception e').replace('&#34;', '&#34;x &#60;- y&#34;,&#34;')}"`,
      ),
    );
    const block = firstBlock(read(xml));
    expect(block?.kind === 'try' ? block.catches[0]?.label : '').toBe('x ← y Exception e');
  });

  it('T-2778 · R-EXP-05 · R-BLK-16: a try with one catch is written as one try with three subqueues', () => {
    const one: Try = { ...multi, catches: multi.catches.slice(0, 1) };
    const { text, nestedTries } = writeNsd(contentWith({ ...one, finally: null }), 'd1', {
      documentName: 'n',
    });
    expect(nestedTries).toBe(0);
    expect(text.match(/<try /g)).toHaveLength(1);
    expect(text).toContain('<qTry>');
    expect(text).toContain('<qCatch>');
    expect(text).toContain('<qFinally color="ffffff">');
    expect(text).toContain('text="&#34;IOException e&#34;"');
  });

  it('T-2779 · R-EXP-05 · R-BLK-16: a try with three catches is written as three nested trys and counted', () => {
    const { text, nestedTries } = writeNsd(contentWith(multi), 'd1', { documentName: 'n' });
    expect(nestedTries).toBe(2);
    expect(text.match(/<try /g)).toHaveLength(3);
    // The finally text is only on the outermost.
    expect(text.match(/<qFinally>/g)).toHaveLength(1);
    expect(text.match(/<qFinally color="ffffff">/g)).toHaveLength(2);
  });

  it('T-2780 · R-EXP-05 · R-BLK-16: reading what was written gives nested trys with the same blocks', () => {
    const { text } = writeNsd(contentWith(multi), 'd1', { documentName: 'n' });
    const outer = firstBlock(read(text));
    expect(outer).toMatchObject({
      kind: 'try',
      catches: [{ label: '', body: { blocks: [{ text: 'd' }] } }],
      finally: { body: { blocks: [{ text: 'f' }] } },
    });
    const middle = outer?.kind === 'try' ? outer.body.blocks[0] : undefined;
    expect(middle).toMatchObject({
      kind: 'try',
      catches: [{ label: 'Exception e', body: { blocks: [{ text: 'c' }] } }],
      finally: null,
    });
    const inner = middle?.kind === 'try' ? middle.body.blocks[0] : undefined;
    expect(inner).toMatchObject({
      kind: 'try',
      body: { blocks: [{ text: 'a' }] },
      catches: [{ label: 'IOException e', body: { blocks: [{ text: 'b' }] } }],
      finally: null,
    });
  });

  it('T-2781 · R-EXP-05: writeNsd counts the nested trys of every block, including inside bodies', () => {
    const inside: Block = {
      id: 'b20',
      kind: 'while',
      text: 'x',
      body: seq({ ...multi, id: 'b21' }),
    };
    expect(writeNsd(contentWith(inside), 'd1', { documentName: 'n' }).nestedTries).toBe(2);
  });
});
