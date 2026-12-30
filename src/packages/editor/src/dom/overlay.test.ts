import type { Block, Box, ColorToken, Content, LayoutResult } from '@ariadne-nsd/core';
import { geometry, layout as layoutOf, themes } from '@ariadne-nsd/core';
import { describe, expect, it } from 'vitest';

import {
  arm,
  branch,
  caseBlock,
  contentOf,
  docOf,
  ifBlock,
  proc,
  seq,
  testEngine,
} from '../engine-test-support';
import type { DocIndex } from '../model/doc-index';
import { indexDoc } from '../model/doc-index';
import { selectBlock, selectRange } from '../state/selection';
import { fieldBox, titleInset } from './field-place';
import type { OverlayInput } from './overlay';
import {
  editColors,
  editColorsFor,
  editColorsOnDark,
  overlayContent,
  selectionBox,
} from './overlay';

describe('overlayContent', () => {
  it('T-0229 · BUG-07: the selection outline covers the block lines equally on all four sides', () => {
    const engine = testEngine(contentOf([proc('b1')]));
    const { session } = engine;
    session.select(selectBlock(session.index(), 'b1'));
    const { layout } = session.state;
    const box = layout.boxes.get('b1');
    if (box === undefined) {
      throw new Error('no box');
    }
    const svg = overlayContent({
      layout,
      index: session.index(),
      selection: session.state.selection,
      hover: null,
      drop: null,
      dragged: [],
      paper: '#fff',
    });
    const rect = /<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"/.exec(svg);
    expect(rect).not.toBeNull();
    const [x, y, width, height] = (rect ?? []).slice(1).map(Number) as [
      number,
      number,
      number,
      number,
    ];
    // The document is drawn half a pixel shifted: its lines fill box.x .. box.x + width + 1.
    const left = x - box.x;
    const right = box.x + box.width + 1 - (x + width);
    const top = y - box.y;
    const bottom = box.y + box.height + 1 - (y + height);
    expect(right).toBe(left);
    expect(bottom).toBe(top);
  });
});

/** A content whose diagrams are Events with headers drawn as `headStyle`. */
function withHead(headStyle: 'title' | 'shape', blocks: ReadonlyArray<Block>): Content {
  const base = contentOf(blocks);
  return {
    settings: { ...base.settings, headStyle },
    diagrams: base.diagrams.map((d) => ({ ...d, head: { kind: 'event', text: 'click' } })),
  };
}

function overlayOf(
  content: Content,
  input: Partial<Omit<OverlayInput, 'layout' | 'index'>> = {},
): { svg: string; layout: LayoutResult; index: DocIndex } {
  const { session } = testEngine(content);
  const { layout } = session.state;
  const index = session.index();
  const svg = overlayContent({
    layout,
    index,
    selection: null,
    hover: null,
    drop: null,
    dragged: [],
    paper: '#fff',
    ...input,
  });
  return { svg, layout, index };
}

function boxOf(layout: LayoutResult, id: string): Box {
  const box = layout.boxes.get(id);
  if (box === undefined) throw new Error(`no box ${id}`);
  return box;
}

describe('overlayContent: the fold triangle (UX FD11)', () => {
  /** A diagram with the fold region `f1` over `b1`; `isFolded` folds it. */
  const foldedContent = (name: string): Content => {
    const base = contentOf([proc('b1')]);
    return {
      ...base,
      diagrams: base.diagrams.map((diagram) => ({
        ...diagram,
        body: { ...diagram.body, folds: [{ id: 'f1', first: 'b1', last: 'b1', name }] },
      })),
    };
  };

  /** How far below the top of `f1` the triangle's center is. */
  const triangleCenter = (content: Content, isFolded: boolean): number => {
    const doc = docOf(content);
    const layout = layoutOf({ ...doc, view: { ...doc.view, folded: isFolded ? ['f1'] : [] } });
    const svg = overlayContent({
      layout,
      index: indexDoc(content),
      selection: null,
      hover: null,
      drop: null,
      dragged: [],
      paper: '#fff',
    });
    const points = /<polygon points="([^"]+)"/.exec(svg)?.[1]?.split(' ') ?? [];
    const ys = points.map((point) => Number(point.split(',')[1]));
    // `▸` has its tip at the center; `▾` has its flat top 2px above the center.
    const center = isFolded ? (ys[2] ?? NaN) : (ys[0] ?? NaN) + 2;
    return center - boxOf(layout, 'f1').y;
  };

  const firstLineMiddle = geometry['space.pad-y'] + geometry['space.line'] / 2;

  it('T-1320 · BUG-17: in a folded cell the triangle is level with the name', () => {
    expect(triangleCenter(foldedContent('log'), true)).toBe(firstLineMiddle);
  });

  it('T-1321 · BUG-17: with a name of several lines the triangle stays on the first line', () => {
    expect(triangleCenter(foldedContent(['log', 'send', 'retry'].join('\n')), true)).toBe(
      firstLineMiddle,
    );
  });

  it('T-1322 · BUG-17: on a name band the triangle stays in the middle of the band', () => {
    expect(triangleCenter(foldedContent('log'), false)).toBe(geometry['size.band'] / 2);
  });
});

