// Where the inline editor stands for each field, and how its text lies in it (03-editor 3.4). The
// layout says where a text is drawn; the text area covers that text and as little else as it can.
import type { Box, Id, LayoutResult, PlacedComment } from '@ariadne-nsd/core';
import {
  blockTextPlace,
  branchLabelBox,
  fontSizes,
  geometry,
  measureLine,
} from '@ariadne-nsd/core';

import type { EditField } from '../state/editor-state';

/**
 * How a field is drawn. `cell`: it fills a cell of the block. `aroundText`: a small box around a
 * centered text (UX IE2). `row`: a branch label or the name in a band, lower than a cell's text,
 * so the box is around the text and the row below stays in sight (BUG-52). `title`: the name line
 * of a title header, whose label above stays in sight (BUG-53). `comment`: the lines of a comment,
 * above a block's shape or under a header's name.
 */
export type FieldShape = 'cell' | 'aroundText' | 'row' | 'title' | 'comment';

export type FieldPlace = {
  readonly box: Box;
  readonly shape: FieldShape;
  readonly align: 'left' | 'center' | 'right';
  /** Where a field that does not grow to the right only must stay; `null` for the others. */
  readonly cell: Box | null;
  /** The drawn lines of a centered text (ADR-0065). */
  readonly lineCount: number | null;
};

/** The text in a `row` field: its line, and the room beside it. */
export const rowText = { size: fontSizes.secondary, lineHeight: 16, insetX: 4 } as const;
/** The room around the name in a `title` field. Under a name with a comment there is none. */
export const titleInset = { x: 4, top: 2, bottom: 4 } as const;
/** The room around a comment. None above it: a header's name stands there. */
export const commentInset = { x: 4, bottom: 2 } as const;

/** The narrowest field of a label, so an empty one still shows where to type. */
const labelMinWidth = 60;
/** How far a label's field stays inside its column. */
const labelMargin = 2;
/** The space between a `row` field and the line under it. */
const rowLift = 1;

const cellPlace = (box: Box): FieldPlace => ({
  box,
  shape: 'cell',
  align: 'left',
  cell: null,
  lineCount: null,
});

/** The box the inline editor covers for a field; `null` when the field is not drawn. */
export function fieldBox(layout: LayoutResult, field: EditField): Box | null {
  return fieldPlace(layout, field)?.box ?? null;
}

/** Where the inline editor stands for a field; `null` when the field is not drawn. */
export function fieldPlace(layout: LayoutResult, field: EditField): FieldPlace | null {
  switch (field.kind) {
    case 'block': {
      const node = layout.nodes.find((n) => n.kind !== 'missingDefault' && n.id === field.block);
      if (node === undefined || node.kind === 'missingDefault' || node.kind === 'diagramComment') {
        return null;
      }
      // Where the text is follows from the kind's shape: the layout says (`blockTextPlace`).
      const place = blockTextPlace(node);
      return place?.align === 'center'
        ? { ...place, shape: 'aroundText' }
        : cellPlace(place?.box ?? node.box);
    }
    case 'branchLabel': {
      const label = labelPlace(layout, field.branch);
      if (label !== null) {
        return label;
      }
      // Where the others are follows from the kind's shape: the layout says.
      const box = branchLabelBox(layout, field.branch);
      return box === null ? null : cellPlace(box);
    }
    case 'missingDefault': {
      const region = layout.regions.find(
        (item) => item.kind === 'missingDefault' && item.blockId === field.block,
      );
      return region === undefined ? null : cellPlace(region.box);
    }
    case 'head': {
      const node = layout.nodes.find((n) => n.kind === 'diagramHead' && n.id === field.diagram);
      return node?.kind === 'diagramHead'
        ? headPlace(node.box, node.style, node.comment?.box.height ?? 0)
        : null;
    }
    case 'comment': {
      const comment = layout.comments.get(field.node);
      return comment === undefined ? null : commentPlace(comment);
    }
    case 'call': {
      const node = layout.nodes.find(
        (n) => (n.kind === 'call' || n.kind === 'peek') && n.id === field.block,
      );
      if (node?.kind === 'peek') {
        return bandPlace(node.band);
      }
      if (node?.kind !== 'call') {
        return null;
      }
      const bar = geometry['size.call-bar'];
      return cellPlace({ ...node.box, x: node.box.x + bar, width: node.box.width - 2 * bar });
    }
    case 'fold': {
      const id =
        (field.path ?? []).length === 0
          ? field.fold
          : [...(field.path ?? []), field.fold].join('/');
      const node = layout.nodes.find(
        (n) => (n.kind === 'foldCell' || n.kind === 'foldFrame') && n.id === id,
      );
      if (node?.kind === 'foldFrame') {
        return bandPlace(node.band);
      }
      return node?.kind === 'foldCell' ? cellPlace(node.box) : null;
    }
  }
}

