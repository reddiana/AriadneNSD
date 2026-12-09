// Auto save of an NS diagram tab (04-obsidian-plugin 4): 2 s after the last edit, as on the web
// (06-web 2, UX W3-b), and at once when the tab closes. Pure: the clock is passed in.

/** The part of `setTimeout` the timer uses, so tests can run it without waiting. */
export type Clock = {
  readonly setTimeout: (callback: () => void, milliseconds: number) => unknown;
  readonly clearTimeout: (handle: unknown) => void;
};

/** The window's clock. */
export const windowClock: Clock = {
  setTimeout: (callback, milliseconds) => globalThis.setTimeout(callback, milliseconds),
  clearTimeout: (handle) => {
    globalThis.clearTimeout(handle as ReturnType<typeof globalThis.setTimeout>);
  },
};

/** The wait after the last edit (06-web 2). */
export const autosaveDelay = 2000;

export type Autosave = {
  /** An edit happened: restart the wait. */
  readonly poke: () => void;
  /** Save now if an edit waits, and wait for the save (the tab is closing). */
  readonly flush: () => Promise<void>;
  readonly cancel: () => void;
  readonly isPending: () => boolean;
};

/**
 * Calls `save` once when edits stop for `delay` ms. Saves never overlap: an edit during a save
 * waits for it and saves again.
 */
export function createAutosave(
  save: () => Promise<void>,
  clock: Clock,
  delay = autosaveDelay,
): Autosave {
  let handle: unknown = undefined;
  let isPending = false;
  let running: Promise<void> = Promise.resolve();
  const run = (): Promise<void> => {
    isPending = false;
    running = running.then(save, save);
    return running;
  };
  const cancel = (): void => {
    if (isPending) {
      clock.clearTimeout(handle);
      isPending = false;
    }
  };
  return {
    poke() {
      cancel();
      isPending = true;
      handle = clock.setTimeout(() => {
        void run();
      }, delay);
    },
    async flush() {
      if (isPending) {
        cancel();
        await run();
      } else {
        await running;
      }
    },
    cancel,
    isPending: () => isPending,
  };
}
