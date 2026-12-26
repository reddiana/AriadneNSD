import { describe, expect, it } from 'vitest';

import {
  contentOf,
  docOf,
  manualTimers,
  memoryClipboard,
  proc,
  testEngine,
} from '../engine-test-support';
import type { TestEngine } from '../engine-test-support';
import { keyBindings } from '../input/keys';
import { indexDoc } from '../model/doc-index';
import { selectBlock } from '../state/selection';
import { EditorSession } from './session';

const select = (engine: TestEngine, id: string): void => {
  engine.select(selectBlock(indexDoc(engine.content()), id));
};

const hint = (engine: TestEngine) => {
  const { keyHintRows, keyHintIndex, isKeyHintShown, pendingKeys } = engine.session.chrome();
  return { rows: keyHintRows.map((row) => row.step), keyHintIndex, isKeyHintShown, pendingKeys };
};

const bodyKinds = (engine: TestEngine): ReadonlyArray<string> =>
  engine.content().diagrams[0]?.body.blocks.map((block) => block.kind) ?? [];

describe('choosing a row of the key hint (08-keymap, UX K1)', () => {
  it('T-2900 · UX K1: j / ↓ choose from the top, k / ↑ from the bottom, and both go around at the ends', () => {
    const engine = testEngine(contentOf([proc('b1')]));
    select(engine, 'b1');
    engine.keys('a', 'j');
    const { rows, keyHintIndex } = hint(engine);
    expect(keyHintIndex).toBe(0);
    engine.keys('ArrowDown');
    expect(hint(engine).keyHintIndex).toBe(1);
    engine.keys('k', 'k');
    expect(hint(engine).keyHintIndex).toBe(rows.length - 1);
    engine.keys('j');
    expect(hint(engine).keyHintIndex).toBe(0);
    engine.keys('Escape', 'a', 'k');
    expect(hint(engine).keyHintIndex).toBe(rows.length - 1);
    engine.keys('ArrowUp');
    expect(hint(engine).keyHintIndex).toBe(rows.length - 2);
    // A new waiting key starts with no row chosen.
    engine.keys('Escape', 'd');
    expect(hint(engine).keyHintIndex).toBeNull();
  });

  it('T-2901 · UX K1: a move key before 0.4 s shows the hint at once, also with the hint setting off', () => {
    const engine = testEngine(contentOf([proc('b1')]));
    select(engine, 'b1');
    engine.keys('a');
    expect(hint(engine).isKeyHintShown).toBe(false);
    engine.keys('j');
    expect(hint(engine)).toMatchObject({ isKeyHintShown: true, keyHintIndex: 0 });
    // The timer was cleared, so nothing changes when it would have fired.
    engine.timers.runAll();
    expect(hint(engine)).toMatchObject({ isKeyHintShown: true, keyHintIndex: 0 });

    const off = new EditorSession(
      docOf(contentOf([proc('b1')])),
      {
        clipboard: memoryClipboard(),
        timers: manualTimers(),
        isKeyHintEnabled: () => false,
        log: () => undefined,
        keyBindings,
      },
      { kept: {}, selection: null, isDirty: false, readOnly: false },
    );
    off.select(selectBlock(off.index(), 'b1'));
    off.handleKey('a');
    expect(off.chrome().isKeyHintShown).toBe(false);
    off.handleKey('ArrowUp');
    expect(off.chrome().isKeyHintShown).toBe(true);
    expect(off.chrome().keyHintIndex).toBe(off.chrome().keyHintRows.length - 1);
  });

  it('T-2902 · UX K1: Enter runs the chosen row like its second key, so Case is `a s` and nothing is chosen at first', () => {
    const engine = testEngine(contentOf([proc('b1')]));
    select(engine, 'b1');
    engine.keys('a');
    for (let i = 0; i < 20 && hint(engine).rows[hint(engine).keyHintIndex ?? -1] !== 's'; i += 1) {
      engine.keys('j');
    }
    expect(hint(engine).rows[hint(engine).keyHintIndex ?? -1]).toBe('s');
    expect(engine.keys('Enter')).toEqual([true]);
    expect(bodyKinds(engine)).toEqual(['process', 'case']);
    expect(hint(engine)).toMatchObject({ pendingKeys: null, keyHintIndex: null });

    // The letter itself still runs at once, above and wrapping.
    const above = testEngine(contentOf([proc('b1')]));
    select(above, 'b1');
    above.keys('A', 's');
    expect(bodyKinds(above)).toEqual(['case', 'process']);
    const wrap = testEngine(contentOf([proc('b1')]));
    select(wrap, 'b1');
    wrap.keys('s', 's');
    expect(bodyKinds(wrap)).toEqual(['case']);
  });

  it('T-2903 · UX K1: Enter follows the selection: on a header `d` offers the header rows, not the cut', () => {
    const base = contentOf([proc('b1')]);
    const content = {
      ...base,
      diagrams: base.diagrams.map((d) => ({
        ...d,
        head: { kind: 'event' as const, text: 'tick' },
      })),
    };
    const engine = testEngine(content);
    engine.select({ kind: 'head', diagram: 'd1' });
    engine.keys('d', 'j');
    expect(hint(engine).rows).toEqual(['d', 's']);
    expect(hint(engine).keyHintIndex).toBe(0);
    engine.keys('Enter');
    expect(engine.content().diagrams[0]?.head).toBeNull();
    expect(engine.content().diagrams[0]?.body.blocks).toHaveLength(1);
  });

  it('T-2904 · UX K1: Enter with no row chosen cancels as before; Esc and a stray key cancel too', () => {
    const engine = testEngine(contentOf([proc('b1')]));
    select(engine, 'b1');
    for (const stroke of ['Enter', 'Escape', 'q']) {
      engine.keys('a');
      engine.timers.runAll();
      engine.keys(stroke);
      expect(hint(engine)).toMatchObject({ pendingKeys: null, keyHintIndex: null });
      expect(bodyKinds(engine)).toEqual(['process']);
    }
    // Enter outside a waiting key still edits the text.
    engine.keys('Enter');
    expect(engine.session.state.editing).not.toBeNull();
  });

  it('T-3523 · UX MI2: h l ← → keep the hint and its chosen row, and show it at once like j', () => {
    const engine = testEngine(contentOf([proc('b1')]));
    select(engine, 'b1');
    for (const stroke of ['h', 'l', 'ArrowLeft', 'ArrowRight']) {
      engine.keys('a');
      expect(engine.keys(stroke), stroke).toEqual([true]);
      expect(hint(engine), stroke).toMatchObject({
        pendingKeys: 'a',
        isKeyHintShown: true,
        keyHintIndex: null,
      });
      engine.keys('j', 'j', stroke);
      expect(hint(engine), stroke).toMatchObject({ pendingKeys: 'a', keyHintIndex: 1 });
      engine.keys('Escape');
    }
    expect(bodyKinds(engine)).toEqual(['process']);
  });

  it('T-3524 · UX MI2: Shift still down after `A` moves the rows all the same', () => {
    const engine = testEngine(contentOf([proc('b1')]));
    select(engine, 'b1');
    engine.keys('A', 'J');
    expect(hint(engine)).toMatchObject({ pendingKeys: 'A', keyHintIndex: 0 });
    engine.keys('Shift+ArrowDown');
    expect(hint(engine).keyHintIndex).toBe(1);
    engine.keys('K', 'H', 'L', 'Shift+ArrowLeft');
    expect(hint(engine)).toMatchObject({ pendingKeys: 'A', keyHintIndex: 0 });
  });

  it('T-2905 · UX K1: in visual mode `s` waits too: j / k move the rows, Enter wraps the range, and j alone still extends', () => {
    const engine = testEngine(contentOf([proc('b1'), proc('b2'), proc('b3')]));
    select(engine, 'b1');
    engine.keys('v', 'j');
    expect(engine.session.state.mode).toBe('visual');
    engine.keys('s', 'j');
    const { rows, keyHintIndex } = hint(engine);
    expect(rows).not.toContain('p');
    expect(keyHintIndex).toBe(0);
    engine.keys('Enter');
    expect(engine.session.state.mode).toBe('normal');
    expect(bodyKinds(engine)).toHaveLength(2);
    expect(bodyKinds(engine)[0]).not.toBe('process');
  });

  it('T-2906 · UX K1: a pointer hover chooses a row and a click runs it; both are ignored with no waiting key', () => {
    const engine = testEngine(contentOf([proc('b1')]));
    select(engine, 'b1');
    engine.session.hoverKeyHint(1);
    engine.session.runKeyHint(0);
    expect(bodyKinds(engine)).toEqual(['process']);
    engine.keys('a');
    engine.timers.runAll();
    const { rows } = hint(engine);
    engine.session.hoverKeyHint(3);
    expect(hint(engine).keyHintIndex).toBe(3);
    engine.session.hoverKeyHint(rows.length);
    expect(hint(engine).keyHintIndex).toBe(3);
    engine.keys('j');
    expect(hint(engine).keyHintIndex).toBe(4);
    const wanted = rows.indexOf('s');
    engine.session.runKeyHint(wanted);
    expect(bodyKinds(engine)).toEqual(['process', 'case']);
    expect(hint(engine)).toMatchObject({ pendingKeys: null, keyHintIndex: null });
  });
});
