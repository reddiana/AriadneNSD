// The screen brightness and UI font from Obsidian (04-obsidian-plugin 5, R-OBS-10). The editing
// screen follows Obsidian's light/dark theme; the drawing keeps its own theme (R-FMT-08).
import type { Appearance } from '@ariadne-nsd/editor';

/** The fonts the web uses when the host gives none (06-web 7). */
const fallbackUiFont = "system-ui, -apple-system, 'Segoe UI', 'Malgun Gothic', sans-serif";

/**
 * Reads the appearance from Obsidian's `<body>`: the class `theme-dark` and the CSS variable
 * `--font-interface`. Obsidian sends `css-change` when either changes.
 */
export function readAppearance(body: HTMLElement): Appearance {
  const font = body.ownerDocument.defaultView
    ?.getComputedStyle(body)
    .getPropertyValue('--font-interface')
    .trim();
  return {
    scheme: body.classList.contains('theme-dark') ? 'dark' : 'light',
    uiFont: font === undefined || font === '' ? fallbackUiFont : font,
  };
}
