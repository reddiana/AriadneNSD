// The text fields (interaction rules "텍스트 필드"): which field a selection opens, what a field
// opens with or why it cannot be edited, where the caret starts on something just made, and the
// one text edit that closing a field runs. The table and the functions here are the only code
// that tells the kinds of field apart, besides the box the inline editor covers (`dom/overlay`).
import type { Block, Content, Id, IdGenerator, Result, TextKind } from '@ariadne-nsd/core';
import {
  addDefaultBranch,
  andThen,
  canHaveLastBranch,
  editCall,
  editComment,
  editHead,
  editText,
  hasText,
  hasUnlabeledBranches,
  isBranching,
  isEmptyBlock,
  lineCommentMark,
  ownBody,
} from '@ariadne-nsd/core';

import type { MessageKey, RefusalMessage } from '../i18n/messages';
import type { DocIndex } from '../model/doc-index';
import { branchesOf, indexDoc } from '../model/doc-index';
import type { CallPart, Caret, EditField, Editing } from '../state/editor-state';
import type { Selection } from '../state/selection';
import { foldPath, selectBlock, selectedBlocks } from '../state/selection';
import type { Opening } from './after';
import { callParts } from './call-names';

/** A row of the table of fields: a kind of field, a call block's fields one by one. */
export type FieldName = Exclude<EditField['kind'], 'call'> | `call.${CallPart}`;

/** What the rules' table says of a field without looking at the document. */
export type FieldRule = {
  /**
   * Where the caret starts when the field opens on something just made ("새로 만든 직후"):
   * `selectAll` where a default name shows, so typing replaces it.
   */
  readonly created: Caret;
  /** The word shown while the field is empty, if it has one. */
  readonly placeholder: MessageKey | null;
};

/**
 * The table of fields, a row for each field of the interaction rules' table "텍스트 필드". What
 * emptying a field does ("비우면") is the rule of the core command that writes it (`writeField`).
 */
export const fieldRules = {
  // A block's text, condition or band text.
  block: { created: 'end', placeholder: null },
  // A new branch's label shows a default, like a new header's and a new region's name.
  branchLabel: { created: 'selectAll', placeholder: null },
  missingDefault: { created: 'end', placeholder: null },
  head: { created: 'selectAll', placeholder: null },
  fold: { created: 'selectAll', placeholder: null },
  comment: { created: 'end', placeholder: 'field.comment' },
  // A call's arguments start as the Method's parameters, to be changed where they differ.
  'call.args': { created: 'end', placeholder: 'field.callArgs' },
  'call.result': { created: 'end', placeholder: 'field.callResult' },
  'call.name': { created: 'selectAll', placeholder: 'field.callName' },
} as const satisfies Readonly<Record<FieldName, FieldRule>>;

/** The row of a field. */
export function fieldName(field: EditField): FieldName {
  return field.kind === 'call' ? `call.${field.part}` : field.kind;
}

/** What the fields read from the session: the lookup tables and the texts as drawn. */
export type FieldHost = {
  index(): DocIndex;
  /** A branch label as drawn: the user's label, or the fixed word. */
  labelText(branch: string): string;
  /** A fold region's name as drawn: its own name, or the default name. */
  foldName(fold: Id): string;
};

/** A field, or why there is none. */
export type FoundField = { readonly value: EditField } | { readonly reason: RefusalMessage };

/**
 * The first branch label of a block that has no text of its own while its branches have labels,
 * or `null`: the text edit of such a block is that label (a Try's first catch, R-BLK-16).
 */
function firstLabelOf(block: Block): Id | null {
  if (hasText(block) || !isBranching(block) || hasUnlabeledBranches(block)) {
    return null;
  }
  return branchesOf(block)[0]?.id ?? null;
}

/**
 * The field of a block: its text, a call block's field `part` (its first one by default), or the
 * first branch label of a block without a text whose branches have labels.
 */
export function blockField(index: DocIndex, id: Id, part?: CallPart): EditField {
  const block = index.blocks.get(id)?.block;
  if (block?.kind === 'call') {
    return { kind: 'call', block: id, part: part ?? callParts(index, block)[0] ?? 'result' };
  }
  const label = block === undefined ? null : firstLabelOf(block);
  return label === null ? { kind: 'block', block: id } : { kind: 'branchLabel', branch: label };
}