/** The line of a `row` field in a row or a band, on the line the text is drawn on. */
function lineIn(row: Box): { readonly y: number; readonly height: number } {
  return {
    y: row.y + row.height - rowLift - rowText.lineHeight,
    height: rowText.lineHeight,
  };
}

/**
 * The label row of an If's or a Case's branch: a box around the label, which is drawn at the
 * column's left edge, or at its right edge for an If's second branch and a Case's default.
 */
function labelPlace(layout: LayoutResult, branch: Id): FieldPlace | null {
  const region = layout.regions.find(
    (item) => item.kind === 'branchLabel' && item.branchId === branch,
  );
  if (region?.kind !== 'branchLabel') {
    return null;
  }
  const node = layout.nodes.find(
    (n) => (n.kind === 'if' || n.kind === 'case') && n.id === region.blockId,
  );
  if (node?.kind !== 'if' && node?.kind !== 'case') {
    return null;
  }
  const column = node.kind === 'case' ? node.columns[region.index] : undefined;
  const label = node.kind === 'if' ? (region.index === 0 ? node.yes : node.no) : column?.label;
  const isRight = node.kind === 'if' ? region.index !== 0 : column?.isDefault === true;
  const row = region.box;
  const wanted = measureLine(label?.text ?? '', rowText.size) + 2 * rowText.insetX;
  const width = Math.min(Math.max(wanted, labelMinWidth), row.width - 2 * labelMargin);
  return {
    box: {
      x: isRight ? row.x + row.width - labelMargin - width : row.x + labelMargin,
      width,
      ...lineIn(row),
    },
    shape: 'row',
    align: isRight ? 'right' : 'left',
    cell: isRight ? row : null,
    lineCount: null,
  };
}

/** The name in the band of an open fold region or an opened call: from the triangle to the end. */
function bandPlace(band: Box): FieldPlace {
  const x =
    band.x + geometry['size.band-text-x'] + geometry['size.band-icon-room'] - rowText.insetX;
  return {
    box: { x, width: Math.max(0, band.x + band.width - labelMargin - x), ...lineIn(band) },
    shape: 'row',
    align: 'left',
    cell: null,
    lineCount: null,
  };
}

/** The lines of a comment, to the end of its block or header. */
function commentPlace({ box, at }: PlacedComment): FieldPlace {
  const x = at.x - commentInset.x;
  const height = box.y + box.height - at.y;
  return {
    box: {
      x,
      y: at.y,
      width: Math.max(0, box.x + box.width - labelMargin - x),
      height: height + commentInset.bottom,
    },
    shape: 'comment',
    align: 'left',
    cell: null,
    lineCount: null,
  };
}

/**
 * Where a header's text is, above its comment, which stays in sight. A title header writes its
 * name at the diagram's left edge under the label; a hat or arch writes it under the curve
 * (02-layout 1.5).
 */
function headPlace(head: Box, style: 'shape' | 'title', commentHeight: number): FieldPlace {
  const bottom = commentHeight > 0 ? 0 : titleInset.bottom;
  if (style === 'title') {
    const tag = geometry['size.title-tag'];
    const textHeight = head.height - tag - geometry['size.title-gap'] - commentHeight;
    return {
      box: {
        x: head.x - titleInset.x,
        y: head.y + tag - titleInset.top,
        width: head.width + titleInset.x,
        height: textHeight + titleInset.top + bottom,
      },
      shape: 'title',
      align: 'left',
      cell: null,
      lineCount: null,
    };
  }
  const hat = geometry['size.hat'];
  if (commentHeight > 0) {
    // Only around the name, so the comment under it stays in sight.
    const padX = geometry['space.pad-x'];
    const padY = geometry['space.pad-y'];
    const x = head.x + padX - titleInset.x;
    return {
      box: {
        x,
        y: head.y + hat + padY - titleInset.top,
        width: Math.max(0, head.x + head.width - labelMargin - x),
        height: head.height - hat - 2 * padY - commentHeight + titleInset.top + bottom,
      },
      shape: 'title',
      align: 'left',
      cell: null,
      lineCount: null,
    };
  }
  return cellPlace({ ...head, y: head.y + hat, height: head.height - hat });
}
