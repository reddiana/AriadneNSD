// A small fake engine for the UI tests. It keeps the same contract as engine-api.ts.

import type { Locale } from '@ariadne-nsd/core';
import { render } from '@testing-library/react';

import { createHtmlElement } from '../dom/html-element';
import type { NoticeKind } from '../i18n/messages';
import type { ExamplesHost } from './editor-app';
import { EditorApp } from './editor-app';
import { contextMenuCode, infoModals, placesModal } from './fetched-modals';
import type { PlacesHost } from './places-modal';
import type {
  ChromeState,
  CommandContext,
  CommandRegistry,
  CommandSpec,
  ContextMenuRequest,
  DocStatus,
  EditorHandle,
  InsertPreview,
  Message,
  OverlayKind,
  SettingSpec,
  SettingsStore,
} from './engine-api';

// The modals and the context menu, fetched when they open, are here before the tests start, so they open at once.
await Promise.all([infoModals.load(), placesModal.load(), contextMenuCode.load()]);

type Listener = () => void;

// The fake registry's commands ignore their context; the context menu reads the selection.
const noContext = { state: { selection: { kind: 'blocks' } } } as unknown as CommandContext;

/** A command spec with defaults for the fields a test does not care about. */
export function spec(fields: Partial<CommandSpec> & Pick<CommandSpec, 'id'>): CommandSpec {
  return {
    title: 'command.edit.undo',
    keys: [],
    edits: true,
    when: () => true,
    run: () => undefined,
    ...fields,
  };
}

export type FakeEngine = {
  readonly handle: EditorHandle;
  /** The ids passed to `commands.run`, in order. */
  readonly ran: string[];
  readonly drags: string[];
  /** What the context menu asked to mark on the diagram (`handle.previewInsert`), in order. */
  readonly previews: (InsertPreview | null)[];
  /** The rows the pointer went over in the key hint (`handle.hoverKeyHint`). */
  readonly hovered: (number | null)[];
  /** The rows clicked in the key hint (`handle.runKeyHint`). */
  readonly hintRuns: number[];
  /** The popups and modals the UI says are open (`handle.openOverlay`). */
  readonly overlays: OverlayKind[];
  /** What the UI told the user (`handle.notify`), in order. */
  readonly told: (readonly [Message, NoticeKind | undefined])[];
  /** How many times the UI gave the keys back to the diagram (`handle.focus`). */
  readonly focused: () => number;
  setStatus(status: Partial<DocStatus>): void;
  setChrome(state: Partial<ChromeState>): void;
  /** Tells the UI that "applies now" may have changed. */
  changeCommands(): void;
  /** The engine asks for the context menu (a right click on a block). */
  openContextMenu(request: ContextMenuRequest): void;
};

