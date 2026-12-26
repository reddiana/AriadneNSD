// File names of NS diagrams in a vault (04-obsidian-plugin 1 · 2, ADR-0006). Pure.

/** The end of an NS diagram's file name. Obsidian sees only `svg` as the extension. */
export const nsSvgSuffix = '.ns.svg';

/** Whether a vault path names an NS diagram (`a.ns.svg`, any case). Plain `.svg` does not. */
export function isNsSvgPath(path: string): boolean {
  return path.toLowerCase().endsWith(nsSvgSuffix);
}

/**
 * The name of the `n`th new diagram: `note-diagram-1.ns.svg` for a note, `diagram-1.ns.svg`
 * without one (a new diagram from the file explorer, R-OBS-08).
 */
export function diagramFileName(noteBaseName: string | null, n: number): string {
  const stem = noteBaseName === null || noteBaseName === '' ? 'diagram' : `${noteBaseName}-diagram`;
  return `${stem}-${String(n)}${nsSvgSuffix}`;
}

/** The last part of a vault path (`a/b/c.ns.svg` → `c.ns.svg`). */
export function fileNameOf(path: string): string {
  const slash = path.lastIndexOf('/');
  return slash < 0 ? path : path.slice(slash + 1);
}

/** The name of the `n`th file of an example: `Merge sort.ns.svg`, then `Merge sort-2.ns.svg`. */
export function exampleFileName(exampleName: string, n: number): string {
  return `${exampleName}${n === 1 ? '' : `-${String(n)}`}${nsSvgSuffix}`;
}

/**
 * The first free name for a new diagram (04-obsidian-plugin 2): `nameOf` gives the `n`th name to
 * try, `pathFor` the vault path of a file name, or `null` when that name is taken there.
 */
export async function freeDiagramPath(
  nameOf: (n: number) => string,
  pathFor: (fileName: string) => Promise<string | null>,
  limit = 1000,
): Promise<string> {
  for (let n = 1; n <= limit; n += 1) {
    const path = await pathFor(nameOf(n));
    if (path !== null) {
      return path;
    }
  }
  throw new Error(`No free name for a new diagram after ${String(limit)} tries`);
}

/** The text that embeds a file in a note: `![[a.ns.svg]]` from the link `[[a.ns.svg]]`. */
export function embedText(link: string): string {
  return link.startsWith('!') ? link : `!${link}`;
}

/**
 * `text` with `insertion` put at a line and column (04-obsidian-plugin 2): the place the user
 * right-clicked. A place past the end is clamped to the end of that line or of the text.
 */
export function insertAt(text: string, line: number, ch: number, insertion: string): string {
  const lines = text.split('\n');
  if (line >= lines.length) {
    const separator = text === '' || text.endsWith('\n') ? '' : '\n';
    return `${text}${separator}${insertion}`;
  }
  const target = lines[Math.max(0, line)] ?? '';
  const column = Math.min(Math.max(0, ch), target.length);
  lines[Math.max(0, line)] = target.slice(0, column) + insertion + target.slice(column);
  return lines.join('\n');
}

/** `a` → `a.ns.svg`, `a.svg` → `a.ns.svg`; a name that already ends in `.ns.svg` stays. */
export function withNsSuffix(name: string): string {
  const lower = name.toLowerCase();
  if (lower.endsWith(nsSvgSuffix)) {
    return name;
  }
  return lower.endsWith('.svg') ? `${name.slice(0, -4)}${nsSvgSuffix}` : `${name}${nsSvgSuffix}`;
}
