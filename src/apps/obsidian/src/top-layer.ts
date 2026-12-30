// The editor's menus and dialogs over the whole window (04-obsidian-plugin 7). Obsidian gives every
// tab `contain: strict !important`, which makes the tab the box that `position: fixed` is placed in:
// a menu at the pointer's place in the window would land off by the tab's offset and be cut at its
// edges. The browser's top layer (a popover) is placed in the window whatever the tab contains, so
// what the editor places in the window is shown there. The web needs none of this.

/** What the editor places in the window (`position: fixed` in its CSS; a test compares them). */
export const windowPlacedClasses = [
  'ans-drag-label',
  'ans-comment-tip',
  'ans-view-try',
  'ans-keyhint',
  'ans-context-menu',
  'ans-backdrop',
] as const;

const selector = windowPlacedClasses.map((name) => `.${name}`).join(', ');

/**
 * Shows what is not in the top layer yet, in the order of the document: the last is in front.
 * While a window of Obsidian's own is open (its command palette, a question) everything goes back
 * under it: nothing outside the top layer can stand in front of it.
 */
function raiseAll(root: HTMLElement): void {
  if (!root.isConnected) {
    return;
  }
  const isUnderObsidian = root.ownerDocument.querySelector('body > .modal-container') !== null;
  for (const element of root.querySelectorAll<HTMLElement>(selector)) {
    // An old installer's browser (before Chrome 114) has no popovers: the menu stays in the tab.
    if (typeof element.showPopover !== 'function') {
      return;
    }
    // `manual`: the editor itself closes its menus, on Esc and on a click outside.
    element.popover = 'manual';
    if (element.matches(':popover-open') === isUnderObsidian) {
      element.togglePopover(!isUnderObsidian);
    }
  }
}

export type TopLayer = {
  /** After the tab moved: an element that leaves its document leaves the top layer too. */
  readonly raise: () => void;
  readonly stop: () => void;
};

/** Keeps the editor's menus and dialogs under `root` in the top layer as they come. */
export function keepInTopLayer(root: HTMLElement): TopLayer {
  let body: HTMLElement | null = null;
  const raise = (): void => {
    // Obsidian puts its own windows in the body of the window the tab is in now. An observer only
    // adds what it watches: it lets go of the window the tab left by starting over.
    if (body !== root.ownerDocument.body) {
      body = root.ownerDocument.body;
      observer.disconnect();
      observer.observe(root, { childList: true, subtree: true });
      observer.observe(body, { childList: true });
    }
    raiseAll(root);
  };
  // Runs before the browser draws, so a new menu is never seen in the wrong place.
  const observer = new MutationObserver(raise);
  // A tab dragged to another pane keeps its elements but not their place in the top layer, and
  // nothing under `root` changes. The label of a drag is needed after the next press.
  root.addEventListener('pointerdown', raise, true);
  raise();
  return {
    raise,
    stop: () => {
      observer.disconnect();
      root.removeEventListener('pointerdown', raise, true);
    },
  };
}