describe('overlayContent: what the edit layer draws', () => {
  it('T-0648: draws nothing when nothing is selected, hovered, dropped or dragged', () => {
    expect(overlayOf(contentOf([proc('b1')])).svg).toBe('');
  });

  it('T-0649: a hovered block gets a 1px outline 1px inside its edge', () => {
    const { svg, layout } = overlayOf(contentOf([proc('b1'), proc('b2')]), { hover: 'b2' });
    const box = boxOf(layout, 'b2');
    expect(svg).toBe(
      `<rect x="${String(box.x + 1.5)}" y="${String(box.y + 1.5)}" width="${String(box.width - 2)}" height="${String(box.height - 2)}" fill="none" stroke="${editColors['edit.hover']}" stroke-width="1"/>`,
    );
  });

  it('T-0650: the hover is not drawn on a selected block, nor while a drop place is shown', () => {
    const content = contentOf([proc('b1'), proc('b2')]);
    const { index, layout } = overlayOf(content);
    const selected = overlayOf(content, { hover: 'b1', selection: selectBlock(index, 'b1') }).svg;
    expect(selected.match(/<rect/g)).toHaveLength(1);
    expect(selected).toContain('stroke-width="3"');
    const dropping = overlayOf(content, {
      hover: 'b2',
      drop: {
        action: {
          kind: 'put',
          source: { kind: 'new', blockKind: 'if' },
          spot: {
            kind: 'place',
            place: { to: 'b1', side: 'after', inside: null, besideEmpty: false },
          },
        },
        mark: { kind: 'outline', box: boxOf(layout, 'b1') },
        wraps: null,
      },
    }).svg;
    expect(dropping).not.toContain('stroke-width="1"');
  });

  it('T-0651: dragged blocks are faded in place with the paper color', () => {
    const { svg, layout } = overlayOf(contentOf([proc('b1'), proc('b2')]), {
      dragged: ['b1', 'gone'],
      paper: '#123456',
    });
    const box = boxOf(layout, 'b1');
    expect(svg).toBe(
      `<rect x="${String(box.x)}" y="${String(box.y)}" width="${String(box.width)}" height="${String(box.height)}" fill="#123456" fill-opacity="0.6"/>`,
    );
  });

  it('T-0652: a drop between blocks is a 4px line on a white halo, with arrowheads 7px past both edges', () => {
    const { svg } = overlayOf(contentOf([proc('b1')]), {
      drop: {
        action: {
          kind: 'put',
          source: { kind: 'new', blockKind: 'if' },
          spot: {
            kind: 'place',
            place: { to: 'b1', side: 'after', inside: null, besideEmpty: false },
          },
        },
        mark: { kind: 'line', x: 10, y: 20, width: 100 },
        wraps: null,
      },
    });
    // The block's lines fill x 10..11 and 110..111: 7px past them is 3 and 118.
    expect(svg).toBe(
      [
        '<line x1="3" y1="20" x2="118" y2="20" stroke="#ffffff" stroke-width="8"/>',
        '<line x1="9" y1="20" x2="112" y2="20" stroke="#d0500b" stroke-width="4"/>',
        '<path d="M3,14 l8,6 l-8,6 z M118,14 l-8,6 l8,6 z" fill="#d0500b" stroke="#ffffff" stroke-width="1.5" stroke-linejoin="round"/>',
      ].join(''),
    );
  });

  it('T-2524: a drop between branches is the same line upright, arrowheads 7px past both ends', () => {
    const { svg } = overlayOf(contentOf([proc('b1')]), {
      drop: {
        action: {
          kind: 'put',
          source: { kind: 'new', blockKind: 'if' },
          spot: { kind: 'newBranch', branch: 'b1', side: 'after' },
        },
        mark: { kind: 'bar', x: 50, y: 20, height: 60 },
        wraps: null,
      },
    });
    expect(svg).toBe(
      [
        '<line x1="50" y1="13" x2="50" y2="87" stroke="#ffffff" stroke-width="8"/>',
        '<line x1="50" y1="19" x2="50" y2="81" stroke="#d0500b" stroke-width="4"/>',
        '<path d="M44,13 l6,8 l6,-8 z M44,87 l6,-8 l6,8 z" fill="#d0500b" stroke="#ffffff" stroke-width="1.5" stroke-linejoin="round"/>',
      ].join(''),
    );
  });

  it('T-0653: a drop on a block is a 4px outline on a white 8px halo, both centered 4px inside it', () => {
    const { svg } = overlayOf(contentOf([proc('b1')]), {
      drop: {
        action: {
          kind: 'wrap',
          target: { kind: 'blocks', first: 'b1', last: 'b1' },
          blockKind: 'if',
        },
        mark: { kind: 'outline', box: { x: 10, y: 20, width: 100, height: 40 } },
        wraps: 'if',
      },
    });
    expect(svg).toBe(
      [
        // The block's lines fill x 10..11 and 110..111: white covers 10..18 and 103..111.
        '<rect x="14" y="24" width="93" height="33" fill="none" stroke="#ffffff" stroke-width="8"/>',
        '<rect x="14" y="24" width="93" height="33" fill="none" stroke="#d0500b" stroke-width="4"/>',
      ].join(''),
    );
  });

  it('T-1580: no selection outline while a drag is in progress, with or without a drop place', () => {
    const content = contentOf([proc('b1'), proc('b2')]);
    const { index, layout } = overlayOf(content);
    const selection = selectBlock(index, 'b1');
    expect(overlayOf(content, { selection }).svg).toContain('stroke-width="3"');
    expect(overlayOf(content, { selection, isDragging: true }).svg).toBe('');
    const dropping = overlayOf(content, {
      selection,
      isDragging: true,
      drop: {
        action: {
          kind: 'put',
          source: { kind: 'new', blockKind: 'if' },
          spot: {
            kind: 'place',
            place: { to: 'b1', side: 'after', inside: null, besideEmpty: false },
          },
        },
        mark: { kind: 'line', x: 0, y: boxOf(layout, 'b1').height, width: 100 },
        wraps: null,
      },
    }).svg;
    expect(dropping).not.toContain('stroke-width="3"');
    expect(dropping).toContain('stroke-width="4"');
  });

  it('T-1581: on dark paper the drop place is orange #f08a4b with a halo of the paper color', () => {
    const drop = (kind: 'line' | 'outline'): OverlayInput['drop'] => ({
      action: {
        kind: 'put',
        source: { kind: 'new', blockKind: 'if' },
        spot: {
          kind: 'place',
          place: { to: 'b1', side: 'after', inside: null, besideEmpty: false },
        },
      },
      mark:
        kind === 'line'
          ? { kind: 'line', x: 10, y: 20, width: 100 }
          : { kind: 'outline', box: { x: 10, y: 20, width: 100, height: 40 } },
      wraps: null,
    });
    for (const kind of ['line', 'outline'] as const) {
      const { svg } = overlayOf(contentOf([proc('b1')]), {
        drop: drop(kind),
        paper: '#1b1f27',
        edit: editColorsOnDark,
      });
      expect(svg).toContain('#f08a4b');
      expect(svg).toContain('stroke="#1b1f27"');
      expect(svg).not.toContain('#ffffff');
    }
  });

  it('T-1310: draws no selection outline over the open inline editor, and no hover on that block either', () => {
    const content = contentOf([proc('b1'), proc('b2')]);
    const { index } = overlayOf(content);
    const { svg } = overlayOf(content, {
      selection: selectBlock(index, 'b1'),
      hover: 'b1',
      editing: { kind: 'block', block: 'b1' },
    });
    expect(svg).toBe('');
  });

  it('T-1311: keeps the selection outline of a block the inline editor does not cover', () => {
    const content = contentOf([proc('b1'), proc('b2')]);
    const { index } = overlayOf(content);
    const { svg } = overlayOf(content, {
      selection: selectBlock(index, 'b1'),
      editing: { kind: 'block', block: 'b2' },
    });
    expect(svg).toContain('stroke-width="3"');
  });
});

