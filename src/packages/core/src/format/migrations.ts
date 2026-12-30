// File format migrations (01-file-format 5).

/** Turns model JSON of one version into model JSON of the next version. */
export type Migration = (json: unknown) => unknown;

/**
 * Turns every For block (`"kind": "for"`) in `json` into a While block (`"kind": "while"`), at
 * any nesting depth: bodies, If branches, Case arms, Parallel branches and loops. Nothing else
 * changes (the two kinds have the same fields). `json` may be a whole document, a block or a
 * list of blocks; the input is not modified (ADR-0057).
 */
export function forToWhile(json: unknown): unknown {
  if (Array.isArray(json)) {
    return json.map(forToWhile);
  }
  if (typeof json !== 'object' || json === null) {
    return json;
  }
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(json)) {
    result[key] = forToWhile(value);
  }
  if (result.kind === 'for' && 'body' in result) {
    result.kind = 'while';
  }
  return result;
}

/** Sets `version` on a document, leaving everything else as it is. */
function withVersion(json: unknown, version: number): unknown {
  return typeof json === 'object' && json !== null && !Array.isArray(json)
    ? { ...json, version }
    : json;
}

/**
 * Sets `view.comments` to `true` (version 6, ADR-0069): what a file shows does not change, as none
 * of its blocks has a comment. A view that is not an object is left for the reader to refuse.
 */
function withCommentsShown(json: unknown): unknown {
  if (typeof json !== 'object' || json === null || !('view' in json)) {
    return json;
  }
  const { view } = json;
  return typeof view === 'object' && view !== null && !Array.isArray(view)
    ? { ...json, view: { comments: true, ...view } }
    : json;
}

/**
 * Migrations by the version they read: the entry for `n` turns version `n` into `n + 1`.
 * Opening applies them in order up to the current version. Version 1 is the first version.
 * Version 0 (the prototype) is never migrated (ADR-0035).
 */
export const migrations: ReadonlyMap<number, Migration> = new Map<number, Migration>([
  // Version 1 → 2: the For block is merged into While (ADR-0057). The result says version 2.
  [1, (json) => withVersion(forToWhile(json), 2)],
  // Version 2 → 3: the Try block is new (R-BLK-16). Nothing in a version 2 file changes.
  [2, (json) => withVersion(json, 3)],
  // Version 3 → 4: a diagram may have a set width (ADR-0065). Nothing in a version 3 file changes.
  [3, (json) => withVersion(json, 4)],
  // Version 4 → 5: a diagram may have a position (ADR-0066). Nothing in a version 4 file changes.
  [4, (json) => withVersion(json, 5)],
  // Version 5 → 6: blocks and diagrams may have a comment, and the view says whether they are
  // drawn (ADR-0069). Nothing but the view changes.
  [5, (json) => withVersion(withCommentsShown(json), 6)],
]);
