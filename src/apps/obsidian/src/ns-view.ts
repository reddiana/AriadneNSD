// The NS diagram tab (04-obsidian-plugin 1 · 4): an Obsidian `FileView` that holds one editor for
// one `.ns.svg` file of the vault, saves it as the user edits (2 s after the last edit, and when
// the tab closes) and follows changes made outside the tab.
import type { Content, Doc, Locale } from '@ariadne-nsd/core';
import type {
  Appearance,
  EditorHandle,
  ExamplesHost,
  SaveFonts,
  SettingsStore,
} from '@ariadne-nsd/editor';
import {
  createEditor,
  createHtmlElement,
  examples,
  installStyles,
  rememberedHeadStyle,
  settingIds,
} from '@ariadne-nsd/editor';
import type { TFile, WorkspaceLeaf } from 'obsidian';
import { FileView, Notice, Scope, normalizePath } from 'obsidian';
import { createElement } from 'react';
import { flushSync } from 'react-dom';
import type { Root } from 'react-dom/client';
import { createRoot } from 'react-dom/client';

import type { Autosave } from './autosave';
import { createAutosave, windowClock } from './autosave';
import { shellText } from './messages';
import { withNsSuffix } from './paths';
import { pluginVersion } from './plugin-version';
import { keepInTopLayer } from './top-layer';
import type { VaultDocumentStore } from './vault-document-store';
import { createVaultDocumentStore } from './vault-document-store';
import { ViewApp } from './view-app';

/** The view type of the NS diagram tab. */
export const nsViewType = 'ariadne-nsd-view';

/** What the plugin gives every tab. */
export type ViewServices = {
  readonly settings: SettingsStore;
  readonly locale: () => Locale;
  readonly onLocale: (listener: (locale: Locale) => void) => () => void;
  readonly appearance: () => Appearance;
  readonly onAppearance: (listener: (appearance: Appearance) => void) => () => void;
  readonly fonts: SaveFonts;
  readonly log: (text: string, detail?: unknown) => void;
  /** An editor started: the plugin puts its commands in Obsidian's command palette (ADR-0033). */
  readonly editorStarted: (handle: EditorHandle) => void;
  /** A file's tab let it go (closed, or showed another file), after its last save. */
  readonly fileClosed: (file: TFile) => Promise<void>;
  /** Opens an example in a tab of its own, as a new file named after it, next to `beside`. */
  readonly openExample: (doc: Doc, name: string, beside: TFile) => Promise<void>;
  /** The example a new empty file starts with (`openExample`), once; `null` for other files. */
  readonly takeExample: (file: TFile) => Doc | null;
};

/** One open diagram: the editor and what was made for it. */
type Session = {
  readonly file: TFile;
  readonly handle: EditorHandle;
  /** The element that holds the diagram and its text field. */
  readonly canvas: HTMLElement;
  readonly store: VaultDocumentStore;
  readonly root: Root;
  readonly autosave: Autosave;
  readonly stop: () => void;
  /**
   * The content of the example this tab opened last, or `null`. While the editor still shows this
   * very content, nothing was drawn and another example may take its place without asking.
   */
  example: Content | null;
  /**
   * The example that fills the file but is not written yet, or `null`. The editor calls it clean
   * (nothing was edited), so without this it would never be saved and the file would stay as it was.
   */
  unwrittenExample: Content | null;
};

/** Whether the tab shows something of the user's: not an empty file, nor an example as it came. */
function hasDrawing({ handle, store, example }: Session): boolean {
  if (handle.state().doc.content === example) {
    return false;
  }
  return store.lastText() !== '' || handle.status().dirty;
}

export class NsDiagramView extends FileView {
  private session: Session | null = null;

  constructor(
    leaf: WorkspaceLeaf,
    private readonly services: ViewServices,
  ) {
    super(leaf);
    this.scope = new Scope(this.app.scope);
    this.scope.register(['Mod'], 'S', () => this.saveKey());
  }

  /**
   * Ctrl+S while this tab is the active one. Obsidian's own command "Save current file" takes the
   * key before the page gets it, and does nothing for this kind of tab (BUG-58). `true` lets the
   * key go on to the page, `false` ends it here, and nothing leaves it to Obsidian.
   */
  private saveKey(): boolean | undefined {
    const session = this.session;
    if (session === null || session.handle.interaction().kind === 'modal') {
      return undefined;
    }
    const { canvas, handle } = session;
    if (canvas.contains(canvas.ownerDocument.activeElement)) {
      // The editor has the key too, and first takes over the text being typed.
      return true;
    }
    handle.commands.run('file.save');
    return false;
  }

  override getViewType(): string {
    return nsViewType;
  }

  override getDisplayText(): string {
    return this.file?.name ?? 'AriadneNSD';
  }

  override getIcon(): string {
    return 'layout-list';
  }

  override canAcceptExtension(extension: string): boolean {
    return extension === 'svg';
  }

