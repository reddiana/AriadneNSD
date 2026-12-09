// The fonts inside `main.js` (04-obsidian-plugin 5, ADR-0062): Obsidian installs only `main.js`,
// `manifest.json` and `styles.css`, so the block font for the screen (WOFF2), the TTF that saved
// files' subset font is cut from, and the hb-subset wasm travel inside `main.js` as base64. The TTF
// and the wasm are deflated at build time and inflated on the first save.
import type { SaveFonts } from '@ariadne-nsd/editor';
import { blockFont, createSubsetter } from '@ariadne-nsd/fonts';
import { screenWoff2, subsetWasm, ttf } from 'virtual:ariadne-nsd-assets';

/** The bytes of a base64 string. */
export function fromBase64(base64: string): Uint8Array<ArrayBuffer> {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/** Inflates raw deflate (`zlib.deflateRawSync` at build time) with the platform's stream. */
export async function inflateRaw(bytes: Uint8Array<ArrayBuffer>): Promise<Uint8Array> {
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

/**
 * What saving needs (the editor's `SaveFonts`): unpacked the first time it is asked, then kept.
 * A failure is tried again on the next save.
 */
export function createSaveFonts(): SaveFonts {
  let loading: ReturnType<SaveFonts> | null = null;
  const load: SaveFonts = async () => {
    const [ttfBytes, wasm] = await Promise.all([
      inflateRaw(fromBase64(ttf)),
      inflateRaw(fromBase64(subsetWasm)),
    ]);
    return { ttf: ttfBytes, subsetter: await createSubsetter(wasm) };
  };
  return () => {
    loading ??= load().catch((error: unknown) => {
      loading = null;
      throw error;
    });
    return loading;
  };
}

/**
 * Registers the block font for the screen in a window's document (the main window and each
 * pop-out window have their own). The layout does not wait for it: widths come from the advance
 * table (02-layout 2.1). Returns the function that removes it.
 */
export function registerScreenFont(doc: Document): () => void {
  const face = new FontFace(blockFont.familyName, fromBase64(screenWoff2), {
    weight: String(blockFont.weight),
  });
  doc.fonts.add(face);
  void face.load().catch(() => undefined);
  return () => {
    doc.fonts.delete(face);
  };
}
