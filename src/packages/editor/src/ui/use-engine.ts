// React hooks that subscribe to the engine. Components read state only through these
// (coding guide 9: subscribe to the editor's state, run commands through the registry).

import type { Locale } from '@ariadne-nsd/core';
import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import type { CommandView, CommandViewSource, MessageFormatter } from './command-view';
import { commandViewSource } from './command-view';
import type {
  ChromeState,
  CommandRegistry,
  DocStatus,
  EditorHandle,
  OverlayKind,
} from './engine-api';
import type { UiMessageKey } from './messages';
import { uiMessage } from './messages';

/** What every UI component needs: the engine, the screen language and the formatter. */
export type Chrome = {
  readonly handle: EditorHandle;
  readonly locale: Locale;
  readonly format: MessageFormatter;
  /** A UI string in the screen language. */
  readonly text: (key: UiMessageKey, params?: Readonly<Record<string, string | number>>) => string;
  /** Runs a command and remembers it for the palette's "recent" order. */
  readonly run: (id: string) => void;
};

export const ChromeContext = createContext<Chrome | null>(null);

/** The chrome of the nearest `EditorApp`. */
export function useChrome(): Chrome {
  const chrome = useContext(ChromeContext);
  if (chrome === null) throw new Error('useChrome() needs an EditorApp (ChromeContext) above it');
  return chrome;
}

/** Builds the `text` function of a locale. */
export function textOf(locale: Locale): Chrome['text'] {
  return (key, params) => uiMessage(locale, key, params);
}

/**
 * Subscribes to a source with a "read now" function and a "tell me when it changes" function.
 * Uses state rather than `useSyncExternalStore` so that a source that returns a fresh object
 * on every read does not loop.
 */
function useSubscription<T>(read: () => T, subscribe: (listener: () => void) => () => void): T {
  const [value, setValue] = useState(read);
  useEffect(() => {
    setValue(read());
    return subscribe(() => {
      setValue(read());
    });
  }, [read, subscribe]);
  return value;
}

/** The document's name, unsaved mark and read-only state (03-editor 6.2). */
export function useDocStatus(handle: EditorHandle): DocStatus {
  const read = useMemo(() => () => handle.status(), [handle]);
  const subscribe = useMemo(() => (listener: () => void) => handle.onStatus(listener), [handle]);
  return useSubscription(read, subscribe);
}

/** The status bar's content and the pending key (see `ChromeState`). */
export function useChromeState(handle: EditorHandle): ChromeState {
  const read = useMemo(() => () => handle.chromeState(), [handle]);
  const subscribe = useMemo(
    () => (listener: () => void) => handle.onChromeState(listener),
    [handle],
  );
  return useSubscription(read, subscribe);
}

/**
 * Tells the engine which popup or modal of the UI is open (03-editor 2.6), from the moment it is
 * on the screen until it is gone. `null`: none. `close` is what Esc in it does, for an Esc on the
 * diagram.
 */
export function useOverlay(
  handle: EditorHandle,
  overlay: OverlayKind | null,
  close: () => void,
): void {
  const latest = useRef(close);
  useLayoutEffect(() => {
    latest.current = close;
  });
  useLayoutEffect(() => {
    if (overlay === null) return;
    handle.openOverlay(overlay, () => {
      latest.current();
    });
    return () => {
      handle.closeOverlay(overlay);
    };
  }, [handle, overlay]);
}

const sources = new WeakMap<
  CommandRegistry,
  { readonly format: MessageFormatter; readonly source: CommandViewSource }
>();

/** The registry's views shared by all components that show commands (see `commandViewSource`). */
function sharedSource(registry: CommandRegistry, format: MessageFormatter): CommandViewSource {
  const kept = sources.get(registry);
  if (kept?.format === format) return kept.source;
  const source = commandViewSource(registry, format);
  sources.set(registry, { format, source });
  return source;
}

/** All commands with their titles and "applies now", re-evaluated when the registry says so. */
export function useCommands(): ReadonlyArray<CommandView> {
  const { handle, format } = useChrome();
  const source = sharedSource(handle.commands, format);
  // Afresh when the component appears (an opened palette or menu), shared after that.
  const [views, setViews] = useState(() => source.read(true));
  useEffect(() => {
    const stop = source.subscribe(() => {
      setViews(source.read());
    });
    setViews(source.read());
    return stop;
  }, [source]);
  return views;
}
