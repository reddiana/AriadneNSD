import { describe, expect, it } from 'vitest';

import type { KeyInput } from './keys';
import { keyBindings, keyHintRows, keysOf, readKey, strokeOf } from './keys';

const key = (code: string, modifiers: Partial<KeyInput> = {}): KeyInput => ({
  code,
  shiftKey: false,
  ctrlKey: false,
  altKey: false,
  metaKey: false,
  ...modifiers,
});

const normal = { mode: 'normal' as const, selection: 'blocks' as const };

describe('reading keys (03-editor 4)', () => {
  it('T-0244: 03-editor 4: letters are read by their place, so Korean input gives the same keys', () => {
    expect(strokeOf(key('KeyJ'))).toBe('j');
    expect(strokeOf(key('KeyO', { shiftKey: true }))).toBe('O');
    expect(strokeOf(key('KeyX', { ctrlKey: true }))).toBe('Ctrl+X');
    expect(strokeOf(key('KeyX', { metaKey: true }))).toBe('Ctrl+X');
    expect(strokeOf(key('KeyP', { ctrlKey: true, shiftKey: true }))).toBe('Ctrl+Shift+P');
    expect(strokeOf(key('KeyH', { altKey: true }))).toBe('Alt+h');
  });

  it('T-0245: 08-keymap: symbols, named keys and modifiers alone', () => {
    expect(strokeOf(key('BracketLeft', { shiftKey: true }))).toBe('{');
    expect(strokeOf(key('BracketRight'))).toBe(']');
    expect(strokeOf(key('Slash', { shiftKey: true }))).toBe('?');
    expect(strokeOf(key('Equal', { shiftKey: true }))).toBe('+');
    expect(strokeOf(key('Comma', { ctrlKey: true }))).toBe('Ctrl+,');
    expect(strokeOf(key('ArrowLeft', { ctrlKey: true, shiftKey: true }))).toBe(
      'Ctrl+Shift+ArrowLeft',
    );
    expect(strokeOf(key('NumpadEnter'))).toBe('Enter');
    expect(strokeOf(key('ShiftLeft', { shiftKey: true }))).toBeNull();
    expect(strokeOf(key('Lang1'))).toBeNull();
  });

  it('T-0246 · R-EDIT-04 (UX K1): the first key of a sequence waits; the second runs the command', () => {
    expect(readKey(keyBindings, null, 'd', normal)).toEqual({ kind: 'pending', first: 'd' });
    expect(readKey(keyBindings, 'd', 'd', normal)).toMatchObject({
      kind: 'command',
      binding: { command: 'edit.cut' },
    });
    expect(readKey(keyBindings, 'a', 'i', normal)).toMatchObject({
      binding: { command: 'block.insert.if' },
    });
    expect(readKey(keyBindings, 's', 'w', normal)).toMatchObject({
      binding: { command: 'block.wrap.while' },
    });
  });

  it('T-0247 · UX K1: a key that does not continue the sequence, or Esc, cancels it', () => {
    expect(readKey(keyBindings, 'd', 'q', normal)).toEqual({
      kind: 'cancelled',
      keys: 'd q',
      isEscape: false,
    });
    expect(readKey(keyBindings, 'g', 'Escape', normal)).toMatchObject({ isEscape: true });
  });

  it('T-0248: 08-keymap: o, O and x act on branches while a branch label is selected', () => {
    const onLabel = { mode: 'normal' as const, selection: 'branchLabel' as const };
    expect(readKey(keyBindings, null, 'o', onLabel)).toMatchObject({
      binding: { command: 'branch.insert' },
    });
    expect(readKey(keyBindings, null, 'x', onLabel)).toMatchObject({
      binding: { command: 'branch.delete' },
    });
    expect(readKey(keyBindings, null, 'o', normal)).toMatchObject({
      binding: { command: 'block.insert.process' },
    });
  });

  it('T-0249: 08-keymap: a p and A p insert a process block like o and O', () => {
    expect(readKey(keyBindings, 'a', 'p', normal)).toMatchObject({
      binding: { command: 'block.insert.process' },
    });
    expect(readKey(keyBindings, 'A', 'p', normal)).toMatchObject({
      binding: { command: 'block.insertBefore.process' },
    });
  });

  it('T-0250: 08-keymap: in a range (v), d cuts at once and s waits for a kind', () => {
    const visual = { mode: 'visual' as const, selection: 'blocks' as const };
    expect(readKey(keyBindings, null, 'd', visual)).toMatchObject({
      binding: { command: 'edit.cut' },
    });
    expect(readKey(keyBindings, null, 's', visual)).toEqual({ kind: 'pending', first: 's' });
    expect(readKey(keyBindings, null, 'q', visual)).toEqual({ kind: 'unbound', keys: 'q' });
  });

  it('T-0251: 03-editor 4: the key table gives each command its keys for display', () => {
    expect(keysOf(keyBindings, 'edit.cut')).toEqual(['d d', 'Ctrl+X']);
    expect(keysOf(keyBindings, 'edit.redo')).toEqual(['U', 'Ctrl+R', 'Ctrl+Y', 'Ctrl+Shift+Z']);
    expect(keysOf(keyBindings, 'select.clear')).toEqual(['Escape Escape']);
  });

  it('T-2310 · QA-12: no two bindings in the key table share the same keys and context', () => {
    const seen = new Set<string>();
    const generalKeys = new Set<string>();
    for (const binding of keyBindings) {
      const mode = binding.mode ?? 'normal';
      const contextKey = `${mode}:${binding.selection ?? '*'}:${binding.keys}`;
      expect(seen.has(contextKey), contextKey).toBe(false);
      seen.add(contextKey);
      const modeKey = `${mode}:${binding.keys}`;
      if (binding.selection === undefined) {
        generalKeys.add(modeKey);
      } else {
        // A selection-specific binding must come before any general binding of the same key.
        expect(generalKeys.has(modeKey), contextKey).toBe(false);
      }
    }
  });
});

