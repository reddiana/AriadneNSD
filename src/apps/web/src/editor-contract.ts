// The editor ↔ shell contract as the web shell uses it (03-editor 6, ADR-0031, ADR-0033).
// The shell's modules read these types only; `main.tsx` binds them to @ariadne-nsd/editor.
// They are the members the shell calls, written after 03-editor 6, so the editor's own types
// (which have more members) can be passed wherever these are expected.

import type { Content, Doc, Id, Rendering } from '@ariadne-nsd/core';

/** A screen string. The shell passes plain text (from its own catalog). */
export type Message =
  string | { readonly key: string; readonly params?: Readonly<Record<string, string | number>> };

/** What a notice is (03-editor 2.7): the toast of a `warning` stays until closed or over. */
export type NoticeKind = 'reason' | 'notice' | 'warning';

/** What a warning is about (03-editor 2.7): it goes away when that is over. */
export type WarningTopic = 'save' | 'drawing' | 'changedOutside' | 'otherTab' | 'condition';

/** The host's brightness and UI font (03-editor 6). */
export type Appearance = { readonly scheme: 'light' | 'dark'; readonly uiFont: string };

/** The result of a write (03-editor 6). `cancelled` is not a failure. */
export type WriteResult =
  | { readonly ok: true; readonly name: string }
  | {
      readonly ok: false;
      readonly reason: 'cancelled' | 'denied' | 'failed';
      readonly detail?: string;
      /** The shell's own words for the failure, shown instead of the editor's general notice. */
      readonly message?: Message;
    };

/**
 * What a document is, by its original place (11-documents-and-files, ADR-0067): `new` was never
 * saved, `file` is a file, `browser` is kept in this browser (R-WEB-09).
 */
export type DocumentKind = 'new' | 'file' | 'browser';

/** One document's reading and writing, implemented by the shell (03-editor 6). */
export type DocumentStore = {
  readonly name: string;
  readonly canWriteInPlace: boolean;
  /** `browser`: the editor shows a "Browser" chip next to the name (UX BS2). */
  readonly kind: DocumentKind;
  read(): Promise<string>;
  write(svg: string): Promise<WriteResult>;
  writeAs(svg: string, suggestedName: string): Promise<WriteResult>;
};

/** User settings, implemented by the shell (03-editor 6). Reads are synchronous. */
export type SettingsStore = {
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- the signature of 03-editor 6.
  get<T>(key: string): T | undefined;
  set(key: string, value: unknown): void;
  onChange(listener: (key: string) => void): () => void;
};

/** Why a document is view only: view mode (R-WEB-06), or another tab holds it (06-web 2). */
export type ReadOnlyReason = 'view' | 'otherTab';

/** What the shell gives `open` (03-editor 6). */
export type OpenedDocument = {
  readonly store: DocumentStore;
  /** `.ns.svg` or `.ns` text. `null`: a new document (R-ALL-03). */
  readonly text: string | null;
  readonly readOnly?: boolean;
  readonly readOnlyReason?: ReadOnlyReason;
  /** A local backup's snapshot (model JSON). Opened instead of `text`, as dirty (03-editor 6.3). */
  readonly restored?: string;
  /** A ready-made document (an example, R-EDIT-25), opened new and clean instead of `text`. */
  readonly doc?: Doc;
};

/** The document's state (03-editor 6.2). */
export type DocStatus = {
  readonly name: string;
  readonly dirty: boolean;
  readonly readOnly: boolean;
  readonly readOnlyReason?: ReadOnlyReason;
  readonly revision: number;
};

/** Where a command sits in the menu bar (03-editor 5, with the UI's submenu extension). */
export type MenuPlace = {
  readonly menu: 'file' | 'edit' | 'diagram' | 'view' | 'help';
  readonly group: number;
  readonly order: number;
  readonly submenu?: 'recent' | 'export' | 'insert' | 'insertBefore' | 'wrap';
};

/** One command (03-editor 5). The shell's commands do not read the context. */
export type CommandSpec = {
  readonly id: string;
  /** A function when the title depends on the situation (the editor's own commands do the same). */
  readonly title: Message | (() => Message);
  readonly keys: ReadonlyArray<string>;
  readonly menu?: MenuPlace;
  readonly toolbar?: { readonly group: number; readonly order: number; readonly icon: string };
  readonly edits: boolean;
  when(context: unknown): true | Message;
  run(context: unknown, args?: unknown): void | Promise<void>;
};

/** The command list (03-editor 6). The shell only adds to it. */
export type CommandRegistry = {
  register(spec: CommandSpec): () => void;
  run(id: string, args?: unknown): void;
};

