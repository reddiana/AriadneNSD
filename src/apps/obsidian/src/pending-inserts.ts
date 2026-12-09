// "Insert new NS diagram" (R-OBS-01, 04-obsidian-plugin 2): the new file is made and opened at
// once, and the note gets `![[…]]` only when its tab closes. This remembers, per new file, where
// the link goes, and decides what to do when the tab closes. Pure.

/** Where the embed goes: the note and the cursor's place when the user asked. */
export type InsertTarget = {
  readonly notePath: string;
  readonly line: number;
  readonly ch: number;
};

/** What to do when a new diagram's tab closes. */
export type CloseAction =
  | { readonly kind: 'none' }
  /** Nothing was drawn: delete the file and insert nothing (04-obsidian-plugin 2). */
  | { readonly kind: 'delete' }
  | { readonly kind: 'insert'; readonly target: InsertTarget };

/**
 * The new diagrams this plugin made in this session, by a key that survives a rename (the
 * `TFile` object). `target` is `null` for a new diagram made from the file explorer (R-OBS-08):
 * it is deleted when left empty but inserted nowhere.
 */
export type PendingInserts<K> = {
  readonly add: (key: K, target: InsertTarget | null) => void;
  readonly has: (key: K) => boolean;
  /**
   * The tab of `key` closed. `isEmpty`: the file is still as it was made (nothing written).
   * Forgets the key: a diagram is inserted once.
   */
  readonly close: (key: K, isEmpty: boolean) => CloseAction;
};

export function createPendingInserts<K>(): PendingInserts<K> {
  const pending = new Map<K, InsertTarget | null>();
  return {
    add(key, target) {
      pending.set(key, target);
    },
    has: (key) => pending.has(key),
    close(key, isEmpty) {
      if (!pending.has(key)) {
        return { kind: 'none' };
      }
      const target = pending.get(key) ?? null;
      pending.delete(key);
      if (isEmpty) {
        return { kind: 'delete' };
      }
      return target === null ? { kind: 'none' } : { kind: 'insert', target };
    },
  };
}