describe('selectionBox', () => {
  it('T-0654: a range of blocks is outlined as one box around all of them', () => {
    const { layout, index } = overlayOf(contentOf([proc('b1'), proc('b2'), proc('b3')]));
    const first = boxOf(layout, 'b1');
    const last = boxOf(layout, 'b2');
    expect(selectionBox(layout, index, selectRange(index, 'b1', 'b2'))).toEqual({
      x: first.x,
      y: first.y,
      width: first.width,
      height: last.y + last.height - first.y,
    });
  });

  it('T-0655: a branch label and the missing default are outlined by their hit regions', () => {
    const content = contentOf([
      ifBlock('i1', branch('y', [proc('p1')]), branch('n', [proc('p2')])),
      caseBlock('c1', [arm('a1', '1', [proc('p3')])], null),
    ]);
    const { layout, index } = overlayOf(content);
    const label = layout.regions.find((r) => r.kind === 'branchLabel' && r.branchId === 'y');
    const missing = layout.regions.find((r) => r.kind === 'missingDefault' && r.blockId === 'c1');
    expect(label).toBeDefined();
    expect(missing).toBeDefined();
    expect(selectionBox(layout, index, { kind: 'branchLabel', branch: 'y' })).toEqual(label?.box);
    expect(selectionBox(layout, index, { kind: 'missingDefault', block: 'c1' })).toEqual(
      missing?.box,
    );
    expect(selectionBox(layout, index, { kind: 'branchLabel', branch: 'nope' })).toBeNull();
    expect(selectionBox(layout, index, { kind: 'missingDefault', block: 'i1' })).toBeNull();
  });

  it('T-0656: a title header is outlined 4px outside it (not below); a shaped header on its box', () => {
    for (const style of ['title', 'shape'] as const) {
      const { layout, index } = overlayOf(withHead(style, [proc('b1')]));
      const node = layout.nodes.find((n) => n.kind === 'diagramHead');
      if (node?.kind !== 'diagramHead') throw new Error('no header');
      const box = selectionBox(layout, index, { kind: 'head', diagram: 'd1' });
      expect(box).toEqual(
        style === 'title'
          ? {
              x: node.box.x - 4,
              y: node.box.y - 4,
              width: node.box.width + 8,
              height: node.box.height + 4,
            }
          : node.box,
      );
    }
  });

  it('T-0657: a diagram without a header, a fold and no selection have no outline', () => {
    const { layout, index } = overlayOf(contentOf([proc('b1')]));
    expect(selectionBox(layout, index, { kind: 'head', diagram: 'd1' })).toBeNull();
    expect(selectionBox(layout, index, { kind: 'fold', fold: 'f1' })).toBeNull();
    expect(selectionBox(layout, index, null)).toBeNull();
  });
});

