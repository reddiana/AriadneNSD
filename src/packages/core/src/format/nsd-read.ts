// Reads a Structorizer `.nsd` file into a document (R-EXP-05). The mapping is the maintainer's:
// a `<root>` becomes one diagram with a Method head, `for` becomes a While, the comment of an
// element becomes its block's (ADR-0069), and what the model cannot hold (colors, disabled
// elements) is counted in `losses`, never kept. Structorizer's own text uses `<-` for the
// assignment arrow; the model uses `←`.
import { createContent } from '../commands/new-document';
import { commentOfText } from '../model/comment';
import { createIdGenerator } from '../model/id';
import type { IdGenerator } from '../model/id';
import type {
  Arm,
  Block,
  Branch,
  Comment,
  Content,
  Diagram,
  Head,
  Seq,
  Settings,
} from '../model/types';
import { decodeCommaText } from './comma-text';
import type { XmlElement } from './xml-read';
import { parseXml } from './xml-read';

/** What the file held that the model cannot, as counts. The editor shows one line from them. */
export type NsdLosses = {
  /** Colors other than white. */
  readonly colors: number;
  /** Disabled elements (kept, but no longer disabled). */
  readonly disabled: number;
  /** Elements this reader does not know (skipped with everything inside). */
  readonly unknownElements: number;
};

export type NsdReadResult =
  | { readonly ok: true; readonly content: Content; readonly losses: NsdLosses }
  | { readonly ok: false; readonly reason: 'notNsd' | 'damaged' };

/**
 * Reads the text of a `.nsd` file. `settings` are the document settings the new document gets
 * (the creator's language and header shape); the rest are the defaults of a new document.
 * `notNsd` means the root element is not `<root>`; `damaged` means the XML is broken.
 */
export function readNsd(text: string, settings: Partial<Settings> = {}): NsdReadResult {
  const parsed = parseXml(text);
  if (!parsed.ok) {
    return { ok: false, reason: 'damaged' };
  }
  if (parsed.root.name !== 'root') {
    return { ok: false, reason: 'notNsd' };
  }
  try {
    return readRoot(parsed.root, settings);
  } catch {
    return { ok: false, reason: 'damaged' };
  }
}

type Counts = {
  colors: number;
  disabled: number;
  unknownElements: number;
};

type Reader = {
  readonly ids: IdGenerator;
  readonly counts: Counts;
};

function readRoot(root: XmlElement, settings: Partial<Settings>): NsdReadResult {
  const base = createContent(settings);
  const ids = createIdGenerator({ settings: base.settings, diagrams: [] });
  const counts: Counts = { colors: 0, disabled: 0, unknownElements: 0 };
  const reader: Reader = { ids, counts };
  const diagramId = ids.next('diagram');
  noteLosses(reader, root);
  const headText = convertArrow(textLines(root).join(' '));
  const head: Head | null = headText.trim() === '' ? null : { kind: 'method', text: headText };
  const children = root.children.find((child) => child.name === 'children');
  const diagram: Diagram = {
    id: diagramId,
    head,
    ...commentOf(root),
    body: readSeq(reader, children),
  };
  return {
    ok: true,
    content: { settings: base.settings, diagrams: [diagram] },
    losses: counts,
  };
}

const convertArrow = (text: string): string => text.replaceAll('<-', '←');

const textLines = (element: XmlElement): ReadonlyArray<string> =>
  decodeCommaText(element.attrs.get('text') ?? '');

/** The text of an element: its lines joined with a line break, `<-` turned into `←`. */
const textOf = (element: XmlElement): string => convertArrow(textLines(element).join('\n'));

/** The comment of an element, as written: its lines joined, none when all of them are blank. */
function commentOf(element: XmlElement): { readonly comment?: Comment } {
  const lines = decodeCommaText(element.attrs.get('comment') ?? '');
  const comment = commentOfText(lines.join('\n'));
  return comment === null ? {} : { comment };
}

/** Counts what the model cannot keep of an element: color, disabled. */
function noteLosses(reader: Reader, element: XmlElement): void {
  const color = element.attrs.get('color')?.trim().toLowerCase();
  if (color !== undefined && color !== '' && color !== 'ffffff') {
    reader.counts.colors += 1;
  }
  if (element.attrs.get('disabled') === '1') {
    reader.counts.disabled += 1;
  }
}

/** A subqueue (or `<children>`): its elements in order; never empty, as the model requires. */
function readSeq(reader: Reader, queue: XmlElement | undefined): Seq {
  const blocks: Block[] = [];
  for (const element of queue?.children ?? []) {
    const block = readElement(reader, element);
    if (block !== null) {
      blocks.push(block);
    }
  }
  if (blocks.length === 0) {
    blocks.push({ id: reader.ids.next('block'), kind: 'process', text: '' });
  }
  return { blocks, folds: [] };
}

/** The subqueue of a structure: the one with the given name, else the first one. */
const queueOf = (element: XmlElement, name: string): XmlElement | undefined =>
  element.children.find((child) => child.name === name) ??
  element.children.find((child) => child.name.startsWith('q'));

