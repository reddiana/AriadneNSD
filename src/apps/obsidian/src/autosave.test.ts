import { describe, expect, it } from 'vitest';

import type { Clock } from './autosave';
import { autosaveDelay, createAutosave } from './autosave';

/** A clock that only moves when the test says so. */
function manualClock(): Clock & { advance: (milliseconds: number) => void } {
  let now = 0;
  let nextId = 0;
  const timers = new Map<number, { at: number; callback: () => void }>();
  return {
    setTimeout(callback, milliseconds) {
      nextId += 1;
      timers.set(nextId, { at: now + milliseconds, callback });
      return nextId;
    },
    clearTimeout(handle) {
      timers.delete(handle as number);
    },
    advance(milliseconds) {
      now += milliseconds;
      for (const [id, timer] of [...timers]) {
        if (timer.at <= now) {
          timers.delete(id);
          timer.callback();
        }
      }
    },
  };
}

describe('auto save of a diagram tab (04-obsidian-plugin 4)', () => {
  it('T-2561: saves once, 2 s after the last edit', async () => {
    const clock = manualClock();
    let saves = 0;
    const autosave = createAutosave(() => {
      saves += 1;
      return Promise.resolve();
    }, clock);
    autosave.poke();
    clock.advance(autosaveDelay - 1);
    autosave.poke();
    clock.advance(autosaveDelay - 1);
    expect(saves).toBe(0);
    clock.advance(1);
    await autosave.flush();
    expect(saves).toBe(1);
    expect(autosave.isPending()).toBe(false);
  });

  it('T-2562: closing the tab saves a waiting edit at once and waits for it', async () => {
    const clock = manualClock();
    const order: string[] = [];
    const autosave = createAutosave(async () => {
      await Promise.resolve();
      order.push('saved');
    }, clock);
    autosave.poke();
    await autosave.flush();
    order.push('closed');
    expect(order).toEqual(['saved', 'closed']);
    await autosave.flush();
    expect(order).toEqual(['saved', 'closed']);
  });

  it('T-2563: saves never overlap: an edit during a save saves after it', async () => {
    const clock = manualClock();
    const settle = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 0));
    const gates: (() => void)[] = [];
    let active = 0;
    let most = 0;
    const autosave = createAutosave(
      () =>
        new Promise<void>((resolve) => {
          active += 1;
          most = Math.max(most, active);
          gates.push(() => {
            active -= 1;
            resolve();
          });
        }),
      clock,
    );
    autosave.poke();
    clock.advance(autosaveDelay);
    await settle();
    autosave.poke();
    clock.advance(autosaveDelay);
    await settle();
    expect(gates).toHaveLength(1);
    gates[0]?.();
    await settle();
    expect(gates).toHaveLength(2);
    gates[1]?.();
    await autosave.flush();
    expect(most).toBe(1);
  });
});
