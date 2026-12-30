// Layout in two passes (02-layout 1.1, ADR-0037): measure the smallest size of every block from
// the inside out, then place from the outside in, giving each child its real box.
// The whole document is laid out again on every edit; there is no incremental layout.
// What is folded, opened and banded comes from the view state (02-layout 1.6, `shown.ts`).
// A diagram with a set width is measured with a width cap handed from the outside in, so its
// text wraps inside it (ADR-0065); without one every cap is infinite and nothing wraps.
import type { Locale } from '../i18n/messages';
import { drawingMessage } from '../i18n/messages';
import { ifBranchWord } from './branch-label';
import type {
  Block,
  Branch,
  Call,
  Case,
  Diagram,
  Doc,
  DoWhile,
  Endless,
  Id,
  If,
  Parallel,
  Seq,
  Settings,
  Try,
  While,
} from '../model/types';
import {
  continuationIndent,
  cutMark,
  fitLine,
  fontSizes,
  measureLine,
  measureText,
  minimumTextWidth,
  wrapLine,
} from '../text/measure-text';
import type { TextSize } from '../text/measure-text';
import { lineCommentMark } from '../text/syntax';
import type { CallTextContext } from './call-text';
import { callParts, callText } from './call-text';
import { geometry } from './geometry';
import { childSeqs, isControlBlock, isEmptyBlock } from '../model/block-kinds';
import { isFoldedAt } from '../model/site-folded';
import type { ShownAt, ShownFold, ShownItem, ShownView } from './shown';
import {
  countBlocks,
  innerSeqs,
  insideCall,
  screenId,
  shownItems,
  shownView,
  topLevel,
} from './shown';
import type {
  Box,
  BranchLabel,
  CallWords,
  CaseColumn,
  DiagramLayout,
  HitRegion,
  LayoutNode,
  LayoutResult,
  ParallelColumn,
  PlacedComment,
  PlacedText,
  TryBand,
} from './types';

const padX = geometry['space.pad-x'];
const padY = geometry['space.pad-y'];
const line = geometry['space.line'];
const blockMinWidth = geometry['size.block-min-w'];
const loopStrip = geometry['size.loop-strip'];
const exitWedge = geometry['size.exit-wedge'];
const parallelBand = geometry['size.parallel-band'];
const labelRoom = geometry['size.label-room'];
const callBar = geometry['size.call-bar'];
const diagramMinWidth = geometry['size.diagram-min-w'];
const diagramGap = geometry['space.diagram'];
const paper = geometry['space.paper'];
const band = geometry['size.band'];
const bandTextX = geometry['size.band-text-x'];
const bandIconRoom = geometry['size.band-icon-room'];
const foldIconRoom = geometry['size.fold-icon-room'];
const foldExtraHeight = geometry['size.fold-extra-h'];
const nestGap = geometry['size.nest-gap'];
const nestInset = geometry['size.nest-inset'];
const peekInset = geometry['size.peek-inset'];
const commentTop = geometry['size.comment-top'];

/**
 * The height of a comment's strip. Below the text comes the padding of the shape, except where
 * the shape starts with a line right away: a Do-While's body, an opened call's frame.
 */
function commentHeight(block: Block, shape: Measure, text: TextSize): number {
  const height = commentTop + text.height;
  switch (block.kind) {
    case 'call':
      return shape.kind === 'peek' ? height + commentTop : height;
    case 'while':
    case 'doWhile':
      return conditionSide[block.kind] === 'bottom' ? height + commentTop : height;
    case 'process':
    case 'exit':
    case 'if':
    case 'case':
    case 'endless':
    case 'parallel':
    case 'try':
      return height;
  }
}

/**
 * How far framed items of a sequence sit in from the frame around it (02-layout 1.6). A side is 0
 * where the sequence does not reach that side of the frame, and everywhere outside frames.
 */
type Insets = { readonly left: number; readonly right: number; readonly bottom: number };

const noInsets: Insets = { left: 0, right: 0, bottom: 0 };

/** The sequence right inside a frame reaches its two sides and its bottom. */
function insetsOfFrame(inset: number): Insets {
  return { left: inset, right: inset, bottom: inset };
}

/** What an item of a sequence reaches: only the last one reaches the bottom. */
function insetsOfItem(insets: Insets, isLast: boolean): Insets {
  return isLast ? insets : { ...insets, bottom: 0 };
}

/** On which side of its body the condition of a loop block with a condition lies. */
const conditionSide = {
  while: 'top',
  doWhile: 'bottom',
} as const satisfies Record<(While | DoWhile)['kind'], 'top' | 'bottom'>;

/** A loop's body lies right of its strip; a condition below the body takes its bottom. */
function insetsOfLoopBody(insets: Insets, block: While | DoWhile): Insets {
  const bottom = conditionSide[block.kind] === 'bottom' ? 0 : insets.bottom;
  return { left: 0, right: insets.right, bottom };
}

/** An endless loop's body lies inside its left strip and above its bottom strip (UX EL1). */
function insetsOfEndlessBody(insets: Insets): Insets {
  return { left: 0, right: insets.right, bottom: 0 };
}

/** A Try's bodies lie right of its strip; only the last one reaches the bottom. */
function insetsOfTryBody(insets: Insets, isLast: boolean): Insets {
  return { left: 0, right: insets.right, bottom: isLast ? insets.bottom : 0 };
}

/** A parallel block's branches lie above its bottom band (UX PB1). */
function insetsOfParallelColumn(insets: Insets, column: number, count: number): Insets {
  return { ...insetsOfColumn(insets, column, count), bottom: 0 };
}

/** A branch column reaches the left side when it is the first, the right side when the last. */
function insetsOfColumn(insets: Insets, column: number, count: number): Insets {
  return {
    left: column === 0 ? insets.left : 0,
    right: column === count - 1 ? insets.right : 0,
    bottom: insets.bottom,
  };
}

/** The three dots of a folded row, drawn as shapes before its words (visual design 2). */
export const foldedDotsRoom = 16;

/** How far the fold triangle's click box reaches into a band or a folded cell. */
const toggleWidth = 18;

/** The size of an empty process block: the stand-in for a Case's missing default (UX CD1). */
const emptyBlockSize = {
  width: Math.max(blockMinWidth, 2 * padX),
  height: line + 2 * padY,
};

type Size = { readonly width: number; readonly height: number };

type Measure =
  | (Size & { readonly kind: 'process'; readonly text: TextSize })
  | (Size &
      CallWords & {
        readonly kind: 'call';
        /** The lines when the text wraps in a diagram with a set width (ADR-0065). */
        readonly lines?: ReadonlyArray<CallWords>;
      })
  | (Size & { readonly kind: 'loop'; readonly text: TextSize; readonly headHeight: number })
  | (Size & { readonly kind: 'endless' })
  | (Size & {
      readonly kind: 'try';
      /** The heights of the bands: `try`, the catches, `finally`. */
      readonly bandHeights: ReadonlyArray<number>;
      /** The measured band texts, in the same order. */
      readonly bandTexts: ReadonlyArray<TextSize>;
      /** The catch labels as drawn: one line, cut to fit a set width (ADR-0065). */
      readonly catchLabels: ReadonlyArray<string>;
      /** The heights of the bodies, in the same order. */
      readonly bodyHeights: ReadonlyArray<number>;
    })
  | (Size & { readonly kind: 'exit'; readonly text: TextSize })
  | (Size & {
      readonly kind: 'parallel';
      readonly text: TextSize;
      /** The top band: thin without text, as high as a condition cell with text (M84 D2). */
      readonly topHeight: number;
      readonly columnWidths: ReadonlyArray<number>;
    })
  | (Size & {
      readonly kind: 'if';
      readonly text: TextSize;
      readonly headHeight: number;
      readonly labels: readonly [string, string];
      /** Smallest widths of the true and false branches, label room included. */
      readonly branchWidths: readonly [number, number];
    })
  | (Size & {
      readonly kind: 'case';
      readonly text: TextSize;
      readonly headHeight: number;
      /** Arms, then the default (drawn even when the model has none, UX CD1). */
      readonly labels: ReadonlyArray<string>;
      readonly columnWidths: ReadonlyArray<number>;
    })
  /** An opened call block: the band and the called Method's body below it. */
  | (Size & CallWords & { readonly kind: 'peek'; readonly inside: ShownAt; readonly body: Seq });

/** A fold region's size: a folded cell, or a frame with its name band. */
type FoldMeasure =
  | (Size & { readonly kind: 'cell'; readonly name: TextSize; readonly isNamed: boolean })
  | (Size & { readonly kind: 'frame'; readonly name: PlacedText; readonly isNamed: boolean });

