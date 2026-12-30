// Layout and drawing of comments: a strip at the top of the block, inside its box
// (R-BLK-17, R-LAY-12, ADR-0069).
import { describe, expect, it } from 'vitest';

import { paginate, papers } from '../export/paginate';
import { blockKinds, childSeqs } from '../model/block-kinds';
import type { Block, Call, Diagram, Doc, Head, Settings } from '../model/types';
import { renderDoc } from '../render/render-doc';
import {
  arm,
  branch,
  caseBlock,
  docOf,
  doWhileBlock,
  endlessBlock,
  exitBlock,
  ifBlock,
  parallelBlock,
  process,
  seq,
  tryBlock,
  whileBlock,
} from '../render/testing';
import { fontSizes, measureLine } from '../text/measure-text';
import { textKinds } from '../text/syntax';
import { geometry } from './geometry';
import { layout } from './layout';
import type { Box, LayoutNode, LayoutResult, PlacedComment } from './types';

const note = 'why it is done, in more words than the block has';

const callOf = (id: string, target: Call['target'] = { kind: 'named', name: 'f' }): Call => ({
  id,
  kind: 'call',
  target,
  args: 'x',
  result: '',
  siteFolds: [],
});

/** One block of each kind, `b1`, with inner blocks that have no comment. */
const samples: ReadonlyArray<Block> = [
  process('b1', 'x'),
  ifBlock('b1', 'x', branch('r1', [process('b2', 'a')]), branch('r2', [process('b3')])),
  caseBlock('b1', 'x', [arm('r1', '1', [process('b2', 'a')])], branch('r2', [process('b3')])),
  whileBlock('b1', 'x', [process('b2', 'a')]),
  doWhileBlock('b1', 'x', [process('b2', 'a')]),
  endlessBlock('b1', [process('b2', 'a')]),
  exitBlock('b1', 'x'),
  parallelBlock('b1', 'x', [branch('r1', [process('b2', 'a')]), branch('r2', [process('b3')])]),
  tryBlock('b1', [process('b2', 'a')], [arm('r1', 'e', [process('b3')])]),
  callOf('b1'),
];

const noted = <T extends Block | Diagram>(of: T, comment = note): T => ({ ...of, comment });

/** The document with comments off. */
const off = (doc: Doc): Doc => ({ ...doc, view: { ...doc.view, comments: false } });

/** The document with its first diagram changed. */
function withDiagram(
  doc: Doc,
  change: Partial<Diagram>,
  headStyle: Settings['headStyle'] = 'shape',
): Doc {
  const [first, ...rest] = doc.content.diagrams;
  if (first === undefined) {
    throw new Error('no diagram');
  }
  return {
    ...doc,
    content: {
      settings: { ...doc.content.settings, headStyle },
      diagrams: [{ ...first, ...change }, ...rest],
    },
  };
}

function boxOf(result: LayoutResult, id: string): Box {
  const box = result.boxes.get(id);
  if (box === undefined) {
    throw new Error(`no box for ${id}`);
  }
  return box;
}

function commentOf(result: LayoutResult, id: string): PlacedComment {
  const comment = result.comments.get(id);
  if (comment === undefined) {
    throw new Error(`no comment for ${id}`);
  }
  return comment;
}

/** The node drawn for a block, in its own shape. */
function nodeOf(result: LayoutResult, id: string): Extract<LayoutNode, { box: Box }> {
  const node = result.nodes.find((each) => 'id' in each && 'box' in each && each.id === id);
  if (node === undefined || !('box' in node)) {
    throw new Error(`no node for ${id}`);
  }
  return node;
}

const bottom = (box: Box): number => box.y + box.height;

/** Expects a strip at the top of the block's box, as wide, and the block's own shape below it. */
function expectStrip(result: LayoutResult, id: string): void {
  const box = boxOf(result, id);
  const comment = commentOf(result, id);
  const node = nodeOf(result, id);
  expect(comment.box, id).toEqual({ ...box, height: comment.box.height });
  expect(comment.box.height, id).toBeGreaterThanOrEqual(
    geometry['size.comment-top'] + comment.text.lines.length,
  );
  expect(node.box, id).toEqual({
    ...box,
    y: bottom(comment.box),
    height: box.height - comment.box.height,
  });
  expect(comment.at.y, id).toBe(box.y + geometry['size.comment-top']);
  expect(comment.at.x, id).toBeGreaterThan(box.x);
}

