// The web app's entry: builds the shell and the editor and puts them on the page (06-web).

import { loadLocale } from '@ariadne-nsd/core';
import type { ExamplesHost } from '@ariadne-nsd/editor';
import {
  createEditor,
  createHtmlElement,
  exampleList,
  loadExamples,
  rememberedHeadStyle,
} from '@ariadne-nsd/editor';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { App } from './app';
import { hasFileSystemAccess } from './files/file-system-access';
import { createExampleOpener } from './examples/open-example';
import { thumbnailUrl } from './examples/thumbnail-urls';
import { frontIntro } from './front-intro';
import { browserCopyText } from './files/share-command';
import { browserDeflate, isShareLink } from './files/share-link';
import { createSaveFonts } from './fonts/save-font';
import { isPerfMode } from './perf/is-perf-mode';
import { createPrinter } from './print/print-view';
import { loadBlockFont } from './fonts/screen-font';
import { localeSettingKey, watchAppearance } from './shell/appearance';
import { startLocale } from './shell/address-locale';
import { createListeners } from './shell/listeners';
import { shellMessage } from './shell/messages';
import { watchFileDrops, watchPageExit } from './shell/page-events';
import { browserClock } from './shell/timers';
import { createWebShell } from './shell/web-shell';
import { webVersion } from './web-version';
import { openBrowserDb } from './storage/browser-db';
import { browserLocalStorage, createSettingsStore } from './storage/settings-store';
import './web.css';

/** Log lines for the problem report (R-REP-01, after the MVP). Kept in memory for now. */
const logLines: string[] = [];
function log(detail: string): void {
  logLines.push(`${new Date().toISOString()} ${detail}`);
  if (logLines.length > 200) {
    logLines.shift();
  }
}

function describe(value: unknown): string {
  if (value instanceof Error) {
    return value.stack ?? value.message;
  }
  try {
    return JSON.stringify(value);
  } catch {
    // Not serializable (a cycle): the type name is all there is to say.
    return Object.prototype.toString.call(value);
  }
}

/** Where the start has got to, for the boot screen in index.html (it shows it on a failure). */
function bootStep(step: string): void {
  document.documentElement.dataset.bootStep = step;
}

bootStep('settings');
const root = document.getElementById('root');
if (root === null) {
  throw new Error('Missing #root element in index.html');
}

// The check mode of AT-05 (`?perf`, 06-web 9) is a page of its own, fetched only when asked for.
// It takes the place of the app: the rest of this module never runs, so there is no web shell
// (local backup, auto save, recent files) and nothing is written.
if (isPerfMode(window.location.search)) {
  bootStep('perf');
  const { startPerfMode } = await import('./perf/perf-page');
  await startPerfMode(root);
  await new Promise<never>(() => undefined);
}

const settings = createSettingsStore(browserLocalStorage(), log, window);
let locale = startLocale(
  settings.get(localeSettingKey),
  window.location.pathname,
  navigator.language,
);
document.documentElement.lang = locale;
bootStep('database');
// The screen strings of a language other than English are fetched now, with the database, so the
// first screen shows them (core `lazyCatalog`). Offline, the screen is English until a later try.
const [db] = await Promise.all([
  openBrowserDb(log),
  loadLocale(locale).catch((error: unknown) => {
    log(`Fetching the screen language failed: ${describe(error)}`);
  }),
]);
bootStep('editor');

// The wasm and the TTF for saving (2 MB, about 1 MB compressed) are fetched at the first edit, not
// at start, and before the first save: a save dialog must open soon after the click that asks.
const saveFonts = createSaveFonts();
// File › Print… and the browser's own Print (R-EXP-03). It reads the editor made below, and
// only when printing, after the start.
const printer = createPrinter(window, () => editor.rendering(), navigator.language, log);

const shell = createWebShell({
  db,
  settings,
  locale,
  canWriteInPlace: hasFileSystemAccess(),
  channel: 'BroadcastChannel' in window ? new BroadcastChannel('ariadne-nsd-documents') : null,
  tabId: crypto.randomUUID(),
  wait: (milliseconds) => new Promise((resolve) => window.setTimeout(resolve, milliseconds)),
  clock: browserClock,
  newKey: () => crypto.randomUUID(),
  now: () => Date.now(),
  setTitle: (title) => {
    document.title = title;
  },
  // Read before the first setTitle: the title of /, /de/ or /ko/ (site-languages.ts).
  pageTitle: document.title,
  log,
  share: {
    page: window.location,
    deflate: browserDeflate(),
    copyText: browserCopyText(navigator.clipboard),
  },
  ...('storage' in navigator && 'persist' in navigator.storage
    ? { persistStorage: () => navigator.storage.persist() }
    : {}),
  fontFile: async () => (await saveFonts()).ttf,
  languageTag: navigator.language,
  headStyle: () => rememberedHeadStyle(settings),
  print: printer.print,
});