  /** The editor of this tab, while a file is open. */
  get handle(): EditorHandle | null {
    return this.session?.handle ?? null;
  }

  override async onLoadFile(file: TFile): Promise<void> {
    const { services } = this;
    let handle: EditorHandle | null = null;
    const store = createVaultDocumentStore({
      // Always this editor's own file, never `this.file`: a save that ends late would find the
      // tab's next file there (BUG-27). A rename changes this same object, so it stays right.
      name: () => file.name,
      read: () => this.app.vault.read(file),
      write: (text) => this.app.vault.modify(file, text),
      writeAs: async (text, suggestedName) => {
        if (handle === null) {
          return null;
        }
        return this.saveAs(handle, text, suggestedName);
      },
    });
    const text = await store.read();
    const example = services.takeExample(file);
    const doc = this.contentEl.ownerDocument;
    const canvas = createHtmlElement(doc, 'div');
    canvas.className = 'ariadne-nsd-canvas';
    handle = createEditor({
      host: canvas,
      shellVersion: pluginVersion,
      settings: services.settings,
      appearance: services.appearance(),
      // An empty file is a new diagram (R-OBS-01, R-OBS-08).
      doc:
        text === '' && example !== null
          ? { store, text: null, doc: example }
          : { store, text: text === '' ? null : text },
      fonts: services.fonts,
      locale: services.locale(),
      log: services.log,
    });
    const autosave = createAutosave(() => this.saveNow(session), windowClock);
    const stopStatus = handle.onStatus((status) => {
      if (status.dirty && services.settings.get(settingIds.autoSave) !== false) {
        autosave.poke();
      }
    });
    const topLayer = keepInTopLayer(this.contentEl);
    // A tab moved to a window of its own is in another document, without the editor's CSS.
    const stopMigrated = this.contentEl.onWindowMigrated((win) => {
      installStyles(win.document, null);
      topLayer.raise();
    });
    const rootEl = createHtmlElement(doc, 'div');
    rootEl.className = 'ariadne-nsd-root';
    this.contentEl.replaceChildren(rootEl);
    this.contentEl.classList.add('ariadne-nsd-view');
    const root = createRoot(rootEl);
    const app = createElement(ViewApp, {
      handle,
      canvas,
      settings: services.settings,
      locale: services.locale(),
      onLocale: services.onLocale,
      appearance: services.appearance(),
      onAppearance: services.onAppearance,
      examples: this.examplesHost(),
    });
    // At once, not a tick later: Obsidian gives the tab the focus as soon as the file is loaded
    // (`setEphemeralState`), and a canvas that is not on the page yet cannot take it (BUG-43).
    flushSync(() => {
      root.render(app);
    });
    const stop = (): void => {
      stopStatus();
      stopMigrated();
      topLayer.stop();
    };
    const opened = text === '' && example !== null ? handle.state().doc.content : null;
    const session: Session = {
      file,
      handle,
      canvas,
      store,
      root,
      autosave,
      stop,
      example: opened,
      unwrittenExample: opened,
    };
    this.session = session;
    services.editorStarted(handle);
    if (session.unwrittenExample !== null) {
      void this.writeExample(session);
    }
  }

  /**
   * Obsidian gives this tab the keyboard focus: it was opened, or chosen again. It has taken the
   * focus from where it was, so the diagram must take it (BUG-43). A tab opened behind another, or
   * brought back when Obsidian starts, is not given it. A modal of the editor keeps its own focus.
   */
  override setEphemeralState(state: unknown): void {
    super.setEphemeralState(state);
    const handle = this.handle;
    const isFocused = (state as { readonly focus?: unknown } | null | undefined)?.focus === true;
    if (isFocused && handle !== null && handle.interaction().kind !== 'modal') {
      handle.focus();
    }
  }

  /** The examples modal and commands (R-EDIT-25). No welcome: a tab opens to show its file. */
  private examplesHost(): ExamplesHost {
    return {
      open: (id) => {
        void this.openExample(id);
      },
      isFirstVisit: false,
      onWelcomed: () => undefined,
      opensNewFile: true,
    };
  }

  /**
   * Opens an example (04-obsidian-plugin 2.1). A tab is one file of the vault and saves itself, so
   * a drawing is never replaced without asking: the user picks between replacing it and a new file
   * in its own tab (UX OB7). A file with nothing of the user's in it, empty or showing an example
   * as it came, takes the example at once.
   */
  async openExample(id: string): Promise<void> {
    const session = this.session;
    const example = examples.find((item) => item.id === id);
    if (session === null || example === undefined) {
      return;
    }
    const { services } = this;
    const locale = services.locale();
    const name = example.name[locale];
    const place = hasDrawing(session) ? await this.askExamplePlace(session, name) : 'here';
    if (place === 'cancel' || this.session !== session) {
      return;
    }
    const doc = example.build({ headStyle: rememberedHeadStyle(services.settings), locale });
    if (place === 'newFile') {
      await services.openExample(doc, name, session.file);
      return;
    }
    if (!session.handle.open({ store: session.store, text: null, doc })) {
      return;
    }
    const { content } = session.handle.state().doc;
    session.example = content;
    session.unwrittenExample = content;
    await this.writeExample(session);
  }

