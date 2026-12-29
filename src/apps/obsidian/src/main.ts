// The Obsidian plugin AriadneNSD (04-obsidian-plugin): opens `.ns.svg` files of the vault in the
// NS diagram tab, inserts new diagrams into notes, and keeps the notes' pictures fresh.
import type { Doc, Locale } from '@ariadne-nsd/core';
import { loadLocale, screenLocale } from '@ariadne-nsd/core';
import type { Appearance, EditorHandle, SettingsStore } from '@ariadne-nsd/editor';
import { settingIds } from '@ariadne-nsd/editor';
import type { Editor, WorkspaceLeaf } from 'obsidian';
import {
  MarkdownView,
  Notice,
  Plugin,
  TFile,
  TFolder,
  WorkspaceLeaf as Leaf,
  getLanguage,
  normalizePath,
} from 'obsidian';

import { readAppearance } from './appearance';
import { createSaveFonts, registerScreenFont } from './fonts';
import { paletteCommands } from './host-lists';
import type { EmbedRoot } from './internals';
import { refreshEmbeds, svgViewTypes, wrapSetViewState } from './internals';
import { shellText } from './messages';
import { NsDiagramView, nsViewType } from './ns-view';
import type { InsertTarget } from './pending-inserts';
import { createPendingInserts } from './pending-inserts';
import { createPluginSettings, readPluginData } from './plugin-settings';
import {
  diagramFileName,
  embedText,
  exampleFileName,
  fileNameOf,
  freeDiagramPath,
  insertAt,
  isNsSvgPath,
} from './paths';
import { NsSettingTab } from './settings-tab';

/** Listeners of one kind of change. */
function listeners<T>(): {
  readonly add: (listener: (value: T) => void) => () => void;
  readonly emit: (value: T) => void;
} {
  const set = new Set<(value: T) => void>();
  return {
    add(listener) {
      set.add(listener);
      return () => {
        set.delete(listener);
      };
    },
    emit(value) {
      for (const listener of [...set]) {
        listener(value);
      }
    },
  };
}

// Obsidian loads the plugin class as the module's default export.
// eslint-disable-next-line no-restricted-syntax -- Obsidian's plugin contract (coding guide 3.2)
export default class AriadneNsdPlugin extends Plugin {
  private store!: SettingsStore;
  private readonly pending = createPendingInserts<TFile>();
  /** The examples that new empty files start with, until their tabs open (R-EDIT-25). */
  private readonly newExamples = new Map<TFile, Doc>();
  private readonly appearanceChanged = listeners<Appearance>();
  private readonly localeChanged = listeners<Locale>();
  private readonly logLines: string[] = [];
  private hasPaletteCommands = false;

  override async onload(): Promise<void> {
    this.store = createPluginSettings(readPluginData(await this.loadData()), (data) => {
      void this.saveData(data);
    });
    await loadLocale(this.locale()).catch((error: unknown) => {
      this.log('Loading the screen language failed', error);
    });
    this.store.onChange((key) => {
      if (key !== settingIds.locale) {
        return;
      }
      const locale = this.locale();
      void loadLocale(locale)
        .catch((error: unknown) => {
          this.log('Loading the screen language failed', error);
        })
        .then(() => {
          this.localeChanged.emit(locale);
        });
    });

    const fonts = createSaveFonts();
    this.register(registerScreenFont(activeDocument));
    this.registerView(
      nsViewType,
      (leaf) =>
        new NsDiagramView(leaf, {
          settings: this.store,
          locale: () => this.locale(),
          onLocale: this.localeChanged.add,
          appearance: () => readAppearance(activeDocument.body),
          onAppearance: this.appearanceChanged.add,
          fonts,
          log: (text, detail) => {
            this.log(text, detail);
          },
          editorStarted: (handle) => {
            this.addPaletteCommands(handle);
          },
          fileClosed: (file) => this.fileClosed(file),
          openExample: (doc, name, beside) => this.openExample(doc, name, beside),
          takeExample: (file) => {
            const doc = this.newExamples.get(file) ?? null;
            this.newExamples.delete(file);
            return doc;
          },
        }),
    );
    // `.ns.svg` opens in our tab, whichever view `.svg` would open with (Obsidian's picture view, or
    // another plugin's such as drawio-obsidian), also from draw.io's "Edit diagram" menu item; plain
    // `.svg` as before (R-OBS-05, R-OBS-06).
    this.register(
      wrapSetViewState(Leaf.prototype, nsViewType, isNsSvgPath, () => svgViewTypes(this.app)),
    );

    this.registerEvent(
      this.app.workspace.on('css-change', () => {
        this.appearanceChanged.emit(readAppearance(activeDocument.body));
      }),
    );
    this.registerEvent(
      this.app.vault.on('modify', (file) => {
        if (file instanceof TFile && isNsSvgPath(file.path)) {
          this.fileModified(file);
        }
      }),
    );
    this.registerEvent(
      this.app.workspace.on('file-menu', (menu, file) => {
        const text = (key: 'edit' | 'newDiagram'): string => shellText(this.locale(), key);
        if (file instanceof TFile && isNsSvgPath(file.path)) {
          // The picture in a note (`link-context-menu`) and the file explorer: the bottom of the
          // system section, just above the danger section with Delete (04-obsidian-plugin 1).
          menu.addItem((item) =>
            item
              .setTitle(text('edit'))
              .setIcon('pencil')
              .onClick(() => {
                void this.openDiagram(file);
              }),
          );
        } else if (file instanceof TFolder) {
          menu.addItem((item) =>
            item
              .setTitle(text('newDiagram'))
              .setIcon('layout-list')
              .onClick(() => {
                void this.newDiagram(file);
              }),
          );
        }
      }),
    );
    this.registerEvent(
      this.app.workspace.on('editor-menu', (menu, editor, info) => {
        const note = info.file;
        if (note === null) {
          return;
        }
        menu.addItem((item) =>
          item
            .setTitle(shellText(this.locale(), 'insertNew'))
            .setIcon('layout-list')
            .onClick(() => {
              void this.insertNewDiagram(editor, note);
            }),
        );
      }),
    );
    this.addCommand({
      id: 'insert-new-diagram',
      name: shellText(this.locale(), 'insertNew'),
      editorCallback: (editor, info) => {
        if (info.file !== null) {
          void this.insertNewDiagram(editor, info.file);
        }
      },
    });
    this.addCommand({
      id: 'new-diagram',
      name: shellText(this.locale(), 'newDiagram'),
      callback: () => {
        const parent = this.app.fileManager.getNewFileParent(
          this.app.workspace.getActiveFile()?.path ?? '',
        );
        void this.newDiagram(parent);
      },
    });
    this.addSettingTab(new NsSettingTab(this.app, this, this.store, () => this.locale()));
  }

