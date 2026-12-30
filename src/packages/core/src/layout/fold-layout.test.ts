// Layout and drawing of folded things, fold regions and opened call blocks (02-layout 1.6).
import { describe, expect, inject, it } from 'vitest';

import type { Block, Call, Doc, FoldMark, Seq, View } from '../model/types';
import { buildScene } from '../render/build-scene';
import {
  arm,
  branch,
  caseBlock,
  docOf,
  doWhileBlock,
  ifBlock,
  inLocale,
  largeDoc,
  process,
  seq,
  whileBlock,
} from '../render/testing';
import { defaultTheme, themes } from '../render/theme';
import { toSvg } from '../render/to-svg';
import { defaultFoldName, layout } from './layout';
import { placeSiteFolds, shownItems, shownView, splitScreenId, topLevel } from './shown';
import type { Box, LayoutNode, LayoutResult } from './types';

const withView = (doc: Doc, view: Partial<View>): Doc => ({
  ...doc,
  view: { ...doc.view, ...view },
});

const withFolds = (doc: Doc, folds: ReadonlyArray<FoldMark>): Doc => {
  const [first] = doc.content.diagrams;
  if (first === undefined) {
    return doc;
  }
  const body: Seq = { ...first.body, folds };
  return { ...doc, content: { ...doc.content, diagrams: [{ ...first, body }] } };
};

function boxOf(result: LayoutResult, id: string): Box {
  const box = result.boxes.get(id);
  if (box === undefined) {
    throw new Error(`no box for ${id}`);
  }
  return box;
}

function nodeOf<K extends LayoutNode['kind']>(
  result: LayoutResult,
  kind: K,
  id: string,
): Extract<LayoutNode, { kind: K }> {
  const node = result.nodes.find(
    (item): item is Extract<LayoutNode, { kind: K }> =>
      item.kind === kind && 'id' in item && item.id === id,
  );
  if (node === undefined) {
    throw new Error(`no ${kind} node ${id}`);
  }
  return node;
}

const twoBranches = ifBlock(
  'b1',
  'x > 0',
  branch('r1', [process('b2', 'a'), process('b3', 'b')]),
  branch('r2', [process('b4', 'c')]),
);

describe('folded branches and loop bodies (R-EDIT-13)', () => {
  it('T-1113: fold: a folded branch is one row "n blocks", and its blocks point at the row', () => {
    const result = layout(withView(docOf(twoBranches), { folded: ['r1'] }));
    const row = nodeOf(result, 'foldedSeq', 'r1');
    expect(row.text).toBe('2 blocks');
    expect(boxOf(result, 'b2')).toEqual(row.box);
    expect(boxOf(result, 'b3')).toEqual(row.box);
    expect(result.regions).toContainEqual({ kind: 'foldedSeq', owner: 'r1', box: row.box });
    expect(result.nodes.some((node) => node.kind === 'process' && node.id === 'b2')).toBe(false);
  });

  it('T-1114: fold: a folded row is in the drawing language and counts the blocks inside blocks', () => {
    const loop = whileBlock('b1', 'i < n', [
      process('b2', 'a'),
      whileBlock('b3', 'j < n', [process('b4', 'b')]),
    ]);
    const result = layout(inLocale(withView(docOf(loop), { folded: ['b1'] }), 'ko'));
    expect(nodeOf(result, 'foldedSeq', 'b1').text).toBe('블록 3개');
    // The loop's header is still drawn, its body is the row.
    expect(nodeOf(result, 'loop', 'b1').head.height).toBeGreaterThan(0);
  });

  it('T-2440 · R-NFR-04: fold: a folded row of one block is worded in the singular', () => {
    const folded = (locale: 'en' | 'ko' | 'de', blocks: Block[]): string => {
      const loop = whileBlock('b1', 'i < n', blocks);
      const doc = inLocale(withView(docOf(loop), { folded: ['b1'] }), locale);
      return nodeOf(layout(doc), 'foldedSeq', 'b1').text;
    };
    expect(folded('en', [process('b2', 'a')])).toBe('1 block');
    expect(folded('ko', [process('b2', 'a')])).toBe('블록 1개');
    expect(folded('de', [process('b2', 'a')])).toBe('1 Block');
    expect(folded('de', [process('b2', 'a'), process('b3', 'b')])).toBe('2 Blöcke');
  });

  it('T-1115: fold: ids the view names that are gone are ignored', () => {
    const plain = layout(docOf(twoBranches));
    const stale = layout(withView(docOf(twoBranches), { folded: ['r9', 'f9'], opened: [['b9']] }));
    expect(stale).toEqual(plain);
  });
});