/** What both passes need besides the tree. */
type Context = {
  readonly locale: Locale;
  readonly ifLabels: Settings['ifLabels'];
  readonly shown: ShownView;
  readonly words: CallTextContext;
  /** Every call block of the document by id: the outermost call of an opened path. */
  readonly calls: ReadonlyMap<Id, Call>;
  /** Block measures by screen id. */
  readonly measures: Map<Id, Measure>;
  /** Fold region measures by screen id. */
  readonly folds: Map<Id, FoldMeasure>;
  /** Shown items by sequence and place, so both passes see the same. */
  readonly items: Map<Seq, Map<string, ReadonlyArray<ShownItem>>>;
  readonly boxes: Map<Id, Box>;
  readonly regions: HitRegion[];
  readonly nodes: LayoutNode[];
  /** Natural and smallest widths of branch bodies, by mode and screen id (ADR-0065). */
  readonly probes: Map<string, number>;
  /** Whether comments are drawn (`view.comments`, ADR-0069). */
  readonly isCommentShown: boolean;
  /** What stands before every line of a comment, and its width with the space after it. */
  readonly commentMark: { readonly text: string; readonly width: number };
  /** The measured comments that are drawn, by screen id, with the heights of their strips. */
  readonly commentTexts: Map<Id, { readonly text: TextSize; readonly height: number }>;
  /** The placed comments, by screen id or diagram id. */
  readonly comments: Map<Id, PlacedComment>;
  /** What is drawn without its comment, as comments are off. */
  readonly hiddenComments: Id[];
};

/** No width cap: the text breaks at `\n` only (UX LT1). */
const noCap = Number.POSITIVE_INFINITY;

/**
 * Lays out a document: every block's bounding box, the click regions and what to draw
 * (02-layout 1). Pure: the same document gives the same result (R-FMT-03). The fixed words
 * ("true" / "false") are in the document's drawing language `settings.locale` (ADR-0041).
 * Folded branches, loop bodies and fold regions, opened call blocks and name bands follow the
 * view state (02-layout 1.6); ids the view names that are gone are ignored.
 */
export function layout(doc: Doc): LayoutResult {
  const context = contextOf(doc);

  const headStyle = doc.content.settings.headStyle;
  const measuredDiagrams = doc.content.diagrams.map((diagram) =>
    measureDiagram(context, diagram, headStyle),
  );
  const arrangement = doc.content.diagrams.some((d) => d.position !== undefined)
    ? arrangeByHand(measuredDiagrams)
    : arrange(measuredDiagrams);

  const placed: DiagramLayout[] = [];
  for (const { measure, x, y } of arrangement.placed) {
    const { diagram, width, headHeight, bodyHeight, headText, commentText } = measure;
    const box: Box = { x: paper + x, y: paper + y, width, height: headHeight + bodyHeight };
    let head: Box | null = null;
    const comment = placeDiagramComment(context, measure, box, headStyle);
    if (diagram.comment !== undefined && commentText === null) {
      context.hiddenComments.push(diagram.id);
    }
    if (diagram.head === null && comment !== null) {
      context.nodes.push({ kind: 'diagramComment', id: diagram.id, comment });
    }
    if (diagram.head !== null && headText !== null) {
      head = { x: box.x, y: box.y, width, height: headHeight };
      context.nodes.push({
        kind: 'diagramHead',
        id: diagram.id,
        headKind: diagram.head.kind,
        label: headLabel(context.locale, diagram.head.kind),
        style: headStyle,
        box: head,
        text: placedText(headText),
        ...(comment === null ? {} : { comment }),
      });
      context.regions.push({ kind: 'diagramHead', diagramId: diagram.id, box: head });
    }
    const body: Box = { x: box.x, y: box.y + headHeight, width, height: bodyHeight };
    placeSeq(context, diagram.body, body, topLevel, noInsets, false);
    context.boxes.set(diagram.id, box);
    placed.push({ id: diagram.id, box, head, body });
  }

  return {
    width: paper + arrangement.width + paper,
    height: paper + arrangement.height + paper,
    diagrams: placed,
    boxes: context.boxes,
    regions: context.regions,
    comments: context.comments,
    hiddenComments: context.hiddenComments,
    nodes: context.nodes,
  };
}

/**
 * Places the comment of a diagram (ADR-0069): at the bottom of the header, under the name, or
 * above the body when there is no header. A header like a title and a diagram without one have it
 * on the paper, in line with the diagram's left edge.
 */
function placeDiagramComment(
  context: Context,
  measure: DiagramMeasure,
  box: Box,
  headStyle: 'shape' | 'title',
): PlacedComment | null {
  const { diagram, commentText, headHeight } = measure;
  if (commentText === null) {
    return null;
  }
  const isOnPaper = diagram.head === null || headStyle === 'title';
  const below = isOnPaper ? geometry['size.title-gap'] : padY;
  const y = box.y + headHeight - below - commentText.height;
  const x = isOnPaper ? box.x : box.x + padX;
  const { text: mark, width: markWidth } = context.commentMark;
  const comment: PlacedComment = {
    box: { x: box.x, y, width: box.width, height: commentText.height },
    mark: { text: mark, x },
    at: { x: x + markWidth, y },
    text: placedText(commentText),
  };
  context.comments.set(diagram.id, comment);
  return comment;
}

function contextOf(doc: Doc): Context {
  const mark = lineCommentMark(doc.content.settings.textKind);
  const diagrams = new Map(doc.content.diagrams.map((diagram) => [diagram.id, diagram]));
  return {
    locale: doc.content.settings.locale,
    ifLabels: doc.content.settings.ifLabels,
    shown: shownView(doc.view),
    words: { locale: doc.content.settings.locale, resultSymbol: doc.view.resultSymbol, diagrams },
    calls: callsOf(doc.content.diagrams),
    measures: new Map(),
    folds: new Map(),
    items: new Map(),
    boxes: new Map(),
    regions: [],
    nodes: [],
    probes: new Map(),
    isCommentShown: doc.view.comments,
    commentMark: { text: mark, width: measureLine(`${mark} `, fontSizes.body) },
    commentTexts: new Map(),
    comments: new Map(),
    hiddenComments: [],
  };
}

/**
 * The smallest width a diagram can be drawn at: every text cell holds six characters (UX LT3,
 * ADR-0065). A set width below it is drawn at this width; the editor stops a drag here. `null`
 * when the document has no such diagram.
 */
export function smallestDiagramWidth(doc: Doc, diagramId: Id): number | null {
  const diagram = doc.content.diagrams.find((each) => each.id === diagramId);
  if (diagram === undefined) {
    return null;
  }
  return measureDiagramAt(contextOf(doc), diagram, doc.content.settings.headStyle, 0).width;
}

function callsOf(diagrams: ReadonlyArray<Diagram>): ReadonlyMap<Id, Call> {
  const calls = new Map<Id, Call>();
  const visit = (seq: Seq): void => {
    for (const block of seq.blocks) {
      if (block.kind === 'call') {
        calls.set(block.id, block);
      }
      for (const inner of innerSeqs(block)) {
        visit(inner);
      }
    }
  };
  for (const diagram of diagrams) {
    visit(diagram.body);
  }
  return calls;
}

/** A diagram measured as a whole: its header and body heights and its width (02-layout 1.5). */
type DiagramMeasure = {
  readonly diagram: Diagram;
  readonly width: number;
  /** The height above the body: the header and the comment. */
  readonly headHeight: number;
  readonly bodyHeight: number;
  /** The measured header text, or `null` without a header. */
  readonly headText: TextSize | null;
  /** The measured comment, or `null` when there is none to draw. */
  readonly commentText: TextSize | null;
};

/**
 * Measures a diagram. With a set width (ADR-0065) it is first measured at its smallest width, then
 * at the set width (never below the smallest) as the cap, and is drawn exactly that wide (M116 F1).
 */
function measureDiagram(
  context: Context,
  diagram: Diagram,
  headStyle: 'shape' | 'title',
): DiagramMeasure {
  if (diagram.width === undefined) {
    return measureDiagramAt(context, diagram, headStyle, noCap);
  }
  const smallest = measureDiagramAt(context, diagram, headStyle, 0).width;
  const width = Math.max(diagram.width, smallest);
  const measure = measureDiagramAt(context, diagram, headStyle, width);
  return { ...measure, width: Math.max(width, measure.width) };
}

function measureDiagramAt(
  context: Context,
  diagram: Diagram,
  headStyle: 'shape' | 'title',
  cap: number,
): DiagramMeasure {
  const body = measureSeq(context, diagram.body, topLevel, noInsets, cap);
  let width = Math.max(body.width, diagramMinWidth);
  // On the paper the comment lines up with the diagram's left edge; in a hat or an arch it has
  // the padding of the name.
  const commentRoom =
    context.commentMark.width + (diagram.head === null || headStyle === 'title' ? 0 : 2 * padX);
  const commentText =
    diagram.comment === undefined || !context.isCommentShown
      ? null
      : measureText(diagram.comment, fontSizes.body, cap - commentRoom);
  const commentLines = commentText?.height ?? 0;
  if (commentText !== null) {
    width = Math.max(width, commentText.width + commentRoom);
  }
  if (diagram.head === null) {
    const headHeight = commentText === null ? 0 : commentLines + geometry['size.title-gap'];
    return { diagram, width, headHeight, bodyHeight: body.height, headText: null, commentText };
  }
  let headHeight: number;
  let text: TextSize;
  if (headStyle === 'title') {
    // A label line, the bold name, and a gap above the rule. The text lines up with the
    // diagram's left edge, so no padding is added (visual design 5).
    text = measureText(diagram.head.text, fontSizes.body, cap);
    const label = measureLine(headLabel(context.locale, diagram.head.kind), fontSizes.secondary);
    width = Math.max(width, text.width, label);
    headHeight =
      geometry['size.title-tag'] + text.height + commentLines + geometry['size.title-gap'];
  } else {
    const room = 2 * padX + geometry['size.hat-room'];
    text = measureText(diagram.head.text, fontSizes.body, cap - room);
    width = Math.max(width, text.width + room);
    headHeight = geometry['size.hat'] + text.height + commentLines + 2 * padY;
  }
  return { diagram, width, headHeight, bodyHeight: body.height, headText: text, commentText };
}

