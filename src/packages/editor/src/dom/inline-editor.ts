// The inline editor (03-editor 3.4): the text area over a field of the diagram while its text is
// edited, kept in step with the session's `editing`, and its keys.
import type { Box, LayoutResult, Locale } from '@ariadne-nsd/core';

import { formatMessage } from '../i18n/messages';
import { strokeOf } from '../input/keys';
import { fieldName, fieldRules } from '../session/fields';
import type { EditorSession } from '../session/session';
import type { Editing, EditField } from '../state/editor-state';
import { fieldFrame } from './field-frame';
import type { FieldPlace } from './field-place';
import { fieldPlace } from './field-place';
import { createHtmlElement } from './html-element';

const svgNamespace = 'http://www.w3.org/2000/svg';
/** The least width of a field that shows its hint ("Arguments"). */
const hintMinWidth = 60;

/**
 * The keys that still run their command while the inline editor is open: they do not type
 * anything, so the text is accepted first (like a click elsewhere) and the command runs.
 */
const editingKeys: ReadonlyMap<string, string> = new Map([
  ['Ctrl+S', 'file.save'],
  ['Ctrl+Shift+S', 'file.saveAs'],
  ['Ctrl+Shift+P', 'edit.commandPalette'],
  ['F1', 'edit.commandPalette'],
]);

/** The place of a field the layout does not draw. */
const nowhere: FieldPlace = {
  box: { x: 0, y: 0, width: 120, height: 32 },
  shape: 'cell',
  align: 'left',
  cell: null,
  lineCount: null,
};

/** What the inline editor needs from the canvas view. */
export type InlineEditorHost = {
  readonly session: EditorSession;
  readonly locale: () => Locale;
  readonly run: (id: string, args?: unknown) => void;
  /** Gives the focus back to the diagram (or to the inline editor while it is open). */
  readonly focus: () => void;
  readonly scrollIntoView: (box: Box) => void;
  /** Device pixels per drawing unit now: the zoom and the device pixel ratio. */
  readonly scale: () => number;
};

/** The inline editor of one canvas view. */
export class InlineEditor {
  readonly element: HTMLTextAreaElement;
  /** The paper and the border behind the text area. */
  readonly frame: SVGSVGElement;
  private readonly frameRect: SVGRectElement;
  private shownEditing: Editing | null = null;
  /** The layout the text area was placed by. */
  private shownLayout: LayoutResult | null = null;
  /** The scale the frame was drawn for. */
  private shownScale = 0;
  /** Where the field is in that layout; its box is the smallest size of the text area. */
  private at: FieldPlace = nowhere;
  /** The text area's place and size now. */
  private area: Box = nowhere.box;

  constructor(
    document: Document,
    private readonly host: InlineEditorHost,
  ) {
    this.element = createHtmlElement(document, 'textarea');
    this.element.className = 'ans-inline-editor ans-is-hidden';
    this.element.spellcheck = false;
    this.frame = document.createElementNS(svgNamespace, 'svg');
    this.frame.setAttribute('class', 'ans-field-frame ans-is-hidden');
    this.frame.setAttribute('aria-hidden', 'true');
    this.frameRect = document.createElementNS(svgNamespace, 'rect');
    this.frameRect.setAttribute('shape-rendering', 'crispEdges');
    this.frame.append(this.frameRect);
  }

  /** The `editing` the text area shows now, or `null` while it is hidden. */
  get shown(): Editing | null {
    return this.shownEditing;
  }

  /** The text in the text area now. */
  text(): string {
    return this.element.value;
  }

  focus(): void {
    this.element.focus({ preventScroll: true });
  }

  /**
   * Shows, moves or hides the text area for the session's `editing`. While the same field stays
   * open, a new layout (the diagram grown with the typed text, UX LT2) only moves and sizes it.
   */
  sync(editing: Editing | null): void {
    const layout = this.host.session.state.layout;
    if (editing === this.shownEditing) {
      if (editing !== null && layout !== this.shownLayout) {
        this.place(editing.field);
        this.fit();
      } else if (editing !== null && this.host.scale() !== this.shownScale) {
        this.drawFrame();
      }
      return;
    }
    this.shownEditing = editing;
    const editor = this.element;
    if (editing === null) {
      const hadFocus = editor.ownerDocument.activeElement === editor;
      this.setHidden(true);
      if (hadFocus) {
        this.host.focus();
      }
      return;
    }
    editor.value = editing.text;
    const box = this.place(editing.field);
    this.setHidden(false);
    // A refused header name is drawn as an input that cannot be accepted (visual design 7.1).
    this.frame.classList.toggle('ans-is-rejected', editing.isRejected === true);
    editor.placeholder = this.placeholderOf(editing.field);
    editor.focus({ preventScroll: true });
    switch (editing.caret) {
      case 'selectAll':
        editor.select();
        break;
      case 'start':
        editor.setSelectionRange(0, 0);
        break;
      case 'end':
        editor.setSelectionRange(editing.text.length, editing.text.length);
        break;
    }
    this.fit();
    this.host.scrollIntoView(box);
  }

  private setHidden(isHidden: boolean): void {
    this.element.classList.toggle('ans-is-hidden', isHidden);
    this.frame.classList.toggle('ans-is-hidden', isHidden);
  }

  /** Some fields say what they are while empty: "Arguments", "Result", "Comment". */
  private placeholderOf(field: EditField): string {
    const key = fieldRules[fieldName(field)].placeholder;
    return key === null ? '' : formatMessage(this.host.locale(), key);
  }

