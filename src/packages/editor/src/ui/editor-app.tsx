// The editor's surrounding UI as one component for the shells (ADR-0010: React only around the
// diagram). It lays out menu bar, toolbar, canvas, status bar (06-web 7) and opens the palette,
// the key hint and the modals. All data comes from the engine's handle (ADR-0033).

import type { Locale } from '@ariadne-nsd/core';
import type { ReactElement } from 'react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { exampleCommandPrefix, uiCommandIds } from './command-ids';
import type { MessageFormatter } from './command-view';
import { defaultFormatter } from './command-view';
import { CommandPalette } from './command-palette';
import { exampleList } from '../examples/example-list';
import type {
  Appearance,
  CommandSpec,
  ContextMenuRequest,
  EditorHandle,
  MenuPlace,
  ModalKind,
  PopupKind,
  SettingsStore,
} from './engine-api';
import type { ExamplesMode, WelcomeIntro } from './examples-modal';
import { ExamplesModal } from './examples-modal';
import { contextMenuCode, infoModals, placesModal, useFetched } from './fetched-modals';
import { KeyHint } from './key-hint';
import { MenuBar } from './menu-bar';
import { PickerMenu } from './picker-menu';
import type { PlacesHost, PlacesRequest } from './places-modal';
import type { UiMessageKey } from './messages';
import { uiMessage } from './messages';
import { DialogModal } from './modals';
import { StatusBar } from './status-bar';
import { chromeCss } from './styles';
import { Toasts } from './toasts';
import { Toolbar } from './toolbar';
import { ViewBar } from './view-bar';
import type { Chrome } from './use-engine';
import { ChromeContext, textOf, useChromeState, useOverlay } from './use-engine';

/** How many recently run commands the palette puts first. */
const recentLimit = 8;

export type EditorAppProps = {
  /** The engine, from `createEditor`. */
  readonly handle: EditorHandle;
  /** The element the engine draws in (the `host` given to `createEditor`). It is moved into the canvas slot. */
  readonly canvas: HTMLElement;
  /** The screen language of the UI (preferences "화면 언어"). */
  readonly locale: Locale;
  /** The host's brightness and UI font (03-editor 6). */
  readonly appearance: Appearance;
  /** The user settings, for File › Preferences…. */
  readonly settings: SettingsStore;
  /** Turns engine messages (command titles, reasons, notices) into text. Default: see `defaultFormatter`. */
  readonly formatMessage?: MessageFormatter;
  /**
   * Where Help › User Guide opens in a new tab (06-web 7: the site's `/manual/`). Help › Ask an AI
   * to Draw opens its `#ai` part.
   */
  readonly manualUrl?: string;
  /** Where Help › Algorithm Gallery opens in a new tab (the site's `/gallery/`). */
  readonly galleryUrl?: string;
  /**
   * Where Help › Privacy Policy opens in a new tab (06-web 5.3: the site's `/privacy/`). Without
   * it the menu has no such item: only the web has a site that handles visitors' data.
   */
  readonly privacyUrl?: string;
  /**
   * Whether Help has "What's New in This Version" (default: yes). The notes are the web's
   * (ADR-0063); a shell with its own release notes, like Obsidian, turns it off.
   */
  readonly hasWhatsNew?: boolean;
  /**
   * The examples (R-EDIT-25): how the shell opens one as a new document, and whether to welcome
   * a first-time visitor with the examples modal. Without it there are no examples.
   */
  readonly examples?: ExamplesHost;
  /**
   * View mode (R-WEB-06): only the diagram and a bar with "Edit" in place of the menu bar, the
   * toolbar and the status bar. `onEdit` is the button. Without it, the editing UI.
   */
  readonly viewMode?: { readonly onEdit: () => void };
  /**
   * The open · save modal (R-WEB-09, UX BS1): the shell asks through it where to open or save,
   * a file on this computer or a document in this browser. Without it there is no such modal.
   */
  readonly places?: PlacesHost;
};

/** What the shell does for the examples (10-screen-layout "예제", UX EX2 · EX3). */
export type ExamplesHost = {
  /** Opens the example with this id as a new document. */
  readonly open: (id: string) => void;
  /** Show the welcome once, now. */
  readonly isFirstVisit: boolean;
  /** The welcome was answered or closed: do not show it again. */
  readonly onWelcomed: () => void;
  /**
   * The URL of an example's picture made ahead of time (`exampleThumbnailSvg`), if the shell has
   * one. Without it the modal draws the example itself, which takes longer.
   */
  readonly thumbnailUrl?: (id: string, locale: Locale) => string | undefined;
  /**
   * The front page introduction at the top of the first visit's welcome, in the screen language
   * (UX SR2): the web's front page has it for people and search engines. Without it (Obsidian) the
   * welcome is the examples only.
   */
  readonly welcomeIntro?: (locale: Locale) => WelcomeIntro;
  /**
   * The shell opens an example as a new file and leaves the current one alone (Obsidian): the
   * modal says so, and has no "blank document" and "open file…" cards, which are the host's own.
   */
  readonly opensNewFile?: boolean;
};