/** The small label above a header drawn like a title, in the drawing language (ADR-0041). */
export function headLabel(locale: Locale, kind: 'event' | 'method'): string {
  return drawingMessage(locale, `head.${kind}`);
}

type Placed = { readonly measure: DiagramMeasure; readonly x: number; readonly y: number };
type Stacked = { readonly width: number; readonly height: number; readonly placed: Placed[] };

/**
 * Places the diagrams (02-layout 1.7): Events and diagrams without a header on the left, Methods
 * on the right. Each group is stacked top to bottom and wraps into a new column past the column
 * height. The column height is chosen, in 4px steps, so the whole picture is closest to 16 : 10.
 * Coordinates are relative to the paper margin.
 */
function arrange(measures: ReadonlyArray<DiagramMeasure>): Stacked {
  const left = measures.filter((m) => m.diagram.head?.kind !== 'method');
  const right = measures.filter((m) => m.diagram.head?.kind === 'method');
  const heightOf = (m: DiagramMeasure): number => m.headHeight + m.bodyHeight;
  const tallest = Math.max(0, ...measures.map(heightOf));
  const oneColumn = (group: ReadonlyArray<DiagramMeasure>): number =>
    sum(group.map(heightOf)) + Math.max(0, group.length - 1) * diagramGap;
  const lowest = Math.max(geometry['size.column-min'], tallest);
  const highest = Math.max(lowest, oneColumn(left), oneColumn(right));

  const tryLimit = (limit: number) => {
    const a = stack(left, limit, heightOf);
    const b = stack(right, limit, heightOf);
    const gap = a.width > 0 && b.width > 0 ? geometry['space.kind-gap'] : 0;
    const width = a.width + gap + b.width;
    const height = Math.max(a.height, b.height);
    const score = height === 0 ? 0 : Math.abs(width / height - 1.6);
    return { score, a, b, width, height };
  };
  let best = tryLimit(lowest);
  for (let limit = lowest + 4; limit <= highest + 3; limit += 4) {
    const candidate = tryLimit(limit);
    if (candidate.score < best.score - 1e-9) {
      best = candidate;
    }
  }
  const shift =
    best.a.width + (best.a.width > 0 && best.b.width > 0 ? geometry['space.kind-gap'] : 0);
  return {
    width: best.width,
    height: best.height,
    placed: [...best.a.placed, ...best.b.placed.map((p) => ({ ...p, x: p.x + shift }))],
  };
}

/** A diagram's box for `resolveDiagramOverlaps`: where it wants to be and how big it is. */
export type DiagramBox = {
  readonly id: Id;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
};

/**
 * Pushes diagrams apart so none overlaps another (ADR-0066). Two boxes overlap when they are
 * closer than `space.diagram` on both axes (the gap counts as part of the box). The items are
 * placed one by one: `first` (when given) first, then by wanted y, then x, then the given order.
 * An item that overlaps one already placed moves right (to its right edge + the gap) or down
 * (to its bottom edge + the gap), whichever is the shorter way (a tie goes down), and again until
 * it overlaps none. Pure and deterministic. The result has the place of every item by id.
 */
export function resolveDiagramOverlaps(
  items: ReadonlyArray<DiagramBox>,
  first?: Id,
): Map<Id, { x: number; y: number }> {
  const order = items
    .map((item, index) => ({ item, index }))
    .sort((a, b) => {
      const aFirst = a.item.id === first ? 0 : 1;
      const bFirst = b.item.id === first ? 0 : 1;
      return aFirst - bFirst || a.item.y - b.item.y || a.item.x - b.item.x || a.index - b.index;
    });
  const placed: DiagramBox[] = [];
  const result = new Map<Id, { x: number; y: number }>();
  for (const { item } of order) {
    let x = item.x;
    let y = item.y;
    for (;;) {
      const hit = placed.find(
        (p) =>
          x < p.x + p.width + diagramGap &&
          p.x < x + item.width + diagramGap &&
          y < p.y + p.height + diagramGap &&
          p.y < y + item.height + diagramGap,
      );
      if (hit === undefined) {
        break;
      }
      const right = hit.x + hit.width + diagramGap - x;
      const down = hit.y + hit.height + diagramGap - y;
      if (right < down) {
        x += right;
      } else {
        y += down;
      }
    }
    placed.push({ ...item, x, y });
    result.set(item.id, { x, y });
  }
  return result;
}

/**
 * Places the diagrams of a document arranged by hand (ADR-0066): each at its `position`, a
 * diagram without one directly below the one before it in the document (the first at 0, 0).
 * Overlaps are pushed apart (`resolveDiagramOverlaps`). Events and Methods are not separated.
 * Coordinates are relative to the paper margin, so the leftmost and topmost diagram sit on it.
 */
function arrangeByHand(measures: ReadonlyArray<DiagramMeasure>): Stacked {
  const wanted: DiagramBox[] = [];
  let previous: DiagramBox | null = null;
  for (const measure of measures) {
    const height = measure.headHeight + measure.bodyHeight;
    const at: { x: number; y: number } =
      measure.diagram.position ??
      (previous === null
        ? { x: 0, y: 0 }
        : { x: previous.x, y: previous.y + previous.height + diagramGap });
    const box: DiagramBox = { id: measure.diagram.id, ...at, width: measure.width, height };
    wanted.push(box);
    previous = box;
  }
  const resolved = resolveDiagramOverlaps(wanted);
  const at = (measure: DiagramMeasure): { x: number; y: number } =>
    resolved.get(measure.diagram.id) ?? { x: 0, y: 0 };
  const minX = measures.reduce((least, m) => Math.min(least, at(m).x), Infinity);
  const minY = measures.reduce((least, m) => Math.min(least, at(m).y), Infinity);
  const placed: Placed[] = measures.map((measure) => ({
    measure,
    x: at(measure).x - minX,
    y: at(measure).y - minY,
  }));
  return {
    width: placed.reduce((most, p) => Math.max(most, p.x + p.measure.width), -Infinity),
    height: placed.reduce(
      (most, p) => Math.max(most, p.y + p.measure.headHeight + p.measure.bodyHeight),
      -Infinity,
    ),
    placed,
  };
}

/** Stacks one group in columns no taller than `limit` (the first diagram of a column may be). */
function stack(
  group: ReadonlyArray<DiagramMeasure>,
  limit: number,
  heightOf: (m: DiagramMeasure) => number,
): Stacked {
  let x = 0;
  let y = 0;
  let widest = 0;
  let bottom = 0;
  const placed: Placed[] = [];
  for (const measure of group) {
    const height = heightOf(measure);
    if (y > 0 && y + height > limit) {
      x += widest + diagramGap;
      y = 0;
      widest = 0;
    }
    placed.push({ measure, x, y });
    widest = Math.max(widest, measure.width);
    bottom = Math.max(bottom, y + height);
    y += height + diagramGap;
  }
  return { width: group.length > 0 ? x + widest : 0, height: bottom, placed };
}

// What a sequence shows.

function itemsOf(context: Context, seq: Seq, at: ShownAt): ReadonlyArray<ShownItem> {
  let byPlace = context.items.get(seq);
  if (byPlace === undefined) {
    byPlace = new Map();
    context.items.set(seq, byPlace);
  }
  let items = byPlace.get(at.prefix);
  if (items === undefined) {
    items = shownItems(seq, at, context.shown);
    byPlace.set(at.prefix, items);
  }
  return items;
}

/** Where an opened call block shows its Method, or `null` when it is not opened (or cannot be). */
function openedInside(context: Context, block: Call, at: ShownAt): ShownAt | null {
  const id = screenId(at.prefix, block.id);
  if (!context.shown.opened.has(id) || block.target.kind !== 'local') {
    return null;
  }
  const method = context.words.diagrams.get(block.target.diagram);
  const outermost = at.site === null ? block : context.calls.get(at.site.call);
  if (method?.head?.kind !== 'method' || outermost === undefined) {
    return null;
  }
  return insideCall(at, block, id, method, outermost);
}

/**
 * Whether an item will be drawn with a border, known before it is measured: an unfolded fold
 * region, or a call block that is opened.
 */
function willBeFramed(context: Context, item: ShownItem, at: ShownAt): boolean {
  if (item.kind === 'fold') {
    return !item.fold.isFolded;
  }
  return item.block.kind === 'call' && openedInside(context, item.block, at) !== null;
}

/** Whether an item is drawn with a border: an unfolded fold region's frame, an opened call. */
function isFramed(context: Context, item: ShownItem, at: ShownAt): boolean {
  if (item.kind === 'fold') {
    return !item.fold.isFolded;
  }
  return (
    item.block.kind === 'call' &&
    context.measures.get(screenId(at.prefix, item.block.id))?.kind === 'peek'
  );
}

/**
 * The name drawn for a fold region: its own name, or the default name "the first block's text
 * and n more" (interaction rules "접기 · 펼치기"), in the drawing language.
 */