/** The editor's handle, the members the shell calls (03-editor 6). */
export type EditorHandle = {
  readonly commands: CommandRegistry;
  /** `false`: the text could not be opened; the document did not change. */
  open(doc: OpenedDocument): boolean;
  status(): DocStatus;
  onStatus(listener: (status: DocStatus) => void): () => void;
  /** The `.ns.svg` text (makes the subset font, so it is asynchronous). */
  serialize(): Promise<string>;
  /** The pure SVG: the same drawing and font without the model (R-EXP-02). */
  serializeImage(): Promise<string>;
  /** The current rendering (layout, scene, drawing): for print and PDF (R-EXP-03). */
  rendering(): Rendering;
  snapshot(): string;
  /** The content and the diagram the Structorizer export writes: the selected one, or the first. */
  exportTarget(): { readonly content: Content; readonly diagramId: Id };
  save(): Promise<WriteResult>;
  /** The document shown is kept nowhere (a share link's after "Edit"): unsaved until saved. */
  markUnsaved(): void;
  setReadOnly(readOnly: boolean, reason?: ReadOnlyReason): void;
  setAppearance(appearance: Appearance): void;
  /** Shows a message as the editor's own notices do: a toast and the status bar (06-web 7). */
  notify(message: Message, kind?: NoticeKind, topic?: WarningTopic): void;
  /**
   * Asks a yes/no question in the editor's modal. `null` without an answer: Esc or the
   * close button (UX US2), another modal in its place, or the editor closed.
   */
  confirm(
    message: Message,
    buttons?: { readonly confirm?: Message; readonly cancel?: Message; readonly title?: Message },
  ): Promise<boolean | null>;
  /**
   * Asks a question with three answers in the editor's modal (US1: save, discard, cancel), or
   * four with `second` (US1: save in this browser).
   */
  choose(
    message: Message,
    buttons: {
      readonly confirm: Message;
      readonly other: Message;
      readonly second?: Message;
      readonly cancel?: Message;
    },
  ): Promise<'confirm' | 'other' | 'second' | 'cancel'>;
  /**
   * Asks for a text in the editor's modal; `null` when cancelled. `options`: the title, the
   * confirm button, and a box of several lines (UX JP3).
   */
  prompt(
    message: Message,
    value: string,
    options?: {
      readonly title?: Message;
      readonly confirm?: Message;
      readonly isMultiline?: boolean;
    },
  ): Promise<string | null>;
  /**
   * Asks which of several things in the editor's modal with checkboxes (UX BC1). Resolves the ids
   * that are ticked, or `null` when cancelled.
   */
  select(
    message: Message,
    checks: ReadonlyArray<DialogCheck>,
    buttons?: { readonly confirm?: Message; readonly title?: Message },
  ): Promise<ReadonlyArray<string> | null>;
};

/** One checkbox of the editor's modal (`select`, UX BC1). */
export type DialogCheck = {
  readonly id: string;
  readonly title: Message;
  readonly detail?: Message;
  readonly warning?: Message;
  readonly isChecked: boolean;
};

/** The two sides of the open · save modal (UX BS1). */
export type PlaceSide = 'computer' | 'browser';

/** A document in this browser as the open · save modal lists it (UX BS3). */
export type BrowserDocumentInfo = {
  readonly key: string;
  readonly name: string;
  readonly savedAt: number;
  readonly size: number;
};

/** What the shell asks the open · save modal for (the editor's `PlacesRequest`). */
export type PlacesRequest = {
  readonly id: number;
  readonly mode: 'open' | 'save';
  readonly side: PlaceSide;
  readonly name: string;
  readonly currentKey: string | null;
  readonly isDownload: boolean;
};

/** The user's answer in the open · save modal. `null`: closed. */
export type PlacesAnswer =
  | { readonly kind: 'computer' }
  | { readonly kind: 'open'; readonly key: string }
  | { readonly kind: 'save'; readonly name: string }
  | null;

/** What the shell does for the open · save modal (the editor's `PlacesHost`). */
export type PlacesHost = {
  readonly request: () => PlacesRequest | null;
  readonly onRequest: (listener: () => void) => () => void;
  readonly answer: (answer: PlacesAnswer) => void;
  readonly documents: () => Promise<ReadonlyArray<BrowserDocumentInfo>>;
  readonly rename: (key: string) => Promise<void>;
  readonly exportDocument: (key: string) => Promise<void>;
  readonly remove: (key: string) => Promise<void>;
  readonly exportAll: () => Promise<void>;
  readonly importFiles: () => Promise<void>;
};
