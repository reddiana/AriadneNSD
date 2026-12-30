// A small stand-in for the `obsidian` module in tests (vitest.config.ts): Obsidian gives the real
// one to the plugin at run time and the npm package has only types. It has what the NS diagram tab
// (`ns-view.ts`) uses, and a vault in memory.

import { createHtmlElement } from '@ariadne-nsd/editor';

/** A file of the fake vault. */
export class TFile {
  constructor(
    public path: string,
    public parent: { path: string } | null = { path: '' },
  ) {}
  get name(): string {
    return this.path.slice(this.path.lastIndexOf('/') + 1);
  }
}

/** A vault in memory: the files' texts and what was written. */
export class FakeVault {
  readonly texts = new Map<string, string>();
  readonly files = new Map<string, TFile>();
  readonly writes: { readonly path: string; readonly text: string }[] = [];

  add(path: string, text: string): TFile {
    const slash = path.lastIndexOf('/');
    // As Obsidian's: the root folder's path is '/'.
    const file = new TFile(path, { path: slash < 0 ? '/' : path.slice(0, slash) });
    this.files.set(path, file);
    this.texts.set(path, text);
    return file;
  }
  read(file: TFile): Promise<string> {
    return Promise.resolve(this.texts.get(file.path) ?? '');
  }
  modify(file: TFile, text: string): Promise<void> {
    this.texts.set(file.path, text);
    this.writes.push({ path: file.path, text });
    return Promise.resolve();
  }
  create(path: string, text: string): Promise<TFile> {
    const file = this.add(path, text);
    this.writes.push({ path, text });
    return Promise.resolve(file);
  }
  /** The disk under the vault. As on Windows and macOS, upper and lower case are the same name. */
  readonly adapter = {
    exists: (path: string): Promise<boolean> =>
      Promise.resolve(
        [...this.files.keys()].some((one) => one.toLowerCase() === path.toLowerCase()),
      ),
  };
  getAbstractFileByPath(path: string): TFile | null {
    return this.files.get(path) ?? null;
  }
}

/** What a key does in a scope: `false` ends it there, nothing gives it to the parent scope. */
type KeyListener = () => unknown;

/** The keys of a tab, asked before those of the app. */
export class Scope {
  private readonly listeners = new Map<string, KeyListener>();
  constructor(readonly parent?: Scope) {}
  register(modifiers: ReadonlyArray<string>, key: string, listener: KeyListener): void {
    this.listeners.set([...modifiers, key].join('+'), listener);
  }
  /** What the first scope that has an answer for the key says. */
  press(keys: string): unknown {
    return this.listeners.get(keys)?.() ?? this.parent?.press(keys);
  }
}

/** The app as the tab sees it. */
export type FakeApp = { readonly vault: FakeVault; readonly scope: Scope };

/** A tab's place in the workspace. */
export class WorkspaceLeaf {
  readonly opened: TFile[] = [];
  constructor(readonly app: FakeApp) {}
  openFile(file: TFile): Promise<void> {
    this.opened.push(file);
    return Promise.resolve();
  }
}

/** Obsidian's base class of a tab that shows one file. */
export class FileView {
  readonly app: FakeApp;
  readonly contentEl: HTMLElement;
  file: TFile | null = null;
  scope: Scope | null = null;
  constructor(readonly leaf: WorkspaceLeaf) {
    this.app = leaf.app;
    this.contentEl = createHtmlElement(document, 'div');
    // Obsidian adds this to every element.
    this.contentEl.onWindowMigrated = (listener) => {
      this.migrated.add(listener);
      return () => {
        this.migrated.delete(listener);
      };
    };
  }

  private readonly migrated = new Set<(win: Window) => unknown>();

  /** What Obsidian last told the tab that is not kept, such as that it has the focus. */
  ephemeralState: unknown = null;

  setEphemeralState(state: unknown): void {
    this.ephemeralState = state;
  }

  /** Tells the tab that it is in another window now. */
  moveToWindow(win: Window): void {
    for (const listener of [...this.migrated]) {
      listener(win);
    }
  }
}

/** The messages the fake `Notice` showed. */
export const notices: string[] = [];

// eslint-disable-next-line @typescript-eslint/no-extraneous-class -- stands in for the real class, which shows a toast
export class Notice {
  constructor(message: string) {
    notices.push(message);
  }
}

/** As Obsidian's: forward slashes, no doubled, leading or trailing ones. */
export function normalizePath(path: string): string {
  return path
    .replace(/\\/g, '/')
    .replace(/\/+/g, '/')
    .replace(/^\/|\/$/g, '');
}