/**
 * The field the text edit commands open for the selection, or why there is none (the rules'
 * table, "요소" and "필드"): a block's text, a call block's first field, a branch's label, a
 * header's name, a fold region's name, the empty default cell.
 */
export function fieldOfSelection(index: DocIndex, selection: Selection | null): FoundField {
  if (selection === null) {
    return { reason: 'reason.nothingSelected' };
  }
  switch (selection.kind) {
    case 'blocks': {
      const ids = selectedBlocks(index, selection);
      const [only] = ids;
      if (only === undefined) {
        return { reason: 'reason.nothingSelected' };
      }
      return ids.length === 1
        ? { value: blockField(index, only) }
        : { reason: 'reason.selectOneBlock' };
    }
    case 'branchLabel':
      return { value: { kind: 'branchLabel', branch: selection.branch } };
    case 'missingDefault':
      return { value: { kind: 'missingDefault', block: selection.block } };
    case 'head':
      return { value: { kind: 'head', diagram: selection.diagram } };
    case 'fold':
      return {
        value: {
          kind: 'fold',
          fold: selection.fold,
          ...(selection.path === undefined ? {} : { path: selection.path }),
        },
      };
    case 'peek':
      return { reason: 'reason.peekReadOnly' };
  }
}

/**
 * The comment field of the selection, or why there is none (R-BLK-17): one block's, a header's
 * diagram's. A diagram without a header has nothing of its own to select: all its blocks stand
 * for it, unless it is one block, whose comment is its own.
 */
export function commentOfSelection(index: DocIndex, selection: Selection | null): FoundField {
  if (selection === null) {
    return { reason: 'reason.nothingSelected' };
  }
  switch (selection.kind) {
    case 'blocks': {
      const ids = selectedBlocks(index, selection);
      const [only] = ids;
      if (only === undefined) {
        return { reason: 'reason.nothingSelected' };
      }
      if (ids.length === 1) {
        return { value: { kind: 'comment', node: only } };
      }
      const whole = [...index.diagrams.values()].find(
        ({ head, body }) =>
          head === null && body.blocks.length === ids.length && body.blocks[0]?.id === ids[0],
      );
      return whole === undefined
        ? { reason: 'reason.selectOneBlock' }
        : { value: { kind: 'comment', node: whole.id } };
    }
    case 'head':
      return { value: { kind: 'comment', node: selection.diagram } };
    case 'branchLabel':
    case 'missingDefault':
      return { reason: 'reason.noComment.branch' };
    case 'fold':
      return { reason: 'reason.noComment.fold' };
    case 'peek':
      return { reason: 'reason.peekReadOnly' };
  }
}

/** What `Tab` goes to from a field: a comment's text, or the comment of a text; or `null`. */
export function pairedField(index: DocIndex, field: EditField): EditField | null {
  switch (field.kind) {
    case 'comment':
      return index.blocks.has(field.node)
        ? blockField(index, field.node)
        : { kind: 'head', diagram: field.node };
    case 'block':
    case 'call':
      return { kind: 'comment', node: field.block };
    case 'head':
      return { kind: 'comment', node: field.diagram };
    case 'branchLabel': {
      // Only the label that stands for the text of its block (a Try's first catch).
      const block = index.branches.get(field.branch)?.block;
      return block !== undefined && firstLabelOf(block) === field.branch
        ? { kind: 'comment', node: block.id }
        : null;
    }
    case 'missingDefault':
    case 'fold':
      return null;
  }
}

/**
 * What is selected after a block was just made, when that is not the block itself (the rules'
 * table, "새로 만든 직후"): a block without a text whose body is one empty block (a new Try, a new
 * endless loop) selects that empty block, so what is typed next goes into the body. `null` when
 * the block itself stays selected. A wrapped block's body is not empty: it keeps the block.
 */
export function createdBodyCell(index: DocIndex, selection: Selection | null): Selection | null {
  if (selection?.kind !== 'blocks') {
    return null;
  }
  const block = index.blocks.get(selection.anchor)?.block;
  if (block === undefined || hasText(block)) {
    return null;
  }
  const blocks = ownBody(block)?.blocks ?? [];
  const [only] = blocks;
  return only !== undefined && blocks.length === 1 && isEmptyBlock(only)
    ? selectBlock(index, only.id)
    : null;
}

