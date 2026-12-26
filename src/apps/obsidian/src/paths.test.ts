import { examples } from '@ariadne-nsd/editor';
import { describe, expect, it } from 'vitest';

import {
  diagramFileName,
  embedText,
  exampleFileName,
  fileNameOf,
  freeDiagramPath,
  insertAt,
  isNsSvgPath,
  withNsSuffix,
} from './paths';

describe('NS diagram file names in a vault', () => {
  it('T-2555: only names that end in .ns.svg are NS diagrams, in any case (R-OBS-05, R-OBS-06)', () => {
    expect(isNsSvgPath('a/b.ns.svg')).toBe(true);
    expect(isNsSvgPath('B.NS.SVG')).toBe(true);
    expect(isNsSvgPath('plain.svg')).toBe(false);
    expect(isNsSvgPath('a.ns.svg.md')).toBe(false);
  });

  it('T-2556: a new diagram is named after its note and numbered from 1 (04-obsidian-plugin 2)', () => {
    expect(diagramFileName('Sorting', 1)).toBe('Sorting-diagram-1.ns.svg');
    expect(diagramFileName(null, 3)).toBe('diagram-3.ns.svg');
    expect(fileNameOf('a/b/c.ns.svg')).toBe('c.ns.svg');
  });

  it('T-2557: the first number whose name is free is taken', async () => {
    const taken = new Set(['att/Note-diagram-1.ns.svg', 'att/Note-diagram-2.ns.svg']);
    const nameOf = (n: number): string => diagramFileName('Note', n);
    const path = await freeDiagramPath(nameOf, (name) =>
      Promise.resolve(taken.has(`att/${name}`) ? null : `att/${name}`),
    );
    expect(path).toBe('att/Note-diagram-3.ns.svg');
    await expect(freeDiagramPath(nameOf, () => Promise.resolve(null), 5)).rejects.toThrow();
  });

  it("T-3516 · R-EDIT-25: an example's file has its name, numbered from the second, in every language a name Obsidian can link to", () => {
    expect(exampleFileName('Merge sort', 1)).toBe('Merge sort.ns.svg');
    expect(exampleFileName('Merge sort', 2)).toBe('Merge sort-2.ns.svg');
    // Not allowed in file names (Windows), or in the target of a wikilink (`# ^ [ ] |`).
    const names = examples.flatMap((example) => Object.values(example.name));
    expect(names.filter((name) => /[\\/:*?"<>|#^[\]]/u.test(name))).toEqual([]);
  });

  it('T-2558: Save As keeps or adds the .ns.svg ending', () => {
    expect(withNsSuffix('flow')).toBe('flow.ns.svg');
    expect(withNsSuffix('flow.svg')).toBe('flow.ns.svg');
    expect(withNsSuffix('Flow.NS.SVG')).toBe('Flow.NS.SVG');
  });
});

describe('the embed put into a note (R-OBS-01)', () => {
  it('T-2559: a link becomes an embed once', () => {
    expect(embedText('[[a.ns.svg]]')).toBe('![[a.ns.svg]]');
    expect(embedText('![[a.ns.svg]]')).toBe('![[a.ns.svg]]');
  });

  it('T-2560: the embed goes at the line and column, clamped to the text', () => {
    expect(insertAt('one\ntwo', 1, 1, 'X')).toBe('one\ntXwo');
    expect(insertAt('one\ntwo', 0, 99, 'X')).toBe('oneX\ntwo');
    expect(insertAt('one', 5, 0, 'X')).toBe('one\nX');
    expect(insertAt('one\n', 5, 0, 'X')).toBe('one\nX');
    expect(insertAt('', 0, 0, 'X')).toBe('X');
  });
});
