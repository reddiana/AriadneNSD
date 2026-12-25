// The NS diagram tab (04-obsidian-plugin 1 · 4): an Obsidian `FileView` that holds one editor for
// one `.ns.svg` file of the vault, saves it as the user edits (2 s after the last edit, and when
// the tab closes) and follows changes made outside the tab.
import type { Locale } from '@ariadne-nsd/core';
import type { Appearance, EditorHandle, SaveFonts, SettingsStore } from '@ariadne-nsd/editor';
import { createEditor, installStyles, settingIds } from '@ariadne-nsd/editor';
import type { TFile, WorkspaceLeaf } from 'obsidian';
import { FileView, Notice, normalizePath } from 'obsidian';
import { createElement } from 'react';
import type { Root } from 'react-dom/client';
import { createRoot } from 'react-dom/client';

import type { Autosave } from './autosave';
import { createAutosave, windowClock } from './autosave';
import { shellText } from './messages';
import { withNsSuffix } from './paths';
import { pluginVersion } from './plugin-version';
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
};

/** One open diagram: the editor and what was made for it. */
type Session = {
  readonly file: TFile;
  readonly handle: EditorHandle;
  readonly store: VaultDocumentStore;
  readonly root: Root;
  readonly autosave: Autosave;
  readonly stop: () => void;
};

export class NsDiagramView extends FileView {
  private session: Session | null = null;

  constructor(
    leaf: WorkspaceLeaf,
    private readonly services: ViewServices,
  ) {
    super(leaf);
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
      name: () => this.file?.name ?? file.name,
      read: () => this.app.vault.read(file),
      write: (text) => this.app.vault.modify(this.file ?? file, text),
      writeAs: async (text, suggestedName) => {
        if (handle === null) {
          return null;
        }
        return this.saveAs(handle, text, suggestedName);
      },
    });
    const text = await store.read();
    const doc = this.contentEl.ownerDocument;
    const canvas = doc.createElement('div');
    canvas.className = 'ariadne-nsd-canvas';
    handle = createEditor({
      host: canvas,
      shellVersion: pluginVersion,
      settings: services.settings,
      appearance: services.appearance(),
      // An empty file is a new diagram (R-OBS-01, R-OBS-08).
      doc: { store, text: text === '' ? null : text },
      fonts: services.fonts,
      locale: services.locale(),
      log: services.log,
    });
    const started = handle;
    const autosave = createAutosave(() => this.saveNow(started), windowClock);
    const stopStatus = handle.onStatus((status) => {
      if (status.dirty && services.settings.get(settingIds.autoSave) !== false) {
        autosave.poke();
      }
    });
    // A tab moved to a window of its own is in another document, without the editor's CSS.
    const stopMigrated = this.contentEl.onWindowMigrated((win) => {
      installStyles(win.document, null);
    });
    const rootEl = doc.createElement('div');
    rootEl.className = 'ariadne-nsd-root';
    this.contentEl.replaceChildren(rootEl);
    this.contentEl.classList.add('ariadne-nsd-view');
    const root = createRoot(rootEl);
    root.render(
      createElement(ViewApp, {
        handle,
        canvas,
        settings: services.settings,
        locale: services.locale(),
        onLocale: services.onLocale,
        appearance: services.appearance(),
        onAppearance: services.onAppearance,
      }),
    );
    const stop = (): void => {
      stopStatus();
      stopMigrated();
    };
    this.session = { file, handle, store, root, autosave, stop };
    services.editorStarted(handle);
    handle.focus();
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
    await this.saveNow(session.handle);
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
    const text = await this.app.vault.read(file);
    if (this.session !== session || text === session.store.lastText()) {
      return;
    }
    if (session.handle.status().dirty) {
      new Notice(shellText(this.services.locale(), 'changedOutside', { name: file.name }));
      return;
    }
    session.handle.open({ store: session.store, text: text === '' ? null : text });
  }

  private async saveNow(handle: EditorHandle): Promise<void> {
    const status = handle.status();
    if (!status.dirty || status.readOnly) {
      return;
    }
    const result = await handle.save();
    if (!result.ok && result.reason !== 'cancelled') {
      this.services.log('Saving failed', result);
      new Notice(shellText(this.services.locale(), 'saveFailed', { name: status.name }));
    }
  }

  /** File › Save As: a new file next to this one, then this tab shows it. */
  private async saveAs(
    handle: EditorHandle,
    text: string,
    suggestedName: string,
  ): Promise<string | null> {
    const locale = this.services.locale();
    const answer = await handle.prompt(shellText(locale, 'saveAsName'), suggestedName, {
      title: shellText(locale, 'saveAsTitle'),
    });
    if (answer === null || answer.trim() === '') {
      return null;
    }
    const name = withNsSuffix(answer.trim());
    const folder = this.file?.parent?.path ?? '';
    const path = normalizePath(folder === '' || folder === '/' ? name : `${folder}/${name}`);
    if (this.app.vault.getAbstractFileByPath(path) !== null) {
      throw new Error(shellText(locale, 'nameTaken', { name }));
    }
    const created = await this.app.vault.create(path, text);
    // After the editor has taken the result: the tab moves to the new file.
    window.setTimeout(() => {
      void this.leaf.openFile(created);
    }, 0);
    return created.name;
  }
}
