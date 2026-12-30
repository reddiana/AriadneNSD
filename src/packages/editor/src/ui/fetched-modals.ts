// Modals and menus that are not in the first download (ADR-0061): their code is fetched when one
// is needed, and kept.

import { useEffect, useReducer, useRef } from 'react';

/** Code fetched when it is needed. */
export type Fetched<T> = {
  /** The code, or `null` while it is not here. */
  readonly now: () => T | null;
  /** Fetches it, once. After a failure (offline, a new release) the next call tries again. */
  readonly load: () => Promise<T>;
};

export function fetchedOnce<T>(fetch: () => Promise<T>): Fetched<T> {
  let code: T | null = null;
  let running: Promise<T> | null = null;
  return {
    now: () => code,
    load: () => {
      running ??= fetch().then(
        (fetched) => {
          code = fetched;
          return fetched;
        },
        (error: unknown) => {
          running = null;
          throw error;
        },
      );
      return running;
    },
  };
}

/** The shortcut list, preferences, document settings, About and What's New. */
export const infoModals = fetchedOnce(() => import('./info-modals'));

/** The open · save modal. */
export const placesModal = fetchedOnce(() => import('./places-modal'));

/** The context menu, with its strip of block icons. */
export const contextMenuCode = fetchedOnce(() => import('./context-menu'));

/**
 * The code while it is needed and here, else `null`. Draws again when it has come. `onFailed` is
 * called when it cannot be fetched and is still needed.
 */
export function useFetched<T>(code: Fetched<T>, isNeeded: boolean, onFailed: () => void): T | null {
  const [, redraw] = useReducer((count: number) => count + 1, 0);
  const failed = useRef(onFailed);
  failed.current = onFailed;
  const drawn = isNeeded ? code.now() : null;
  const isMissing = isNeeded && drawn === null;
  useEffect(() => {
    // Also when the code came after this was drawn: `load` is done at once, and it is drawn again.
    if (!isMissing) return;
    let isWaiting = true;
    code.load().then(
      () => {
        if (isWaiting) redraw();
      },
      () => {
        if (isWaiting) failed.current();
      },
    );
    return () => {
      isWaiting = false;
    };
  }, [code, isMissing]);
  return drawn;
}