/**
 * The field that opens on what was just made and is now selected, with its caret (the rules'
 * table, "새로 만든 직후"). `null` when it has no field to write: it is only selected (an endless
 * loop, a branch without a label of its own).
 */
export function createdField(index: DocIndex, selection: Selection | null): Opening | null {
  const field = madeField(index, selection);
  return field === null ? null : { field, caret: fieldRules[fieldName(field)].created };
}

function madeField(index: DocIndex, selection: Selection | null): EditField | null {
  if (selection === null) {
    return null;
  }
  switch (selection.kind) {
    case 'blocks': {
      // The first block of what was put there.
      const block = index.blocks.get(selection.anchor)?.block;
      if (block === undefined) {
        return null;
      }
      if (block.kind === 'call') {
        // A call by a written name is named first (R-BLK-08); another call opens its first field.
        return blockField(index, block.id, block.target.kind === 'named' ? 'name' : undefined);
      }
      if (hasText(block)) {
        return { kind: 'block', block: block.id };
      }
      // Without a text it is only selected: a new one has its empty body block selected before
      // this (`createdBodyCell`), a wrapped one (a Try, an endless loop) stays selected (UX NB1).
      return null;
    }
    case 'branchLabel': {
      const place = index.branches.get(selection.branch);
      return place === undefined || place.isDefault || hasUnlabeledBranches(place.block)
        ? null
        : { kind: 'branchLabel', branch: selection.branch };
    }
    case 'head':
      return { kind: 'head', diagram: selection.diagram };
    case 'fold':
      return {
        kind: 'fold',
        fold: selection.fold,
        ...(selection.path === undefined ? {} : { path: selection.path }),
      };
    case 'missingDefault':
    case 'peek':
      return null;
  }
}

/** The text a field opens with, or why it cannot be edited (the rules' table, "편집"). */
export function fieldText(
  host: FieldHost,
  field: EditField,
): { readonly text: string } | { readonly reason: RefusalMessage } {
  const index = host.index();
  switch (field.kind) {
    case 'block': {
      const block = index.blocks.get(field.block)?.block;
      if (block === undefined) {
        return { reason: 'reason.notFound' };
      }
      if (block.kind === 'call') {
        return { reason: 'reason.unsupported' };
      }
      // A kind without a text says so in its own words (UX EL1).
      return hasText(block) ? { text: block.text } : { reason: `reason.noText.${block.kind}` };
    }
    case 'branchLabel': {
      const place = index.branches.get(field.branch);
      if (place === undefined) {
        return { reason: 'reason.notFound' };
      }
      if (place.isDefault) {
        // The label of the last branch is fixed: said in the words of the kind.
        const block = place.block;
        return {
          reason: canHaveLastBranch(block)
            ? `reason.defaultLabelFixed.${block.kind}`
            : 'reason.defaultLabelFixed',
        };
      }
      if (hasUnlabeledBranches(place.block)) {
        // Such branches have no label; the text is edited on the block (M84 B1).
        return { reason: `reason.branchHasNoLabel.${place.block.kind}` };
      }
      return { text: host.labelText(field.branch) };
    }
    case 'missingDefault':
      return index.blocks.has(field.block) ? { text: '' } : { reason: 'reason.notFound' };
    case 'head': {
      const diagram = index.diagrams.get(field.diagram);
      if (diagram === undefined) {
        return { reason: 'reason.notFound' };
      }
      return diagram.head === null ? { reason: 'reason.noHead' } : { text: diagram.head.text };
    }
    case 'call': {
      const block = index.blocks.get(field.block)?.block;
      if (block === undefined) {
        return { reason: 'reason.notFound' };
      }
      if (block.kind !== 'call') {
        return { reason: 'reason.wrongKind' };
      }
      if (field.part === 'name') {
        return block.target.kind === 'named'
          ? { text: block.target.name }
          : { reason: 'reason.wrongKind' };
      }
      return { text: field.part === 'args' ? block.args : block.result };
    }
    case 'comment': {
      const node = index.blocks.get(field.node)?.block ?? index.diagrams.get(field.node);
      return node === undefined ? { reason: 'reason.notFound' } : { text: node.comment ?? '' };
    }
    case 'fold': {
      const isSite = index.siteFolds.has(field.fold);
      if (!index.folds.has(field.fold) && !isSite) {
        return { reason: 'reason.notFound' };
      }
      // A region of the Method seen in an opened call is the Method's (R-EDIT-16).
      if (foldPath(field).length > 0 && !isSite) {
        return { reason: 'reason.methodFoldHere' };
      }
      return { text: host.foldName(field.fold) };
    }
  }
}

