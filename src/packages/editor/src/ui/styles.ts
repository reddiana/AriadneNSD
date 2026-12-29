// The UI's style sheet. It lives in a string that `EditorApp` puts in a <style> element, so the
// same component works in every shell (Vite, the Obsidian plugin, tests) without a CSS loader.
// Colours are the screen colour tokens of 09-visual-design 3.4; the scheme follows the host's
// appearance (`data-scheme`), not the OS, because Obsidian has its own light/dark switch.
// Colours are written only where a `--ui-*` token is defined; a test keeps them as the document's.
import { defaultTheme } from '@ariadne-nsd/core';

export const chromeCss = `
.ans-app {
  --ui-bg: #eef1f6; --ui-dots: #d3d9e4; --ui-panel: #ffffff; --ui-text: #1c2230;
  --ui-muted: #5a6476; --ui-disabled: #9aa1ad; --ui-line: #d4dbe6; --ui-accent: #2c55c9;
  --ui-accent-soft: #e4eafb; --ui-warn: #ad560f; --ui-shadow: rgba(20, 30, 60, 0.18); --ui-backdrop: rgba(20, 26, 34, 0.32);
  position: relative; display: flex; flex-direction: column; height: 100%; min-height: 0;
  background: var(--ui-bg); color: var(--ui-text);
  font-family: var(--ans-ui-font, system-ui, sans-serif); font-size: 13px; line-height: 18px;
}
.ans-app[data-scheme='dark'] {
  --ui-bg: #12151b; --ui-dots: #262c37; --ui-panel: #1a1e26; --ui-text: #e5e8ee;
  --ui-muted: #9aa3b3; --ui-disabled: #5f6676; --ui-line: #2b313c; --ui-accent: #8ba7ff;
  --ui-accent-soft: #232c45; --ui-warn: #f0a560; --ui-shadow: rgba(0, 0, 0, 0.5); --ui-backdrop: rgba(0, 0, 0, 0.5);
}
/* High contrast screen colors (R-NFR-07, 09-visual-design 3.4): when the OS asks for more
   contrast, texts reach 7:1 and the dividers 3:1. The drawing has its own high contrast theme. */
@media (prefers-contrast: more) {
  .ans-app {
    --ui-text: #000000; --ui-muted: #3d4554; --ui-disabled: #6b7486; --ui-line: #6b7486;
    --ui-accent: #1f3fb8; --ui-warn: #7f3c06;
  }
  .ans-app[data-scheme='dark'] {
    --ui-text: #ffffff; --ui-muted: #c5ccd8; --ui-disabled: #8790a0; --ui-line: #8790a0;
    --ui-accent: #a8bdff; --ui-warn: #f5b97a;
  }
}
.ans-app *, .ans-app *::before, .ans-app *::after { box-sizing: border-box; }
.ans-app button { font: inherit; color: inherit; }
.ans-app kbd { font-family: inherit; font-size: 12px; color: var(--ui-muted); }
/* The diagram shows its own focus (the selection, or an inner ring when nothing is selected,
   09-visual-design 7.1), and the inline editor has its border: no outline on those two. */
.ans-app :where(:focus-visible:not(.ans-canvas, .ans-inline-editor)) {
  outline: 2px solid var(--ui-accent); outline-offset: -2px;
}

.ans-menubar {
  display: flex; align-items: center; gap: 2px; height: 30px; padding: 0 8px;
  background: var(--ui-panel); border-bottom: 1px solid var(--ui-line); flex: none;
}
.ans-brand { font-weight: 600; margin-right: 10px; white-space: nowrap; }
.ans-menus { display: flex; gap: 2px; }
.ans-menu-root { position: relative; }
.ans-menu-button {
  background: none; border: 0; border-radius: 4px; padding: 3px 8px; cursor: default;
}
.ans-menu-button:hover, .ans-menu-button[aria-expanded='true'] {
  background: var(--ui-accent-soft); color: var(--ui-accent);
}
.ans-hamburger { display: none; }
.ans-file-name {
  margin-left: auto; color: var(--ui-muted); white-space: nowrap; overflow: hidden;
  text-overflow: ellipsis; min-width: 0;
}
.ans-file-name .ans-dirty { color: var(--ui-text); margin-left: 4px; }
.ans-file-name .ans-read-only { margin-left: 8px; font-size: 12px; }

.ans-dropdown {
  position: absolute; top: 100%; left: 0; z-index: 20; min-width: 220px; padding: 4px;
  background: var(--ui-panel); border: 1px solid var(--ui-line); border-radius: 6px;
  box-shadow: 0 6px 18px var(--ui-shadow); list-style: none; margin: 2px 0 0;
}
.ans-dropdown .ans-dropdown { top: -5px; left: 100%; margin: 0 0 0 2px; }
.ans-dropdown .ans-dropdown.ans-flipped { left: auto; right: 100%; margin-left: 0; margin-right: 2px; }
.ans-dropdown:focus { outline: none; }
.ans-dropdown li { position: relative; }
.ans-dropdown hr { border: 0; border-top: 1px solid var(--ui-line); margin: 4px 2px; }
.ans-item {
  display: flex; align-items: center; gap: 16px; width: 100%; padding: 4px 8px;
  background: none; border: 0; border-radius: 4px; text-align: left; cursor: default;
}
/* The pointer moves the focus (dropdown.tsx, context-menu.tsx), so one item is lit at a time. */
.ans-item:focus, .ans-item[aria-expanded='true'], .ans-picker .ans-item:hover {
  background: var(--ui-accent-soft); outline: none;
}
.ans-item[aria-disabled='true'], .ans-item[aria-disabled='true'] kbd { color: var(--ui-disabled); }
/* A dimmed item takes no background from the pointer; the keyboard's focus still shows where it is (M74 D3). */
.ans-by-pointer > li > .ans-item[aria-disabled='true']:focus { background: none; }
/* Why a dimmed item does not apply, at once under its title while the mouse is on it (M74 D3).
   Always in the page, so the item's aria-describedby reads it to keyboard users too. */
.ans-tip {
  display: none; position: absolute; left: 36px; top: calc(100% - 2px); z-index: 1;
  width: max-content; max-width: 280px; padding: 3px 8px; border-radius: 4px;
  font-size: 12px; line-height: 16px; background: var(--ui-text); color: var(--ui-panel);
  box-shadow: 0 4px 12px var(--ui-shadow); pointer-events: none;
}
@media (hover: hover) {
  .ans-item[aria-disabled='true']:hover + .ans-tip { display: block; }
}
.ans-item .ans-check { width: 12px; flex: none; }
.ans-item .ans-title { flex: 1; white-space: nowrap; }
/* A block's picture in place of the check mark (UX TB5); the title keeps its place near it. */
.ans-item > .ans-block-icon { flex: none; margin-right: -8px; }
.ans-item[aria-disabled='true'] > .ans-block-icon { opacity: 0.45; }
.ans-item kbd, .ans-item .ans-more { margin-left: auto; white-space: nowrap; }

.ans-toolbar {
  display: flex; align-items: center; gap: 2px; min-height: 36px; padding: 3px 8px;
  background: var(--ui-panel); border-bottom: 1px solid var(--ui-line); flex: none;
  flex-wrap: wrap;
}
.ans-sep { width: 1px; height: 20px; margin: 0 6px; background: var(--ui-line); flex: none; }
/* A separator the wrapping left at a row's start or end (toolbar.tsx). */
.ans-sep[data-wrap='start'] { display: none; }
.ans-sep[data-wrap='end'] { visibility: hidden; }
.ans-tool {
  display: inline-flex; align-items: center; justify-content: center; gap: 3px;
  min-width: 28px; height: 28px; padding: 0 5px; background: none; border: 1px solid transparent;
  border-radius: 4px; color: var(--ui-text); flex: none; cursor: default; touch-action: none;
}
.ans-tool:hover { background: var(--ui-accent-soft); }
.ans-tool[aria-disabled='true'] { color: var(--ui-disabled); }
.ans-tool[aria-disabled='true'] .ans-block-icon, .ans-tool[aria-disabled='true'] .ans-icon { opacity: 0.45; }
.ans-tool-label { font-size: 12px; }
.ans-tool-root { position: relative; }
/* [−] [NN%] [+] as one tight control that never wraps apart (M76 Z1). The level's width just fits
   the digits of "100%" in tabular digits, so it does not jump as the digits change. */
.ans-zoom-group { display: inline-flex; align-items: center; gap: 0; flex: none; flex-wrap: nowrap; white-space: nowrap; }
.ans-zoom-group .ans-tool { min-width: 20px; padding: 0; }
.ans-zoom-group .ans-zoom-level { min-width: 3.6ch; font-variant-numeric: tabular-nums; }

/* The slot that holds the engine's element. Its own class: the engine's canvas is \`.ans-canvas\`
   and scrolls, so a rule here on that name would clip the diagram. */
.ans-canvas-area { position: relative; flex: 1; min-height: 0; display: flex; flex-direction: column; }
.ans-canvas-slot { position: relative; flex: 1; min-height: 0; overflow: hidden; }
.ans-canvas-slot > * { width: 100%; height: 100%; }

.ans-statusbar {
  display: flex; align-items: center; gap: 12px; height: 26px; padding: 0 10px; flex: none;
  background: var(--ui-panel); border-top: 1px solid var(--ui-line); white-space: nowrap;
  overflow: hidden;
}
.ans-selection { color: var(--ui-muted); }
.ans-notice { overflow: hidden; text-overflow: ellipsis; min-width: 0; }
.ans-notice[data-level='warn'] { color: var(--ui-warn); }
.ans-notice-close {
  background: none; border: 0; border-radius: 4px; padding: 0 4px; color: var(--ui-muted);
}
.ans-notice-close:hover { background: var(--ui-accent-soft); }
.ans-mode { margin-left: auto; color: var(--ui-accent); }
.ans-mode + .ans-mode { margin-left: 0; }

/* The toasts (toasts.tsx, UX NT2): at the diagram's top right, left of its scroll bar. Over the key
   hint and under the menus. Under a modal's backdrop nothing could be read, so with a modal open
   they go to the top of the window, over the backdrop and clear of the modal. */
.ans-toasts {
  position: absolute; z-index: 18; top: 12px; right: 20px; width: min(380px, calc(100% - 40px));
  display: grid; gap: 8px; pointer-events: none;
}
.ans-toasts[data-narrow='true'] { left: 12px; right: 12px; width: auto; }
.ans-canvas-area:has(> [data-over-modal]) { position: static; }
[data-over-modal] > .ans-toasts { z-index: 40; top: 6px; }
/* Under the card that view mode starts with. */
.ans-app:has(> .ans-view-intro) .ans-toasts { top: 140px; }
.ans-toast {
  display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 8px; align-items: start;
  padding: 9px 8px 9px 12px; pointer-events: auto; line-height: 19px;
  background: var(--ui-panel); border: 1px solid var(--ui-line); border-radius: 6px;
  box-shadow: 0 6px 18px var(--ui-shadow);
}
.ans-toast[data-level='warn'] {
  grid-template-columns: auto minmax(0, 1fr) auto; padding-left: 9px;
  border-color: var(--ui-warn); border-left-width: 4px;
}
.ans-toast > .ans-icon { margin-top: 1px; color: var(--ui-warn); }
.ans-toast-text { overflow-wrap: anywhere; }
.ans-toast-close {
  width: 24px; height: 24px; margin: -2px 0; padding: 0; background: none; border: 0;
  border-radius: 4px; color: var(--ui-muted) !important; cursor: default;
}
.ans-toast-close:hover { background: var(--ui-accent-soft); }
.ans-toast-more {
  justify-self: end; padding: 1px 10px; font-size: 12px; color: var(--ui-muted);
  background: var(--ui-panel); border: 1px solid var(--ui-line); border-radius: 10px;
}
/* Only for screen readers. */
.ans-toast-said {
  position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%);
  white-space: nowrap;
}

.ans-narrow-only { display: none; }

/* View mode (R-WEB-06, 10-screen-layout): one slim bar above the diagram. */
.ans-viewbar {
  display: flex; align-items: center; gap: 10px; height: 36px; padding: 0 8px 0 10px; flex: none;
  background: var(--ui-panel); border-bottom: 1px solid var(--ui-line); white-space: nowrap;
}
.ans-viewbar .ans-brand { margin-right: 0; }
.ans-view-name { color: var(--ui-muted); overflow: hidden; text-overflow: ellipsis; min-width: 0; }
.ans-view-notice { flex: 1; min-width: 0; overflow: hidden; display: flex; justify-content: flex-end; }
.ans-view-mode { color: var(--ui-text); font-size: 12px; }
.ans-view-edit {
  display: inline-flex; align-items: center; gap: 5px; padding: 3px 14px 3px 9px; flex: none;
  border: 1px solid var(--ui-accent); border-radius: 4px; font-size: 14px; line-height: 20px;
  background: var(--ui-accent); color: var(--ui-panel) !important; font-weight: 600;
}
.ans-view-edit:hover { filter: brightness(1.1); }
/* Played once when the card closes or an edit is refused: here is the way to edit (UX SH6). */
.ans-view-edit[data-pulse='true'] { animation: ans-view-pulse 1.2s ease-out 2; }
@keyframes ans-view-pulse {
  from { box-shadow: 0 0 0 0 color-mix(in srgb, var(--ui-accent) 60%, transparent); }
  to { box-shadow: 0 0 0 12px transparent; }
}
@media (prefers-reduced-motion: reduce) {
  .ans-view-edit[data-pulse='true'] { animation: none; }
}
/* Just under the bar, in the middle: near the bar's "Edit" in any window shape (UX SH7, M112). */
.ans-view-intro {
  position: absolute; z-index: 12; left: 50%; top: 10px; transform: translateX(-50%);
  width: min(400px, calc(100% - 24px)); padding: 12px 14px;
  background: var(--ui-panel); border: 1px solid var(--ui-line); border-radius: 8px;
  box-shadow: 0 6px 20px var(--ui-shadow);
}
.ans-view-intro-title { font-weight: 600; font-size: 14px; margin-bottom: 4px; }
.ans-view-intro p { margin: 0 0 10px; line-height: 19px; }
.ans-view-intro-buttons { display: flex; justify-content: flex-end; flex-wrap: wrap; gap: 8px; }
.ans-view-intro-close {
  padding: 3px 12px; border: 1px solid var(--ui-line); border-radius: 4px; background: var(--ui-bg);
}
.ans-view-try {
  position: fixed; z-index: 15; display: flex; align-items: center; gap: 10px; white-space: nowrap;
  padding: 5px 6px 5px 10px; background: var(--ui-panel); border: 1px solid var(--ui-line);
  border-left: 3px solid var(--ui-accent); border-radius: 4px; box-shadow: 0 4px 14px var(--ui-shadow);
}

.ans-keyhint {
  position: fixed; z-index: 15; display: grid; gap: 1px; white-space: nowrap;
  padding: 5px 12px 6px 9px; background: var(--ui-panel); border: 1px solid var(--ui-line);
  border-left: 3px solid var(--ui-warn); border-radius: 4px; box-shadow: 0 4px 14px var(--ui-shadow);
}
.ans-keyhint-title { color: var(--ui-muted); font-size: 12px; }
.ans-keyhint-row { display: flex; align-items: center; gap: 10px; padding: 0 4px; margin: 0 -4px; border-radius: 3px; cursor: default; }
.ans-keyhint-row[aria-selected='true'] { background: var(--ui-accent-soft); }
.ans-keyhint-row kbd { min-width: 18px; color: var(--ui-accent); font-weight: 600; }

.ans-backdrop {
  position: fixed; inset: 0; z-index: 30; background: var(--ui-backdrop);
  display: flex; justify-content: center; align-items: flex-start; padding: 64px 16px 16px;
}
.ans-backdrop[data-kind='palette'] { background: transparent; padding-top: 72px; }
.ans-modal {
  width: min(640px, 100%); max-height: calc(100vh - 96px); display: flex; flex-direction: column;
  background: var(--ui-panel); color: var(--ui-text); border: 1px solid var(--ui-line);
  border-radius: 8px; box-shadow: 0 12px 32px var(--ui-shadow);
}
.ans-modal:focus-visible { outline: none; }
.ans-modal header {
  display: flex; align-items: center; padding: 10px 14px; border-bottom: 1px solid var(--ui-line);
}
.ans-modal h2 { margin: 0; font-size: 13px; font-weight: 600; flex: 1; }
.ans-modal .ans-close { background: none; border: 0; border-radius: 4px; padding: 2px 8px; }
.ans-modal .ans-close:hover { background: var(--ui-accent-soft); }
.ans-modal-body { padding: 12px 14px; overflow: auto; display: grid; gap: 10px; }
.ans-note { color: var(--ui-muted); margin: 0; }
.ans-about-head {
  display: grid; justify-items: center; gap: 4px; text-align: center; padding: 4px 0 2px;
}
.ans-modal[data-size='narrow'] { width: min(440px, 100%); }
.ans-about-logo { display: block; width: 128px; height: 128px; margin-bottom: 8px; }
.ans-about-wordmark { display: block; width: 176px; height: 22px; margin-bottom: 2px; }
.ans-about-links { display: grid; gap: 6px; margin: 0; }
.ans-about-links dt { color: var(--ui-muted); font-size: 12px; }
.ans-about-links dd { margin: 0; overflow-wrap: anywhere; }
.ans-about-links a { color: var(--ui-accent); }
.ans-field { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.ans-field-title { display: grid; gap: 2px; }
.ans-field-hint { color: var(--ui-muted); font-size: 12px; }
.ans-field select {
  font: inherit; color: inherit; background: var(--ui-bg); border: 1px solid var(--ui-line);
  border-radius: 4px; padding: 2px 6px;
}
.ans-keytable { width: 100%; border-collapse: collapse; }
.ans-keytable th, .ans-keytable td {
  text-align: left; padding: 3px 8px 3px 0; border-bottom: 1px solid var(--ui-line); vertical-align: top;
}
.ans-keytable th { color: var(--ui-muted); font-weight: 400; font-size: 12px; }
.ans-keytable kbd { color: var(--ui-text); }
.ans-keytable .ans-group th { padding-top: 10px; color: var(--ui-text); font-weight: 600; }

.ans-palette { width: min(560px, 100%); }
.ans-palette input {
  width: 100%; font: inherit; color: inherit; background: var(--ui-bg);
  border: 0; border-bottom: 1px solid var(--ui-line); border-radius: 8px 8px 0 0; padding: 10px 14px;
}
.ans-palette input:focus-visible { outline: none; }
.ans-palette ul { list-style: none; margin: 0; padding: 4px; max-height: 360px; overflow: auto; }
.ans-palette li {
  display: flex; gap: 12px; align-items: center; padding: 5px 10px; border-radius: 4px; cursor: default;
}
.ans-palette li[aria-selected='true'] { background: var(--ui-accent-soft); }
.ans-palette li[aria-disabled='true'] .ans-title,
.ans-palette li[aria-disabled='true'] kbd { color: var(--ui-disabled); }
.ans-palette-icon { display: flex; flex: none; width: 22px; }
.ans-palette li[aria-disabled='true'] .ans-block-icon { opacity: 0.45; }
.ans-palette .ans-title { flex: 1; }
.ans-palette .ans-reason { color: var(--ui-muted); font-size: 12px; }
.ans-palette kbd { margin-left: 6px; }
.ans-palette .ans-empty { color: var(--ui-muted); padding: 10px 14px; }

.ans-context-menu { position: fixed; z-index: 25; }
.ans-context-menu > .ans-dropdown { top: 0; left: 0; margin: 0; }
/* The strip of block icons and the list of the context menu, one on each side of the pointer. Both
   are in one grid cell, so the menu's box goes round them; what is between them is the diagram's. */
.ans-context-menu[role='menu'] {
  display: grid; justify-items: start; align-items: start; pointer-events: none;
}
.ans-context-menu > :is(.ans-strip, .ans-context-list) {
  position: relative; grid-area: 1 / 1; pointer-events: auto;
}
.ans-context-menu > .ans-context-list { width: max-content; min-width: 300px; max-width: calc(100vw - 8px); }
.ans-context-menu > .ans-strip { width: min(372px, 100vw - 8px); min-width: 0; }
.ans-context-group { list-style: none; margin: 0; padding: 0; }
.ans-context-list .ans-item { min-height: 26px; }
.ans-context-list .ans-item:focus { background: var(--ui-accent-soft); outline: none; }
.ans-strip-icons { display: grid; gap: 2px; }
.ans-context-menu .ans-strip-icon {
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px;
  height: 34px; min-width: 0; padding: 2px; background: none; border: 0; border-radius: 4px;
  font-size: 12px; line-height: 14px; cursor: default; touch-action: none;
}
/* A long German name goes on in a second line. */
.ans-strip-icon span { max-width: 100%; hyphens: auto; overflow-wrap: anywhere; }
/* The pointer moves the focus, so what has it is lit however it got there. */
.ans-context-menu :is(.ans-strip-icon, .ans-tile):focus {
  background: var(--ui-accent-soft); outline: 1px solid var(--ui-accent); outline-offset: -1px;
}
.ans-strip-icon[aria-disabled='true'] { opacity: 0.35; }
.ans-strip-foot { display: flex; align-items: center; gap: 8px; min-height: 28px; padding: 2px; }
.ans-strip-hint {
  display: flex; gap: 8px; margin-left: auto; padding-right: 6px; min-width: 0;
  color: var(--ui-muted); font-size: 12px; white-space: nowrap;
}
.ans-strip-note { padding-left: 6px; color: var(--ui-muted); font-size: 12px; }
.ans-switch {
  display: inline-flex; flex: none; border: 1px solid var(--ui-line); border-radius: 5px; overflow: hidden;
}
.ans-switch button {
  height: 24px; padding: 0 9px; background: none; border: 0; font-size: 12px; white-space: nowrap; cursor: default;
}
.ans-switch button + button { border-left: 1px solid var(--ui-line); }
.ans-switch button:hover { background: var(--ui-accent-soft); }
.ans-switch button:focus-visible { outline: 2px solid var(--ui-accent); outline-offset: -2px; }
.ans-switch button[aria-checked='true'] { background: var(--ui-accent); color: var(--ui-panel); }
.ans-move { display: flex; align-items: center; gap: 4px; min-height: 26px; padding: 0 8px; }
.ans-move .ans-title { flex: 1; }
.ans-move > div { display: flex; gap: 4px; }
.ans-way {
  width: 32px; height: 24px; padding: 0; background: none; border: 1px solid var(--ui-line);
  border-radius: 4px; cursor: default;
}
.ans-way:focus {
  background: var(--ui-accent-soft); border-color: var(--ui-accent); outline: none;
}
.ans-way[aria-disabled='true'] { opacity: 0.35; }
.ans-tiles { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; }
.ans-context-menu .ans-tile {
  display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 8px 4px;
  background: none; border: 0; border-radius: 4px; font-size: 12px; line-height: 16px; cursor: default;
}
@media (pointer: coarse) {
  .ans-context-menu .ans-strip-icon { height: auto; min-height: 46px; justify-content: start; padding: 6px 0 2px; font-size: 11px; }
  .ans-context-list .ans-item { min-height: 36px; }
  .ans-switch button { height: 32px; padding: 0 12px; }
  .ans-way { width: 40px; height: 32px; }
}
.ans-picker-title { padding: 4px 8px 6px; color: var(--ui-muted); font-size: 12px; }

.ans-backdrop[data-kind='dialog'] .ans-modal { width: min(460px, 100%); }
.ans-backdrop[data-kind='examples'] .ans-modal { width: min(1000px, 100%); }
.ans-example-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
.ans-example-card {
  display: grid; gap: 4px; align-content: start; text-align: left; font: inherit; color: inherit;
  background: none; border: 1px solid var(--ui-line); border-radius: 8px; padding: 6px; min-width: 0;
  cursor: pointer;
}
.ans-example-card:hover, .ans-example-card:focus-visible {
  border-color: var(--ui-accent); outline: none; box-shadow: 0 0 0 2px var(--ui-accent-soft);
}
.ans-example-thumb {
  aspect-ratio: 16 / 9; display: flex; align-items: center; justify-content: center; overflow: hidden;
  background: ${defaultTheme.colors.paper}; border: 1px solid var(--ui-line); border-radius: 4px;
}
.ans-example-thumb svg, .ans-example-thumb img { width: 92%; height: 92%; object-fit: contain; }
.ans-example-plain { background: var(--ui-accent-soft); color: var(--ui-accent); font-size: 30px; }
.ans-example-name { font-weight: 600; display: flex; gap: 6px; align-items: baseline; }
.ans-example-no { color: var(--ui-muted); font-weight: 400; font-size: 12px; }
.ans-example-what { color: var(--ui-muted); font-size: 12px; }
/* The web's welcome starts with the front page introduction (UX SR2, layout W1): the title is the
   page's h1, then two sentences, links to the site's pages and the examples under an h2. */
.ans-modal header h1 { margin: 0; font-size: 20px; line-height: 26px; font-weight: 600; flex: 1; }
.ans-intro-text { margin: 0; font-size: 14px; line-height: 20px; max-width: 75ch; }
.ans-intro-links { display: flex; flex-wrap: wrap; gap: 4px 16px; margin: 0; }
.ans-intro-links a { color: var(--ui-accent); font-weight: 600; border-radius: 2px; }
.ans-intro-links a:focus-visible { outline: 2px solid var(--ui-accent); outline-offset: 2px; }
.ans-modal h2.ans-intro-examples {
  flex: none; font-size: 14px; margin-top: 4px; padding-top: 12px; border-top: 1px solid var(--ui-line);
}
@media (max-width: 760px) {
  .ans-example-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .ans-modal header h1 { font-size: 17px; line-height: 22px; }
}
.ans-dialog { display: grid; gap: 10px; margin: 0; }
.ans-dialog p { margin: 0; white-space: pre-line; overflow-wrap: anywhere; }
.ans-dialog textarea {
  font: inherit; color: inherit; background: var(--ui-bg);
  border: 1px solid var(--ui-line); border-radius: 4px; padding: 4px 8px; resize: vertical;
  width: min(560px, 80vw); box-sizing: border-box;
}
.ans-dialog input {
  font: inherit; color: inherit; background: var(--ui-bg); border: 1px solid var(--ui-line);
  border-radius: 4px; padding: 4px 8px;
}
.ans-dialog-checks label {
  display: grid; grid-template-columns: auto 1fr auto; gap: 2px 8px; padding: 6px 0;
  border-top: 1px solid var(--ui-line);
}
.ans-dialog-checks input { margin: 2px 0 0; accent-color: var(--ui-accent); }
.ans-dialog-checks small { grid-column: 2 / -1; font-size: 12px; color: var(--ui-warn); }
.ans-dialog-buttons { display: flex; justify-content: flex-end; gap: 8px; }
.ans-dialog-buttons button {
  padding: 3px 12px; border: 1px solid var(--ui-line); border-radius: 4px; background: var(--ui-bg);
}
.ans-dialog-buttons button[data-default='true'] {
  border-color: var(--ui-accent); background: var(--ui-accent); color: var(--ui-panel);
}

.ans-file-name .ans-place-chip {
  display: inline-block; margin-left: 6px; padding: 0 6px; border-radius: 8px; font-size: 11px;
  line-height: 16px; vertical-align: 1px; background: var(--ui-accent-soft); color: var(--ui-accent);
}
/* The open · save modal (R-WEB-09, UX BS1 · BS3 · BS4). */
.ans-backdrop[data-kind='places'] .ans-modal { width: min(620px, 100%); }
.ans-places-sides {
  display: flex; width: fit-content; border: 1px solid var(--ui-line); border-radius: 6px;
  overflow: hidden;
}
.ans-places-sides button { background: none; border: 0; padding: 4px 14px; cursor: default; }
.ans-places-sides button[aria-selected='true'] {
  background: var(--ui-accent-soft); color: var(--ui-accent); font-weight: 600;
}
.ans-places-panel { display: grid; gap: 10px; }
.ans-places-name { display: flex; align-items: center; gap: 8px; margin: 0; }
.ans-places-name input {
  flex: 1; min-width: 0; font: inherit; color: inherit; background: var(--ui-bg);
  border: 1px solid var(--ui-line); border-radius: 4px; padding: 4px 8px;
}
.ans-places-list {
  max-height: 260px; overflow: auto; border: 1px solid var(--ui-line); border-radius: 4px;
}
.ans-places-list table { width: 100%; border-collapse: collapse; }
.ans-places-list th, .ans-places-list td {
  text-align: left; padding: 4px 8px; border-bottom: 1px solid var(--ui-line); white-space: nowrap;
}
.ans-places-list td:first-child { white-space: normal; overflow-wrap: anywhere; }
.ans-places-list th {
  position: sticky; top: 0; background: var(--ui-panel); color: var(--ui-muted); font-weight: 400;
  font-size: 12px;
}
.ans-places-list .ans-places-size { text-align: right; }
.ans-places-list tr[aria-selected='true'] td { background: var(--ui-accent-soft); }
.ans-places-list tr[data-current='true'] td:first-child { font-weight: 600; }
.ans-places-empty { padding: 14px; color: var(--ui-muted); }
.ans-places-warning {
  display: flex; gap: 6px; align-items: flex-start; margin: 0; color: var(--ui-warn); font-size: 12px;
}
.ans-places-actions { display: flex; flex-wrap: wrap; gap: 8px; margin-right: auto; }
.ans-dialog-buttons { flex-wrap: wrap; }
.ans-dialog-buttons button:disabled { opacity: 0.5; }
.ans-places-delete:not(:disabled) { color: var(--ui-warn); }
.ans-places-backup { justify-content: flex-start; }
@media (max-width: 600px) {
  .ans-places-list .ans-places-size { display: none; }
}

/* Narrow screens (06-web 7, UX MB1 · MB2): the menus fold into one button, the toolbar keeps all
   its buttons on more rows (labels hidden where an icon says it) and gains a help button. */
@media (max-width: 860px) {
  .ans-menus { display: none; }
  .ans-hamburger { display: block; }
  .ans-brand { display: none; }
  .ans-view-mode { display: none; }
  .ans-toolbar { flex-wrap: wrap; }
  .ans-toolbar .ans-narrow-only { display: inline-flex; }
  .ans-icon-on-narrow .ans-tool-label { display: none; }
}
`;
