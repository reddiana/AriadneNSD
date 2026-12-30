// The mark on headers of the same name (BUG-20, study M127).
import type { Diagram, Settings } from '@ariadne-nsd/core';
import { describe, expect, it } from 'vitest';

import { contentOf, proc, testEngine } from '../engine-test-support';
import type { EditField } from '../state/editor-state';
import { nameMarks } from './name-mark';

const color = '#b42318';

/** Two Methods of this name, with a block as wide as `block`. */
function drawn(
  name: string,
  headStyle: Settings['headStyle'],
  block = 'a block wide enough for the words of the mark',
  editing: EditField | null = null,
) {
  const content = contentOf([proc('p')]);
  const { layout } = testEngine({
    settings: { ...content.settings, headStyle },
    diagrams: ['d1', 'd2'].map((id): Diagram => ({
      id,
      head: { kind: 'method', text: name },
      body: { blocks: [proc(`${id}p`, block)], folds: [] },
    })),
  }).session.state;
  const marks = nameMarks(layout, { diagrams: ['d1', 'd2'], label: 'Same name' }, editing, color);
  const numbers = (pattern: RegExp) =>
    [...marks.matchAll(pattern)].map((match) => Number(match[1]));
  return {
    heads: layout.nodes.flatMap((node) => (node.kind === 'diagramHead' ? [node] : [])),
    marks,
    /** The left edge of each sign, and of the words. */
    signs: numbers(/M([\d.]+) [\d.]+ L/g),
    words: numbers(/<text x="([\d.]+)"/g),
  };
}

const right = (
  head: { readonly box: { readonly x: number; readonly width: number } } | undefined,
) => (head?.box.x ?? 0) + (head?.box.width ?? 0);

describe('nameMarks', () => {
  it('T-3987 · BUG-20: every header of the name has the sign and the words, in both header shapes', () => {
    for (const style of ['title', 'shape'] as const) {
      const { heads, marks, signs, words } = drawn('sort(a)', style);
      expect(heads).toHaveLength(2);
      expect(signs).toHaveLength(2);
      expect(words).toHaveLength(2);
      expect(marks).toContain('>Same name</text>');
      expect(marks).toContain(color);
      heads.forEach((head, index) => {
        expect(signs[index]).toBeGreaterThan(head.box.x);
        expect(words[index]).toBeLessThan(right(head));
      });
    }
  });

  it('T-3988 · BUG-20: without room for the words the sign stands alone, inside the header also when the name fills it', () => {
    const narrow = drawn('sort(a, lo, hi)', 'shape', 'as wide as the name, nea');
    expect(narrow.signs).toHaveLength(2);
    expect(narrow.words).toEqual([]);
    expect(narrow.signs[0]).toBeLessThan(right(narrow.heads[0]));
    const full = drawn('a name that is wider than its blocks', 'shape', 'x');
    expect(full.words).toEqual([]);
    expect((full.signs[0] ?? Infinity) + 11).toBeLessThan(right(full.heads[0]));
  });

  it('T-3989 · BUG-20: the header whose name is being typed has no mark', () => {
    const field: EditField = { kind: 'head', diagram: 'd1' };
    expect(drawn('sort(a)', 'shape', undefined, field).signs).toHaveLength(1);
  });
});
