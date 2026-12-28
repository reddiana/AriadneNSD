// @vitest-environment happy-dom
// The editor's menus and dialogs in the browser's top layer (04-obsidian-plugin 7). The test's DOM
// has no popovers, so `showPopover` is a stand-in that records what it was called on.
import { readFileSync } from 'node:fs';

import { createHtmlElement } from '@ariadne-nsd/editor';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { keepInTopLayer, windowPlacedClasses } from './top-layer';

const open = new Set<Element>();
const shown: string[] = [];

beforeEach(() => {
  const matches = Reflect.get(HTMLElement.prototype, 'matches') as (
    this: HTMLElement,
    query: string,
  ) => boolean;
  vi.spyOn(HTMLElement.prototype, 'matches').mockImplementation(function (
    this: HTMLElement,
    query: string,
  ) {
    return query === ':popover-open' ? open.has(this) : matches.call(this, query);
  });
  Object.defineProperty(HTMLElement.prototype, 'showPopover', {
    configurable: true,
    value(this: HTMLElement) {
      open.add(this);
      shown.push(this.className);
    },
  });
});

afterEach(() => {
  vi.restoreAllMocks();
  Reflect.deleteProperty(HTMLElement.prototype, 'showPopover');
  document.body.replaceChildren();
  open.clear();
  shown.length = 0;
});

function add(parent: Element, className: string): HTMLElement {
  const element = createHtmlElement(document, 'div');
  element.className = className;
  parent.append(element);
  return element;
}

/** Observers answer after the current task's code, as in a browser. */
const settle = (): Promise<void> => new Promise((resolve) => window.setTimeout(resolve, 0));

describe('the top layer (04-obsidian-plugin 7)', () => {
  it('T-3748: every element the editor places in the window is on the list', () => {
    // Vitest runs in the package's folder.
    const read = (path: string): string =>
      readFileSync(`../../packages/editor/src/${path}`, 'utf8');
    const css = read('ui/styles.ts') + read('dom/styles.ts');
    const fixed = [...css.matchAll(/^\.([\w-]+) \{[^}]*position: fixed/gm)].map(
      (match) => match[1],
    );
    expect(css.match(/position: fixed/g)).toHaveLength(fixed.length);
    expect(new Set(fixed)).toEqual(new Set(windowPlacedClasses));
  });

  it('T-3749: a menu that comes is shown there once, other elements are not', async () => {
    const root = add(document.body, 'root');
    const label = add(root, 'ans-drag-label ans-is-hidden');
    const layer = keepInTopLayer(root);
    expect(label.getAttribute('popover')).toBe('manual');
    add(add(root, 'ans-app'), 'ans-context-menu');
    add(root, 'ans-toolbar');
    await settle();
    layer.raise();
    expect(shown).toEqual(['ans-drag-label ans-is-hidden', 'ans-context-menu']);
    layer.stop();
    add(root, 'ans-backdrop');
    await settle();
    expect(shown).toHaveLength(2);
  });

  it('T-3750: after the tab moved, a press in it shows them again', () => {
    const root = add(document.body, 'root');
    const label = add(root, 'ans-drag-label');
    const layer = keepInTopLayer(root);
    // An element that leaves the document leaves the top layer.
    open.delete(label);
    root.dispatchEvent(new Event('pointerdown'));
    expect(shown).toHaveLength(2);
    layer.stop();
  });

  it('T-3751: a browser without popovers leaves the menus where they are', () => {
    Reflect.deleteProperty(HTMLElement.prototype, 'showPopover');
    const root = add(document.body, 'root');
    const menu = add(root, 'ans-context-menu');
    keepInTopLayer(root).stop();
    expect(menu.hasAttribute('popover')).toBe(false);
  });
});
