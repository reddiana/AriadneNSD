// How the popup lists read a letter or digit key: by its place on the keyboard
// (`KeyboardEvent.code`), so `j` is still `j` while a Korean input method is on, like the canvas
// (03-editor 4, 08-keymap). A key with Ctrl, Alt or Meta is no move key.
import { strokeOf } from '../input/keys';
import type { KeyInput } from '../input/keys';

/** `'j'`, `'7'` and so on for a bare letter or digit key (Shift allowed to give a capital), else null. */
export function listKeyOf(event: KeyInput): string | null {
  if (event.ctrlKey || event.metaKey || event.altKey) return null;
  const stroke = strokeOf(event);
  return stroke !== null && /^[a-z0-9]$/.test(stroke) ? stroke : null;
}
