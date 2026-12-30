// Making an editor (03-editor 6): the shell calls `createEditor` and gets an `EditorHandle`.
import type { Doc, KeptSettings, Locale, PhaseTimer } from '@ariadne-nsd/core';
import {
  createDoc,
  isLocaleLoaded,
  loadLocale,
  resultSymbols,
  screenLocale,
  setSettings,
} from '@ariadne-nsd/core';

import { editorCommands } from './commands/editor-commands';
import { createRegistry } from './commands/registry';
import type {
  Appearance,
  ChromeState,
  CommandContext,
  ContextMenuRequest,
  Dialog,
  DialogCheck,
  DocStatus,
  DocumentStore,
  EditorHandle,
  OpenedDocument,
  PastedDocumentPort,
  Picker,
  PickerItem,
  ReadOnlyReason,
  SaveFonts,
  SettingsSchema,
  SettingsStore,
  ToolbarBlockKind,
  WriteResult,
} from './contracts';
import { CanvasView } from './dom/canvas-view';
import { installStyles } from './dom/styles';
import { createSystemClipboard } from './dom/system-clipboard';
import type { BlockCommandTitleKey, EditorMessage, Message } from './i18n/messages';
import { formatMessage } from './i18n/messages';
import { indexDoc } from './model/doc-index';
import type { OverlayKind } from './state/interaction';
import { diagramOf } from './state/selection';
import { keyBindings } from './input/keys';
import { cachedFonts, serializeDocument, serializeImage, snapshotDocument } from './save/serialize';
import type { ClipboardPort, Timers } from './session/session';
import { EditorSession } from './session/session';
import type { NewDocumentDefaults } from './read-document';
import { readDocument } from './read-document';
import {
  changedSettings,
  documentSettingIds,
  rememberedHeadStyle,
  settingIds,
  specsWithScreenLocale,
} from './settings';

export { settingIds, documentSettingIds, settingSpecs, rememberedHeadStyle } from './settings';
export type { NewDocumentDefaults, ReadDocument } from './read-document';
export { readDocument } from './read-document';

/** What `createEditor` takes (03-editor 6, with the additions marked). */
export type EditorOptions = {
  /** Where the editor draws. The editor fills it. */
  readonly host: HTMLElement;
  /**
   * The shell's own version (ADR-0063): the version of the web page, of the Obsidian plugin ...
   * Help › About shows it next to core's (`coreVersion`) and the editor's (`editorVersion`, ADR-0064). Each shell reads
   * it from its own `package.json` or `manifest.json`, never a number written by hand.
   */
  readonly shellVersion: string;
  readonly settings: SettingsStore;
  readonly appearance: Appearance;
  /** The document to show first. */
  readonly doc: OpenedDocument;
  /** Addition: the subsetter and the TTF for saved files, loaded on the first save. */
  readonly fonts: SaveFonts;
  /** Addition: the screen language when the setting `ui.locale` is not set. Default English. */
  readonly locale?: Locale;
  /** Addition: the URL of the block font's WOFF2 for the screen (`@font-face`). */
  readonly screenFontUrl?: string;
  /** Addition: the clipboard; by default the system clipboard with a fallback in memory. */
  readonly clipboard?: ClipboardPort;
  /**
   * Addition: the shell that opens a document pasted as text (R-WEB-11, UX JP1 · JP2). Absent:
   * pasted text always becomes blocks.
   */
  readonly pastedDocument?: PastedDocumentPort;
  /** Addition: unexpected errors, for the problem report (R-REP-01). Default: nowhere. */
  readonly log?: (text: string, detail?: unknown) => void;
  /**
   * Addition: times the parts of an edit (the check mode `?perf` splits QA-07 into segments,
   * 06-web 9). Default: untimed.
   */
  readonly time?: PhaseTimer;
};

/** The product name, the title of the modal for a pasted document (UX JP2, as UX LG6). */
const productName = 'AriadneNSD';

const browserTimers: Timers = {
  set: (callback, milliseconds) => window.setTimeout(callback, milliseconds),
  clear: (handle) => {
    window.clearTimeout(handle as number);
  },
};