  /** The screen language: the setting, or Obsidian's language (R-NFR-04). */
  private locale(): Locale {
    return screenLocale(this.store.get(settingIds.locale), getLanguage());
  }

  private log(text: string, detail?: unknown): void {
    const line = `${new Date().toISOString()} ${text}${detail === undefined ? '' : `: ${detail instanceof Error ? (detail.stack ?? detail.message) : JSON.stringify(detail)}`}`;
    this.logLines.push(line);
    if (this.logLines.length > 200) {
      this.logLines.shift();
    }
    // Obsidian's developer console is where a plugin's user can look (Ctrl+Shift+I).
    console.warn(`[AriadneNSD] ${line}`);
  }

  /** The editor's commands in Obsidian's command palette (ADR-0033), once, when a tab first opens. */
  private addPaletteCommands(handle: EditorHandle): void {
    if (this.hasPaletteCommands) {
      return;
    }
    this.hasPaletteCommands = true;
    const commands = paletteCommands(
      handle.commands.list(),
      handle.commands.context(),
      this.locale(),
    );
    for (const command of commands) {
      this.addCommand({
        id: command.id,
        name: command.name,
        checkCallback: (checking) => {
          const view = this.app.workspace.getActiveViewOfType(NsDiagramView);
          const active = view?.handle ?? null;
          if (active === null) {
            return false;
          }
          if (!checking) {
            active.commands.run(command.id);
          }
          return true;
        },
      });
    }
  }

  /** Every tab with its root element and the path of its file, for the embeds. */
  private embedRoots(): EmbedRoot[] {
    const roots: EmbedRoot[] = [];
    this.app.workspace.iterateAllLeaves((leaf) => {
      const view = leaf.view as { containerEl?: HTMLElement; file?: TFile | null };
      if (view.containerEl !== undefined) {
        roots.push({ root: view.containerEl, sourcePath: view.file?.path ?? '' });
      }
    });
    return roots;
  }

  /** An `.ns.svg` changed: its pictures in notes (R-OBS-04) and its open tab follow. */
  private fileModified(file: TFile): void {
    const count = refreshEmbeds(
      this.embedRoots(),
      file.path,
      this.app.vault.getResourcePath(file),
      (link, sourcePath) =>
        this.app.metadataCache.getFirstLinkpathDest(link, sourcePath)?.path ?? null,
    );
    if (count > 0) {
      this.log(`Refreshed ${String(count)} embedded picture(s) of ${file.path}`);
    }
    for (const leaf of this.app.workspace.getLeavesOfType(nsViewType)) {
      if (leaf.view instanceof NsDiagramView) {
        void leaf.view.fileModified(file);
      }
    }
  }

  /** Opens a diagram in its tab, or shows the tab it is already open in. */
  private async openDiagram(file: TFile): Promise<void> {
    const open = this.app.workspace
      .getLeavesOfType(nsViewType)
      .find((leaf) => leaf.view instanceof NsDiagramView && leaf.view.file === file);
    if (open !== undefined) {
      await this.app.workspace.revealLeaf(open);
      // Showing a tab does not choose it: the keys would stay with the note (BUG-43).
      this.app.workspace.setActiveLeaf(open, { focus: true });
      return;
    }
    const leaf: WorkspaceLeaf = this.app.workspace.getLeaf('tab');
    await leaf.setViewState({ type: nsViewType, state: { file: file.path }, active: true });
  }