export function foldLabel(
  words: CallTextContext,
  fold: { readonly name?: string; readonly blocks: ReadonlyArray<Block> },
): { readonly text: string; readonly isNamed: boolean } {
  if (fold.name !== undefined && fold.name !== '') {
    return { text: fold.name, isNamed: true };
  }
  return { text: defaultFoldName(words, fold.blocks), isNamed: false };
}

/** What a block contributes to the default name of a fold region: its text, or what it shows. */
function nameText(words: CallTextContext, block: Block): string {
  switch (block.kind) {
    case 'call':
      return callText(words, block);
    case 'endless':
      return drawingMessage(words.locale, 'endless.name');
    case 'process':
    case 'if':
    case 'case':
    case 'while':
    case 'doWhile':
    case 'exit':
    case 'parallel':
      return block.text;
    case 'try':
      // Its words are fixed English (R-BLK-16).
      return 'try';
  }
}

/** The default name of a region holding `blocks`: "the first block's text and n more". */
export function defaultFoldName(words: CallTextContext, blocks: ReadonlyArray<Block>): string {
  const [first] = blocks;
  const raw = first === undefined ? '' : nameText(words, first);
  const text = raw.split('\n')[0] ?? '';
  const shown = text === '' ? drawingMessage(words.locale, 'fold.empty') : text;
  const rest = blocks.length - 1;
  if (rest === 0) {
    return shown;
  }
  const key = rest === 1 ? 'fold.moreOne' : 'fold.more';
  return drawingMessage(words.locale, key, { text: shown, count: rest });
}

/** The words of a folded row: "n blocks" in the drawing language. */
function foldedWords(context: Context, seq: Seq): string {
  const count = countBlocks(seq);
  const key = count === 1 ? 'folded.countOne' : 'folded.count';
  return drawingMessage(context.locale, key, { count });
}

// Pass 1: measure (inside out).

/**
 * Measures a sequence. `insets` is how far framed items sit inside the frame around the sequence,
 * however many control blocks lie between: they are inset at the sides the sequence reaches, and
 * two framed items in a row keep a gap (02-layout 1.6).
 */
function measureSeq(context: Context, seq: Seq, at: ShownAt, insets: Insets, cap: number): Size {
  return measureItems(context, itemsOf(context, seq, at), at, insets, cap);
}

/** `cap` is the widest the sequence may be: its items wrap their text inside it (ADR-0065). */
function measureItems(
  context: Context,
  items: ReadonlyArray<ShownItem>,
  at: ShownAt,
  insets: Insets,
  cap: number,
): Size {
  let width = 0;
  let height = 0;
  let wasFramed = false;
  items.forEach((item, index) => {
    const isLast = index === items.length - 1;
    const itemCap = willBeFramed(context, item, at) ? cap - insets.left - insets.right : cap;
    const size = measureItem(context, item, at, insetsOfItem(insets, isLast), itemCap);
    const framed = isFramed(context, item, at);
    width = Math.max(width, size.width + (framed ? insets.left + insets.right : 0));
    height += size.height + (framed && wasFramed ? gapBetweenFrames : 0);
    if (framed && isLast) {
      height += insets.bottom;
    }
    wasFramed = framed;
  });
  return { width, height };
}

/** Two frames in a row: the shared line splits into two, with a 1px gap between (02-layout 1.6). */
const gapBetweenFrames = 1 + nestGap;

function measureItem(
  context: Context,
  item: ShownItem,
  at: ShownAt,
  insets: Insets,
  cap: number,
): Size {
  if (item.kind === 'block') {
    return measureBlock(context, item.block, at, insets, cap);
  }
  return measureFold(context, item.fold, item.items, at, cap);
}

function measureFold(
  context: Context,
  fold: ShownFold,
  items: ReadonlyArray<ShownItem>,
  at: ShownAt,
  cap: number,
): Size {
  const label = foldLabel(context.words, fold);
  let measure: FoldMeasure;
  if (fold.isFolded) {
    const name = measureText(label.text, fontSizes.body, cap - 2 * padX - foldIconRoom);
    measure = {
      kind: 'cell',
      name,
      isNamed: label.isNamed,
      width: name.width + 2 * padX + foldIconRoom,
      height: name.height + 2 * padY + foldExtraHeight,
    };
  } else {
    const inner = measureItems(context, items, at, insetsOfFrame(nestInset), cap);
    // The band holds one line: cut to fit a set width (ADR-0065).
    const text = fitLine(oneLine(label.text), cap - bandTextWidth(0), fontSizes.secondary);
    const nameWidth = measureLine(text, fontSizes.secondary);
    measure = {
      kind: 'frame',
      name: { lines: [text], width: nameWidth },
      isNamed: label.isNamed,
      width: Math.max(inner.width, bandTextWidth(nameWidth)),
      height: band + inner.height,
    };
  }
  context.folds.set(fold.screenId, measure);
  return measure;
}

/** The smallest width of a band holding text this wide: room, the triangle, the text, padding. */
function bandTextWidth(textWidth: number): number {
  return bandTextX + bandIconRoom + textWidth + padX;
}

function oneLine(text: string): string {
  return text.replace(/\r\n|\r|\n/g, ' ');
}

function measureBlock(
  context: Context,
  block: Block,
  at: ShownAt,
  insets: Insets,
  cap: number,
): Measure {
  const id = screenId(at.prefix, block.id);
  const shape = measureBlockOnce(context, block, at, insets, cap);
  let measure = shape;
  if (block.comment !== undefined && context.isCommentShown) {
    // The comment is a strip above the block's own shape, whatever the kind (ADR-0069).
    const room = context.commentMark.width + 2 * padX + (shape.kind === 'call' ? 2 * callBar : 0);
    const text = measureText(block.comment, fontSizes.body, cap - room);
    const height = commentHeight(block, shape, text);
    context.commentTexts.set(id, { text, height });
    measure = {
      ...shape,
      width: Math.max(shape.width, text.width + room),
      height: height + shape.height,
    };
  }
  context.measures.set(id, measure);
  return measure;
}

function measureBlockOnce(
  context: Context,
  block: Block,
  at: ShownAt,
  insets: Insets,
  cap: number,
): Measure {
  switch (block.kind) {
    case 'process': {
      const text = measureText(block.text, fontSizes.body, cap - 2 * padX);
      return {
        kind: 'process',
        text,
        width: Math.max(blockMinWidth, text.width + 2 * padX),
        height: text.height + 2 * padY,
      };
    }
    case 'exit': {
      const text = measureText(block.text, fontSizes.body, cap - exitWedge - 2 * padX);
      return {
        kind: 'exit',
        text,
        width: Math.max(blockMinWidth, exitWedge + text.width + 2 * padX),
        height: text.height + 2 * padY,
      };
    }
    case 'call':
      return measureCall(context, block, at, cap);
    case 'while':
    case 'doWhile':
      return measureLoop(context, block, at, insets, cap);
    case 'endless':
      return measureEndless(context, block, at, insets, cap);
    case 'parallel':
      return measureParallel(context, block, at, insets, cap);
    case 'try':
      return measureTry(context, block, at, insets, cap);
    case 'if':
      return measureIf(context, block, at, insets, cap);
    case 'case':
      return measureCase(context, block, at, insets, cap);
  }
}

/**
 * Measures the body of a branch or loop: one row "⋯ n blocks" when it is folded (R-EDIT-13),
 * otherwise its sequence.
 */
function measureBody(
  context: Context,
  owner: Id,
  seq: Seq,
  at: ShownAt,
  insets: Insets,
  cap: number,
): Size {
  if (isFoldedAt(context.shown.folded, at.prefix, owner)) {
    return {
      width:
        padX + foldedDotsRoom + measureLine(foldedWords(context, seq), fontSizes.secondary) + padX,
      height: line + 2 * padY,
    };
  }
  return measureSeq(context, seq, at, insets, cap);
}

/** One column of an If, Case or parallel block, for sharing a width cap among them. */
type ColumnSpec = {
  /** The branch's id; `null` for the drawn default cell of a Case without one. */
  readonly owner: Id | null;
  readonly seq: Seq | null;
  readonly insets: Insets;
  /** The label above the column, or `null` for a parallel block's column. */
  readonly label: string | null;
};

/**
 * The width of a branch body at no cap (`natural`) or at its smallest (`smallest`), worked out
 * once per layout (ADR-0065).
 */
function probeBody(
  context: Context,
  column: ColumnSpec,
  at: ShownAt,
  mode: 'natural' | 'smallest',
): number {
  if (column.owner === null || column.seq === null) {
    return emptyBlockSize.width;
  }
  const key = `${mode}:${screenId(at.prefix, column.owner)}`;
  let width = context.probes.get(key);
  if (width === undefined) {
    const cap = mode === 'natural' ? noCap : 0;
    width = measureBody(context, column.owner, column.seq, at, column.insets, cap).width;
    context.probes.set(key, width);
  }
  return width;
}

/** The smallest width of a column at a cap: its body, and its label (cut to fit) plus room. */
function capColumnWidth(bodyWidth: number, label: string | null, cap: number): number {
  if (label === null) {
    return bodyWidth;
  }
  return columnWidth(bodyWidth, fitLine(label, cap - labelRoom, fontSizes.secondary));
}