describe('fieldBox: where the inline editor opens', () => {
  const content = (headStyle: 'title' | 'shape' = 'title'): Content =>
    withHead(headStyle, [
      proc('p0'),
      ifBlock('i1', branch('y', [proc('p1')]), branch('n', [proc('p2')])),
      caseBlock('c1', [arm('a1', '1', [proc('p3')])], null),
    ]);

  it('T-0658: a process block covers its box; an If only the room around its condition', () => {
    const { layout } = overlayOf(content());
    expect(fieldBox(layout, { kind: 'block', block: 'p0' })).toEqual(boxOf(layout, 'p0'));
    const node = layout.nodes.find((n) => n.kind === 'if' && n.id === 'i1');
    const head = node !== undefined && 'head' in node ? node.head : null;
    if (head === null) throw new Error('no header');
    const field = fieldBox(layout, { kind: 'block', block: 'i1' });
    if (field === null) throw new Error('no field');
    expect(field.x).toBeGreaterThan(head.x);
    expect(field.x + field.width).toBeLessThan(head.x + head.width);
    // The label row under the condition stays in sight.
    expect(field.y + field.height).toBeLessThanOrEqual(
      head.y + head.height - geometry['size.if-label'],
    );
    expect(fieldBox(layout, { kind: 'block', block: 'nope' })).toBeNull();
  });

  it("T-0659: a branch label's field lies in its row, the missing default's is its hit region", () => {
    const { layout } = overlayOf(content());
    const label = layout.regions.find((r) => r.kind === 'branchLabel' && r.branchId === 'n');
    const missing = layout.regions.find((r) => r.kind === 'missingDefault' && r.blockId === 'c1');
    const field = fieldBox(layout, { kind: 'branchLabel', branch: 'n' });
    if (field === null || label === undefined) throw new Error('no label');
    expect(field.x).toBeGreaterThan(label.box.x);
    expect(field.x + field.width).toBeLessThan(label.box.x + label.box.width);
    expect(field.y + field.height).toBeLessThan(label.box.y + label.box.height);
    expect(fieldBox(layout, { kind: 'missingDefault', block: 'c1' })).toEqual(missing?.box);
    expect(fieldBox(layout, { kind: 'branchLabel', branch: 'nope' })).toBeNull();
    expect(fieldBox(layout, { kind: 'missingDefault', block: 'nope' })).toBeNull();
  });

  it("T-0660: a title header's name line sits under its label; a shaped header's under the hat", () => {
    const g = geometry;
    for (const style of ['title', 'shape'] as const) {
      const { layout } = overlayOf(content(style));
      const node = layout.nodes.find((n) => n.kind === 'diagramHead');
      if (node?.kind !== 'diagramHead') throw new Error('no header');
      const box = fieldBox(layout, { kind: 'head', diagram: 'd1' });
      expect(box).toEqual(
        style === 'title'
          ? {
              x: node.box.x - titleInset.x,
              y: node.box.y + g['size.title-tag'] - titleInset.top,
              width: node.box.width + titleInset.x,
              height:
                node.box.height -
                g['size.title-tag'] -
                g['size.title-gap'] +
                titleInset.top +
                titleInset.bottom,
            }
          : { ...node.box, y: node.box.y + g['size.hat'], height: node.box.height - g['size.hat'] },
      );
    }
    const headless = overlayOf(contentOf([proc('b1')])).layout;
    expect(fieldBox(headless, { kind: 'head', diagram: 'd1' })).toBeNull();
  });

  it("T-0661: a call block's fields cover the inside of its double bars", () => {
    const c: Content = {
      settings: { textKind: 'plain', theme: 'default', headStyle: 'shape', locale: 'en' },
      diagrams: [
        {
          id: 'd1',
          head: { kind: 'event', text: 'a' },
          body: {
            blocks: [
              {
                id: 'k1',
                kind: 'call',
                target: { kind: 'local', diagram: 'd2' },
                args: 'x',
                result: '',
                siteFolds: [],
              },
            ],
            folds: [],
          },
        },
        { id: 'd2', head: { kind: 'method', text: 'm(x)' }, body: seq([proc('b2')]) },
      ],
    };
    const { layout } = overlayOf(c);
    const box = boxOf(layout, 'k1');
    const bar = geometry['size.call-bar'];
    expect(fieldBox(layout, { kind: 'call', block: 'k1', part: 'args' })).toEqual({
      ...box,
      x: box.x + bar,
      width: box.width - 2 * bar,
    });
    expect(fieldBox(layout, { kind: 'call', block: 'b2', part: 'args' })).toBeNull();
  });
});

