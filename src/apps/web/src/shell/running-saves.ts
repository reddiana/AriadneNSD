// The saves of this page that are still running, and what each document was last saved as
// (06-web 2, BUG-45): opening a document waits for its save, and shows what that save wrote
// instead of the text read before it.

/** See `createRunningSaves`. */
export type RunningSaves = {
  /** A save of the document `key`, or the bookkeeping after one, began. */
  readonly started: (key: string, ended: Promise<void>) => void;
  readonly isRunning: (key: string) => boolean;
  /** Resolves when no save of `key` is running. */
  readonly ended: (key: string) => Promise<void>;
  /** A save wrote `text` to the document `key`. */
  readonly wrote: (key: string, text: string) => void;
  /** The moment now, for `writtenSince`. Take it before reading a document. */
  readonly now: () => number;
  /** What the last save of `key` after the moment `since` wrote, or `undefined`. */
  readonly writtenSince: (key: string, since: number) => string | undefined;
};

export function createRunningSaves(): RunningSaves {
  const running = new Map<string, Set<Promise<void>>>();
  /** The last write of each document of this page, with its number in the order of writes. */
  const written = new Map<string, { readonly at: number; readonly text: string }>();
  let writes = 0;
  const isRunning = (key: string): boolean => running.has(key);
  return {
    started(key, ended) {
      const saves = running.get(key) ?? new Set();
      running.set(key, saves.add(ended));
      // Also when it rejects, or the document could never be opened again on this page.
      void ended.finally(() => {
        saves.delete(ended);
        if (saves.size === 0 && running.get(key) === saves) {
          running.delete(key);
        }
      });
    },
    isRunning,
    async ended(key) {
      while (isRunning(key)) {
        await Promise.allSettled([...(running.get(key) ?? [])]);
      }
    },
    wrote(key, text) {
      writes += 1;
      written.set(key, { at: writes, text });
    },
    now: () => writes,
    writtenSince(key, since) {
      const last = written.get(key);
      return last !== undefined && last.at > since ? last.text : undefined;
    },
  };
}