/**
 * Shares a width cap among the columns of a block (ADR-0065, M116 D1): when their natural widths
 * do not fit, the widest columns are narrowed first (water-filling), none below its smallest
 * width. `isNarrowed` says the caps were cut, so each column is placed at its cap.
 */
function columnCaps(
  context: Context,
  columns: ReadonlyArray<ColumnSpec>,
  at: ShownAt,
  cap: number,
): { readonly caps: ReadonlyArray<number>; readonly isNarrowed: boolean } {
  if (cap === noCap) {
    return { caps: columns.map(() => noCap), isNarrowed: false };
  }
  const smallest = columns.map((column) =>
    capColumnWidth(probeBody(context, column, at, 'smallest'), column.label, 0),
  );
  if (sum(smallest) >= cap) {
    return { caps: smallest, isNarrowed: true };
  }
  const natural = columns.map((column) =>
    capColumnWidth(probeBody(context, column, at, 'natural'), column.label, noCap),
  );
  if (sum(natural) <= cap) {
    return { caps: natural, isNarrowed: false };
  }
  return { caps: waterFill(cap, natural, smallest), isNarrowed: true };
}

/**
 * Widths no wider than a level and no narrower than their smallest, adding up to `total`: the
 * highest whole level that fits, then the px left over one by one to the columns at that level,
 * from the left (M116 D1). The caller makes sure `sum(smallest) < total < sum(natural)`.
 */
export function waterFill(
  total: number,
  natural: ReadonlyArray<number>,
  smallest: ReadonlyArray<number>,
): number[] {
  const at = (level: number): number[] =>
    natural.map((width, index) => Math.max(smallest[index] ?? 0, Math.min(width, level)));
  let low = 0;
  let high = Math.max(0, ...natural);
  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    if (sum(at(middle)) <= total) {
      low = middle;
    } else {
      high = middle - 1;
    }
  }
  const widths = at(low);
  let left = total - sum(widths);
  widths.forEach((width, index) => {
    if (left > 0 && width === low && (natural[index] ?? 0) > low) {
      widths[index] = width + 1;
      left -= 1;
    }
  });
  return widths;
}

/**
 * Measures the columns at their caps. A narrowed column is placed at its cap, so the columns fill
 * the width they were given (M116 D1).
 */
function measureColumns(
  context: Context,
  columns: ReadonlyArray<ColumnSpec>,
  at: ShownAt,
  cap: number,
): {
  readonly widths: ReadonlyArray<number>;
  readonly labels: ReadonlyArray<string>;
  readonly bodyHeight: number;
} {
  const { caps, isNarrowed } = columnCaps(context, columns, at, cap);
  const widths: number[] = [];
  const labels: string[] = [];
  let bodyHeight = 0;
  columns.forEach((column, index) => {
    const columnCap = caps[index] ?? noCap;
    const size =
      column.owner === null || column.seq === null
        ? emptyBlockSize
        : measureBody(context, column.owner, column.seq, at, column.insets, columnCap);
    const label =
      column.label === null
        ? ''
        : fitLine(column.label, columnCap - labelRoom, fontSizes.secondary);
    const width = column.label === null ? size.width : columnWidth(size.width, label);
    widths.push(isNarrowed ? Math.max(width, columnCap) : width);
    labels.push(label);
    bodyHeight = Math.max(bodyHeight, size.height);
  });
  return { widths, labels, bodyHeight };
}

function measureLoop(
  context: Context,
  block: While | DoWhile,
  at: ShownAt,
  insets: Insets,
  cap: number,
): Measure {
  const text = measureText(block.text, fontSizes.body, cap - 2 * padX);
  const headHeight = text.height + 2 * padY;
  const body = measureBody(
    context,
    block.id,
    block.body,
    at,
    insetsOfLoopBody(insets, block),
    cap - loopStrip,
  );
  return {
    kind: 'loop',
    text,
    headHeight,
    width: Math.max(text.width + 2 * padX, loopStrip + body.width),
    height: headHeight + body.height,
  };
}

function measureEndless(
  context: Context,
  block: Endless,
  at: ShownAt,
  insets: Insets,
  cap: number,
): Measure {
  const body = measureBody(
    context,
    block.id,
    block.body,
    at,
    insetsOfEndlessBody(insets),
    cap - loopStrip,
  );
  return {
    kind: 'endless',
    width: loopStrip + body.width,
    height: loopStrip + body.height + loopStrip,
  };
}

/** The words of a Try's bands, in order: `try`, `catch label` for each catch, `finally`. */
function tryBandWords(block: Try, catchLabels: ReadonlyArray<string>): ReadonlyArray<string> {
  return [
    'try',
    ...catchLabels.map((label) => (label === '' ? 'catch' : `catch ${label}`)),
    ...(block.finally === null ? [] : ['finally']),
  ];
}

/** A catch label as drawn: one line, cut to fit after `catch ` in a set width (ADR-0065). */
function catchLabelLine(label: string, cap: number): string {
  return fitLine(oneLine(label), cap - 2 * padX - measureLine('catch '));
}

function measureTry(
  context: Context,
  block: Try,
  at: ShownAt,
  insets: Insets,
  cap: number,
): Measure {
  const catchLabels = block.catches.map((item) => catchLabelLine(item.label, cap));
  const bandTexts = tryBandWords(block, catchLabels).map((words) => measureText(words));
  const bandHeights = bandTexts.map((text) => text.height + 2 * padY);
  const bodies: (readonly [Id, Seq])[] = [
    [block.id, block.body],
    ...block.catches.map((item): readonly [Id, Seq] => [item.id, item.body]),
    ...(block.finally === null ? [] : [[block.finally.id, block.finally.body] as const]),
  ];
  const bodyHeights: number[] = [];
  let bodyWidth = 0;
  bodies.forEach(([owner, seq], index) => {
    const size = measureBody(
      context,
      owner,
      seq,
      at,
      insetsOfTryBody(insets, index === bodies.length - 1),
      cap - loopStrip,
    );
    bodyHeights.push(size.height);
    bodyWidth = Math.max(bodyWidth, size.width);
  });
  const textWidth = Math.max(...bandTexts.map((text) => text.width)) + 2 * padX;
  return {
    kind: 'try',
    bandHeights,
    bandTexts,
    catchLabels,
    bodyHeights,
    width: Math.max(textWidth, loopStrip + bodyWidth),
    height: sum(bandHeights) + sum(bodyHeights),
  };
}

function measureParallel(
  context: Context,
  block: Parallel,
  at: ShownAt,
  insets: Insets,
  cap: number,
): Measure {
  const text = measureText(block.text, fontSizes.body, cap - 2 * padX - 2 * parallelBand);
  // The top band is thin without text, as high as a condition cell with it (sketch M84 D2).
  const topHeight = block.text === '' ? parallelBand : text.height + 2 * padY;
  const count = block.branches.length;
  const columns = block.branches.map((branch, column): ColumnSpec => ({
    owner: branch.id,
    seq: branch.body,
    insets: insetsOfParallelColumn(insets, column, count),
    label: null,
  }));
  const measured = measureColumns(context, columns, at, cap);
  const columnWidths = measured.widths;
  const bodyHeight = measured.bodyHeight;
  // The text keeps clear of the cut ends of the top band.
  const textWidth = block.text === '' ? 0 : text.width + 2 * padX + 2 * parallelBand;
  return {
    kind: 'parallel',
    text,
    topHeight,
    columnWidths,
    width: Math.max(textWidth, 2 * parallelBand + blockMinWidth, sum(columnWidths)),
    height: topHeight + bodyHeight + parallelBand,
  };
}

/** The smallest width of a branch column: its sequence, or its label plus room (02-layout 1.4). */
function columnWidth(sequenceWidth: number, label: string): number {
  return Math.max(sequenceWidth, measureLine(label, fontSizes.secondary) + labelRoom);
}

function measureIf(context: Context, block: If, at: ShownAt, insets: Insets, cap: number): Measure {
  const extra = 2 * padX + geometry['size.if-head-extra'];
  const text = measureText(block.text, fontSizes.body, cap - extra);
  const headHeight = text.height + 2 * padY + geometry['size.if-label'];
  const headWidth = text.width + extra;
  const columns: ReadonlyArray<ColumnSpec> = [
    {
      owner: block.yes.id,
      seq: block.yes.body,
      insets: insetsOfColumn(insets, 0, 2),
      label: block.yes.label ?? ifBranchWord(context.locale, context.ifLabels, 'yes'),
    },
    {
      owner: block.no.id,
      seq: block.no.body,
      insets: insetsOfColumn(insets, 1, 2),
      label: block.no.label ?? ifBranchWord(context.locale, context.ifLabels, 'no'),
    },
  ];
  const measured = measureColumns(context, columns, at, cap);
  const labels = [measured.labels[0] ?? '', measured.labels[1] ?? ''] as const;
  const branchWidths = [measured.widths[0] ?? 0, measured.widths[1] ?? 0] as const;
  return {
    kind: 'if',
    text,
    headHeight,
    labels,
    branchWidths,
    width: Math.max(headWidth, branchWidths[0] + branchWidths[1]),
    height: headHeight + measured.bodyHeight,
  };
}