/** WCAG 2.2 contrast ratio of two `#rrggbb` colors. */
function contrast(a: string, b: string): number {
  const luminance = (hex: string): number => {
    const channel = (offset: number): number => {
      const value = parseInt(hex.slice(offset, offset + 2), 16) / 255;
      return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
  };
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (light + 0.05) / (dark + 0.05);
}

describe('edit colors on every theme (visual design 3.4, UX TM4)', () => {
  const backgrounds: ReadonlyArray<ColorToken> = [
    'paper',
    'block.process',
    'block.branch',
    'block.loop',
    'block.event',
    'block.call',
    'block.folded',
    'fold.band',
    'peek.band',
  ];

  it('T-0973: picks the colors by the kind of paper', () => {
    expect(editColorsFor('light')).toBe(editColors);
    expect(editColorsFor('dark')).toBe(editColorsOnDark);
  });

  for (const theme of themes) {
    it(`T-0974: ${theme.id}: the selection, hover, drop and error marks have 3:1 on what they are drawn on`, () => {
      const colors = editColorsFor(theme.kind);
      for (const [token, value] of Object.entries(colors)) {
        for (const back of backgrounds) {
          expect(contrast(value, theme.colors[back]), `${token} on ${back}`).toBeGreaterThanOrEqual(
            3,
          );
        }
      }
    });
  }

  it('T-0975: draws the selection and the hover in the colors it is given', () => {
    const content = contentOf([proc('b1'), proc('b2')]);
    const { index } = overlayOf(content);
    const { svg } = overlayOf(content, {
      hover: 'b2',
      selection: selectBlock(index, 'b1'),
      edit: editColorsOnDark,
    });
    expect(svg).toContain(`stroke="${editColorsOnDark['edit.select']}" stroke-width="3"`);
    expect(svg).toContain(`stroke="${editColorsOnDark['edit.hover']}" stroke-width="1"`);
    expect(svg).not.toContain(editColors['edit.select']);
  });
});
