// The inline editor's text flow (03-editor 3.4): which text a field opens with, moving between
// the fields of a call block, and the one text edit that closing the editor runs.
import type {
  Block,
  Doc,
  Id,
  IdGenerator,
  LayoutResult,
  OkResult,
  PhaseTimer,
  Reason,
  Result,
  View,
} from '@ariadne-nsd/core';
import { headName } from '@ariadne-nsd/core';

import type { NoticeMessage, RefusalMessage } from '../i18n/messages';
import { message } from '../i18n/messages';
import type { DocIndex } from '../model/doc-index';
import type {
  CallPart,
  Caret,
  EditField,
  Editing,
  EditorState,
  Extracted,
} from '../state/editor-state';
import type { Selection } from '../state/selection';
import { selectBlock } from '../state/selection';
import type { After } from './after';
import { keep } from './after';
import { fieldText, pairedField, partOf, withPart, writeField, writeTypedComment } from './fields';

/** What the text flow reads from and calls on the session. */
export type TextEditingHost = {
  readonly state: EditorState;
  readonly time: PhaseTimer;
  index(): DocIndex;
  labelText(branch: string): string;
  foldName(fold: Id): string;
  callParts(block: Block): ReadonlyArray<CallPart>;
  ids(): IdGenerator;
  commit(result: Result, after?: After | ((ok: OkResult) => After), isAmend?: boolean): boolean;
  refuse(reason: Reason): void;
  select(selection: Selection | null): void;
  notify(value: NoticeMessage): void;
  clearPending(): void;
  setView(view: View): void;
  /** Draws the document as if `text` were taken; the layout, or `null` when it would not be. */
  drawTyped(editing: Editing, text: string): LayoutResult | null;
};

/** The inline editor's part of the session. The session owns the state; this writes it back. */
export class TextEditing {
  constructor(
    private readonly session: TextEditingHost,
    private readonly setState: (state: EditorState) => void,
  ) {}

  private get current(): EditorState {
    return this.session.state;
  }

  /** Opens the inline editor on a field. Returns `true`, or why it did not open. */
  startEditing(
    field: EditField,
    caret: Caret | 'clear',
    opened: { readonly extracted?: Extracted; readonly joins?: Doc } = {},
  ): true | RefusalMessage {
    if (this.current.readOnly) {
      return 'reason.readOnly';
    }
    const found = fieldText(this.session, field);
    if ('reason' in found) {
      return found.reason;
    }
    this.session.clearPending();
    const { view } = this.current.doc;
    let joins = opened.joins;
    if (field.kind === 'comment' && !view.comments) {
      // A comment cannot be edited unseen: comments are shown again, in the same undo step.
      const { undo } = this.current;
      const isJoined = joins !== undefined && undo.at(-1) === joins;
      this.session.setView({ ...view, comments: true });
      this.session.notify('notice.commentsShown');
      if (isJoined) {
        // `Tab` from a text: what was typed there, this and the comment are one step.
        this.setState({ ...this.current, undo });
      } else {
        joins = this.current.undo.at(-1);
      }
    }
    const call =
      field.kind === 'call' ? this.session.index().blocks.get(field.block)?.block : undefined;
    const editing: Editing = {
      field,
      initial: found.text,
      text: caret === 'clear' ? '' : found.text,
      caret: caret === 'clear' ? 'end' : caret,
      ...(call?.kind === 'call' ? { call: callFields(call) } : {}),
      ...(opened.extracted === undefined ? {} : { extracted: opened.extracted }),
      ...(joins === undefined ? {} : { joins }),
    };
    // A new comment gets its line at once, so the field has a place in the drawing.
    const layout = field.kind === 'comment' ? this.session.drawTyped(editing, editing.text) : null;
    this.setState({
      ...this.current,
      mode: 'normal',
      editing,
      ...(layout === null ? {} : { layout }),
    });
    return true;
  }

  /**
   * `Tab`: keeps what was typed and moves on to the next field of the same thing: the fields of a
   * call block one by one (interaction rules "호출 블록"), then the comment, then back to the text
   * (M128 Q2). Returns `false` when there is no other field.
   */
  switchField(text: string): boolean {
    return this.switchCallPart(text) || this.switchComment(text);
  }

  /** From a text to its comment and back. What was typed in both is one undo step. */
  private switchComment(text: string): boolean {
    const editing = this.current.editing;
    // The name of a Method just extracted is not done yet: closing it goes back to the call.
    if (editing === null || editing.extracted !== undefined) {
      return false;
    }
    const other = pairedField(this.session.index(), editing.field);
    if (other === null || 'reason' in fieldText(this.session, other)) {
      return false;
    }
    const { undo } = this.current;
    this.commitEditing(text);
    if (this.current.editing !== null) {
      // The name was refused: its field stays open.
      return true;
    }
    const joins = this.current.undo === undo ? editing.joins : this.current.undo.at(-1);
    return this.startEditing(other, 'end', joins === undefined ? {} : { joins }) === true;
  }

