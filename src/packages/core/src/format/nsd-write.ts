// Writes one diagram as a Structorizer `.nsd` file (R-EXP-05), laid out the way Structorizer
// writes it. Folds, view state and the other diagrams are not written. The model's `←` is written
// as Structorizer's `<-`.
import { isEmptyBlock } from '../model/block-kinds';
import { bareCallName, headName } from '../model/head';
import { commentOfText } from '../model/comment';
import type { Block, Branch, Comment, Content, Seq, Try } from '../model/types';
import { encodeCommaText, escapeAttribute } from './comma-text';

/** The format version written, in Structorizer's own naming (`version` of `<root>`). */
const structorizerVersion = '3.32-35';

export type NsdWriteOptions = {
  /** The document's name; the root's text when the diagram has no header. A file extension is dropped. */
  readonly documentName: string;
};

/** What `writeNsd` made. */
export type NsdWriteResult = {
  readonly text: string;
  /**
   * How many Try blocks were written as nested Trys because they had more than one catch:
   * Structorizer's Try has one (a Try with n catches adds n - 1).
   */
  readonly nestedTries: number;
};

/** What the writer counts while it goes. */
type Stats = { nestedTries: number };

/** The `.nsd` text of the diagram `diagramId` of the content. Throws if there is no such diagram. */
export function writeNsd(
  content: Content,
  diagramId: string,
  options: NsdWriteOptions,
): NsdWriteResult {
  const diagram = content.diagrams.find((candidate) => candidate.id === diagramId);
  if (diagram === undefined) {
    throw new Error(`no diagram ${diagramId}`);
  }
  const head = diagram.head;
  const text = head === null ? nameWithoutExtension(options.documentName) : head.text;
  const type =
    head !== null && head.kind === 'method' && head.text.includes('(') ? 'sub' : 'program';
  const stats: Stats = { nestedTries: 0 };
  const out: string[] = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    `<root xmlns:nsd="https://structorizer.fisch.lu" version="${structorizerVersion}" text="${textAttribute(text)}" comment="${commentAttribute(diagram.comment)}" color="ffffff" type="${type}" style="nice">`,
  ];
  writeSeq(content, diagram.body, 'children', 1, out, stats);
  out.push('</root>');
  return { text: out.join('\n') + '\n', nestedTries: stats.nestedTries };
}

function nameWithoutExtension(name: string): string {
  return name.replace(/\.[^./\\]*$/, '').replace(/\.ns$/, '');
}

/** The attribute text of a model text: lines as comma text, `←` as `<-`, escaped. */
function textAttribute(text: string): string {
  const converted = text.replaceAll('←', '<-');
  // A single blank line cannot be told from no lines in a comma text.
  const lines = converted.trim() === '' && !converted.includes('\n') ? [] : converted.split('\n');
  return escapeAttribute(encodeCommaText(lines));
}

/** The attribute text of a comment: its lines as comma text. Nothing else is converted. */
function commentAttribute(comment: Comment | undefined): string {
  return comment === undefined || commentOfText(comment) === null
    ? ''
    : escapeAttribute(encodeCommaText(comment.split('\n')));
}

function writeSeq(
  content: Content,
  seq: Seq,
  tag: string,
  depth: number,
  out: string[],
  stats: Stats,
): void {
  const pad = '\t'.repeat(depth);
  const [only] = seq.blocks;
  if (only !== undefined && seq.blocks.length === 1 && isEmptyBlock(only)) {
    out.push(`${pad}<${tag} color="ffffff">`, `${pad}</${tag}>`);
    return;
  }
  out.push(`${pad}<${tag}>`);
  for (const block of seq.blocks) {
    writeBlock(content, block, depth + 1, out, stats);
  }
  out.push(`${pad}</${tag}>`);
}

