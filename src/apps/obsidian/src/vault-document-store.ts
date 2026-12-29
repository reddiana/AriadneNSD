// The editor's `DocumentStore` on a vault file (04-obsidian-plugin 4, ADR-0031).
import type { DocumentStore, WriteResult } from '@ariadne-nsd/editor';

/** Save As was not done, for a reason the user should read (the name is taken). */
export type SaveAsRefusal = { readonly refusal: string };

/** What the store needs from Obsidian for one file. Errors are thrown; the store turns them into values. */
export type VaultFilePort = {
  /** The file's name as shown (`a.ns.svg`). Changes when the file is renamed. */
  readonly name: () => string;
  readonly read: () => Promise<string>;
  readonly write: (text: string) => Promise<void>;
  /**
   * Save As: asks for a name (starting from `suggestedName`), writes a new file next to this one
   * and moves the tab to it. Resolves the new file's name, `null` when the user cancels, or why
   * nothing was written, in words for the user.
   */
  readonly writeAs: (text: string, suggestedName: string) => Promise<string | SaveAsRefusal | null>;
};

/** A `DocumentStore` that also says what it wrote last, to tell its own writes from others'. */
export type VaultDocumentStore = DocumentStore & {
  /** The text this store wrote or read last, `null` before the first. */
  readonly lastText: () => string | null;
};

/** Makes the store. Obsidian can always write the file in place. */
export function createVaultDocumentStore(port: VaultFilePort): VaultDocumentStore {
  let lastText: string | null = null;
  const failed = (error: unknown): WriteResult => ({
    ok: false,
    reason: 'failed',
    detail: error instanceof Error ? error.message : String(error),
  });
  return {
    get name() {
      return port.name();
    },
    canWriteInPlace: true,
    kind: 'file',
    async read() {
      const text = await port.read();
      lastText = text;
      return text;
    },
    async write(svg) {
      try {
        lastText = svg;
        await port.write(svg);
        return { ok: true, name: port.name() };
      } catch (error) {
        return failed(error);
      }
    },
    async writeAs(svg, suggestedName) {
      try {
        const name = await port.writeAs(svg, suggestedName);
        if (name === null) {
          return { ok: false, reason: 'cancelled' };
        }
        if (typeof name !== 'string') {
          // `message` is what the editor shows; `detail` goes only to the log (BUG-44).
          return { ok: false, reason: 'failed', detail: name.refusal, message: name.refusal };
        }
        lastText = svg;
        return { ok: true, name };
      } catch (error) {
        return failed(error);
      }
    },
    lastText: () => lastText,
  };
}