describe('fold regions (R-EDIT-14, R-EDIT-23)', () => {
  const blocks: Block[] = [process('b1', 'x = read()'), process('b2', 'y'), process('b3', 'z')];

  it('T-1116: fold: a folded region is one cell with its default name; its blocks point at it', () => {
    const doc = withView(withFolds(docOf(...blocks), [{ id: 'f1', first: 'b1', last: 'b2' }]), {
      folded: ['f1'],
    });
    const result = layout(doc);
    const cell = nodeOf(result, 'foldCell', 'f1');
    expect(cell.name.lines).toEqual(['x = read() and 1 more']);
    expect(cell.isNamed).toBe(false);
    expect(boxOf(result, 'b1')).toEqual(cell.box);
    expect(boxOf(result, 'f1')).toEqual(cell.box);
    expect(result.regions).toContainEqual(
      expect.objectContaining({ kind: 'toggle', what: 'fold', target: 'f1', isOpen: false }),
    );
  });

  it('T-1117: fold: an unfolded region with name bands has a band on top and is drawn after its blocks', () => {
    const doc = withFolds(docOf(...blocks), [{ id: 'f1', first: 'b2', last: 'b3', name: 'rest' }]);
    const result = layout(doc);
    const frame = nodeOf(result, 'foldFrame', 'f1');
    expect(frame.band.height).toBe(18);
    expect(frame.name.lines).toEqual(['rest']);
    expect(boxOf(result, 'b2').y).toBe(frame.box.y + 18);
    const order = result.nodes.map((node) => ('id' in node ? node.id : ''));
    expect(order.indexOf('f1')).toBeGreaterThan(order.indexOf('b3'));
    expect(result.regions).toContainEqual({
      kind: 'fold',
      foldId: 'f1',
      isFolded: false,
      box: frame.band,
    });
  });

  it('T-1118: fold: a frame inside a frame is inset at the sides and the bottom; frames in a row keep a gap', () => {
    const doc = withFolds(docOf(...blocks), [
      { id: 'f1', first: 'b1', last: 'b3' },
      { id: 'f2', first: 'b2', last: 'b3' },
    ]);
    const result = layout(doc);
    const outer = boxOf(result, 'f1');
    const inner = boxOf(result, 'f2');
    expect(inner.x - outer.x).toBe(4);
    expect(outer.x + outer.width - (inner.x + inner.width)).toBe(4);
    expect(outer.y + outer.height - (inner.y + inner.height)).toBe(4);
    const row = layout(
      withFolds(docOf(...blocks), [
        { id: 'f1', first: 'b1', last: 'b1' },
        { id: 'f2', first: 'b2', last: 'b2' },
      ]),
    );
    expect(boxOf(row, 'f2').y - (boxOf(row, 'f1').y + boxOf(row, 'f1').height)).toBe(2);
  });

  it('T-1119: fold: with name bands off an unfolded region is drawn as if it were not there', () => {
    const doc = withFolds(docOf(...blocks), [{ id: 'f1', first: 'b1', last: 'b2' }]);
    const off = layout(withView(doc, { bands: false }));
    expect(off.nodes).toEqual(layout(docOf(...blocks)).nodes);
  });

  it('T-1120: fold: the default name is the first block\'s first line, or "(empty block)"', () => {
    const words = { locale: 'ko', resultSymbol: '←', diagrams: new Map() } as const;
    expect(defaultFoldName(words, [process('b1', 'a\nb')])).toBe('a');
    expect(defaultFoldName(words, [process('b1', ''), process('b2')])).toBe('(빈 블록) 외 1개');
  });

  it('T-2441 · R-NFR-04: fold: the default name counts one other block in the singular', () => {
    const name = (locale: 'en' | 'ko' | 'de', count: number): string => {
      const words = { locale, resultSymbol: '←', diagrams: new Map() } as const;
      const held = [process('b1', 'a'), process('b2', 'b'), process('b3', 'c')];
      return defaultFoldName(words, held.slice(0, count));
    };
    expect(name('de', 1)).toBe('a');
    expect(name('de', 2)).toBe('a und 1 weiterer');
    expect(name('de', 3)).toBe('a und 2 weitere');
    expect(name('en', 2)).toBe('a and 1 more');
    expect(name('ko', 2)).toBe('a 외 1개');
  });

  it('T-1121: fold: the frame and the cell are drawn with the fold colors; a default name is slanted', () => {
    const doc = withFolds(docOf(...blocks), [
      { id: 'f1', first: 'b1', last: 'b1' },
      { id: 'f2', first: 'b3', last: 'b3', name: 'z' },
    ]);
    const scene = buildScene(layout(withView(doc, { folded: ['f2'] })), defaultTheme);
    const border = scene.elements.find(
      (element) => element.kind === 'rect' && element.blockId === 'f1' && element.fill === 'none',
    );
    expect(border).toMatchObject({ stroke: defaultTheme.colors['fold.edge'], strokeWidth: 3 });
    const svg = toSvg(scene).content;
    expect(svg).toContain('font-style="italic"');
    expect(svg).toContain('>z</text>');
  });

  it('T-1174 · BUG-16: an unfolded region keeps the structure line under its name band', () => {
    const lineUnderBand = (doc: Doc, theme = defaultTheme): boolean => {
      const result = layout(doc);
      const frame = nodeOf(result, 'foldFrame', 'f1');
      const bottom = frame.band.y + frame.band.height;
      const scene = buildScene(result, theme);
      const at = scene.elements.findIndex(
        (element) =>
          element.blockId === 'f1' &&
          element.kind === 'rect' &&
          element.fill === theme.colors['fold.band'],
      );
      // Painted over the blocks, the band must draw the line itself, or its edge hides theirs.
      const band = scene.elements[at];
      return (
        band?.kind === 'rect' &&
        band.y + band.height === bottom &&
        band.stroke === theme.colors['line.structure'] &&
        band.strokeWidth === 1
      );
    };
    const region: FoldMark = { id: 'f1', first: 'b1', last: 'b2' };
    expect(lineUnderBand(withFolds(docOf(...blocks), [region]))).toBe(true);
    const firstIsIf = docOf(twoBranches, process('b5', 'e'));
    expect(lineUnderBand(withFolds(firstIsIf, [{ id: 'f1', first: 'b1', last: 'b5' }]))).toBe(true);
    const firstIsLoop = docOf(whileBlock('b1', 'i < n', [process('b2', 'a')]), process('b3', 'b'));
    expect(lineUnderBand(withFolds(firstIsLoop, [{ id: 'f1', first: 'b1', last: 'b3' }]))).toBe(
      true,
    );
    const nested = withFolds(docOf(...blocks), [region, { id: 'f2', first: 'b1', last: 'b1' }]);
    expect(lineUnderBand(nested)).toBe(true);
    for (const theme of themes) {
      expect(lineUnderBand(withFolds(docOf(...blocks), [region]), theme)).toBe(true);
    }
  });
});

