// What the page's choices are now, and the log of the insertions made from a menu.
import { useSyncExternalStore } from 'react';

export type Layout = 'now' | 'name' | 'icon' | 'three' | 'strip';
export type Choices = {
  readonly layout: Layout;
  /** Q2: how "above" and "wrap" are chosen. */
  readonly more: 'switch' | 'submenu';
  /** Q3: what does not apply now. */
  readonly unusable: 'hide' | 'dim';
  /** Q4: the empty canvas. */
  readonly canvas: 'add' | 'now';
  /** Q5: dragging an icon of the menu: once it leaves the icons, after 4 px like the toolbar, or not. */
  readonly drag: 'leave' | 'toolbar' | 'none';
};
export type Pick = {
  readonly layout: Layout;
  readonly title: string;
  readonly seconds: number;
  readonly path: number;
  readonly clicks: number;
};
type State = { readonly choices: Choices; readonly picks: ReadonlyArray<Pick> };

let state: State = {
  choices: { layout: 'strip', more: 'switch', unusable: 'hide', canvas: 'add', drag: 'leave' },
  picks: [],
};
const listeners = new Set<() => void>();
const set = (next: State): void => {
  state = next;
  for (const listener of listeners) listener();
};
export const watch = (listener: () => void): (() => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
export const read = (): State => state;
export const choose = (part: Partial<Choices>): void =>
  set({ ...state, choices: { ...state.choices, ...part } });
export const clearPicks = (): void => set({ ...state, picks: [] });
export const useStudy = (): State => useSyncExternalStore(watch, read);

// The measuring: from the right click to the command that inserts, wraps or adds a branch.
let open: { at: number; x: number; y: number; path: number; clicks: number } | null = null;
window.addEventListener(
  'pointermove',
  (event) => {
    if (open === null) return;
    open.path += Math.hypot(event.clientX - open.x, event.clientY - open.y);
    open.x = event.clientX;
    open.y = event.clientY;
  },
  true,
);
window.addEventListener('pointerdown', () => { if (open !== null) open.clicks += 1; }, true);
export const menuOpened = (x: number, y: number): void => {
  open = { at: performance.now(), x, y, path: 0, clicks: 0 };
};
export const menuClosed = (): void => {
  open = null;
};
export const ranCommand = (id: string, title: string): void => {
  if (open === null || open.clicks === 0) return;
  if (!/^(block\.(insert|insertBefore|wrap)\.|branch\.insert)/.test(id)) return;
  const pick: Pick = {
    layout: state.choices.layout,
    title,
    seconds: (performance.now() - open.at) / 1000,
    path: Math.round(open.path),
    clicks: open.clicks,
  };
  open = null;
  set({ ...state, picks: [...state.picks, pick] });
};
