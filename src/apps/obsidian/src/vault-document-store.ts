// The editor's `DocumentStore` on a vault file (04-obsidian-plugin 4, ADR-0031).
import type { DocumentStore, WriteResult } from '@ariadne-nsd/editor';

/** What the store needs from Obsidian for one file. Errors are thrown; the store turns them into values. */
export type VaultFilePort = {
  /** The file's name as shown (`a.ns.svg`). Changes when the file is renamed. */
  readonly name: () => string;
  readonly read: () => Promise<string>;
  readonly write: (text: string) => Promise<void>;
  /**
   * Save As: asks for a name (starting from `suggestedName`), writes a new file next to this one
   * and moves the tab to it. Resolves the new file's name, or `null` when the user cancels.
   */
  readonly writeAs: (text: string, suggestedName: string) => Promise<string | null>;
};

/** A `DocumentStore` that also says what it wrote last, to tell its own writes from others'. */
export type VaultDocumentStore = DocumentStore & {
  /** The text this store wrote or read last, `null` before the first. */
  readonly lastText: () => string | null;
  /**
   * The file as it is while none of this store's own writes runs. Read during one, it could be
   * the old text, taken for a change from outside once the write is over (BUG-56).
   */
  readonly readSettled: () => Promise<string>;
  /** The tab shows this text of the file now, though this store neither read nor wrote it. */
  readonly shows: (text: string) => void;
};

/** Makes the store. Obsidian can always write the file in place. */
export function createVaultDocumentStore(port: VaultFilePort): VaultDocumentStore {
  let lastText: string | null = null;
  // Writes go one after another, in the order they were asked for: the user's save and the auto
  // save may overlap, and the file must end with the newer text (BUG-57).
  let line: Promise<unknown> = Promise.resolve();
  let writes = 0;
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
    write(svg) {
      writes += 1;
      const written = line.then(async (): Promise<WriteResult> => {
        try {
          await port.write(svg);
          lastText = svg;
          return { ok: true, name: port.name() };
        } catch (error) {
          return failed(error);
        }
      });
      line = written;
      return written;
    },
    async writeAs(svg, suggestedName) {
      try {
        const name = await port.writeAs(svg, suggestedName);
        if (name === null) {
          return { ok: false, reason: 'cancelled' };
        }
        lastText = svg;
        return { ok: true, name };
      } catch (error) {
        return failed(error);
      }
    },
    lastText: () => lastText,
    async readSettled() {
      for (;;) {
        await line;
        const before = writes;
        const text = await port.read();
        if (writes === before) {
          return text;
        }
      }
    },
    shows(text) {
      lastText = text;
    },
  };
}