describe('opened call blocks (R-EDIT-15, R-EDIT-16)', () => {
  const opened: Call = {
    id: 'b1',
    kind: 'call',
    target: { kind: 'local', diagram: 'd2' },
    args: 'a',
    result: '',
    siteFolds: [{ id: 'f1', via: [], first: 'b11', last: 'b12', name: 'here' }],
  };
  const doc = (view: Partial<View>): Doc => {
    const base = docOf(opened);
    return withView(
      {
        ...base,
        content: {
          ...base.content,
          diagrams: [
            ...base.content.diagrams,
            {
              id: 'd2',
              head: { kind: 'method', text: 'sort(a)' },
              body: {
                blocks: [
                  process('b10', 'n'),
                  process('b11', 'swap'),
                  process('b12', 'more'),
                  {
                    id: 'b13',
                    kind: 'call',
                    target: { kind: 'local', diagram: 'd2' },
                    args: 'a',
                    result: '',
                    siteFolds: [],
                  },
                ],
                folds: [],
              },
            },
          ],
        },
      },
      view,
    );
  };

  it("T-1122: peek: an opened call block shows the Method's blocks behind its id, under a band", () => {
    const result = layout(doc({ opened: [['b1']] }));
    const peek = nodeOf(result, 'peek', 'b1');
    expect(peek.name).toBe('sort');
    expect(boxOf(result, 'b1/b10').y).toBe(peek.box.y + 18);
    expect(nodeOf(result, 'foldFrame', 'b1/f1').name.lines).toEqual(['here']);
    expect(result.nodes.some((node) => node.kind === 'call' && node.id === 'b1')).toBe(false);
    expect(result.regions).toContainEqual({ kind: 'peekBand', blockId: 'b1', box: peek.band });
  });

  it('T-1123: peek: a call opened inside an opened call has a path; a closed one is a call block', () => {
    const result = layout(doc({ opened: [['b1'], ['b1', 'b13']] }));
    expect(nodeOf(result, 'peek', 'b1/b13').id).toBe('b1/b13');
    expect(boxOf(result, 'b1/b13/b10')).toBeDefined();
    expect(nodeOf(layout(doc({ opened: [['b1']] })), 'call', 'b1/b13').id).toBe('b1/b13');
  });

  it('T-1124: peek: the border and the band have the shape of a fold frame in the peek colors', () => {
    const result = layout(doc({ opened: [['b1']] }));
    const { box, band } = nodeOf(result, 'peek', 'b1');
    const own = buildScene(result, defaultTheme).elements.filter(
      (element) => element.blockId === 'b1',
    );
    expect(own.some((element) => element.kind === 'polyline')).toBe(false);
    expect(own).toContainEqual({
      kind: 'rect',
      blockId: 'b1',
      ...band,
      fill: defaultTheme.colors['peek.band'],
      stroke: defaultTheme.colors['line.structure'],
      strokeWidth: 1,
    });
    expect(own.at(-1)).toEqual({
      kind: 'rect',
      blockId: 'b1',
      x: box.x + 1,
      y: box.y + 1,
      width: box.width - 2,
      height: box.height - 2,
      fill: 'none',
      stroke: defaultTheme.colors['peek.edge'],
      strokeWidth: 3,
    });
  });

  it("T-1180 · R-EDIT-15: peek: the band's words are violet with the Method's name bold", () => {
    const scene = buildScene(layout(doc({ opened: [['b1']] })), defaultTheme);
    const words = scene.elements.find(
      (element) => element.kind === 'text' && element.blockId === 'b1',
    );
    expect(words).toMatchObject({ fill: defaultTheme.colors['peek.name'] });
    expect(words?.kind === 'text' ? words.runs : []).toContainEqual({ text: 'sort', weight: 600 });
  });

  it('T-1181 · R-EDIT-15 · R-LAY-07: peek: the blocks inside are written and highlighted as anywhere else', () => {
    const base = doc({ opened: [['b1']] });
    const diagrams = base.content.diagrams.map((diagram) => ({
      ...diagram,
      body: {
        ...diagram.body,
        blocks: diagram.body.blocks.map((block) =>
          block.id === 'b10' ? process('b10', 'return 1;') : block,
        ),
      },
    }));
    const scene = buildScene(
      layout({ ...base, content: { ...base.content, diagrams } }),
      defaultTheme,
      'c',
    );
    const inside = scene.elements.find(
      (element) => element.kind === 'text' && element.blockId === 'b1/b10',
    );
    expect(inside).toMatchObject({ fill: defaultTheme.colors['text.primary'] });
    expect(inside?.kind === 'text' ? inside.runs : []).toContainEqual({
      text: 'return',
      weight: 400,
      fill: defaultTheme.colors['syntax.keyword'],
    });
  });

  it('T-1125: peek: site regions shrink to the blocks left and are left out when they would cross', () => {
    const body: Seq = {
      blocks: [process('b10'), process('b11'), process('b12')],
      folds: [{ id: 'f5', first: 'b10', last: 'b11' }],
    };
    const ranges = placeSiteFolds(body, [
      { id: 'f1', via: [], first: 'gone', last: 'b12' },
      { id: 'f2', via: [], first: 'b11', last: 'b12' },
      { id: 'f3', via: [], first: 'x', last: 'y' },
    ]);
    expect(ranges.get(body)?.map((range) => [range.fold.id, range.lo, range.hi])).toEqual([
      ['f1', 2, 2],
      ['f2', 1, 2],
    ]);
    const items = shownItems(
      body,
      { prefix: 'b1/', siteRanges: ranges, site: { call: 'b1', via: [] } },
      shownView({ folded: [], opened: [], bands: true, comments: true, resultSymbol: '←' }),
    );
    // f5 (the Method's) stays; f2 would cross it and is left out; f1 holds b12 alone.
    expect(
      items.map((item) => (item.kind === 'fold' ? item.fold.screenId : item.block.id)),
    ).toEqual(['b1/f5', 'b1/f1']);
    expect(splitScreenId('b1/b13/b10')).toEqual({ path: ['b1', 'b13'], id: 'b10' });
    expect(
      shownItems(
        body,
        topLevel,
        shownView({ folded: ['f5'], opened: [], bands: false, comments: true, resultSymbol: '←' }),
      )[0]?.kind,
    ).toBe('fold');
  });
});