  /** Puts the text area over the field's box in the session's layout now. */
  private place(field: EditField): Box {
    const layout = this.host.session.state.layout;
    this.shownLayout = layout;
    const at = fieldPlace(layout, field) ?? nowhere;
    this.at = at;
    const { classList, style, value } = this.element;
    classList.toggle('ans-is-around-text', at.shape === 'aroundText');
    classList.toggle('ans-is-row', at.shape === 'row');
    classList.toggle('ans-is-title', at.shape === 'title');
    classList.toggle('ans-is-comment', at.shape === 'comment');
    // Where a set width wraps the text, it wraps in the text area too and stays in the header.
    classList.toggle(
      'ans-is-wrapped',
      at.lineCount !== null && at.lineCount > value.split('\n').length,
    );
    style.textAlign = at.align;
    style.top = `${String(at.box.y)}px`;
    return at.box;
  }

  /**
   * At least the field's box, and as large as the text: what the layout does not grow ahead (the
   * empty default cell, a clashing header name) still shows whole while it is typed.
   */
  private fit(): void {
    const editor = this.element;
    const { box } = this.at;
    // An empty field's hint is not in `scrollWidth`, so a narrow field makes room for it.
    const isHintShown = editor.value === '' && editor.placeholder !== '';
    const minWidth = isHintShown ? Math.max(box.width, hintMinWidth) : box.width;
    editor.style.width = `${String(minWidth)}px`;
    editor.style.height = `${String(box.height)}px`;
    const width = minWidth + Math.max(0, editor.scrollWidth - editor.clientWidth);
    const height = Math.max(box.height, editor.scrollHeight);
    editor.style.width = `${String(width)}px`;
    editor.style.height = `${String(height)}px`;
    const left = this.leftOf(width, minWidth);
    editor.style.left = `${String(left)}px`;
    this.area = { x: left, y: box.y, width, height };
    this.drawFrame();
  }

  /**
   * The left edge of the text area when it is `width` wide. A centered text keeps its middle and
   * a right-aligned one its right edge, but the text area does not leave the cell on the left.
   */
  private leftOf(width: number, minWidth: number): number {
    const { box, cell, align } = this.at;
    if (cell === null || align === 'left') {
      return box.x;
    }
    const grown = (width - minWidth) / (align === 'center' ? 2 : 1);
    return Math.max(box.x - grown, Math.min(box.x, cell.x));
  }

  /** Draws the paper and the border for the text area's size and the scale now. */
  private drawFrame(): void {
    const scale = this.host.scale();
    this.shownScale = scale;
    const frame = fieldFrame(this.area, scale, {
      isInCell: this.at.shape === 'cell',
      isRejected: this.shownEditing?.isRejected === true,
    });
    for (const name of ['x', 'y', 'width', 'height'] as const) {
      this.frameRect.setAttribute(name, String(frame[name]));
    }
    this.frameRect.setAttribute('stroke-width', String(frame.strokeWidth));
  }

  /** Accepts the typed text; from a key, the focus goes back to the diagram first. */
  commit(isFromKey: boolean): void {
    const session = this.host.session;
    if (session.state.editing === null) {
      return;
    }
    const text = this.element.value;
    if (isFromKey) {
      this.host.focus();
    }
    session.commitEditing(text);
  }

  /** Listens to the text area's keys, input, blur and presses. */
  listen(signal: AbortSignal): void {
    const editor = this.element;
    const session = this.host.session;
    editor.addEventListener(
      'keydown',
      (event) => {
        event.stopPropagation();
        // An Enter that ends an IME composition (Korean input) does not accept (03-editor 3.4).
        const isComposing = event.isComposing;
        // Enter and Esc both accept what was typed (DR-0009); Shift+Enter is a new line.
        if (event.key === 'Enter' && !event.shiftKey && !isComposing) {
          event.preventDefault();
          this.commit(true);
        } else if (event.key === 'Escape' && !isComposing) {
          event.preventDefault();
          if (session.state.editing?.isRejected === true) {
            // Only in a field opened again for a clashing name, Esc puts the old name back
            // (interaction rules "Event 헤더", UX Q3).
            this.host.focus();
            session.cancelEditing();
          } else {
            this.commit(true);
            // The next Esc only tells, so Esc twice does not leave the block (UX ES1).
            session.noteEditEndedByEsc();
          }
        } else if (event.key === 'Tab') {
          event.preventDefault();
          // Tab goes to the next field: a call block's fields, the comment (08-keymap).
          if (!isComposing) {
            session.switchField(editor.value);
          }
        } else {
          // Save, the palette and help keys still work while typing: accept the text, then run.
          const stroke = strokeOf(event);
          const id = stroke === null || isComposing ? undefined : editingKeys.get(stroke);
          if (id !== undefined) {
            event.preventDefault();
            this.commit(true);
            this.host.run(id);
          }
        }
      },
      { signal },
    );
    editor.addEventListener(
      'input',
      () => {
        this.fit();
        // The diagram grows with the text while it is typed (UX LT2); the next frame draws it.
        session.previewEditing(editor.value);
      },
      { signal },
    );
    editor.addEventListener(
      'blur',
      () => {
        this.commit(false);
      },
      { signal },
    );
    editor.addEventListener(
      'pointerdown',
      (event) => {
        event.stopPropagation();
      },
      { signal },
    );
  }
}