function measureCase(
  context: Context,
  block: Case,
  at: ShownAt,
  insets: Insets,
  cap: number,
): Measure {
  const extra = 2 * padX + geometry['size.case-head-extra'];
  const text = measureText(block.text, fontSizes.body, cap - extra);
  const headHeight = text.height + 2 * padY + geometry['size.case-label'];
  const headWidth = text.width + extra;
  // The default column is always drawn, also empty, so it is the last one (UX CD1).
  const count = block.arms.length + 1;
  const columns: ColumnSpec[] = block.arms.map((arm, column) => ({
    owner: arm.id,
    seq: arm.body,
    insets: insetsOfColumn(insets, column, count),
    label: arm.label,
  }));
  columns.push({
    owner: block.otherwise?.id ?? null,
    seq: block.otherwise?.body ?? null,
    insets: insetsOfColumn(insets, count - 1, count),
    label: block.otherwise?.label ?? drawingMessage(context.locale, 'case.default'),
  });
  const measured = measureColumns(context, columns, at, cap);
  const labels = measured.labels;
  const columnWidths = measured.widths;
  const bodyHeight = measured.bodyHeight;
  return {
    kind: 'case',
    text,
    headHeight,
    labels,
    columnWidths,
    width: Math.max(headWidth, sum(columnWidths)),
    height: headHeight + bodyHeight,
  };
}

function measureCall(context: Context, block: Call, at: ShownAt, cap: number): Measure {
  const parts = callParts(context.words, block);
  const inside = openedInside(context, block, at);
  if (inside !== null && block.target.kind === 'local') {
    const method = context.words.diagrams.get(block.target.diagram);
    if (method !== undefined) {
      // The called Method wraps inside the calling diagram's width (ADR-0065).
      const inner = measureSeq(context, method.body, inside, insetsOfFrame(peekInset), cap);
      // The band holds one line: cut to fit a set width.
      const shown = fitWords(parts, cap - bandTextWidth(0), fontSizes.secondary);
      const words = measureLine(shown.before + shown.name + shown.after, fontSizes.secondary);
      return {
        kind: 'peek',
        ...shown,
        inside,
        body: method.body,
        width: Math.max(inner.width, bandTextWidth(words)),
        height: band + inner.height,
      };
    }
  }
  const room = 2 * padX + 2 * callBar;
  const width =
    measureLine(parts.before) + measureLine(parts.name) + measureLine(parts.after) + room;
  if (width <= cap) {
    return { kind: 'call', ...parts, width, height: line + 2 * padY };
  }
  // Wrapped like other text, each line keeping the bold name where it falls (ADR-0065).
  const whole = parts.before + parts.name + parts.after;
  const limit = Math.max(cap - room, minimumTextWidth());
  const lines = wrapLine(whole, limit).map((piece) => {
    const words = sliceWords(parts, piece.start, piece.end);
    return piece.isContinuation
      ? { ...words, before: `${continuationIndent}${words.before}` }
      : words;
  });
  const widest = Math.max(
    ...lines.map((each) => measureLine(each.before + each.name + each.after)),
  );
  return {
    kind: 'call',
    ...parts,
    lines,
    width: Math.max(widest + room, blockMinWidth),
    height: lines.length * line + 2 * padY,
  };
}

/** The characters `start` to `end` (code points) of a call's words, keeping the three parts. */
function sliceWords(parts: CallWords, start: number, end: number): CallWords {
  const before = Array.from(parts.before);
  const name = Array.from(parts.name);
  const after = Array.from(parts.after);
  const cut = (characters: ReadonlyArray<string>, offset: number): string =>
    characters
      .slice(Math.max(0, start - offset), Math.max(0, Math.min(characters.length, end - offset)))
      .join('');
  return {
    before: cut(before, 0),
    name: cut(name, before.length),
    after: cut(after, before.length + name.length),
  };
}

/** A call's words cut with `…` to fit one line of `cap` px (ADR-0065). */
function fitWords(parts: CallWords, cap: number, fontSize: number): CallWords {
  const whole = parts.before + parts.name + parts.after;
  const fitted = fitLine(whole, cap, fontSize);
  if (fitted === whole) {
    return parts;
  }
  const kept = sliceWords(parts, 0, Array.from(fitted).length - 1);
  if (kept.after !== '') {
    return { ...kept, after: `${kept.after}${cutMark}` };
  }
  return kept.name !== ''
    ? { ...kept, name: `${kept.name}${cutMark}` }
    : { ...kept, before: `${kept.before}${cutMark}` };
}

// Pass 2: place (outside in).

/**
 * Places a sequence in its box. Every block gets the full width. When the box is taller than the
 * blocks, the leftover height is shared equally and the last item takes the remainder
 * (02-layout 1.3, UX SB1). Framed items sit `insets` inside (02-layout 1.6).
 */
function placeSeq(
  context: Context,
  seq: Seq,
  box: Box,
  at: ShownAt,
  insets: Insets,
  isBranch: boolean,
): void {
  const items = itemsOf(context, seq, at);
  const [only] = items;
  const isEmptyBranch =
    isBranch && items.length === 1 && only?.kind === 'block' && isEmptyBlock(only.block);
  placeItems(context, items, box, at, insets, isEmptyBranch);
}

function placeItems(
  context: Context,
  items: ReadonlyArray<ShownItem>,
  box: Box,
  at: ShownAt,
  insets: Insets,
  isEmptyBranch: boolean,
): void {
  const count = items.length;
  const framed = items.map((item) => isFramed(context, item, at));
  let needed = 0;
  items.forEach((item, index) => {
    needed += itemHeight(context, item, at);
    if (framed[index] === true && framed[index - 1] === true) {
      needed += gapBetweenFrames;
    }
  });
  if (framed[count - 1] === true) {
    needed += insets.bottom;
  }
  const each = Math.floor(Math.max(0, box.height - needed) / count);
  let y = box.y;
  items.forEach((item, index) => {
    const isFrame = framed[index] === true;
    if (isFrame && framed[index - 1] === true) {
      y += gapBetweenFrames;
    }
    const isLast = index === count - 1;
    const height = isLast
      ? box.y + box.height - y - (isFrame ? insets.bottom : 0)
      : itemHeight(context, item, at) + each;
    const left = isFrame ? insets.left : 0;
    const right = isFrame ? insets.right : 0;
    const itemBox: Box = { x: box.x + left, y, width: box.width - left - right, height };
    if (item.kind === 'block') {
      placeBlock(context, item.block, itemBox, at, isEmptyBranch, insetsOfItem(insets, isLast));
    } else {
      placeFold(context, item.fold, item.items, itemBox, at);
    }
    y += height;
  });
}

function itemHeight(context: Context, item: ShownItem, at: ShownAt): number {
  if (item.kind === 'block') {
    return measured(context, screenId(at.prefix, item.block.id)).height;
  }
  return foldMeasured(context, item.fold.screenId).height;
}

function measured(context: Context, id: Id): Measure {
  const measure = context.measures.get(id);
  if (measure === undefined) {
    throw new Error(`Layout: block ${id} was not measured`);
  }
  return measure;
}

function foldMeasured(context: Context, id: Id): FoldMeasure {
  const measure = context.folds.get(id);
  if (measure === undefined) {
    throw new Error(`Layout: fold region ${id} was not measured`);
  }
  return measure;
}

function placeFold(
  context: Context,
  fold: ShownFold,
  items: ReadonlyArray<ShownItem>,
  box: Box,
  at: ShownAt,
): void {
  const measure = foldMeasured(context, fold.screenId);
  context.boxes.set(fold.screenId, box);
  if (measure.kind === 'cell') {
    context.nodes.push({
      kind: 'foldCell',
      id: fold.screenId,
      box,
      name: placedText(measure.name),
      isNamed: measure.isNamed,
    });
    context.regions.push(
      { kind: 'fold', foldId: fold.screenId, isFolded: true, box },
      toggle('fold', fold.screenId, false, box, measure.name.height + 2 * padY),
    );
    for (const block of fold.blocks) {
      hide(context, block, at.prefix, box);
    }
    return;
  }
  const bandBox: Box = { x: box.x, y: box.y, width: box.width, height: band };
  context.regions.push(
    { kind: 'fold', foldId: fold.screenId, isFolded: false, box: bandBox },
    toggle('fold', fold.screenId, true, bandBox, band),
  );
  placeItems(
    context,
    items,
    { x: box.x, y: box.y + band, width: box.width, height: box.height - band },
    at,
    insetsOfFrame(nestInset),
    false,
  );
  // The frame goes over the blocks it holds, so its thick line covers their outer lines.
  context.nodes.push({
    kind: 'foldFrame',
    id: fold.screenId,
    box,
    band: bandBox,
    name: measure.name,
    isNamed: measure.isNamed,
  });
}

/** The click box of a fold triangle at the left of a band or a folded cell. */
function toggle(
  what: 'fold' | 'peek',
  target: Id,
  isOpen: boolean,
  box: Box,
  height: number,
): HitRegion {
  return {
    kind: 'toggle',
    what,
    target,
    isOpen,
    box: { x: box.x + 1, y: box.y, width: toggleWidth, height: Math.min(height, box.height) },
  };
}

/**
 * Gives a block hidden in a folded branch, loop body or region (and everything in it) the box of
 * what is drawn in its place, so selecting it outlines that (02-layout 1.1).
 */