describe('frames inside frames through control blocks (02-layout 1.6, UX NF1)', () => {
  type Frame = 'fold' | 'call';
  const frames: ReadonlyArray<Frame> = ['fold', 'call'];

  const callTo = (id: string, diagram: string): Call => ({
    id,
    kind: 'call',
    target: { kind: 'local', diagram },
    args: '',
    result: '',
    siteFolds: [],
  });

  /** A sequence that starts with the inner frame: fold region `fi` or opened call block `ci`. */
  const framed = (inner: Frame, after: ReadonlyArray<Block> = [], text = 'inside'): Seq =>
    inner === 'fold'
      ? {
          blocks: [process('p1', text), ...after],
          folds: [{ id: 'fi', first: 'p1', last: 'p1' }],
        }
      : seq(callTo('ci', 'dm'), ...after);

  const other = (id: string): Block[] => [process(id, 'other')];
  const inBranch = (id: string, body: Seq) => ({ ...branch(id, []), body });
  const inArm = (id: string, body: Seq) => ({ ...arm(id, id, []), body });

  /** Where the inner frame lies in a control block, and the frame's sides that place reaches. */
  const places: ReadonlyArray<
    readonly [string, (body: Seq) => Block, { left: boolean; right: boolean }]
  > = [
    ['While', (body) => ({ ...whileBlock('c1', 'w', []), body }), { left: false, right: true }],
    [
      'If, left branch',
      (body) => ifBlock('c1', 'x', inBranch('r1', body), branch('r2', other('o1'))),
      { left: true, right: false },
    ],
    [
      'If, right branch',
      (body) => ifBlock('c1', 'x', branch('r1', other('o1')), inBranch('r2', body)),
      { left: false, right: true },
    ],
    [
      'Case, first branch',
      (body) =>
        caseBlock(
          'c1',
          'x',
          [inArm('a1', body), arm('a2', '2', other('o1'))],
          branch('r9', other('o2')),
        ),
      { left: true, right: false },
    ],
    [
      'Case, middle branch',
      (body) =>
        caseBlock(
          'c1',
          'x',
          [arm('a1', '1', other('o1')), inArm('a2', body)],
          branch('r9', other('o2')),
        ),
      { left: false, right: false },
    ],
    [
      'Case, default branch',
      (body) => caseBlock('c1', 'x', [arm('a1', '1', other('o1'))], inBranch('r9', body)),
      { left: false, right: true },
    ],
    [
      'Case without a default, last branch',
      (body) => caseBlock('c1', 'x', [arm('a1', '1', other('o1')), inArm('a2', body)], null),
      { left: false, right: false },
    ],
  ];

  const method = (id: string, text: string, body: Seq) => ({
    id,
    head: { kind: 'method' as const, text },
    body,
  });

  /** The blocks in the outer frame: fold region `fo` over them, or the Method of call `co`. */
  const docWith = (outer: Frame, inner: Frame, blocks: ReadonlyArray<Block>): Doc => {
    const called = method('dm', 'inner()', seq(process('m1', 'called')));
    const [first] = blocks;
    const last = blocks.at(-1);
    if (first === undefined || last === undefined) {
      throw new Error('no blocks');
    }
    if (outer === 'fold') {
      const base = withFolds(docOf(...blocks), [{ id: 'fo', first: first.id, last: last.id }]);
      const content = { ...base.content, diagrams: [...base.content.diagrams, called] };
      return withView({ ...base, content }, { opened: inner === 'call' ? [['ci']] : [] });
    }
    const base = docOf(callTo('co', 'dout'));
    const content = {
      ...base.content,
      diagrams: [...base.content.diagrams, method('dout', 'outer()', seq(...blocks)), called],
    };
    return withView(
      { ...base, content },
      { opened: inner === 'call' ? [['co'], ['co', 'ci']] : [['co']] },
    );
  };

  const outerId = (outer: Frame): string => (outer === 'fold' ? 'fo' : 'co');
  const innerId = (outer: Frame, inner: Frame): string =>
    (outer === 'fold' ? '' : 'co/') + (inner === 'fold' ? 'fi' : 'ci');

  /** The distance from each side of the outer frame to the same side of the inner frame. */
  const gaps = (result: LayoutResult, outside: string, inside: string) => {
    const a = boxOf(result, outside);
    const b = boxOf(result, inside);
    return {
      left: b.x - a.x,
      right: a.x + a.width - (b.x + b.width),
      bottom: a.y + a.height - (b.y + b.height),
    };
  };

  const pairs = frames.flatMap((outer) =>
    frames.flatMap((inner) =>
      places.map(([name, wrap, reaches]) => [outer, inner, name, wrap, reaches] as const),
    ),
  );

  it.each(pairs)(
    'T-1375 · UX NF1: %s > control block > %s, in %s: inset 4px at the sides the place reaches',
    (outer, inner, _name, wrap, reaches) => {
      const result = layout(docWith(outer, inner, [wrap(framed(inner))]));
      const gap = gaps(result, outerId(outer), innerId(outer, inner));
      expect(gap.left === 4).toBe(reaches.left);
      expect(gap.right === 4).toBe(reaches.right);
      expect(gap.left).toBeGreaterThanOrEqual(4);
      expect(gap.right).toBeGreaterThanOrEqual(4);
      expect(gap.bottom).toBe(4);
    },
  );

  it.each(frames.flatMap((outer) => frames.map((inner) => [outer, inner] as const)))(
    'T-1376 · UX NF1: %s > While > If > %s: the inset goes through two control blocks',
    (outer, inner) => {
      const loop: Block = {
        ...whileBlock('c2', 'w', []),
        body: seq(ifBlock('c1', 'x', branch('r1', other('o1')), inBranch('r2', framed(inner)))),
      };
      const result = layout(docWith(outer, inner, [loop]));
      const gap = gaps(result, outerId(outer), innerId(outer, inner));
      expect(gap.right).toBe(4);
      expect(gap.bottom).toBe(4);
      expect(gap.left).toBeGreaterThan(4);
    },
  );

  it('T-1377 · UX NF1: every frame keeps the gap to the frame right around it, several deep', () => {
    const innermost: Seq = {
      blocks: [process('p2', 'deep')],
      folds: [{ id: 'f3', first: 'p2', last: 'p2' }],
    };
    const middle: Seq = {
      blocks: [{ ...whileBlock('c2', 'w', []), body: innermost }],
      folds: [{ id: 'f2', first: 'c2', last: 'c2' }],
    };
    const loop: Block = { ...whileBlock('c1', 'w', []), body: middle };
    const result = layout(withFolds(docOf(loop), [{ id: 'f1', first: 'c1', last: 'c1' }]));
    expect(gaps(result, 'f1', 'f2')).toMatchObject({ right: 4, bottom: 4 });
    expect(gaps(result, 'f2', 'f3')).toMatchObject({ right: 4, bottom: 4 });
  });

  it.each(frames)(
    'T-1378 · UX NF1: %s: a frame followed by a block does not reach the bottom',
    (inner) => {
      const loop: Block = {
        ...whileBlock('c1', 'w', []),
        body: framed(inner, [process('p9', 'after')]),
      };
      const gap = gaps(layout(docWith('fold', inner, [loop])), 'fo', innerId('fold', inner));
      expect(gap.right).toBe(4);
      expect(gap.bottom).toBeGreaterThan(4);
    },
  );

  it.each(frames)(
    'T-1379 · UX NF1: %s: a control block followed by a block does not reach the bottom',
    (inner) => {
      const loop: Block = { ...whileBlock('c1', 'w', []), body: framed(inner) };
      const result = layout(docWith('fold', inner, [loop, process('p9', 'after')]));
      const gap = gaps(result, 'fo', innerId('fold', inner));
      expect(gap.right).toBe(4);
      expect(gap.bottom).toBeGreaterThan(4);
    },
  );

  it.each(frames)('T-1380 · UX NF1: %s: a Do-While body does not reach the bottom', (inner) => {
    const loop: Block = { ...doWhileBlock('c1', 'w', []), body: framed(inner) };
    const gap = gaps(layout(docWith('fold', inner, [loop])), 'fo', innerId('fold', inner));
    expect(gap.right).toBe(4);
    expect(gap.bottom).toBeGreaterThan(4);
  });

  it('T-1381 · UX NF1: the frames grow by the inset, so the frame inside keeps its width', () => {
    const text = 'a long line of text that decides the width of everything around it';
    const alone = layout(
      withFolds(docOf(process('p1', text)), [{ id: 'fi', first: 'p1', last: 'p1' }]),
    );
    const loop: Block = { ...whileBlock('c1', 'w', []), body: framed('fold', [], text) };
    const result = layout(docWith('fold', 'fold', [loop]));
    expect(boxOf(result, 'fi').width).toBe(boxOf(alone, 'fi').width);
  });

  it('T-1382 · UX NF1: the hit region of the name band follows the inset frame', () => {
    const loop: Block = { ...whileBlock('c1', 'w', []), body: framed('fold') };
    const result = layout(docWith('fold', 'fold', [loop]));
    const inner = boxOf(result, 'fi');
    const band = result.regions.find((region) => region.kind === 'fold' && region.foldId === 'fi');
    expect(band?.box).toMatchObject({ x: inner.x, y: inner.y, width: inner.width });
  });

  it('T-1383 · UX NF1: blocks that are not frames stay against the frame', () => {
    const loop: Block = { ...whileBlock('c1', 'w', []), body: seq(process('p1', 'plain')) };
    const result = layout(withFolds(docOf(loop), [{ id: 'fo', first: 'c1', last: 'c1' }]));
    const outer = boxOf(result, 'fo');
    const block = boxOf(result, 'p1');
    expect(outer.x + outer.width).toBe(block.x + block.width);
    expect(outer.y + outer.height).toBe(block.y + block.height);
  });
});