export function fakeEngine(
  specs: ReadonlyArray<CommandSpec>,
  settingSpecs: ReadonlyArray<SettingSpec> = [],
): FakeEngine {
  const registered = [...specs];
  const commandListeners = new Set<Listener>();
  const statusListeners = new Set<(status: DocStatus) => void>();
  const chromeListeners = new Set<Listener>();
  const documentSettings = new Map<string, unknown>();
  const ran: string[] = [];
  const drags: string[] = [];
  const previews: (InsertPreview | null)[] = [];
  const hovered: (number | null)[] = [];
  const hintRuns: number[] = [];
  const overlays: OverlayKind[] = [];
  const told: FakeEngine['told'] = [];
  let focusCount = 0;
  let status: DocStatus = {
    name: 'example.ns.svg',
    dirty: false,
    readOnly: false,
    revision: 0,
    kind: 'file',
  };
  let chrome: ChromeState = {
    selection: null,
    notice: null,
    warnings: [],
    pendingKeys: null,
    mode: 'normal',
    isKeyHintShown: false,
    keyHintRows: [],
    keyHintIndex: null,
    keyHintTitle: null,
    zoom: 1,
    dialog: null,
    picker: null,
  };

  const contextMenuListeners = new Set<(request: ContextMenuRequest) => void>();

  const commands: CommandRegistry = {
    list: () => registered,
    run: (id) => {
      ran.push(id);
      const found = registered.find((command) => command.id === id);
      if (found?.when(noContext) === true) void found.run(noContext);
    },
    register: (added) => {
      registered.push(added);
      for (const listener of commandListeners) listener();
      return () => {
        registered.splice(registered.indexOf(added), 1);
        for (const listener of commandListeners) listener();
      };
    },
    onChange: (listener) => {
      commandListeners.add(listener);
      return () => commandListeners.delete(listener);
    },
    context: () => noContext,
  };

  const handle: EditorHandle = {
    shellVersion: '2.5.1',
    commands,
    settingsSchema: { list: () => settingSpecs },
    status: () => status,
    onStatus: (listener) => {
      statusListeners.add(listener);
      return () => statusListeners.delete(listener);
    },
    chromeState: () => chrome,
    interaction: () => ({ kind: 'select' }),
    openOverlay: (overlay) => {
      overlays.push(overlay);
    },
    closeOverlay: (overlay) => {
      const at = overlays.lastIndexOf(overlay);
      if (at >= 0) overlays.splice(at, 1);
    },
    popupAnchor: () => ({ x: 40, y: 120, top: 90 }),
    onChromeState: (listener) => {
      chromeListeners.add(listener);
      return () => chromeListeners.delete(listener);
    },
    notify: (message, kind) => {
      told.push([message, kind]);
    },
    closeWarning: (id) => {
      chrome = { ...chrome, warnings: chrome.warnings.filter((one) => one.id !== id) };
      for (const listener of chromeListeners) listener();
    },
    documentSetting: (id) => documentSettings.get(id),
    setDocumentSetting: (id, value) => {
      documentSettings.set(id, value);
      status = { ...status, revision: status.revision + 1 };
      for (const listener of statusListeners) listener(status);
    },
    startBlockDrag: (kind) => {
      drags.push(kind);
    },
    previewInsert: (preview) => {
      previews.push(preview);
    },
    focus: () => {
      focusCount += 1;
    },
    onContextMenu: (listener) => {
      contextMenuListeners.add(listener);
      return () => contextMenuListeners.delete(listener);
    },
    hoverKeyHint: (index) => {
      hovered.push(index);
    },
    runKeyHint: (index) => {
      hintRuns.push(index);
    },
  };

  return {
    handle,
    ran,
    drags,
    previews,
    hovered,
    hintRuns,
    overlays,
    told,
    focused: () => focusCount,
    setStatus: (next) => {
      status = { ...status, ...next };
      for (const listener of statusListeners) listener(status);
    },
    setChrome: (next) => {
      chrome = { ...chrome, ...next };
      for (const listener of chromeListeners) listener();
    },
    openContextMenu: (request) => {
      for (const listener of contextMenuListeners) listener(request);
    },
    changeCommands: () => {
      for (const listener of commandListeners) listener();
    },
  };
}

/** A settings store in memory. */
export function memorySettings(initial: Readonly<Record<string, unknown>> = {}): SettingsStore {
  const values = new Map(Object.entries(initial));
  const listeners = new Set<(key: string) => void>();
  return {
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- matches SettingsStore.get<T>
    get: <T,>(key: string) => values.get(key) as T | undefined,
    set: (key, value) => {
      values.set(key, value);
      for (const listener of listeners) listener(key);
    },
    onChange: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

/** Renders the whole UI around a fake engine. */
export function renderApp(
  engine: FakeEngine,
  options: {
    readonly locale?: Locale;
    readonly settings?: SettingsStore;
    /** View mode (R-WEB-06) with its "Edit" button. */
    readonly onEdit?: () => void;
    readonly places?: PlacesHost;
    /** Where Help › User Guide opens (the web shell gives the one in the screen language). */
    readonly manualUrl?: string;
    readonly galleryUrl?: string;
    readonly privacyUrl?: string;
    readonly hasWhatsNew?: boolean;
    /** The examples and the first visit's welcome (R-EDIT-25). */
    readonly examples?: ExamplesHost;
  } = {},
) {
  const canvas = createHtmlElement(document, 'div');
  canvas.dataset.testid = 'engine-canvas';
  canvas.tabIndex = 0;
  return render(
    <EditorApp
      handle={engine.handle}
      canvas={canvas}
      locale={options.locale ?? 'en'}
      appearance={{ scheme: 'light', uiFont: 'sans-serif' }}
      settings={options.settings ?? memorySettings()}
      {...(options.onEdit === undefined ? {} : { viewMode: { onEdit: options.onEdit } })}
      {...(options.places === undefined ? {} : { places: options.places })}
      {...(options.manualUrl === undefined ? {} : { manualUrl: options.manualUrl })}
      {...(options.galleryUrl === undefined ? {} : { galleryUrl: options.galleryUrl })}
      {...(options.privacyUrl === undefined ? {} : { privacyUrl: options.privacyUrl })}
      {...(options.hasWhatsNew === undefined ? {} : { hasWhatsNew: options.hasWhatsNew })}
      {...(options.examples === undefined ? {} : { examples: options.examples })}
    />,
  );
}
