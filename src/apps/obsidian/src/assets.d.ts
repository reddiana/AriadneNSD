// The module the plugin's build makes (vite.config.ts): the font and wasm files as base64.
declare module 'virtual:ariadne-nsd-assets' {
  /** The block font's TTF, raw-deflated: the source of the saved file's subset (ADR-0026, ADR-0039). */
  export const ttf: string;
  /** `harfbuzzjs/dist/harfbuzz-subset.wasm`, raw-deflated: the subsetter instantiates it. */
  export const subsetWasm: string;
  /** The block font's WOFF2 for the screen (already compressed, so stored as it is). */
  export const screenWoff2: string;
}