  private switchCallPart(text: string): boolean {
    const editing = this.current.editing;
    if (editing?.field.kind !== 'call' || editing.call === undefined) {
      return false;
    }
    const field = editing.field;
    const block = this.session.index().blocks.get(field.block)?.block;
    const parts = block === undefined ? [] : this.session.callParts(block);
    const other = parts[parts.indexOf(field.part) + 1];
    if (other === undefined) {
      return false;
    }
    const call = withPart(editing.call, field.part, text);
    const next = partOf(call, other);
    this.setState({
      ...this.current,
      editing: {
        field: { ...field, part: other },
        initial: next,
        text: next,
        caret: 'end',
        call,
        ...joined(editing),
      },
    });
    return true;
  }

  /**
   * Closes the inline editor and runs one text edit (01-model 4.4, UX MD2). The same text as
   * when it opened runs nothing, so it leaves no undo step.
   */
  commitEditing(text: string): void {
    this.session.time('command', () => {
      this.commitText(text);
    });
  }

  private commitText(text: string): void {
    const editing = this.current.editing;
    if (editing === null) {
      return;
    }
    this.setState({ ...this.current, editing: null });
    if (this.current.readOnly) {
      return;
    }
    const session = this.session;
    const { content, view } = this.current.doc;
    // Only when the field closes: while typing, the lines stay where they are typed.
    const typedComment = writeTypedComment(content, editing, text);
    const result = typedComment ?? writeField(content, editing, text, () => session.ids());
    if (result === null) {
      // The text is as it opened: no command.
      this.closed(editing, true);
      return;
    }
    if (!result.ok && result.reason.code === 'duplicateHeadName') {
      // A clashing name is not taken: the field opens again with it (interaction rules
      // "Event 헤더"). An empty name puts the old one back, so the refusal alone does that.
      session.refuse(result.reason);
      this.setState({
        ...this.current,
        editing: { ...editing, text, caret: 'end', isRejected: true },
      });
      return;
    }
    // What is typed into a field a command opened joins that command's undo step (C4, UX UN3).
    const isAmend = editing.joins !== undefined && this.current.undo.at(-1) === editing.joins;
    // A comment is not taken out of sight: comments are shown again, in the same undo step.
    const isShown = typedComment !== null && !view.comments;
    const after = isShown ? { ...keep, view: { ...view, comments: true } } : keep;
    this.closed(editing, session.commit(result, after, isAmend));
    if (isShown) {
      session.notify('notice.commentsShown');
    }
  }

  /**
   * After the field closed. The name field of a Method an extract made: the call block left in
   * place is selected again, and the status bar says what was extracted unless the name was
   * refused (UX XM2).
   */
  private closed(editing: Editing, isTaken: boolean): void {
    if (editing.extracted === undefined || editing.field.kind !== 'head') {
      return;
    }
    this.session.select(selectBlock(this.session.index(), editing.extracted.call));
    if (isTaken && editing.extracted.count > 0) {
      this.notifyExtracted(editing.field.diagram, editing.extracted);
    }
  }

  /** "Extracted n blocks into the new Method name." */
  private notifyExtracted(diagram: Id, extracted: Extracted): void {
    const head = this.session.index().diagrams.get(diagram)?.head ?? null;
    const name = head === null ? '' : headName(head);
    this.session.notify(message('notice.extractedNamed', { count: extracted.count, name }));
  }

  /** Closes the inline editor without running anything. */
  cancelEditing(): void {
    const editing = this.current.editing;
    if (editing === null) {
      return;
    }
    this.setState({ ...this.current, editing: null });
    // Esc on a refused name keeps the name the Method has, and goes back (UX XM2).
    this.closed(editing, true);
  }
}

/** An editor opened again joins the step the first one would have joined. */
function joined(editing: Editing): { readonly joins?: Doc } {
  return editing.joins === undefined ? {} : { joins: editing.joins };
}

/** What the fields of a call block hold when the inline editor opens. */
function callFields(call: Extract<Block, { kind: 'call' }>): {
  readonly args: string;
  readonly result: string;
  readonly name?: string;
} {
  return call.target.kind === 'named'
    ? { args: call.args, result: call.result, name: call.target.name }
    : { args: call.args, result: call.result };
}