/** The popup and the modals this component opens itself. One is open at a time. */
type OwnOverlay = Extract<PopupKind, 'palette'> | Exclude<ModalKind, 'dialog' | 'places'>;

type UiCommand = {
  readonly id: string;
  readonly title: UiMessageKey;
  readonly keys: ReadonlyArray<string>;
  readonly menu: MenuPlace;
  /** `manual` opens the user guide, `manualAi` its part on asking an AI (`#ai`), `gallery` the algorithm gallery, `privacy` the privacy policy, in a new tab. */
  readonly open: OwnOverlay | 'manual' | 'manualAi' | 'gallery' | 'privacy';
};

// Group 90 puts these after the engine's own groups of the same menu (03-editor 5.1).
const uiCommands: ReadonlyArray<UiCommand> = [
  {
    id: uiCommandIds.preferences,
    title: 'cmd.preferences',
    keys: ['Ctrl+,'],
    menu: { menu: 'file', group: 90, order: 0 },
    open: 'preferences',
  },
  {
    id: uiCommandIds.commandPalette,
    title: 'cmd.commandPalette',
    keys: ['Ctrl+Shift+P', 'F1'],
    menu: { menu: 'edit', group: 90, order: 0 },
    open: 'palette',
  },
  {
    id: uiCommandIds.documentSettings,
    title: 'cmd.documentSettings',
    keys: [],
    menu: { menu: 'diagram', group: 90, order: 0 },
    open: 'documentSettings',
  },
  {
    id: uiCommandIds.manual,
    title: 'cmd.manual',
    keys: [],
    menu: { menu: 'help', group: 0, order: 0 },
    open: 'manual',
  },
  {
    id: uiCommandIds.gallery,
    title: 'cmd.gallery',
    keys: [],
    menu: { menu: 'help', group: 0, order: 1 },
    open: 'gallery',
  },
  {
    // For a user whose AI tried to operate the screen (UX LG7).
    id: uiCommandIds.askAi,
    title: 'cmd.askAi',
    keys: [],
    menu: { menu: 'help', group: 0, order: 2 },
    open: 'manualAi',
  },
  {
    id: uiCommandIds.shortcuts,
    title: 'cmd.shortcuts',
    keys: ['?'],
    menu: { menu: 'help', group: 0, order: 3 },
    open: 'shortcuts',
  },
  {
    id: uiCommandIds.whatsNew,
    title: 'cmd.whatsNew',
    keys: [],
    menu: { menu: 'help', group: 1, order: 0 },
    open: 'whatsNew',
  },
  {
    // Only when the shell gives privacyUrl (the web).
    id: uiCommandIds.privacy,
    title: 'cmd.privacy',
    keys: [],
    menu: { menu: 'help', group: 1, order: 1 },
    open: 'privacy',
  },
  {
    id: uiCommandIds.about,
    title: 'cmd.about',
    keys: [],
    menu: { menu: 'help', group: 1, order: 2 },
    open: 'about',
  },
];

/** Puts the engine's element into the canvas slot, and takes it out again on unmount. */
function useMountedCanvas(canvas: HTMLElement) {
  const slotRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const slot = slotRef.current;
    if (!slot) return;
    slot.appendChild(canvas);
    return () => {
      if (canvas.parentNode === slot) slot.removeChild(canvas);
    };
  }, [canvas]);
  return slotRef;
}

/** The shell's open · save request, or `null` while there is none. */
function usePlacesRequest(places: PlacesHost | undefined): PlacesRequest | null {
  const [request, setRequest] = useState<PlacesRequest | null>(() => places?.request() ?? null);
  useEffect(() => {
    if (places === undefined) return;
    setRequest(places.request());
    return places.onRequest(() => {
      setRequest(places.request());
    });
  }, [places]);
  return request;
}

/**
 * The whole editor screen: menu bar, toolbar, the engine's canvas, status bar, and the popups.
 * Shells render this once per document view.
 */