function writeBlock(
  content: Content,
  block: Block,
  depth: number,
  out: string[],
  stats: Stats,
): void {
  const pad = '\t'.repeat(depth);
  const comment = commentAttribute(block.comment);
  // Attribute order as Structorizer writes it: `before` goes ahead of the color, `after` behind it.
  const open = (tag: string, text: string, before = '', after = '', close = ''): string =>
    `${pad}<${tag} text="${textAttribute(text)}" comment="${comment}"${before} color="ffffff"${after} disabled="0"${close}>`;
  const leaf = (tag: string, text: string, after = '', close = ''): void => {
    out.push(`${open(tag, text, '', after, close)}</${tag}>`);
  };
  const loop = (tag: string, queue: string, body: Seq, line: string): void => {
    out.push(line);
    writeSeq(content, body, queue, depth + 1, out, stats);
    out.push(`${pad}</${tag}>`);
  };
  switch (block.kind) {
    case 'process':
      leaf('instruction', block.text, ' rotated="0"');
      return;
    case 'exit':
      leaf('jump', block.text);
      return;
    case 'call':
      leaf('call', callText(content, block), '', ' ismethoddecl="0"');
      return;
    case 'if':
      out.push(open('alternative', block.text));
      writeSeq(content, block.yes.body, 'qTrue', depth + 1, out, stats);
      writeSeq(content, block.no.body, 'qFalse', depth + 1, out, stats);
      out.push(`${pad}</alternative>`);
      return;
    case 'case': {
      const selector = block.text.replaceAll('\n', ' ');
      const labels = [selector, ...block.arms.map((arm) => arm.label)];
      labels.push(block.otherwise === null ? '%' : 'default');
      out.push(open('case', labels.join('\n')));
      for (const arm of block.arms) {
        writeSeq(content, arm.body, 'qCase', depth + 1, out, stats);
      }
      writeBranchOrPlaceholder(content, block.otherwise, depth + 1, out, stats);
      out.push(`${pad}</case>`);
      return;
    }
    case 'while':
      if (/^(?:for |foreach)/.test(block.text)) {
        loop('for', 'qFor', block.body, open('for', block.text, ' style="FREETEXT"'));
      } else {
        loop('while', 'qWhile', block.body, open('while', block.text));
      }
      return;
    case 'doWhile':
      loop('repeat', 'qRepeat', block.body, open('repeat', block.text));
      return;
    case 'endless':
      loop(
        'forever',
        'qForever',
        block.body,
        `${pad}<forever comment="${comment}" color="ffffff" disabled="0">`,
      );
      return;
    case 'try':
      writeTry(content, block, depth, out, stats);
      return;
    case 'parallel':
      out.push(open('parallel', block.text));
      for (const branch of block.branches) {
        writeSeq(content, branch.body, 'qPara', depth + 1, out, stats);
      }
      out.push(`${pad}</parallel>`);
      return;
  }
}

const emptySeq: Seq = { blocks: [{ id: '', kind: 'process', text: '' }], folds: [] };

/**
 * A Try: Structorizer's has one catch whose text is the exception variable, so a Try with n
 * catches is written as n Trys inside each other. The innermost holds the body and the first
 * catch; each outer one holds the one before in its `qTry` and the next catch. The finally
 * branch and the comment go to the outermost; the others get an empty `qFinally` and none.
 */
function writeTry(content: Content, block: Try, depth: number, out: string[], stats: Stats): void {
  const last = block.catches.length - 1;
  stats.nestedTries += Math.max(0, last);
  const emit = (level: number, at: number): void => {
    const pad = '	'.repeat(at);
    const catches = block.catches[level];
    if (catches === undefined) {
      return;
    }
    const comment = commentAttribute(level === last ? block.comment : undefined);
    out.push(
      `${pad}<try text="${textAttribute(catches.label)}" comment="${comment}" color="ffffff" disabled="0">`,
    );
    if (level === 0) {
      writeSeq(content, block.body, 'qTry', at + 1, out, stats);
    } else {
      out.push(`${pad}	<qTry>`);
      emit(level - 1, at + 2);
      out.push(`${pad}	</qTry>`);
    }
    writeSeq(content, catches.body, 'qCatch', at + 1, out, stats);
    writeSeq(
      content,
      level === last && block.finally !== null ? block.finally.body : emptySeq,
      'qFinally',
      at + 1,
      out,
      stats,
    );
    out.push(`${pad}</try>`);
  };
  emit(last, depth);
}

/** A Case's last `qCase` is its default branch, or an empty placeholder when there is none. */
function writeBranchOrPlaceholder(
  content: Content,
  branch: Branch | null,
  depth: number,
  out: string[],
  stats: Stats,
): void {
  if (branch === null) {
    const pad = '\t'.repeat(depth);
    out.push(`${pad}<qCase color="ffffff">`, `${pad}</qCase>`);
  } else {
    writeSeq(content, branch.body, 'qCase', depth, out, stats);
  }
}

/** `result <- name(args)`, or `name(args)` without a result. */
function callText(content: Content, block: Extract<Block, { readonly kind: 'call' }>): string {
  const name =
    block.target.kind === 'named'
      ? bareCallName(block.target.name)
      : localName(content, block.target.diagram);
  const call = `${name}(${block.args})`;
  return block.result === '' ? call : `${block.result} <- ${call}`;
}

function localName(content: Content, id: string): string {
  const head = content.diagrams.find((diagram) => diagram.id === id)?.head;
  return head === null || head === undefined ? '' : headName(head);
}
