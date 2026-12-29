// @vitest-environment happy-dom
// The plugin's CSS against Obsidian's own look of a button (04-obsidian-plugin 5).
import { readFileSync } from 'node:fs';

import { afterEach, describe, expect, it } from 'vitest';

const pluginCss = readFileSync('styles.css', 'utf8');

/** What Obsidian 1.16.2 says of every button (its app.css), with the dark theme's colors. */
const obsidianCss = `
  body { --interactive-normal: rgb(51, 51, 51); --interactive-hover: rgb(63, 63, 63); }
  button:not(.clickable-icon) { background-color: var(--interactive-normal); }`;

/** Two of the editor's own rules: a plain button, and one that is chosen. */
const editorCss = `
  .ans-menu-button { background: none; }
  .ans-switch button[aria-checked='true'] { background-color: rgb(44, 85, 201); }`;

afterEach(() => {
  document.head.replaceChildren();
  document.body.replaceChildren();
});

function backgrounds(css: string): string[] {
  document.head.innerHTML = `<style>${css}</style>`;
  document.body.innerHTML = `
    <button></button>
    <div class="ariadne-nsd-view"><div class="ans-app">
      <button class="ans-menu-button"></button>
      <div class="ans-switch"><button aria-checked="true"></button></div>
    </div></div>`;
  return [...document.querySelectorAll('button')].map(
    (button) => getComputedStyle(button).backgroundColor,
  );
}

describe('styles.css', () => {
  it('T-3785 · BUG-42: Obsidian’s grey is not behind the editor’s buttons, and their own backgrounds stay', () => {
    const [grey, chosen] = ['rgb(51, 51, 51)', 'rgb(44, 85, 201)'];
    expect(backgrounds(obsidianCss + editorCss)).toEqual([grey, grey, chosen]);
    expect(backgrounds(obsidianCss + pluginCss + editorCss)).toEqual([grey, 'transparent', chosen]);
  });
});