describe('comments in the layout', () => {
  it('T-4038 · R-BLK-17: the box of a block of every kind includes the comment, and its own shape is below it as it would be without', () => {
    expect(new Set(samples.map((block) => block.kind))).toEqual(new Set(blockKinds));
    for (const sample of samples) {
      const plain = layout(docOf(sample, process('b9', `// ${note}`)));
      const result = layout(docOf(noted(sample), process('b9', `// ${note}`)));
      expectStrip(result, 'b1');
      const { height } = commentOf(result, 'b1').box;
      // The last block is as wide as the comment, so only the heights differ.
      expect(nodeOf(result, 'b1').box.height, sample.kind).toBe(boxOf(plain, 'b1').height);
      for (const { seq: inner } of childSeqs(sample)) {
        for (const { id } of inner.blocks) {
          const was = boxOf(plain, id);
          expect(boxOf(result, id), sample.kind).toEqual({ ...was, y: was.y + height });
        }
      }
      expect(boxOf(result, 'b9').y, sample.kind).toBe(bottom(boxOf(result, 'b1')));
      // Alone, the block is wide enough for the comment.
      const alone = layout(docOf(noted(sample)));
      expect(boxOf(alone, 'b1').width, sample.kind).toBeGreaterThan(
        boxOf(layout(docOf(sample)), 'b1').width,
      );
    }
  });

  it('T-4039 · R-LAY-12: with comments off the picture is the same as without comments, and the layout says whose are not drawn', () => {
    const head: Head = { kind: 'method', text: 'f(x)' };
    // Every sample in one diagram, with its own ids.
    const renumber = (block: Block, index: number): Block =>
      JSON.parse(
        JSON.stringify(block).replace(
          /"([br])(\d)"/g,
          (_, letter: string, n: string) => `"${letter}${String(index * 10 + Number(n))}"`,
        ),
      ) as Block;
    const blocks = samples.map(renumber);
    const without = off(withDiagram(docOf(...blocks), { head }));
    const with_ = off(
      withDiagram(docOf(...blocks.map((block) => noted(block))), { head, comment: note }),
    );
    const { hiddenComments, ...drawn } = layout(with_);
    const { hiddenComments: none, ...drawnWithout } = layout(without);
    expect(drawn).toEqual(drawnWithout);
    expect(drawn.comments.size).toBe(0);
    expect([...hiddenComments].sort()).toEqual(['d1', ...blocks.map((block) => block.id)].sort());
    expect(none).toEqual([]);
    expect(renderDoc(with_).svg.content).toBe(renderDoc(without).svg.content);
    // Shown, they are drawn and nothing is listed.
    const shown = { ...with_, view: { ...with_.view, comments: true } };
    expect(layout(shown).hiddenComments).toEqual([]);
    expect(layout(shown).comments.size).toBe(blocks.length + 1);
    expect(renderDoc(shown).svg.content).not.toBe(renderDoc(without).svg.content);
  });

  it('T-4040 · R-LAY-11: in a diagram with a set width the comments wrap inside their block', () => {
    for (const sample of samples) {
      const doc = withDiagram(docOf(noted(sample)), { width: 200, comment: `${note} ${note}` });
      const result = layout(doc);
      expect(boxOf(result, 'd1').width, sample.kind).toBe(200);
      expectStrip(result, 'b1');
      for (const id of ['b1', 'd1']) {
        const comment = commentOf(result, id);
        expect(comment.text.lines.length, sample.kind).toBeGreaterThan(1);
        expect(comment.text.lines.join(' ').replace(/\s+/g, ' '), sample.kind).toBe(
          id === 'b1' ? note : `${note} ${note}`,
        );
      }
    }
  });

  it('T-4041 · R-BLK-17: a Do-While, a Try stretched by the branch beside it, and an opened call have the comment on top', () => {
    const loop = layout(docOf(noted(doWhileBlock('b1', 'x', [process('b2', 'a')]))));
    expectStrip(loop, 'b1');
    const loopNode = nodeOf(loop, 'b1');
    if (loopNode.kind !== 'loop') {
      throw new Error('not a loop');
    }
    expect(boxOf(loop, 'b2').y).toBe(bottom(commentOf(loop, 'b1').box));
    expect(bottom(loopNode.head)).toBe(bottom(boxOf(loop, 'b1')));

    const beside = layout(
      docOf(
        ifBlock(
          'b1',
          'x',
          branch('r1', [noted(tryBlock('b2', [process('b3')], [arm('r3', 'e', [process('b4')])]))]),
          branch(
            'r2',
            Array.from({ length: 9 }, (_, at) => process(`b${String(at + 5)}`, 'a')),
          ),
        ),
      ),
    );
    expectStrip(beside, 'b2');
    expect(bottom(boxOf(beside, 'b2'))).toBe(bottom(boxOf(beside, 'b13')));
    expect(bottom(boxOf(beside, 'b4'))).toBe(bottom(boxOf(beside, 'b2')));

    const opened: Doc = {
      content: {
        settings: docOf().content.settings,
        diagrams: [
          {
            id: 'd1',
            head: null,
            body: seq(noted(callOf('b1', { kind: 'local', diagram: 'd2' }))),
          },
          {
            id: 'd2',
            head: { kind: 'method', text: 'f(x)' },
            comment: 'of the Method',
            body: seq(noted(process('b2', 'a'), 'inside')),
          },
        ],
      },
      view: { ...docOf().view, opened: [['b1']] },
    };
    const result = layout(opened);
    expect(nodeOf(result, 'b1').kind).toBe('peek');
    expectStrip(result, 'b1');
    expectStrip(result, 'b1/b2');
    expect(commentOf(result, 'b1/b2').text.lines).toEqual(['inside']);
    expect(boxOf(result, 'b1/b2').y).toBeGreaterThan(bottom(commentOf(result, 'b1').box));
    expect(layout(off(opened)).hiddenComments).toEqual(
      expect.arrayContaining(['b1', 'b1/b2', 'd2', 'b2']),
    );
  });

  it('T-4077 · R-BLK-17: every drawn line starts with the comment mark of the language of block text', () => {
    const marks = {
      plain: '//',
      c: '//',
      cpp: '//',
      java: '//',
      javascript: '//',
      python: '#',
      bash: '#',
    } satisfies Record<Settings['textKind'], string>;
    for (const textKind of textKinds) {
      const mark = marks[textKind];
      const plain = withDiagram(docOf(noted(process('b1', 'a'), 'one\n\ntwo words')), {
        head: { kind: 'method', text: 'f(x)' },
        comment: 'about',
      });
      const { content } = plain;
      const doc = {
        ...plain,
        content: { ...content, settings: { ...content.settings, textKind } },
      };
      const { layout: result, scene } = renderDoc(doc);
      const drawn = scene.elements.flatMap((each) =>
        each.kind === 'text' && each.runs[0]?.isItalic === true
          ? [{ x: each.x, text: each.runs.map((run) => run.text).join('') }]
          : [],
      );
      const block = commentOf(result, 'b1');
      const head = commentOf(result, 'd1');
      expect(drawn, textKind).toHaveLength(4);
      expect(drawn, textKind).toEqual(
        expect.arrayContaining([
          { x: head.mark.x, text: `${mark} about` },
          { x: block.mark.x, text: `${mark} one` },
          { x: block.mark.x, text: mark },
          { x: block.mark.x, text: `${mark} two words` },
        ]),
      );
      // The text itself has no mark: the field of the comment stands on it.
      expect(block.text.lines).toEqual(['one', '', 'two words']);
      expect(block.at.x - block.mark.x).toBeCloseTo(measureLine(`${mark} `, fontSizes.body));
    }
  });

  it('T-4071 · R-BLK-17: a comment wider than an opened call leaves the same room on both sides', () => {
    const call = { ...callOf('b1', { kind: 'local', diagram: 'd2' }), comment: note.repeat(5) };
    const base = docOf(call);
    const doc: Doc = {
      content: {
        ...base.content,
        diagrams: [
          { id: 'd1', head: null, body: seq(call) },
          { id: 'd2', head: { kind: 'method', text: 'f(x)' }, body: seq(process('b2', 'a')) },
        ],
      },
      view: { ...base.view, opened: [['b1']] },
    };
    const result = layout(doc);
    expect(nodeOf(result, 'b1').kind).toBe('peek');
    const { mark, at, text } = commentOf(result, 'b1');
    const box = boxOf(result, 'b1');
    expect(box.x + box.width - (at.x + text.width)).toBeCloseTo(mark.x - box.x);
  });

  it('T-4042 · R-BLK-17 · R-LAY-10: the comment of a diagram is under its header in both styles, and above the body without a header', () => {
    const comment = `${note}\nsecond line`;
    const heads: ReadonlyArray<Head | null> = [
      { kind: 'event', text: 'e' },
      { kind: 'method', text: 'f(x)' },
      null,
    ];
    for (const head of heads) {
      for (const style of ['shape', 'title'] as const) {
        const what = `${head?.kind ?? 'none'} ${style}`;
        const plain = layout(withDiagram(docOf(process('b1', 'a')), { head }, style));
        const result = layout(withDiagram(docOf(process('b1', 'a')), { head, comment }, style));
        const [placed] = result.diagrams;
        const [plainPlaced] = plain.diagrams;
        const strip = commentOf(result, 'd1');
        expect(strip.text.lines, what).toHaveLength(2);
        expect(placed?.box.y, what).toBe(plainPlaced?.box.y);
        expect(strip.box.y, what).toBeGreaterThanOrEqual(placed?.box.y ?? Infinity);
        expect(bottom(strip.box), what).toBeLessThan(placed?.body.y ?? 0);
        expect(placed?.body.y, what).toBeGreaterThan(plainPlaced?.body.y ?? Infinity);
        expect(placed?.body.width, what).toBeGreaterThan(strip.text.lines[0]?.length ?? Infinity);
        expect(
          result.nodes.some((node) => node.kind === 'diagramComment'),
          what,
        ).toBe(head === null);
        if (head !== null) {
          const node = nodeOf(result, 'd1');
          expect(node.kind === 'diagramHead' ? node.comment : null, what).toEqual(strip);
          expect(bottom(node.box), what).toBeGreaterThanOrEqual(bottom(strip.box));
        }
      }
    }
  });

  it('T-4043 · R-EXP-03 · R-BLK-17: a page break never comes between a comment and its block, nor through a comment', () => {
    // The first text moves everything after it, so the breaks fall at many places of a block.
    for (let lines = 1; lines <= 12; lines += 1) {
      const blocks = samples.flatMap((sample, round) =>
        Array.from({ length: 4 }, (_, index) => {
          const at = round * 4 + index + 1;
          const text = JSON.stringify(sample).replace(
            /"([br])(\d)"/g,
            (_match, letter: string, n: string) => `"${letter}${String(at * 10 + Number(n))}"`,
          );
          return noted(JSON.parse(text) as Block, `${note}\nsecond\nthird`);
        }),
      );
      const result = layout(
        docOf(process('b1', Array.from({ length: lines }, () => 'x').join('\n')), ...blocks),
      );
      const { pages } = paginate(result, papers.a4);
      expect(pages.length).toBeGreaterThan(2);
      for (const page of pages.filter((each) => each.y > 0)) {
        for (const [id, comment] of result.comments) {
          const isCut = comment.box.y < page.y && page.y <= bottom(comment.box) - 1e-6;
          expect(isCut, `${id} at ${String(page.y)}`).toBe(false);
          const node = nodeOf(result, id);
          const isParted =
            page.y === bottom(comment.box) && !('loop' in node && node.loop === 'doWhile');
          expect(isParted, `${id} from its comment at ${String(page.y)}`).toBe(false);
        }
      }
    }
  });
});