/** The texts of a call block's fields. */
export type CallTexts = {
  readonly args: string;
  readonly result: string;
  readonly name?: string;
};

/** The fields with one of them set to `text`. */
export function withPart(call: CallTexts, part: CallPart, text: string): CallTexts {
  switch (part) {
    case 'args':
      return { ...call, args: text };
    case 'result':
      return { ...call, result: text };
    case 'name':
      return { ...call, name: text };
  }
}

/** One field of the fields. */
export function partOf(call: CallTexts, part: CallPart): string {
  switch (part) {
    case 'args':
      return call.args;
    case 'result':
      return call.result;
    case 'name':
      return call.name ?? '';
  }
}

/** The comment lines a text starts with, without their marks, and the text below them. */
function leadingComment(
  text: string,
  kind: TextKind,
): { readonly comment: string; readonly rest: string } {
  // `//` in every language: no line of code starts with it where the mark is `#`.
  const marks = ['//', lineCommentMark(kind)];
  const lines = text.replace(/\r\n?/g, '\n').split('\n');
  const comment: string[] = [];
  for (const line of lines) {
    const start = line.trimStart();
    const mark = marks.find((each) => start.startsWith(each));
    if (mark === undefined) {
      break;
    }
    comment.push(start.slice(mark.length).replace(/^ /, ''));
  }
  return { comment: comment.join('\n'), rest: lines.slice(comment.length).join('\n') };
}

/**
 * The text of a block just typed with comment lines on top: those lines become the comment of the
 * block, below the one it has (R-BLK-17). `null` when there are none, or when they were there
 * already when the field opened: a comment kept in the text stays there while other lines change.
 */
export function writeTypedComment(content: Content, editing: Editing, text: string): Result | null {
  const { field } = editing;
  if (field.kind !== 'block') {
    return null;
  }
  const kind = content.settings.textKind;
  const { comment, rest } = leadingComment(text, kind);
  if (comment.trim() === '' || comment === leadingComment(editing.initial, kind).comment) {
    return null;
  }
  const node = field.block;
  return andThen(editText(content, { node, text: rest }), (made) => {
    const before = indexDoc(made.content).blocks.get(node)?.block.comment;
    const whole = before === undefined ? comment : `${before}\n${comment}`;
    return editComment(made.content, { node, text: whole });
  });
}

/**
 * The one text edit that closing a field runs (01-model 4.4), or `null` when the text is as it
 * opened: no command, so no undo step. What an empty text becomes is the command's rule (the
 * rules' table, "비우면"): kept, the default back, or refused so the text before stays.
 */
export function writeField(
  content: Content,
  editing: Editing,
  text: string,
  ids: () => IdGenerator,
): Result | null {
  const field = editing.field;
  if (field.kind === 'call') {
    // All fields in one command: one undo step. The same texts change nothing (UX MD2).
    const call = withPart(editing.call ?? { args: '', result: '' }, field.part, text);
    return editCall(content, { block: field.block, ...call });
  }
  if (text === editing.initial) {
    return null;
  }
  switch (field.kind) {
    case 'block':
      return editText(content, { node: field.block, text });
    case 'branchLabel':
      return editText(content, { node: field.branch, text });
    case 'comment':
      // An empty comment goes away.
      return editComment(content, { node: field.node, text });
    case 'fold':
      // An empty name brings the default name back (UX Q4); the region keeps no name.
      return editText(content, { node: field.fold, text });
    case 'missingDefault':
      // Typing into the empty default cell makes the default branch: one undo step (UX CD1).
      return andThen(addDefaultBranch(content, { block: field.block, ids: ids() }), (made) => {
        const [, empty] = made.touched;
        return empty === undefined ? made : editText(made.content, { node: empty, text });
      });
    case 'head':
      return editHead(content, { diagram: field.diagram, text });
  }
}