  /** Where an example goes when this file has a drawing. A view-only file is never written. */
  private async askExamplePlace(
    { handle, file }: Session,
    example: string,
  ): Promise<'here' | 'newFile' | 'cancel'> {
    if (handle.status().readOnly) {
      return 'newFile';
    }
    const locale = this.services.locale();
    const answer = await handle.choose(
      shellText(locale, 'examplePlace', { name: file.name, example }),
      {
        confirm: shellText(locale, 'exampleReplace'),
        other: shellText(locale, 'exampleNewFile'),
      },
    );
    switch (answer) {
      case 'confirm':
        return 'here';
      case 'other':
        return 'newFile';
      case 'second':
      case 'cancel':
        return 'cancel';
    }
  }

  /** Writes the example now, in line with the auto saves, which closing the tab waits for. */
  private async writeExample(session: Session): Promise<void> {
    session.autosave.poke();
    await session.autosave.flush();
  }

  override async onUnloadFile(file: TFile): Promise<void> {
    const session = this.session;
    if (session === null) {
      return;
    }
    this.session = null;
    session.stop();
    await session.autosave.flush();
    // With auto save off, closing the tab still saves (04-obsidian-plugin 4).
    await this.saveNow(session, true);
    session.root.unmount();
    session.handle.dispose();
    this.contentEl.replaceChildren();
    await this.services.fileClosed(file);
  }

  /**
   * The file changed in the vault (04-obsidian-plugin 4). Our own writes are ignored. A change
   * from elsewhere (git pull, another tool) is shown at once when nothing here is unsaved;
   * otherwise the user is told that saving here will replace it.
   */
  async fileModified(file: TFile): Promise<void> {
    const session = this.session;
    if (session?.file !== file) {
      return;
    }
    const text = await session.store.readSettled();
    if (this.session !== session || text === session.store.lastText()) {
      return;
    }
    if (session.handle.status().dirty) {
      const said = shellText(this.services.locale(), 'changedOutside', { name: file.name });
      session.handle.notify(said, 'warning', 'changedOutside');
      this.tellIfUnseen(session, said);
      return;
    }
    if (session.handle.open({ store: session.store, text: text === '' ? null : text })) {
      session.store.shows(text);
    }
  }

  /** `isLast`: the tab lets go of the file after this try. */
  private async saveNow(session: Session, isLast = false): Promise<void> {
    const { handle, unwrittenExample } = session;
    const status = handle.status();
    if ((!status.dirty && unwrittenExample === null) || status.readOnly) {
      return;
    }
    const result = await handle.save();
    // Another example may have taken its place during the save: that one still waits.
    if (result.ok && session.unwrittenExample === unwrittenExample) {
      session.unwrittenExample = null;
    }
    if (!result.ok && result.reason !== 'cancelled') {
      this.services.log('Saving failed', result);
      // The editor has told it in its own tab (UX NT2). A closing tab tries once more: only the
      // last try tells.
      if (this.session === session || isLast) {
        this.tellIfUnseen(
          session,
          shellText(this.services.locale(), 'saveFailed', { name: status.name }),
        );
      }
    }
  }

  /** Obsidian's own notice, when the toast in the tab cannot be seen: closed, or behind another. */
  private tellIfUnseen(session: Session, said: string): void {
    if (this.session !== session || this.contentEl.getClientRects().length === 0) {
      new Notice(`AriadneNSD: ${said}`);
    }
  }

  /**
   * File › Save As: a new file next to this one, then this tab shows it. A name that is taken is
   * asked again, with the reason above the field and the name still in it (BUG-44).
   */
  private async saveAs(
    handle: EditorHandle,
    text: string,
    suggestedName: string,
  ): Promise<string | null> {
    const locale = this.services.locale();
    const title = shellText(locale, 'saveAsTitle');
    const folder = this.file?.parent?.path ?? '';
    let question = shellText(locale, 'saveAsName');
    let typed = suggestedName;
    let path: string;
    for (;;) {
      const answer = await handle.prompt(question, typed, { title });
      if (answer === null || answer.trim() === '') {
        return null;
      }
      typed = withNsSuffix(answer.trim());
      path = normalizePath(folder === '' || folder === '/' ? typed : `${folder}/${typed}`);
      // Asked of the disk, not of the vault's list: on Windows and macOS `A` is taken by `a`.
      if (!(await this.app.vault.adapter.exists(path))) {
        break;
      }
      const taken = shellText(locale, 'nameTaken', { name: typed });
      question = `${taken}\n${shellText(locale, 'saveAsName')}`;
    }
    const created = await this.app.vault.create(path, text);
    // After the editor has taken the result: the tab moves to the new file.
    window.setTimeout(() => {
      void this.leaf.openFile(created);
    }, 0);
    return created.name;
  }
}
