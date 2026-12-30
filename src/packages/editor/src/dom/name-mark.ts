// The mark on headers of the same name (BUG-20, study M127): a warning sign and the words. On the
// editing layer only, so it is never saved, exported or shown in the view mode. Pure: a string.
import type { Id, LayoutNode, LayoutResult } from '@ariadne-nsd/core';
import { drawingFontFamily, fontSizes, geometry, measureLine } from '@ariadne-nsd/core';

import type { EditField } from '../state/editor-state';

/** The headers to mark and the words of the mark in the screen language. */
export type NameClashInput = {
  readonly diagrams: ReadonlyArray<Id>;
  readonly label: string;
};

/** The warning sign, and the room before it and between it and the words. */
const sign = { width: 11, height: 10 } as const;
const gapBefore = 8;
const gapWords = 3;

/** From the top of a line of text to its baseline (02-layout 1.2). */
const nameBaseline = 13;
/** From the bottom of the kind's line to its baseline. */
const kindBaseline = 4;

type HeadNode = Extract<LayoutNode, { kind: 'diagramHead' }>;

/** The marks of all these headers. The one whose name is being typed has none. */
export function nameMarks(
  layout: LayoutResult,
  input: NameClashInput,
  editing: EditField | null,
  color: string,
): string {
  const marked = new Set(input.diagrams);
  if (editing?.kind === 'head') {
    marked.delete(editing.diagram);
  }
  if (marked.size === 0) {
    return '';
  }
  return layout.nodes
    .filter((node): node is HeadNode => node.kind === 'diagramHead' && marked.has(node.id))
    .map((node) => nameMark(node, input.label, color))
    .join('');
}

/**
 * One mark: after the kind over a title header, after the name in a hat or arch, which always has
 * room for the sign (`size.hat-room`). The words are left out where they do not fit left of the
 * header's right edge.
 */
function nameMark(node: HeadNode, label: string, color: string): string {
  const { x, y, width } = node.box;
  const isTitle = node.style === 'title';
  const right = x + width;
  const after = isTitle
    ? x + measureLine(node.label, fontSizes.secondary)
    : x + geometry['space.pad-x'] + measureLine(node.text.lines[0] ?? '');
  const baseline = isTitle
    ? y + geometry['size.title-tag'] - kindBaseline
    : y + geometry['size.hat'] + geometry['space.pad-y'] + nameBaseline;
  const start = after + gapBefore;
  const end = start + sign.width;
  const wordsEnd = end + gapWords + measureLine(label, fontSizes.secondary);
  if (wordsEnd > right) {
    return signAt(start, baseline, color);
  }
  const words = `<text x="${String(end + gapWords)}" y="${String(baseline)}" font-size="${String(fontSizes.secondary)}" font-family="${drawingFontFamily.replaceAll('"', '&quot;')}" fill="${color}">${label}</text>`;
  return signAt(start, baseline, color) + words;
}

/** A triangle with an exclamation mark standing on the baseline. */
function signAt(x: number, baseline: number, color: string): string {
  const middle = x + sign.width / 2;
  const line = `stroke="${color}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"`;
  return [
    `<path d="M${String(x)} ${String(baseline)} L${String(middle)} ${String(baseline - sign.height)} L${String(x + sign.width)} ${String(baseline)} Z" fill="none" ${line}/>`,
    `<path d="M${String(middle)} ${String(baseline - 6.6)} v3.2 M${String(middle)} ${String(baseline - 2)} v0.4" fill="none" ${line}/>`,
  ].join('');
}