  /** Makes an empty `.ns.svg` at `path`, with its folder if that is missing. */
  private async createEmptyFile(path: string): Promise<TFile> {
    const folder = path.includes('/') ? path.slice(0, path.lastIndexOf('/')) : '';
    if (folder !== '' && this.app.vault.getAbstractFileByPath(folder) === null) {
      await this.app.vault.createFolder(folder);
    }
    return this.app.vault.create(path, '');
  }

  /**
   * "Insert new NS diagram" (R-OBS-01, R-OBS-03): a new file in the attachment folder the user's
   * setting chooses, named after the note (04-obsidian-plugin 2), open in a new tab. The note
   * gets the embed when the tab closes.
   */
  private async insertNewDiagram(editor: Editor, note: TFile): Promise<void> {
    const cursor = editor.getCursor();
    let file: TFile;
    try {
      const path = await freeDiagramPath(
        (n) => diagramFileName(note.basename, n),
        async (name) => {
          const candidate = await this.app.fileManager.getAvailablePathForAttachment(
            name,
            note.path,
          );
          return fileNameOf(candidate) === name ? candidate : null;
        },
      );
      file = await this.createEmptyFile(path);
    } catch (error) {
      this.log('Creating a diagram failed', error);
      new Notice(shellText(this.locale(), 'createFailed'));
      return;
    }
    this.pending.add(file, { notePath: note.path, line: cursor.line, ch: cursor.ch });
    await this.openDiagram(file);
  }

  /** "New NS diagram" in a folder (R-OBS-08): made and opened, inserted nowhere. */
  private async newDiagram(folder: TFolder): Promise<void> {
    const file = await this.createIn(folder, (n) => diagramFileName(null, n));
    if (file !== null) {
      await this.openDiagram(file);
    }
  }

  /**
   * An example as a new file next to `beside`, in its own tab (R-EDIT-25). The file is made empty
   * like any new diagram; its tab takes the example and writes it.
   */
  private async openExample(doc: Doc, name: string, beside: TFile): Promise<void> {
    const folder = beside.parent ?? this.app.vault.getRoot();
    const file = await this.createIn(folder, (n) => exampleFileName(name, n));
    if (file !== null) {
      this.newExamples.set(file, doc);
      await this.openDiagram(file);
    }
  }

  /**
   * Makes an empty diagram in a folder under the first free name, inserted into no note; if it is
   * still empty when its tab closes, it goes to the trash. `null`: it could not be made.
   */
  private async createIn(folder: TFolder, nameOf: (n: number) => string): Promise<TFile | null> {
    try {
      const path = await freeDiagramPath(nameOf, (name) => {
        const candidate = normalizePath(folder.isRoot() ? name : `${folder.path}/${name}`);
        return Promise.resolve(
          this.app.vault.getAbstractFileByPath(candidate) === null ? candidate : null,
        );
      });
      const file = await this.createEmptyFile(path);
      this.pending.add(file, null);
      return file;
    } catch (error) {
      this.log('Creating a diagram failed', error);
      new Notice(shellText(this.locale(), 'createFailed'));
      return null;
    }
  }

  /**
   * A diagram's tab closed (04-obsidian-plugin 2). A new diagram left empty is moved to the trash
   * and inserted nowhere; one with a drawing gets its embed at the place the user asked.
   */
  private async fileClosed(file: TFile): Promise<void> {
    if (!this.pending.has(file)) {
      return;
    }
    const exists = this.app.vault.getAbstractFileByPath(file.path) === file;
    const isEmpty = exists && (await this.app.vault.read(file)) === '';
    const action = this.pending.close(file, isEmpty || !exists);
    try {
      if (action.kind === 'delete' && exists) {
        await this.app.fileManager.trashFile(file);
      } else if (action.kind === 'insert') {
        await this.insertEmbed(file, action.target);
      }
    } catch (error) {
      this.log('Finishing a new diagram failed', error);
      new Notice(shellText(this.locale(), 'insertFailed'));
    }
  }

  /** Puts `![[diagram]]` into the note at the remembered place. */
  private async insertEmbed(file: TFile, target: InsertTarget): Promise<void> {
    const note = this.app.vault.getAbstractFileByPath(target.notePath);
    if (!(note instanceof TFile)) {
      throw new Error(`The note ${target.notePath} is gone`);
    }
    const embed = embedText(this.app.fileManager.generateMarkdownLink(file, note.path));
    const view = this.app.workspace
      .getLeavesOfType('markdown')
      .map((leaf) => leaf.view)
      .find((item): item is MarkdownView => item instanceof MarkdownView && item.file === note);
    if (view === undefined) {
      await this.app.vault.process(note, (text) => insertAt(text, target.line, target.ch, embed));
      return;
    }
    // The note is open: through its editor, so its undo and unsaved typing stay right.
    const { editor } = view;
    const line = Math.min(target.line, editor.lastLine());
    const ch = Math.min(target.ch, editor.getLine(line).length);
    editor.replaceRange(embed, { line, ch });
  }
}
