// The editor area's own CSS: the canvas, the layers and the inline editor (03-editor 1).
// Colors are the screen tokens of visual design 3.4 (light and dark) and the edit tokens.
import { centeredTextInset, geometry } from '@ariadne-nsd/core';
import { blockFont } from '@ariadne-nsd/fonts';

import { commentInset, rowText, titleInset } from './field-place';
import { editColors } from './overlay';

/** The space around the paper inside the canvas (px, unzoomed). */
export const canvasMargin = 24;

/** The documents that have the editor's CSS. */
const styledDocuments = new WeakSet<Document>();

/** The CSS of the editor area. `screenFontUrl` adds the block font for the screen (WOFF2). */
export function editorCss(screenFontUrl: string | null): string {
  const padX = geometry['space.pad-x'];
  const padY = geometry['space.pad-y'];
  const fontFace =
    screenFontUrl === null
      ? ''
      : `@font-face { font-family: "${blockFont.familyName}"; src: url("${screenFontUrl}") format("woff2"); font-weight: ${String(blockFont.weight)}; font-display: block; }\n`;
  return `${fontFace}
.ans-canvas {
  --ans-ui-bg: #eef1f6; --ans-ui-dots: #d3d9e4; --ans-ui-accent: #2c55c9;
  --ans-ui-panel: #ffffff; --ans-ui-text: #1c2230; --ans-ui-line: #d4dbe6;
  position: relative; overflow: auto; outline: none; box-sizing: border-box;
  width: 100%; height: 100%;
  /* Dragging blocks must not select the drawn text (BUG-09). The inline editor still can. */
  user-select: none; -webkit-user-select: none;
  background-color: var(--ans-ui-bg);
  background-image: radial-gradient(var(--ans-ui-dots) 1px, transparent 1px);
  background-size: 18px 18px;
  transition: box-shadow .3s ease-out;
}
/* The focus outline while nothing is selected: for a moment, or kept by the preference (UX CF2). */
.ans-canvas.ans-focus-flash:not(.ans-has-selection),
.ans-canvas.ans-focus-kept:focus:not(.ans-has-selection) { box-shadow: inset 0 0 0 2px var(--ans-ui-accent); }
@media (prefers-reduced-motion: reduce) { .ans-canvas { transition: none; } }
.ans-canvas[data-scheme="dark"] {
  --ans-ui-bg: #12151b; --ans-ui-dots: #262c37; --ans-ui-accent: #8ba7ff;
  --ans-ui-panel: #1a1e26; --ans-ui-text: #e5e8ee; --ans-ui-line: #2b313c;
}
/* High contrast screen colors when the OS asks for more contrast (R-NFR-07, visual design 3.4). */
@media (prefers-contrast: more) {
  .ans-canvas { --ans-ui-accent: #1f3fb8; --ans-ui-text: #000000; --ans-ui-line: #6b7486; }
  .ans-canvas[data-scheme="dark"] { --ans-ui-accent: #a8bdff; --ans-ui-text: #ffffff; --ans-ui-line: #8790a0; }
}
.ans-canvas.ans-is-dragging, .ans-canvas.ans-is-dragging * { cursor: grabbing; }
.ans-canvas.ans-cannot-drop, .ans-canvas.ans-cannot-drop * { cursor: not-allowed; }
.ans-canvas.ans-on-width-handle, .ans-canvas.ans-on-width-handle * { cursor: ew-resize; }
.ans-canvas.ans-on-move-handle, .ans-canvas.ans-on-move-handle * { cursor: grab; }
.ans-canvas.ans-is-moving, .ans-canvas.ans-is-moving * { cursor: grabbing; }
.ans-sizer { position: relative; }
.ans-stage { position: absolute; left: ${String(canvasMargin)}px; top: ${String(canvasMargin)}px; transform-origin: 0 0; }
.ans-document, .ans-overlay { position: absolute; left: 0; top: 0; }
/* "The document is paper" (09-visual-design principle 4): a shadow round the paper on screen. */
.ans-document {
  border-radius: 4px; overflow: hidden;
  box-shadow: 0 1px 3px rgba(20, 30, 60, 0.12), 0 6px 20px rgba(20, 30, 60, 0.06);
}
.ans-document svg { display: block; }
.ans-overlay { pointer-events: none; overflow: visible; }
.ans-inline-editor, .ans-field-frame { position: absolute; z-index: 1; }
.ans-inline-editor {
  box-sizing: border-box; margin: 0; border: 0; border-radius: 0; outline: none;
  user-select: text; -webkit-user-select: text;
  background: transparent; color: var(--ans-field-text, #151a22);
  resize: none; overflow: hidden; white-space: pre;
  font: 13px/18px "${blockFont.familyName}", D2Coding, Consolas, "Malgun Gothic", monospace;
  padding: ${String(padY)}px ${String(padX)}px;
}
/* The paper and the border behind the text (field-frame.ts). */
.ans-field-frame {
  left: 0; top: 0; width: 1px; height: 1px; pointer-events: none; overflow: visible;
}
.ans-field-frame rect {
  fill: var(--ans-field-paper, #ffffff); stroke: var(--ans-edit-field, ${editColors['edit.field']});
}
.ans-field-frame.ans-is-rejected rect { stroke: var(--ans-edit-error, ${editColors['edit.error']}); }
/* Only around the text, so the lines that show the block's kind stay in sight (UX IE2). */
.ans-inline-editor.ans-is-around-text {
  padding: ${String(centeredTextInset.y)}px ${String(centeredTextInset.x)}px;
}
/* 1px of slack on each side, so a line as wide as the box does not wrap for a rounded pixel. */
.ans-inline-editor.ans-is-wrapped {
  white-space: pre-wrap; overflow-wrap: anywhere;
  padding-left: ${String(centeredTextInset.x - 1)}px; padding-right: ${String(centeredTextInset.x - 1)}px;
}
/* A branch label or a name in a band: the drawn size, no higher than its row (BUG-52). */
.ans-inline-editor.ans-is-row {
  font-size: ${String(rowText.size)}px; line-height: ${String(rowText.lineHeight)}px;
  padding: 0 ${String(rowText.insetX)}px;
}
/* The name of a title header, under its label (BUG-53). */
.ans-inline-editor.ans-is-title {
  padding: ${String(titleInset.top)}px ${String(titleInset.x)}px ${String(titleInset.bottom)}px;
}
/* A comment, slanted in the comment color as it is drawn (ADR-0069). */
.ans-inline-editor.ans-is-comment {
  padding: 0 ${String(commentInset.x)}px ${String(commentInset.bottom)}px;
  color: var(--ans-field-comment, #22702a); font-style: italic;
}
.ans-inline-editor::placeholder { color: var(--ans-field-muted, #5a6476); }
.ans-drag-label {
  position: fixed; z-index: 10; pointer-events: none; padding: 2px 6px; border-radius: 4px;
  background: var(--ans-ui-panel); color: var(--ans-ui-text); border: 1px solid var(--ans-ui-line);
  font-size: 12px; white-space: nowrap;
}
.ans-comment-tip {
  position: fixed; z-index: 10; pointer-events: none; padding: 2px 6px; border-radius: 4px;
  background: var(--ans-ui-panel); color: var(--ans-ui-text); border: 1px solid var(--ans-ui-line);
  font-size: 12px; max-width: 320px; white-space: pre-wrap; overflow-wrap: anywhere;
}
/* The inline editor, its frame, the drag label and the comment tip while they are not in use. */
.ans-canvas .ans-is-hidden { display: none; }
`;
}

/**
 * Puts the editor's CSS into a document once. A shell whose tab can move to another window calls it
 * for that window's document too: a constructed style sheet belongs to one document.
 */
export function installStyles(document: Document, screenFontUrl: string | null): void {
  if (styledDocuments.has(document)) {
    return;
  }
  const sheet = new (document.defaultView ?? window).CSSStyleSheet();
  sheet.replaceSync(editorCss(screenFontUrl));
  document.adoptedStyleSheets.push(sheet);
  styledDocuments.add(document);
}