const branchOf = (reader: Reader, queue: XmlElement | undefined): Branch => ({
  id: reader.ids.next('branch'),
  body: readSeq(reader, queue),
});

/** The block of an element with its comment, or `null` for an element this reader does not know. */
function readElement(reader: Reader, element: XmlElement): Block | null {
  const block = readElementOfName(reader, element);
  return block === null ? null : { ...block, ...commentOf(element) };
}

function readElementOfName(reader: Reader, element: XmlElement): Block | null {
  const { ids } = reader;
  switch (element.name) {
    case 'instruction':
      noteLosses(reader, element);
      return { id: ids.next('block'), kind: 'process', text: textOf(element) };
    case 'jump':
      noteLosses(reader, element);
      return { id: ids.next('block'), kind: 'exit', text: textOf(element) };
    case 'call':
      noteLosses(reader, element);
      return readCall(reader, element);
    case 'alternative': {
      noteLosses(reader, element);
      const id = ids.next('block');
      const text = textOf(element);
      const yes = branchOf(
        reader,
        element.children.find((child) => child.name === 'qTrue'),
      );
      const no = branchOf(
        reader,
        element.children.find((child) => child.name === 'qFalse'),
      );
      return { id, kind: 'if', text, yes, no };
    }
    case 'case':
      noteLosses(reader, element);
      return readCase(reader, element);
    case 'while':
    case 'for':
    case 'repeat':
    case 'forever': {
      noteLosses(reader, element);
      const id = ids.next('block');
      const text = textOf(element);
      const body = readSeq(reader, queueOf(element, queueName[element.name] ?? ''));
      if (element.name === 'forever') {
        return { id, kind: 'endless', body };
      }
      return { id, kind: element.name === 'repeat' ? 'doWhile' : 'while', text, body };
    }
    case 'parallel': {
      noteLosses(reader, element);
      const id = ids.next('block');
      const text = textOf(element);
      const queues = element.children.filter((child) => child.name === 'qPara');
      const branches = (queues.length === 0 ? [undefined] : queues).map((queue) =>
        branchOf(reader, queue),
      );
      return { id, kind: 'parallel', text, branches };
    }
    case 'try': {
      noteLosses(reader, element);
      // One catch, whose label is the exception variable. A finally branch without elements is
      // none (Structorizer does not draw it either).
      const id = ids.next('block');
      const label = convertArrow(textLines(element).join(' '));
      const body = readSeq(
        reader,
        element.children.find((child) => child.name === 'qTry'),
      );
      const catchBranch = {
        id: ids.next('branch'),
        label,
        body: readSeq(
          reader,
          element.children.find((child) => child.name === 'qCatch'),
        ),
      };
      const queue = element.children.find((child) => child.name === 'qFinally');
      const last =
        queue === undefined || queue.children.length === 0 ? null : branchOf(reader, queue);
      return { id, kind: 'try', body, catches: [catchBranch], finally: last };
    }
    default:
      reader.counts.unknownElements += 1;
      return null;
  }
}

const queueName: Readonly<Record<string, string>> = {
  while: 'qWhile',
  for: 'qFor',
  repeat: 'qRepeat',
  forever: 'qForever',
};

/**
 * Case: line 0 of the text is the selector, the other lines are the labels. The last label is the
 * default branch, unless it is `%`; then there is none (and the last subqueue is a placeholder).
 */
function readCase(reader: Reader, element: XmlElement): Block {
  const id = reader.ids.next('block');
  const lines = textLines(element);
  const text = convertArrow(lines[0] ?? '');
  const labels = lines.slice(1).map(convertArrow);
  const queues = element.children.filter((child) => child.name === 'qCase');
  const last = lines[lines.length - 1];
  const hasDefault = lines.length > 1 && last !== undefined && last.trim() !== '%';
  // The last label is the default's, or the `%` that says there is none.
  const armLabels = labels.slice(0, -1);
  const arms: Arm[] = armLabels.map((label, at) => ({
    id: reader.ids.next('branch'),
    label,
    body: readSeq(reader, queues[at]),
  }));
  let otherwise: Branch | null = null;
  if (hasDefault) {
    otherwise = branchOf(reader, queues[armLabels.length]);
  } else if (arms.length === 0) {
    // The model has no Case without any branch.
    otherwise = branchOf(reader, undefined);
  }
  return { id, kind: 'case', text, arms, otherwise };
}

const callPattern = /^(?:(.+?)\s*(?:<-|:=|←)\s*)?([\p{L}_][\p{L}\p{N}_.]*)\s*\((.*)\)$/u;

/** A call block for `[result <- ] name(args)`; anything else stays a process block. */
function readCall(reader: Reader, element: XmlElement): Block {
  const id = reader.ids.next('block');
  const lines = textLines(element);
  const match = lines.length === 1 ? callPattern.exec((lines[0] ?? '').trim()) : null;
  if (match === null) {
    return { id, kind: 'process', text: textOf(element) };
  }
  const [, result = '', name = '', args = ''] = match;
  return {
    id,
    kind: 'call',
    target: { kind: 'named', name },
    args: convertArrow(args.trim()),
    result: convertArrow(result.trim()),
    siteFolds: [],
  };
}