/**
 * Makes an editor in `host` and shows `doc` (03-editor 6). A file that cannot be opened is not
 * edited: the editor shows a new document, view only, so the original is never overwritten, and
 * says why in the status bar.
 */
export function createEditor(options: EditorOptions): EditorHandle {
  const { settings } = options;
  const log = options.log ?? (() => undefined);
  // The same rule as the shell's (core `screenLocale`), so the menus and the shell agree.
  const chosenLocale = (): Locale => screenLocale(settings.get(settingIds.locale), options.locale);
  // The screen shows a language once its strings are fetched (core `lazyCatalog`): until then the
  // one before, so a change of language never shows a screen with strings missing or in English.
  let shownLocale = chosenLocale();
  const locale = (): Locale => shownLocale;
  const showChosenLocale = (): void => {
    const wanted = chosenLocale();
    const show = (): void => {
      if (wanted === chosenLocale() && wanted !== shownLocale) {
        shownLocale = wanted;
        session.rerender();
      }
    };
    loadLocale(wanted).then(show, (error: unknown) => {
      // Offline: the strings that came show, the rest stay English, but the choice takes effect.
      log('Fetching the screen language failed', error);
      show();
    });
  };
  const clipboard = options.clipboard ?? createSystemClipboard(log);
  const fonts = cachedFonts(options.fonts);
  let store: DocumentStore = options.doc.store;
  /** Counts the documents shown: a save that waited knows whether its document was replaced. */
  let shownCount = 0;

  const defaults = (): NewDocumentDefaults => ({
    headStyle: rememberedHeadStyle(settings),
    locale: locale(),
  });
  const first = readDocument(options.doc, defaults());
  const session = new EditorSession(
    first.ok ? first.doc : createDoc(defaults()),
    {
      clipboard,
      timers: browserTimers,
      isKeyHintEnabled: () => settings.get<boolean>(settingIds.keyHint) !== false,
      log,
      keyBindings,
      ...(options.time === undefined ? {} : { time: options.time }),
    },
    first.ok
      ? {
          kept: first.kept,
          selection: first.selection,
          isDirty: first.isDirty,
          readOnly: options.doc.readOnly ?? false,
        }
      : { kept: {}, selection: null, isDirty: false, readOnly: true },
  );
  if (!first.ok) {
    log(`Could not open ${store.name}`, first.detail);
    session.notify(first.message);
  } else if (first.isDrawingEdited) {
    session.notify({ key: 'warning.drawingEdited', params: { name: store.name } }, 'drawing');
  }

  const context = (): CommandContext => ({ state: session.state, store, settings });
  let view: CanvasView | null = null;
  const registry = createRegistry({
    context,
    keyBindings,
    refuse: (reason) => {
      session.notifyMessage(reason, 'reason');
    },
    beforeRun: () => {
      if (session.state.editing !== null && view !== null) {
        session.commitEditing(view.editorText());
      }
    },
    onError: (error, id) => {
      log(`Command ${id} threw`, error);
      session.notify('warning.internalError');
    },
    time: session.time,
  });
  session.runCommand = (id, args) => {
    registry.run(id, args);
  };

  // Status for the shell (03-editor 6.2).
  let readOnlyReason: ReadOnlyReason | undefined = options.doc.readOnlyReason;
  const status = (): DocStatus => ({
    name: store.name,
    dirty: session.state.dirty,
    readOnly: session.state.readOnly,
    ...(session.state.readOnly && readOnlyReason !== undefined ? { readOnlyReason } : {}),
    revision: session.state.revision,
    kind: store.kind,
  });
  const statusListeners = new Set<(s: DocStatus) => void>();
  let lastStatus = status();
  const emitStatus = (): void => {
    const next = status();
    if (
      next.name !== lastStatus.name ||
      next.dirty !== lastStatus.dirty ||
      next.readOnly !== lastStatus.readOnly ||
      next.readOnlyReason !== lastStatus.readOnlyReason ||
      next.revision !== lastStatus.revision ||
      next.kind !== lastStatus.kind
    ) {
      lastStatus = next;
      for (const listener of [...statusListeners]) {
        listener(next);
      }
    }
  };
  const chromeListeners = new Set<() => void>();
  const changeListeners = new Set<(state: typeof session.state) => void>();
  const emitChrome = (): void => {
    for (const listener of [...chromeListeners]) {
      listener();
    }
  };
  session.subscribe((state) => {
    emitStatus();
    registry.changed();
    emitChrome();
    for (const listener of [...changeListeners]) {
      listener(state);
    }
  });

  // Dialogs a shell asks for (restore?, a file name). One at a time; a new one replaces the old,
  // which then ends without an answer.
  let dialog: Dialog | null = null;
  let endUnanswered = (): void => undefined;
  let nextDialogId = 1;
  /**
   * The answer of a dialog: the text (`''` for a question), the third or fourth button, cancelled
   * (`null`), or `'unanswered'`: Esc, another dialog replaced it, or the editor closed. `checked`:
   * the ticked checkboxes of a dialog that has them.
   */
  type Answer =
    | { readonly text: string; readonly checked?: ReadonlyArray<string> }
    | 'other'
    | 'second'
    | 'unanswered'
    | null;
  const ask = (
    message: Message,
    input: string | null,
    buttons: {
      readonly confirm?: Message;
      readonly other?: Message;
      readonly second?: Message;
      readonly cancel?: Message;
      readonly title?: Message;
      readonly isMultiline?: boolean;
      readonly checks?: ReadonlyArray<DialogCheck>;
    },
  ): Promise<Answer> => {
    endUnanswered();
    return new Promise((resolve) => {
      const id = nextDialogId++;
      const close = (answer: Answer): void => {
        if (dialog?.id !== id) {
          return;
        }
        dialog = null;
        emitChrome();
        focusIfFree();
        resolve(answer);
      };
      endUnanswered = () => {
        close('unanswered');
      };
      dialog = {
        id,
        message,
        input,
        confirm: buttons.confirm ?? 'choice.ok',
        cancel: buttons.cancel ?? 'choice.cancel',
        other: buttons.other ?? null,
        ...(buttons.title === undefined ? {} : { title: buttons.title }),
        ...(buttons.isMultiline === true ? { isMultiline: true } : {}),
        ...(buttons.checks === undefined
          ? {}
          : {
              checks: buttons.checks,
              answerChecks: (checked) => {
                close({ text: '', checked });
              },
            }),
        answer: (value) => {
          close(value === null ? null : { text: value });
        },
        answerOther: () => {
          close('other');
        },
        dismiss: () => {
          close('unanswered');
        },
        ...(buttons.second === undefined
          ? {}
          : {
              second: buttons.second,
              answerSecond: () => {
                close('second');
              },
            }),
      };
      emitChrome();
    });
  };
  const contextMenuListeners = new Set<(request: ContextMenuRequest) => void>();

  // A list to choose from (the Method to call). One at a time; a new one closes the old.
  let picker: Picker | null = null;
  let nextPickerId = 1;
  const pick = (
    title: EditorMessage,
    items: ReadonlyArray<PickerItem>,
    active: number,
    dropAt?: { readonly x: number; readonly y: number },
  ): Promise<number | null> => {
    picker?.choose(null);
    const at = dropAt ?? handle.popupAnchor();
    return new Promise((resolve) => {
      const id = nextPickerId++;
      picker = {
        id,
        title,
        items,
        x: at.x,
        y: at.y,
        active,
        choose: (index) => {
          if (picker?.id !== id) {
            return;
          }
          picker = null;
          emitChrome();
          focusIfFree();
          resolve(index !== null && index >= 0 && index < items.length ? index : null);
        },
      };
      emitChrome();
    });
  };

  /** The popups and modals the surrounding UI has open, the last opened last. */
  let openedByUi: ReadonlyArray<{ readonly kind: OverlayKind; readonly close: () => void }> = [];
  /** Those and the editor's own. */
  const overlays = (): ReadonlyArray<OverlayKind> => [
    ...openedByUi.map((one) => one.kind),
    ...(picker === null ? [] : (['picker'] as const)),
    ...(dialog === null ? [] : (['dialog'] as const)),
  ];

  /** Closes the innermost popup or modal, as Esc in it does. */
  const closeInnermost = (): void => {
    const now = view?.interaction();
    const kind = now?.kind === 'modal' ? now.modal : now?.kind === 'popup' ? now.popup : null;
    if (kind === 'dialog') dialog?.dismiss();
    else if (kind === 'picker') picker?.choose(null);
    else
      [...openedByUi]
        .reverse()
        .find((one) => one.kind === kind)
        ?.close();
  };

  /** Gives the keys back to the diagram, unless another popup or modal is still open. */
  const focusIfFree = (): void => {
    if (overlays().length === 0) view?.focus();
  };

  // Saving (03-editor 6, 6.3).
  const saveSource = (): { doc: Doc; kept: KeptSettings; rendering: typeof session.rendering } => ({
    doc: session.state.doc,
    kept: session.kept,
    rendering: session.rendering,
  });
  const serialize = async (): Promise<{ readonly svg: string; readonly doc: Doc }> => {
    const source = saveSource();
    return { svg: await serializeDocument(source, fonts), doc: source.doc };
  };
  /**
   * `leftName`: the document that was saved, when another one is on the screen now. `isAsked`: the
   * user was asked where to save it.
   */
  const tellWrite = (
    result: WriteResult,
    how: 'save' | 'saveAs',
    leftName: string | null,
    isAsked: boolean,
  ): void => {
    if (result.ok) {
      if (leftName === null) {
        session.endWarnings('save', 'drawing', 'changedOutside');
      }
      if (how === 'saveAs') {
        session.notify({ key: 'notice.saved', params: { name: result.name } });
      }
      return;
    }
    if (result.reason !== 'cancelled' && leftName !== null) {
      // The general notice would be read as being about the document open now (BUG-48). The shell
      // said on leaving that the edits are not in the file, so only an answer to "where" has news.
      log(`Saving ${leftName} failed after it was left: ${result.reason}`, result.detail);
      if (isAsked) {
        session.notify({ key: 'warning.saveFailedLeft', params: { name: leftName } });
      }
      return;
    }
    switch (result.reason) {
      case 'cancelled':
        return;
      case 'denied':
        session.notify('warning.saveDenied', 'save');
        return;
      case 'failed':
        log('Saving failed', result.detail);
        if (result.message === undefined) {
          session.notify('warning.saveFailed', 'save');
        } else {
          session.notifyMessage(result.message, 'warning', 'save');
        }
        return;
    }
  };
  /**
   * Writes the document shown now to its own place. Making the file waits (the fonts), and the
   * shell may open another document meanwhile, so the place is taken together with the content,
   * before the wait (BUG-27). Only the document that was written becomes saved.
   */
  const writeShown = async (how: 'save' | 'saveAs'): Promise<WriteResult> => {
    const target = store;
    const shown = shownCount;
    const { name } = target;
    const isAsked = how === 'saveAs' || target.kind === 'new';
    const endSaving = how === 'save' ? session.startSaving(session.state.doc) : () => undefined;
    try {
      const saved = await serialize();
      if (shown !== shownCount && target === store) {
        // The same place shows a newer content (changed outside): the old one must not replace it.
        return { ok: false, reason: 'cancelled', detail: 'the document was replaced' };
      }
      const result = await (how === 'save'
        ? target.write(saved.svg)
        : target.writeAs(saved.svg, name));
      // A copy of a view-only document leaves its mark alone, unless it became editable meanwhile.
      if (result.ok && shown === shownCount && (how === 'save' || !session.state.readOnly)) {
        session.markSaved(saved.doc);
      }
      tellWrite(result, how, target === store ? null : name, isAsked);
      emitStatus();
      return result;
    } finally {
      endSaving();
    }
  };
  const save = async (): Promise<WriteResult> => {
    if (session.state.readOnly) {
      return { ok: false, reason: 'denied', detail: 'view only' };
    }
    const target = store;
    const saving = writeShown('save');
    const over = (): void => undefined;
    target.saving?.(saving.then(over, over));
    return saving;
  };
  const saveAs = (): Promise<WriteResult> => writeShown('saveAs');

  for (const spec of editorCommands({
    session,
    clipboard,
    save,
    saveAs,
    zoomTo: (zoom) => {
      view?.zoomTo(zoom);
    },
    pick,
    ...(options.pastedDocument === undefined
      ? {}
      : {
          pastedDocument: options.pastedDocument,
          // UX JP2: "Open as New Document" is the default.
          askPastedDocument: async () => {
            const answer = await ask('question.pastedDocument', null, {
              confirm: 'choice.openAsNew',
              second: 'choice.pasteAsText',
              title: productName,
            });
            if (answer === null || answer === 'unanswered') {
              return 'cancel';
            }
            return answer === 'second' ? 'text' : 'open';
          },
        }),
  })) {
    registry.register(spec);
  }

  installStyles(options.host.ownerDocument, options.screenFontUrl ?? null);
  view = new CanvasView({
    host: options.host,
    session,
    run: (id, args) => {
      registry.run(id, args);
    },
    contextMenu: (request) => {
      for (const listener of [...contextMenuListeners]) {
        listener(request);
      }
    },
    overlays,
    closeInnermost,
    locale,
    appearance: options.appearance,
    isFocusOutlineKept: () => settings.get<boolean>(settingIds.focusOutline) === true,
  });

  const stopSettings = settings.onChange((key) => {
    if (key === settingIds.locale) {
      showChosenLocale();
    } else if (key === settingIds.focusOutline) {
      session.rerender();
    }
  });
  if (!isLocaleLoaded(shownLocale)) {
    // The host did not fetch the strings first: English until they come, then the screen redraws.
    loadLocale(shownLocale).then(
      () => {
        session.rerender();
      },
      (error: unknown) => {
        log('Fetching the screen language failed', error);
      },
    );
  }

  // Not chosen yet, the screen language shows the one in use (the browser's), not English: a
  // Korean browser shows 한국어, and choosing English is then a change.
  const settingsSchema: SettingsSchema = {
    list: () => specsWithScreenLocale(screenLocale(undefined, options.locale)),
  };

  const handle: EditorHandle = {
    shellVersion: options.shellVersion,
    commands: registry,
    settingsSchema,
    open: (opened) => {
      picker?.choose(null);
      const read = readDocument(opened, defaults());
      if (!read.ok) {
        log(`Could not open ${opened.store.name}`, read.detail);
        session.notify(read.message);
        return false;
      }
      store = opened.store;
      shownCount += 1;
      readOnlyReason = opened.readOnlyReason;
      session.load(read.doc, {
        kept: read.kept,
        selection: read.selection,
        isDirty: read.isDirty,
        readOnly: opened.readOnly ?? false,
      });
      if (read.isDrawingEdited) {
        // After `load`, which empties the status bar (R-FMT-09).
        session.notify({ key: 'warning.drawingEdited', params: { name: store.name } }, 'drawing');
      }
      emitStatus();
      return true;
    },
    status,
    onStatus: (listener) => {
      statusListeners.add(listener);
      return () => {
        statusListeners.delete(listener);
      };
    },
    state: () => session.state,
    onChange: (listener) => {
      changeListeners.add(listener);
      return () => {
        changeListeners.delete(listener);
      };
    },
    chromeState: (): ChromeState => ({ ...session.chrome(), dialog, picker }),
    onChromeState: (listener) => {
      chromeListeners.add(listener);
      return () => {
        chromeListeners.delete(listener);
      };
    },
    serialize: async () => (await serialize()).svg,
    serializeImage: () => serializeImage(saveSource(), fonts),
    rendering: () => session.rendering,
    snapshot: () => snapshotDocument({ doc: session.state.doc, kept: session.kept }),
    exportTarget: () => {
      const { content } = session.state.doc;
      const selected = diagramOf(indexDoc(content), session.state.selection);
      return { content, diagramId: selected ?? content.diagrams[0]?.id ?? '' };
    },
    save,
    markUnsaved: () => {
      session.markUnsaved();
    },
    setReadOnly: (readOnly, reason) => {
      readOnlyReason = readOnly ? reason : undefined;
      session.setReadOnly(readOnly);
      if (!readOnly) {
        session.endWarnings('otherTab');
      }
      emitStatus();
    },
    setAppearance: (appearance) => {
      view?.setAppearance(appearance);
    },
    documentSetting: (id) => {
      const current = session.state.doc.content.settings;
      switch (id) {
        case documentSettingIds.headStyle:
          return current.headStyle;
        case documentSettingIds.locale:
          return current.locale;
        case documentSettingIds.ifLabels:
          return current.ifLabels ?? 'ja-nein';
        case documentSettingIds.textKind:
          return current.textKind;
        case documentSettingIds.theme:
          return current.theme;
        case documentSettingIds.textOutlines:
          return current.textOutlines === true;
        case documentSettingIds.resultSymbol:
          return session.state.doc.view.resultSymbol;
        default:
          return undefined;
      }
    },
    setDocumentSetting: (id, value) => {
      const content = session.state.doc.content;
      const next = changedSettings(content.settings, id, value);
      if (session.state.readOnly) {
        session.notify('reason.readOnly');
        return;
      }
      if (id === documentSettingIds.resultSymbol) {
        const symbol = resultSymbols.find((item) => item === value);
        const shown = session.state.doc.view;
        if (symbol !== undefined && symbol !== shown.resultSymbol) {
          session.setView({ ...shown, resultSymbol: symbol });
        }
        return;
      }
      if (next === null) {
        return;
      }
      // Document settings are content: undoable (UX W5, Q9).
      const isApplied = session.commit(setSettings(content, next));
      if (isApplied && id === documentSettingIds.headStyle) {
        // The shape chosen last is the one new documents start with (UX HS1).
        settings.set(settingIds.headStyle, next.headStyle);
      }
    },
    startBlockDrag: (kind: ToolbarBlockKind, event: PointerEvent) => {
      const titleKey: BlockCommandTitleKey | 'command.block.insert.call' =
        `command.block.insert.${kind}`;
      view?.startNewBlockDrag(
        kind === 'call' ? { kind: 'newCall' } : { kind: 'new', blockKind: kind },
        formatMessage(locale(), titleKey),
        event,
      );
    },
    previewInsert: (preview) => {
      view?.previewInsert(preview);
    },
    focus: () => {
      view?.focus();
    },
    hoverKeyHint: (index) => {
      session.hoverKeyHint(index);
    },
    runKeyHint: (index) => {
      session.runKeyHint(index);
    },
    notify: (value, kind = 'notice', topic) => {
      session.notifyMessage(value, kind, topic);
    },
    closeWarning: (id) => {
      session.closeWarning(id);
    },
    confirm: async (value, buttons = {}) => {
      const answer = await ask(value, null, buttons);
      return answer === 'unanswered' ? null : answer !== null && typeof answer !== 'string';
    },
    choose: async (value, buttons) => {
      const answer = await ask(value, null, buttons);
      if (answer === null || answer === 'unanswered') {
        return 'cancel';
      }
      return typeof answer === 'string' ? answer : 'confirm';
    },
    prompt: async (value, initial, promptOptions = {}) => {
      const answer = await ask(value, initial, promptOptions);
      return answer === null || typeof answer === 'string' ? null : answer.text;
    },
    select: async (value, checks, buttons = {}) => {
      const answer = await ask(value, null, { ...buttons, checks });
      return answer === null || typeof answer === 'string' ? null : (answer.checked ?? null);
    },
    interaction: () => view?.interaction() ?? { kind: 'select' },
    openOverlay: (overlay, close) => {
      openedByUi = [...openedByUi, { kind: overlay, close }];
    },
    closeOverlay: (overlay) => {
      const at = openedByUi.map((one) => one.kind).lastIndexOf(overlay);
      openedByUi = openedByUi.filter((_, index) => index !== at);
    },
    popupAnchor: () => {
      const at = view?.selectionAnchor() ?? view?.canvasAnchor() ?? { x: 0, y: 0 };
      return { ...at, top: view?.selectionTop() ?? at.y };
    },
    onContextMenu: (listener) => {
      contextMenuListeners.add(listener);
      return () => {
        contextMenuListeners.delete(listener);
      };
    },
    dispose: () => {
      endUnanswered();
      picker?.choose(null);
      contextMenuListeners.clear();
      stopSettings();
      view?.dispose();
      view = null;
      session.dispose();
      statusListeners.clear();
      chromeListeners.clear();
      changeListeners.clear();
    },
  };
  return handle;
}
