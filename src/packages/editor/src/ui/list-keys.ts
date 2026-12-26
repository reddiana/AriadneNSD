// How the popup lists read a letter or digit key: by its place on the keyboard
// (`KeyboardEvent.code`), so `j` is still `j` while a Korean input method is on, like the canvas
// (03-editor 4, 08-keymap). A letter with Ctrl, Alt or Meta is no list key; an arrow
// is: Ctrl held down in the context menu means wrap, and Alt+← must not leave the page.
import { strokeOf } from '../input/keys';
import type { KeyInput } from '../input/keys';

/** `'j'`, `'7'` and so on for a bare letter or digit key (Shift allowed to give a capital), else null. */
export function listKeyOf(event: KeyInput): string | null {
  if (event.ctrlKey || event.metaKey || event.altKey) return null;
  const stroke = strokeOf(event);
  return stroke !== null && /^[a-z0-9]$/.test(stroke) ? stroke : null;
}

/** The four ways a move key goes in a popup menu. */
export type MoveKey = 'ArrowUp' | 'ArrowDown' | 'ArrowLeft' | 'ArrowRight';

const letterMoves: Readonly<Record<string, MoveKey | undefined>> = {
  KeyH: 'ArrowLeft',
  KeyJ: 'ArrowDown',
  KeyK: 'ArrowUp',
  KeyL: 'ArrowRight',
};

/**
 * The move of a key in every popup menu (UX MI2): an arrow key, or `h` `j` `k` `l` by its place,
 * which mean the same. Shift changes nothing: it can still be down from the key before.
 */
export function moveKeyOf(event: KeyInput & { readonly key: string }): MoveKey | null {
  const { key } = event;
  if (key === 'ArrowUp' || key === 'ArrowDown' || key === 'ArrowLeft' || key === 'ArrowRight') {
    return key;
  }
  if (event.ctrlKey || event.metaKey || event.altKey) return null;
  return letterMoves[event.code] ?? null;
}