function hide(context: Context, block: Block, prefix: string, box: Box): void {
  context.boxes.set(screenId(prefix, block.id), box);
  for (const inner of innerOwners(block)) {
    context.boxes.set(screenId(prefix, inner.owner), box);
    for (const child of inner.seq.blocks) {
      hide(context, child, prefix, box);
    }
  }
}

/** The sequences inside a block with the ids that own them (branches; a loop owns its body). */
function innerOwners(block: Block): ReadonlyArray<{ readonly owner: Id; readonly seq: Seq }> {
  return childSeqs(block);
}

function placeBlock(
  context: Context,
  block: Block,
  box: Box,
  at: ShownAt,
  isEmptyBranch: boolean,
  insets: Insets,
): void {
  const id = screenId(at.prefix, block.id);
  context.boxes.set(id, box);
  const measuredComment = context.commentTexts.get(id);
  if (measuredComment === undefined) {
    if (block.comment !== undefined) {
      context.hiddenComments.push(id);
    }
    placeShape(context, block, box, at, isEmptyBranch, insets);
    return;
  }
  const strip: Box = { ...box, height: measuredComment.height };
  // A closed call block's comment starts right of its double bar, like its text.
  const x = box.x + padX + (measured(context, id).kind === 'call' ? callBar : 0);
  const { text: mark, width: markWidth } = context.commentMark;
  context.comments.set(id, {
    box: strip,
    mark: { text: mark, x },
    at: { x: x + markWidth, y: box.y + commentTop },
    text: placedText(measuredComment.text),
  });
  const shape: Box = { ...box, y: box.y + strip.height, height: box.height - strip.height };
  placeShape(context, block, shape, at, isEmptyBranch, insets);
  // The comment selects its block, as the block's own shape or header does.
  context.regions.push({ kind: isControlBlock(block) ? 'head' : 'block', blockId: id, box: strip });
}

/** The comment part of a block's node, when its comment is drawn. */
function commentOf(context: Context, id: Id): { readonly comment?: PlacedComment } {
  const comment = context.comments.get(id);
  return comment === undefined ? {} : { comment };
}

/** Places a block's own shape: the whole block, or what is below its comment. */
function placeShape(
  context: Context,
  block: Block,
  box: Box,
  at: ShownAt,
  isEmptyBranch: boolean,
  insets: Insets,
): void {
  const id = screenId(at.prefix, block.id);
  const measure = measured(context, id);
  switch (block.kind) {
    case 'process':
      if (measure.kind === 'process') {
        context.nodes.push({
          kind: 'process',
          id,
          box,
          text: placedText(measure.text),
          isEmptyBranch,
          ...commentOf(context, id),
        });
        context.regions.push({ kind: 'block', blockId: id, box });
      }
      return;
    case 'call':
      if (measure.kind === 'call') {
        context.nodes.push({
          kind: 'call',
          id,
          box,
          before: measure.before,
          name: measure.name,
          after: measure.after,
          ...(measure.lines === undefined ? {} : { lines: measure.lines }),
          ...commentOf(context, id),
        });
        context.regions.push({ kind: 'block', blockId: id, box });
      } else if (measure.kind === 'peek') {
        placePeek(context, id, box, measure);
      }
      return;
    case 'while':
    case 'doWhile':
      if (measure.kind === 'loop') {
        placeLoop(context, block, box, measure, at, insets);
      }
      return;
    case 'exit':
      if (measure.kind === 'exit') {
        context.nodes.push({
          kind: 'exit',
          id,
          box,
          text: placedText(measure.text),
          ...commentOf(context, id),
        });
        context.regions.push({ kind: 'block', blockId: id, box });
      }
      return;
    case 'endless':
      placeEndless(context, block, box, at, insets);
      return;
    case 'try':
      if (measure.kind === 'try') {
        placeTry(context, block, box, measure, at, insets);
      }
      return;
    case 'parallel':
      if (measure.kind === 'parallel') {
        placeParallel(context, block, box, measure, at, insets);
      }
      return;
    case 'if':
      if (measure.kind === 'if') {
        placeIf(context, block, box, measure, at, insets);
      }
      return;
    case 'case':
      if (measure.kind === 'case') {
        placeCase(context, block, box, measure, at, insets);
      }
      return;
  }
}

/** An opened call block: its band on top, the called Method's blocks below (02-layout 1.6). */
function placePeek(
  context: Context,
  id: Id,
  box: Box,
  measure: Extract<Measure, { kind: 'peek' }>,
): void {
  const bandBox: Box = { x: box.x, y: box.y, width: box.width, height: band };
  context.regions.push(
    { kind: 'peekBand', blockId: id, box: bandBox },
    toggle('peek', id, true, bandBox, band),
  );
  placeSeq(
    context,
    measure.body,
    { x: box.x, y: box.y + band, width: box.width, height: box.height - band },
    measure.inside,
    insetsOfFrame(peekInset),
    false,
  );
  context.nodes.push({
    kind: 'peek',
    id,
    box,
    band: bandBox,
    before: measure.before,
    name: measure.name,
    after: measure.after,
    ...commentOf(context, id),
  });
}

function placedText(text: TextSize): PlacedText {
  return { lines: text.lines, width: text.width };
}

/**
 * Places a branch's or loop's body: the row "⋯ n blocks" when it is folded, which the blocks
 * inside then point at (02-layout 1.1), otherwise its sequence.
 */
function placeBody(
  context: Context,
  owner: Id,
  seq: Seq,
  box: Box,
  at: ShownAt,
  isBranch: boolean,
  insets: Insets,
): void {
  if (!isFoldedAt(context.shown.folded, at.prefix, owner)) {
    placeSeq(context, seq, box, at, insets, isBranch);
    return;
  }
  const id = screenId(at.prefix, owner);
  context.nodes.push({
    kind: 'foldedSeq',
    id,
    box,
    text: foldedWords(context, seq),
  });
  context.regions.push({ kind: 'foldedSeq', owner: id, box });
  for (const block of seq.blocks) {
    hide(context, block, at.prefix, box);
  }
}

function placeLoop(
  context: Context,
  block: While | DoWhile,
  box: Box,
  measure: Extract<Measure, { kind: 'loop' }>,
  at: ShownAt,
  insets: Insets,
): void {
  const id = screenId(at.prefix, block.id);
  const isBottom = conditionSide[block.kind] === 'bottom';
  const headHeight = measure.headHeight;
  const head: Box = {
    x: box.x,
    y: isBottom ? box.y + box.height - headHeight : box.y,
    width: box.width,
    height: headHeight,
  };
  context.nodes.push({
    kind: 'loop',
    id,
    loop: block.kind,
    box,
    head,
    text: placedText(measure.text),
    ...commentOf(context, id),
  });
  context.regions.push({ kind: 'head', blockId: id, box: head });
  // Extra height goes to the body, not the header (02-layout 1.3).
  placeBody(
    context,
    block.id,
    block.body,
    {
      x: box.x + loopStrip,
      y: isBottom ? box.y : box.y + headHeight,
      width: box.width - loopStrip,
      height: box.height - headHeight,
    },
    at,
    false,
    insetsOfLoopBody(insets, block),
  );
}

/**
 * An endless loop (UX EL1): the three strips select the block; the body lies inside them and
 * takes the extra height.
 */
function placeEndless(
  context: Context,
  block: Endless,
  box: Box,
  at: ShownAt,
  insets: Insets,
): void {
  const id = screenId(at.prefix, block.id);
  context.nodes.push({ kind: 'endless', id, box, ...commentOf(context, id) });
  const bottom = box.y + box.height - loopStrip;
  context.regions.push(
    { kind: 'head', blockId: id, box: { ...box, height: loopStrip } },
    { kind: 'head', blockId: id, box: { ...box, width: loopStrip } },
    { kind: 'head', blockId: id, box: { ...box, y: bottom, height: loopStrip } },
  );
  placeBody(
    context,
    block.id,
    block.body,
    {
      x: box.x + loopStrip,
      y: box.y + loopStrip,
      width: box.width - loopStrip,
      height: box.height - 2 * loopStrip,
    },
    at,
    false,
    insetsOfEndlessBody(insets),
  );
}

/**
 * A Try block (R-BLK-16): the bands and bodies stack; the bodies lie right of the strip, which
 * runs the whole height. The extra height goes to the last body. The `try` band and the strip
 * select the block; a catch's band selects its branch, as does the `finally` band.
 */