export function EditorApp({
  handle,
  canvas,
  locale,
  appearance,
  settings,
  formatMessage,
  manualUrl = 'manual/',
  galleryUrl = 'gallery/',
  privacyUrl,
  hasWhatsNew = true,
  examples,
  viewMode,
  places,
}: EditorAppProps): ReactElement {
  const [overlay, setOverlay] = useState<OwnOverlay | null>(
    examples?.isFirstVisit === true ? 'examples' : null,
  );
  const [examplesMode, setExamplesMode] = useState<ExamplesMode>(
    examples?.isFirstVisit === true ? 'welcome' : 'menu',
  );
  const [recent, setRecent] = useState<ReadonlyArray<string>>([]);
  const [contextMenu, setContextMenu] = useState<
    (ContextMenuRequest & { readonly key: number }) | null
  >(null);
  const slotRef = useMountedCanvas(canvas);
  const { dialog, picker } = useChromeState(handle);
  const placesRequest = usePlacesRequest(places);
  // When the open · save modal closes, the keys go back to the diagram, as after other popups. A
  // modal that shows in its place (a question, or the one it hid) has taken them already.
  const hadPlaces = useRef(false);
  useEffect(() => {
    if (placesRequest !== null) {
      hadPlaces.current = true;
    } else if (hadPlaces.current) {
      hadPlaces.current = false;
      if (handle.interaction().kind !== 'modal') handle.focus();
    }
  }, [placesRequest, handle]);

  useEffect(
    () =>
      handle.onContextMenu((request) => {
        setContextMenu((previous) => ({ ...request, key: (previous?.key ?? 0) + 1 }));
      }),
    [handle],
  );
  const closeContextMenu = useCallback(() => {
    setContextMenu(null);
    handle.focus();
  }, [handle]);

  const openOwn = useCallback((next: OwnOverlay) => {
    setOverlay(next);
  }, []);

  const closeOwn = useCallback(() => {
    setOverlay(null);
    // Give the keys back to the diagram, so `j` `k` work again.
    handle.focus();
  }, [handle]);

  /** Closes the examples modal; a closed welcome is not shown again (UX EX2). */
  const closeExamples = useCallback(() => {
    if (examplesMode === 'welcome') {
      examples?.onWelcomed();
      setExamplesMode('menu');
    }
    closeOwn();
  }, [closeOwn, examples, examplesMode]);

  // Help › Examples… (also the toolbar's "예제") and one command per example (palette), R-EDIT-25.
  useEffect(() => {
    if (examples === undefined) return;
    const specs: CommandSpec[] = [
      {
        id: uiCommandIds.examples,
        title: () => uiMessage(locale, 'cmd.examples'),
        keys: [],
        menu: { menu: 'help', group: 0, order: 4 },
        edits: false,
        when: () => true,
        run: () => {
          setExamplesMode('menu');
          setOverlay('examples');
        },
      },
      ...exampleList.map((example): CommandSpec => ({
        id: `${exampleCommandPrefix}${example.id}`,
        title: () => example.name[locale],
        keys: [],
        edits: false,
        when: () => true,
        run: () => {
          examples.open(example.id);
        },
      })),
    ];
    const unregister = specs.map((spec) => handle.commands.register(spec));
    return () => {
      for (const remove of unregister) remove();
    };
  }, [handle, locale, examples]);

  // The UI's own commands join the registry so that menus, palette and keys see them (ADR-0033).
  useEffect(() => {
    const commands = uiCommands.filter(
      (command) =>
        (command.open !== 'privacy' || privacyUrl !== undefined) &&
        (command.open !== 'whatsNew' || hasWhatsNew),
    );
    const unregister = commands.map((command) => {
      const spec: CommandSpec = {
        id: command.id,
        // Finished text in the screen language: formatMessage shows it as it is.
        title: () => uiMessage(locale, command.title),
        keys: command.keys,
        menu: command.menu,
        edits: false,
        when: () => true,
        run: () => {
          if (command.open === 'manual') window.open(manualUrl, '_blank', 'noopener');
          else if (command.open === 'gallery') window.open(galleryUrl, '_blank', 'noopener');
          else if (command.open === 'privacy') window.open(privacyUrl, '_blank', 'noopener');
          else if (command.open === 'manualAi') {
            window.open(`${manualUrl}#ai`, '_blank', 'noopener');
          } else openOwn(command.open);
        },
      };
      return handle.commands.register(spec);
    });
    return () => {
      for (const remove of unregister) remove();
    };
  }, [handle, locale, manualUrl, galleryUrl, privacyUrl, hasWhatsNew, openOwn]);

  const chrome = useMemo<Chrome>(
    () => ({
      handle,
      locale,
      format: formatMessage ?? defaultFormatter(locale),
      text: textOf(locale),
      run: (id) => {
        setRecent((previous) =>
          [id, ...previous.filter((other) => other !== id)].slice(0, recentLimit),
        );
        // The keys go back to the diagram, so `j` `k` work after a click on the toolbar or a
        // menu. A popup or the inline editor the command opens takes the focus after this.
        handle.focus();
        handle.commands.run(id);
      },
    }),
    [handle, locale, formatMessage],
  );

  // A question or the open · save window hides them until it is answered.
  const shownOwn = dialog === null && placesRequest === null ? overlay : null;

  /** The code of a modal could not be fetched (offline): it closes, and the user is told. */
  const tellNotFetched = (): void => {
    handle.notify('warning.windowNotLoaded', 'warning');
  };
  const isInfoShown = shownOwn !== null && shownOwn !== 'palette' && shownOwn !== 'examples';
  const info = useFetched(infoModals, isInfoShown, () => {
    closeOwn();
    tellNotFetched();
  });
  const isPlacesShown = places !== undefined && placesRequest !== null;
  const placesCode = useFetched(placesModal, isPlacesShown, () => {
    places?.answer(null);
    tellNotFetched();
  });
  const isContextMenuShown = contextMenu !== null && viewMode === undefined;
  const menuCode = useFetched(contextMenuCode, isContextMenuShown, () => {
    closeContextMenu();
    tellNotFetched();
  });
  // Neither a right click nor saving must wait for the network: the context menu and the open · save
  // modal are fetched as soon as the document can be edited. A failure is told when one is asked for.
  const canSaveToPlaces = places !== undefined && viewMode === undefined;
  useEffect(() => {
    if (canSaveToPlaces) placesModal.load().catch(() => undefined);
  }, [canSaveToPlaces]);
  const canEdit = viewMode === undefined;
  useEffect(() => {
    if (canEdit) contextMenuCode.load().catch(() => undefined);
  }, [canEdit]);

  function ownContent(): ReactElement | null {
    switch (shownOwn) {
      case null:
        return null;
      case 'palette':
        return <CommandPalette recent={recent} onClose={closeOwn} />;
      case 'shortcuts':
        return info && <info.ShortcutsModal onClose={closeOwn} />;
      case 'preferences':
        return info && <info.PreferencesModal settings={settings} onClose={closeOwn} />;
      case 'documentSettings':
        return info && <info.DocumentSettingsModal onClose={closeOwn} />;
      case 'about':
        return info && <info.AboutModal onClose={closeOwn} />;
      case 'whatsNew':
        return info && <info.WhatsNewModal onClose={closeOwn} />;
      case 'examples':
        return (
          <ExamplesModal
            mode={examplesMode}
            examples={exampleList}
            thumbnailUrl={examples?.thumbnailUrl}
            intro={examplesMode === 'welcome' ? examples?.welcomeIntro?.(locale) : undefined}
            opensNewFile={examples?.opensNewFile === true}
            onClose={closeExamples}
            onExample={(id) => {
              closeExamples();
              examples?.open(id);
            }}
            onBlank={() => {
              closeExamples();
              handle.commands.run('file.new');
            }}
            onOpenFile={() => {
              closeExamples();
              handle.commands.run('file.open');
            }}
          />
        );
    }
  }

  useOverlay(handle, shownOwn, shownOwn === 'examples' ? closeExamples : closeOwn);
  useOverlay(handle, places && placesRequest ? 'places' : null, () => places?.answer(null));
  useOverlay(handle, contextMenu && !viewMode ? 'contextMenu' : null, closeContextMenu);

  return (
    <ChromeContext.Provider value={chrome}>
      <div
        className="ans-app"
        data-scheme={appearance.scheme}
        data-mode={viewMode ? 'view' : 'edit'}
        lang={locale}
        style={{ ['--ans-ui-font' as string]: appearance.uiFont }}
      >
        <style>{chromeCss}</style>
        {viewMode ? (
          <ViewBar onEdit={viewMode.onEdit} />
        ) : (
          <>
            <MenuBar />
            <Toolbar />
          </>
        )}
        <div className="ans-canvas-area">
          <div className="ans-canvas-slot" ref={slotRef} />
          <Toasts
            isUnderModal={dialog !== null || placesRequest !== null || shownOwn !== null}
            isViewMode={viewMode !== undefined}
          />
        </div>
        <KeyHint />
        {viewMode ? null : <StatusBar />}
        {contextMenu && menuCode && (
          <menuCode.ContextMenu
            key={contextMenu.key}
            request={contextMenu}
            onClose={closeContextMenu}
          />
        )}
        {picker && <PickerMenu key={picker.id} picker={picker} />}
        {places && placesRequest && (
          <div
            className="ans-backdrop"
            data-kind="places"
            onPointerDown={(event) => {
              if (event.target === event.currentTarget && !dialog) places.answer(null);
            }}
          >
            {placesCode && (
              <placesCode.PlacesModal
                key={placesRequest.id}
                host={places}
                request={placesRequest}
              />
            )}
          </div>
        )}
        {dialog && (
          <div className="ans-backdrop" data-kind="dialog">
            <DialogModal key={dialog.id} dialog={dialog} />
          </div>
        )}
        {shownOwn && (
          <div
            className="ans-backdrop"
            data-kind={overlay}
            onPointerDown={(event) => {
              if (event.target === event.currentTarget) closeOwn();
            }}
          >
            {ownContent()}
          </div>
        )}
      </div>
    </ChromeContext.Provider>
  );
}