describe('the second keys of the key hint', () => {
  const secondKeys = keyBindings
    .filter((binding) => binding.isDisplayOnly !== true && binding.keys.includes(' '))
    .map((binding) => binding.keys.split(' ')[1] ?? '');

  it('T-2907 · UX K1: no second key is h, j, k, l, an arrow or Enter, which move and run the rows of the hint', () => {
    expect(secondKeys.length).toBeGreaterThan(20);
    for (const second of secondKeys) {
      expect(second).not.toMatch(/^([hjkl]|Arrow(Up|Down|Left|Right)|Enter)$/i);
    }
  });

  it('T-2908 · UX K1: Case is `a s`, `A s` and `s s`, and `k` after them is no key', () => {
    const blocks = { mode: 'normal' as const, selection: 'blocks' as const };
    const visual = { mode: 'visual' as const, selection: 'blocks' as const };
    for (const [first, command, context] of [
      ['a', 'block.insert.case', blocks],
      ['A', 'block.insertBefore.case', blocks],
      ['s', 'block.wrap.case', blocks],
      ['s', 'block.wrap.case', visual],
    ] as const) {
      expect(readKey(keyBindings, first, 's', context)).toMatchObject({
        kind: 'command',
        binding: { command },
      });
      expect(readKey(keyBindings, first, 'k', context)).toMatchObject({ kind: 'cancelled' });
    }
  });

  it('T-3525 · UX MI1: the rows of block kinds are in the toolbar’s order, Try last; other rows in key order', () => {
    const blocks = { mode: 'normal' as const, selection: 'blocks' as const };
    const visual = { mode: 'visual' as const, selection: 'blocks' as const };
    const stepsOf = (first: string, context: typeof blocks | typeof visual): string =>
      keyHintRows(keyBindings, first, context)
        .map((row) => row.step)
        .join(' ');
    // Process, If, Case, While, Do-While, endless loop, exit, parallel, call, Try.
    expect(stepsOf('a', blocks)).toBe('p i s w d e x t c y');
    expect(stepsOf('A', blocks)).toBe('p i s w d e x t c y');
    expect(stepsOf('s', blocks)).toBe('i s w d e t y');
    expect(stepsOf('s', visual)).toBe('i s w d e t y');
    expect(stepsOf('z', blocks)).toBe('a c d f o');
  });

  it('T-2909 · UX K1: the rows of the hint are the second keys that run in that mode and selection', () => {
    const onHead = { mode: 'normal' as const, selection: 'head' as const };
    const blocks = { mode: 'normal' as const, selection: 'blocks' as const };
    const visual = { mode: 'visual' as const, selection: 'blocks' as const };
    expect(keyHintRows(keyBindings, 'd', onHead)).toEqual([
      { step: 'd', command: 'diagram.removeHead' },
      { step: 's', command: 'block.unwrap' },
    ]);
    expect(keyHintRows(keyBindings, 'd', blocks)[0]).toEqual({ step: 'd', command: 'edit.cut' });
    expect(keyHintRows(keyBindings, 's', visual).map((row) => row.step)).not.toContain('p');
    expect(keyHintRows(keyBindings, 'x', blocks)).toEqual([]);
    // Every row runs, in readKey, the command the row names.
    for (const first of ['a', 'A', 's', 'c', 'd', 'y', 'z', 'g', '[', ']']) {
      for (const context of [blocks, onHead, visual]) {
        for (const row of keyHintRows(keyBindings, first, context)) {
          expect(readKey(keyBindings, first, row.step, context)).toMatchObject({
            kind: 'command',
            binding: { command: row.command },
          });
        }
      }
    }
  });
});