function placeTry(
  context: Context,
  block: Try,
  box: Box,
  measure: Extract<Measure, { kind: 'try' }>,
  at: ShownAt,
  insets: Insets,
): void {
  const id = screenId(at.prefix, block.id);
  const strip: Box = { x: box.x, y: box.y, width: loopStrip, height: box.height };
  const bodies: { owner: Id; seq: Seq; branch: Branch | null; key: string | null }[] = [
    { owner: block.id, seq: block.body, branch: null, key: null },
    ...block.catches.map((item) => ({
      owner: item.id,
      seq: item.body,
      branch: item,
      key: item.id,
    })),
    ...(block.finally === null
      ? []
      : [{ owner: block.finally.id, seq: block.finally.body, branch: block.finally, key: 'f' }]),
  ];
  const extra = box.height - sum(measure.bandHeights) - sum(measure.bodyHeights);
  const bands: TryBand[] = [];
  // Pushed before the bodies so the filled box is painted under them; `bands` fills in below.
  context.nodes.push({ kind: 'try', id, box, strip, bands, ...commentOf(context, id) });
  let y = box.y;
  bodies.forEach((body, index) => {
    const bandHeight = measure.bandHeights[index] ?? 0;
    const keyword = index === 0 ? 'try' : body.key === 'f' ? 'finally' : 'catch';
    const bandBox: Box = { x: box.x, y, width: box.width, height: bandHeight };
    const labelLine = keyword === 'catch' ? (measure.catchLabels[index - 1] ?? '') : '';
    const keywordWidth = measureLine(keyword === 'catch' && labelLine !== '' ? 'catch ' : keyword);
    const labelX = box.x + padX + keywordWidth;
    bands.push({
      keyword,
      branchId: body.branch === null ? null : screenId(at.prefix, body.branch.id),
      box: bandBox,
      labelBox: {
        x: labelX,
        y,
        width: Math.max(0, box.x + box.width - labelX),
        height: bandHeight,
      },
      label: { lines: [labelLine], width: measureLine(labelLine) },
    });
    y += bandHeight;
    const isLast = index === bodies.length - 1;
    const bodyHeight = (measure.bodyHeights[index] ?? 0) + (isLast ? extra : 0);
    const bodyBox: Box = {
      x: box.x + loopStrip,
      y,
      width: box.width - loopStrip,
      height: bodyHeight,
    };
    const bodyInsets = insetsOfTryBody(insets, isLast);
    if (body.branch === null) {
      placeBody(context, body.owner, body.seq, bodyBox, at, false, bodyInsets);
    } else {
      placeBranch(context, body.branch, bodyBox, at, bodyInsets);
    }
    y += bodyHeight;
  });
  bands.forEach((item, index) => {
    if (item.branchId === null) {
      context.regions.push({ kind: 'head', blockId: id, box: item.box });
    } else {
      context.regions.push(branchLabelRegion(id, item.branchId, index - 1, item.box));
    }
  });
  context.regions.push({ kind: 'head', blockId: id, box: strip });
}

/**
 * A parallel block (UX PB1): the bands and the branches between them, which take the extra
 * height. The part of the top band above a branch selects that branch; the bottom band and the
 * cut ends of the top band select the block (sketch M84 B1).
 */
function placeParallel(
  context: Context,
  block: Parallel,
  box: Box,
  measure: Extract<Measure, { kind: 'parallel' }>,
  at: ShownAt,
  insets: Insets,
): void {
  const id = screenId(at.prefix, block.id);
  const top: Box = { ...box, height: measure.topHeight };
  const bottom: Box = { ...box, y: box.y + box.height - parallelBand, height: parallelBand };
  const widths = splitWidth(box.width, measure.columnWidths);
  const bodyY = top.y + top.height;
  const bodyHeight = bottom.y - bodyY;
  const columns: ParallelColumn[] = [];
  let x = box.x;
  block.branches.forEach((branch, index) => {
    const width = widths[index] ?? 0;
    columns.push({
      branchId: screenId(at.prefix, branch.id),
      column: { x, y: bodyY, width, height: bodyHeight },
    });
    x += width;
  });
  context.nodes.push({
    kind: 'parallel',
    id,
    box,
    top,
    bottom,
    text: placedText(measure.text),
    columns,
    ...commentOf(context, id),
  });
  columns.forEach((column, index) => {
    const above: Box = { ...column.column, y: top.y, height: top.height };
    context.regions.push(branchLabelRegion(id, column.branchId, index, above));
  });
  const cut = Math.min(parallelBand, Math.floor(box.width / 2));
  context.regions.push(
    { kind: 'head', blockId: id, box: bottom },
    { kind: 'head', blockId: id, box: { ...top, width: cut } },
    { kind: 'head', blockId: id, box: { ...top, x: top.x + top.width - cut, width: cut } },
  );
  block.branches.forEach((branch, index) => {
    const column = columns[index]?.column;
    if (column !== undefined) {
      const columnInsets = insetsOfParallelColumn(insets, index, block.branches.length);
      placeBranch(context, branch, column, at, columnInsets);
    }
  });
}

/**
 * Splits a width among columns in proportion to their smallest widths; the last column takes the
 * remainder so the total stays exact (02-layout 1.4).
 */
function splitWidth(total: number, minimums: ReadonlyArray<number>): number[] {
  const minimumSum = sum(minimums);
  const extra = total - minimumSum;
  const widths: number[] = [];
  let used = 0;
  minimums.forEach((minimum, index) => {
    const width =
      index === minimums.length - 1
        ? total - used
        : Math.round(minimum + (extra * minimum) / minimumSum);
    widths.push(width);
    used += width;
  });
  return widths;
}

function labelRow(column: Box, head: Box, rowHeight: number): Box {
  return {
    x: column.x,
    y: head.y + head.height - rowHeight,
    width: column.width,
    height: rowHeight,
  };
}

function placeIf(
  context: Context,
  block: If,
  box: Box,
  measure: Extract<Measure, { kind: 'if' }>,
  at: ShownAt,
  insets: Insets,
): void {
  const id = screenId(at.prefix, block.id);
  const head: Box = { x: box.x, y: box.y, width: box.width, height: measure.headHeight };
  const [yesWidth = 0] = splitWidth(box.width, measure.branchWidths);
  const bodyY = box.y + measure.headHeight;
  const bodyHeight = box.height - measure.headHeight;
  const yesBox: Box = { x: box.x, y: bodyY, width: yesWidth, height: bodyHeight };
  const noBox: Box = {
    x: box.x + yesWidth,
    y: bodyY,
    width: box.width - yesWidth,
    height: bodyHeight,
  };
  const yes: BranchLabel = { text: measure.labels[0], column: yesBox };
  const no: BranchLabel = { text: measure.labels[1], column: noBox };
  context.nodes.push({
    kind: 'if',
    id,
    box,
    head,
    text: placedText(measure.text),
    splitX: noBox.x,
    yes,
    no,
    ...commentOf(context, id),
  });
  context.regions.push({ kind: 'head', blockId: id, box: head });
  const rowHeight = geometry['size.if-label'];
  context.regions.push(
    branchLabelRegion(id, screenId(at.prefix, block.yes.id), 0, labelRow(yesBox, head, rowHeight)),
    branchLabelRegion(id, screenId(at.prefix, block.no.id), 1, labelRow(noBox, head, rowHeight)),
  );
  placeBranch(context, block.yes, yesBox, at, insetsOfColumn(insets, 0, 2));
  placeBranch(context, block.no, noBox, at, insetsOfColumn(insets, 1, 2));
}

function branchLabelRegion(blockId: Id, branchId: Id | null, index: number, box: Box): HitRegion {
  return { kind: 'branchLabel', blockId, branchId, index, box };
}

function placeBranch(
  context: Context,
  branch: Branch,
  box: Box,
  at: ShownAt,
  insets: Insets,
): void {
  context.boxes.set(screenId(at.prefix, branch.id), box);
  placeBody(context, branch.id, branch.body, box, at, true, insets);
}

function placeCase(
  context: Context,
  block: Case,
  box: Box,
  measure: Extract<Measure, { kind: 'case' }>,
  at: ShownAt,
  insets: Insets,
): void {
  const id = screenId(at.prefix, block.id);
  const head: Box = { x: box.x, y: box.y, width: box.width, height: measure.headHeight };
  const widths = splitWidth(box.width, measure.columnWidths);
  const bodyY = box.y + measure.headHeight;
  const bodyHeight = box.height - measure.headHeight;
  const branches: ReadonlyArray<Branch | null> = [...block.arms, block.otherwise];
  const columns: CaseColumn[] = [];
  let x = box.x;
  branches.forEach((branch, index) => {
    const width = widths[index] ?? 0;
    const column: Box = { x, y: bodyY, width, height: bodyHeight };
    columns.push({
      branchId: branch === null ? null : screenId(at.prefix, branch.id),
      isDefault: index === branches.length - 1,
      label: { text: measure.labels[index] ?? '', column },
    });
    x += width;
  });

  context.nodes.push({
    kind: 'case',
    id,
    box,
    head,
    text: placedText(measure.text),
    columns,
    ...commentOf(context, id),
  });
  context.regions.push({ kind: 'head', blockId: id, box: head });
  const rowHeight = geometry['size.case-label'];
  columns.forEach((column, index) => {
    context.regions.push(
      branchLabelRegion(id, column.branchId, index, labelRow(column.label.column, head, rowHeight)),
    );
  });

  branches.forEach((branch, index) => {
    const column = columns[index]?.label.column;
    if (column === undefined) {
      return;
    }
    if (branch === null) {
      // A Case without a default draws an empty default cell, measured as an empty block (UX CD1).
      context.nodes.push({ kind: 'missingDefault', caseId: id, box: column });
      context.regions.push({ kind: 'missingDefault', blockId: id, box: column });
    } else {
      placeBranch(context, branch, column, at, insetsOfColumn(insets, index, branches.length));
    }
  });
}

function sum(values: ReadonlyArray<number>): number {
  let total = 0;
  for (const value of values) {
    total += value;
  }
  return total;
}