// Local runs can skip the time-budget test with SKIP_TIMING=1 (CI leaves it unset, so it still runs).
// This package has no node types, so the environment is read through globalThis.
const skipTiming =
  (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env
    ?.SKIP_TIMING === '1';

describe('opened call blocks and the time budget (QA-07, 01-architecture 8)', () => {
  it.skipIf(skipTiming)(
    'T-1126: peek: 2,000 blocks drawn through opened calls lay out and render inside the budget',
    () => {
      const big = largeDoc(500);
      const [body] = big.content.diagrams;
      if (body === undefined) {
        throw new Error('no diagram');
      }
      const calls: Call[] = [1, 2, 3, 4].map((n) => ({
        id: `c${String(n)}`,
        kind: 'call',
        target: { kind: 'local', diagram: 'dm' },
        args: '',
        result: '',
        siteFolds: [],
      }));
      const doc: Doc = {
        content: {
          ...big.content,
          diagrams: [
            { id: 'd1', head: null, body: { blocks: calls, folds: [] } },
            { ...body, id: 'dm', head: { kind: 'method', text: 'work' } },
          ],
        },
        view: { ...big.view, opened: calls.map((block) => [block.id]) },
      };
      const result = layout(doc);
      expect(result.nodes.filter((node) => node.kind !== 'peek').length).toBeGreaterThan(2000);
      let best = Number.POSITIVE_INFINITY;
      for (let run = 0; run < 5; run += 1) {
        const start = performance.now();
        toSvg(buildScene(layout(doc), defaultTheme));
        best = Math.min(best, performance.now() - start);
      }
      // 02-layout 4 measured 2,000 drawn blocks well under 50ms in a browser. Recording coverage
      // slows the code down, so the time is checked by `pnpm test` only.
      if (!inject('coverageRun')) expect(best).toBeLessThan(100);
    },
  );
});
