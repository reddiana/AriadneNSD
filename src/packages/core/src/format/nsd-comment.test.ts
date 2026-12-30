// Comments in Structorizer `.nsd` files (R-EXP-05, R-BLK-17, ADR-0069).
import { describe, expect, it } from 'vitest';

import { createContent } from '../commands/new-document';
import type { Block, Content, Diagram, Seq } from '../model/types';
import { readNsd } from './nsd-read';
import { writeNsd } from './nsd-write';

const element = (tag: string, text: string, comment: string, inner = ''): string =>
  `<${tag} text="${text}" comment="${comment}" color="ffffff" rotated="0" disabled="0">${inner}</${tag}>`;
const root = (children: string, comment = ''): string =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<root xmlns:nsd="https://structorizer.fisch.lu" version="3.32-35" text="demo" comment="${comment}" color="ffffff" type="program" style="nice"><children>${children}</children></root>`;

function read(xml: string): Diagram {
  const result = readNsd(xml);
  if (!result.ok) {
    throw new Error(result.reason);
  }
  const diagram = result.content.diagrams[0];
  if (diagram === undefined) {
    throw new Error('no diagram');
  }
  return diagram;
}

const seq = (...blocks: Block[]): Seq => ({ blocks, folds: [] });
const process = (id: string, text = id, comment?: string): Block =>
  comment === undefined ? { id, kind: 'process', text } : { id, kind: 'process', comment, text };
const contentWith = (body: Seq, comment?: string): Content => ({
  ...createContent(),
  diagrams: [
    {
      id: 'd1',
      head: { kind: 'event', text: 'demo' },
      ...(comment === undefined ? {} : { comment }),
      body,
    },
  ],
});
const write = (content: Content): string => writeNsd(content, 'd1', { documentName: 'demo' }).text;

describe('comments in .nsd', () => {
  it('T-4025 · R-EXP-05 · R-BLK-17: reads a comment as the text is read: one line, several lines, commas and quotes', () => {
    const cases: ReadonlyArray<readonly [string, string | undefined]> = [
      ['&#34;adds one&#34;', 'adds one'],
      ['plain', 'plain'],
      ['&#34;first&#34;,&#34;second&#34;', 'first\nsecond'],
      ['&#34;a, b&#34;,&#34;&#34;,&#34;say &#34;&#34;hi&#34;&#34;&#34;', 'a, b\n\nsay "hi"'],
      // The assignment sign is the text's; a comment is kept as written.
      ['&#34;x &lt;- 1&#34;', 'x <- 1'],
      // Only blank lines are no comment.
      ['', undefined],
      ['&#34;&#34;', undefined],
      ['&#34;  &#34;,&#34;&#34;', undefined],
    ];
    for (const [attribute, comment] of cases) {
      const [block] = read(root(element('instruction', '&#34;x &lt;- 1&#34;', attribute))).body
        .blocks;
      expect(block, attribute).toMatchObject({ kind: 'process', text: 'x ← 1' });
      expect(block?.comment, attribute).toBe(comment);
      expect('comment' in (block ?? {}), attribute).toBe(comment !== undefined);
    }
  });

  it('T-4026 · R-EXP-05 · R-BLK-17: a comment of every kind of block comes back from the file it is written to', () => {
    const comment = 'one, "two"\n\n  x <- 3 ← 4 & <b>';
    const branch = (id: string, block: string) => ({ id, body: seq(process(block)) });
    const blocks: ReadonlyArray<Block> = [
      { id: 'b1', kind: 'process', comment, text: 'a' },
      { id: 'b1', kind: 'if', comment, text: 'a', yes: branch('r1', 'b2'), no: branch('r2', 'b3') },
      {
        id: 'b1',
        kind: 'case',
        comment,
        text: 'k',
        arms: [{ id: 'r1', label: '1', body: seq(process('b2')) }],
        otherwise: branch('r2', 'b3'),
      },
      { id: 'b1', kind: 'while', comment, text: 'a', body: seq(process('b2')) },
      { id: 'b1', kind: 'while', comment, text: 'for i ← 0 to 9', body: seq(process('b2')) },
      { id: 'b1', kind: 'doWhile', comment, text: 'a', body: seq(process('b2')) },
      { id: 'b1', kind: 'endless', comment, body: seq(process('b2')) },
      { id: 'b1', kind: 'exit', comment, text: 'return x' },
      {
        id: 'b1',
        kind: 'parallel',
        comment,
        text: '',
        branches: [branch('r1', 'b2'), branch('r2', 'b3')],
      },
      {
        id: 'b1',
        kind: 'try',
        comment,
        body: seq(process('b2')),
        catches: [{ id: 'r1', label: 'e', body: seq(process('b3')) }],
        finally: null,
      },
      {
        id: 'b1',
        kind: 'call',
        comment,
        target: { kind: 'named', name: 'f' },
        args: 'x',
        result: 'y',
        siteFolds: [],
      },
    ];
    for (const block of blocks) {
      const xml = write(contentWith(seq(block)));
      const [back] = read(xml).body.blocks;
      expect(back?.kind, xml).toBe(block.kind);
      expect(back?.comment, xml).toBe(comment);
      // Its inner blocks have none.
      expect(xml.match(/comment="[^"]/g), xml).toHaveLength(1);
    }
  });

  it('T-4027 · R-EXP-05 · R-BLK-17: the comment of the root is the comment of the diagram, both ways', () => {
    const diagram = read(
      root(element('instruction', 'a', ''), '&#34;what it does&#34;,&#34;and why&#34;'),
    );
    expect(diagram.comment).toBe('what it does\nand why');
    expect(diagram.body.blocks[0]?.comment).toBeUndefined();
    const content = contentWith(seq(process('b1')), 'what it does\nand why');
    expect(read(write(content)).comment).toBe('what it does\nand why');
    expect('comment' in read(write(contentWith(seq(process('b1')))))).toBe(false);
  });

  it('T-4028 · R-EXP-05 · R-BLK-16: a Try with several catches is nested, and its comment is on the outermost', () => {
    const xml = write(
      contentWith(
        seq({
          id: 'b1',
          kind: 'try',
          comment: 'opens the file',
          body: seq(process('b2')),
          catches: [
            { id: 'r1', label: 'a', body: seq(process('b3')) },
            { id: 'r2', label: 'b', body: seq(process('b4')) },
            { id: 'r3', label: 'c', body: seq(process('b5')) },
          ],
          finally: null,
        }),
      ),
    );
    const comments = [...xml.matchAll(/<try [^>]*comment="([^"]*)"/g)].map((match) => match[1]);
    expect(comments).toHaveLength(3);
    expect(comments[0]).toContain('opens the file');
    expect(comments.slice(1)).toEqual(['', '']);
    expect(read(xml).body.blocks[0]?.comment).toBe('opens the file');
  });

  it('T-4029 · R-EXP-05 · R-BLK-17: an element that becomes another kind of block, or has no text, keeps its comment', () => {
    const blocks = read(
      root(
        element('call', '&#34;sort the &lt;- list&#34;', 'both at once') +
          element('instruction', '', 'nothing yet'),
      ),
    ).body.blocks;
    expect(blocks).toMatchObject([
      { kind: 'process', text: 'sort the ← list', comment: 'both at once' },
      { kind: 'process', text: '', comment: 'nothing yet' },
    ]);
  });
});