/** The share link this page was opened with (R-WEB-05): the URL's `#…`, or none. */
function shareFragment(): string | undefined {
  const fragment = window.location.hash.slice(1);
  return isShareLink(fragment) ? fragment : undefined;
}
const sharedAtStart = shareFragment();

const appearanceChanged = createListeners<Parameters<typeof watchAppearance>[0]>();
const appearance = watchAppearance(appearanceChanged.emit);
const dragging = createListeners<(isDragging: boolean) => void>();

const blockFontLoading = loadBlockFont();
const canvas = createHtmlElement(document, 'div');
canvas.className = 'ans-web-canvas';
const editor = createEditor({
  host: canvas,
  shellVersion: webVersion,
  settings,
  appearance: appearance.current,
  doc: shell.initialDocument(),
  fonts: saveFonts,
  locale,
  // The model JSON or a share link another AI gave, pasted on the page (R-WEB-11, UX JP1).
  pastedDocument: shell.pastedDocument,
  log: (text, detail) => {
    log(detail === undefined ? text : `${text}: ${describe(detail)}`);
  },
});

// The examples (R-EDIT-25): open as a new document named after the example; the welcome shows
// once per browser (UX EX2).
const welcomedKey = 'examples.welcomed';
const openExample = createExampleOpener({
  load: loadExamples,
  // In the header shape the user chose last (UX HS1), drawn in the screen language (ADR-0041).
  settings: () => ({ headStyle: rememberedHeadStyle(settings), locale }),
  openDocument: shell.openDocument,
  // Said like a file that could not be read, as for the .nsd reader.
  onFailed: (id, error) => {
    log(`Loading the example ${id} failed: ${describe(error)}`);
    const name = exampleList.find((item) => item.id === id)?.name[locale] ?? id;
    editor.notify(shellMessage(locale, 'warning.readFailed', { name }), 'warning');
  },
});
const examplesHost: ExamplesHost = {
  open: (id) => {
    void openExample(id);
  },
  // A share link shows its diagram: the welcome waits for a visit without one.
  isFirstVisit: settings.get(welcomedKey) !== true && sharedAtStart === undefined,
  onWelcomed: () => {
    settings.set(welcomedKey, true);
  },
  thumbnailUrl,
  // The front page introduction at the top of the welcome, for people and search engines (UX SR2).
  // A search engine's visit is always a first one, so it always reads it.
  welcomeIntro: (screenLocale) => frontIntro[screenLocale],
};

bootStep('render');
const reactRoot = createRoot(root);
function render(): void {
  reactRoot.render(
    <StrictMode>
      <App
        handle={editor}
        canvas={canvas}
        locale={locale}
        settings={settings}
        appearance={appearance.current}
        onAppearance={appearanceChanged.add}
        onDragState={dragging.add}
        examples={examplesHost}
        view={{
          isViewing: sharedAtStart !== undefined,
          onViewMode: shell.onViewMode,
          onEdit: shell.startEditing,
        }}
        places={shell.places}
      />
    </StrictMode>,
  );
}
render();

// Preferences › screen language (R-NFR-04): the menus follow as soon as the language's strings
// are fetched (the editor waits for the same fetch), the old language until then.
settings.onChange((key) => {
  if (key !== localeSettingKey) {
    return;
  }
  const chosen = (): typeof locale =>
    startLocale(settings.get(localeSettingKey), window.location.pathname, navigator.language);
  const wanted = chosen();
  const show = (): void => {
    if (wanted !== chosen() || wanted === locale) {
      return;
    }
    locale = wanted;
    document.documentElement.lang = locale;
    shell.setLocale(locale);
    render();
  };
  loadLocale(wanted).then(show, (error: unknown) => {
    log(`Fetching the screen language failed: ${describe(error)}`);
    show();
  });
});

// Leaving view mode (Edit, or another document) takes the link out of the address bar, so a
// reload restores the local backup of the edits instead of the link (UX SH4).
shell.onViewMode((isViewing) => {
  if (!isViewing && shareFragment() !== undefined) {
    history.replaceState(history.state, '', window.location.pathname + window.location.search);
  }
});
// A share link pasted into the address bar of this tab changes only the fragment.
window.addEventListener('hashchange', () => {
  const fragment = shareFragment();
  if (fragment !== undefined) {
    void shell.openShareLink(fragment);
  }
});

bootStep('start');
await shell.start(editor, sharedAtStart);
// The keys go to the diagram from the start, so a keyboard-only user can begin (R-NFR-05).
// On the first visit the examples modal has them instead, so Esc closes it (UX EX2).
if (!examplesHost.isFirstVisit) {
  editor.focus();
}
watchFileDrops(shell, dragging.emit);
watchPageExit(shell);
bootStep('font');
await blockFontLoading;
bootStep('ready');
document.documentElement.dataset.ready = 'true';
let isPreloading = false;
editor.onStatus((status) => {
  if (status.dirty && !isPreloading) {
    isPreloading = true;
    saveFonts().catch((error: unknown) => {
      log(`Preloading the save font failed (tried again on save): ${String(error)}`);
    });
  }
});
