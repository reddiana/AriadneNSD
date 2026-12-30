// The interfaces between the editor and a shell (03-editor 6, ADR-0031, ADR-0033).
// Required interfaces (ports) are implemented by the shell; provided ones by the editor.
import type { Content, Doc, Id, NewBlockKind, Rendering, WrapKind } from '@ariadne-nsd/core';
import type { Subsetter } from '@ariadne-nsd/fonts';

import type { Message, NoticeKind } from './i18n/messages';
import type { EditorState } from './state/editor-state';
import type { Interaction, OverlayKind } from './state/interaction';
import type { SelectionKind } from './state/selection';

// Required interfaces: the shell implements these and passes them in.

/** Reads and writes one document (03-editor 6). Errors come back as values, never thrown. */
// eslint-disable-next-line @typescript-eslint/consistent-type-definitions -- a contract the shell implements (coding guide 4)
export interface DocumentStore {
  /** The file name shown on the screen ("example.ns.svg"). Changes after "Save As". */
  readonly name: string;
  /** Whether the original file can be written (false in Firefox and Safari on the web). */
  readonly canWriteInPlace: boolean;
  /** What the document is now. `browser`: the UI shows a chip next to its name (UX BS2). */
  readonly kind: DocumentKind;
  read(): Promise<string>;
  /** Writes to the original place. If it cannot, the shell does something else (download). */
  write(svg: string): Promise<WriteResult>;
  writeAs(svg: string, suggestedName: string): Promise<WriteResult>;
  /**
   * Addition: the editor began to save the document to its own place (not "Save As"). `ended`
   * resolves when that save is over, however it went. Making the file takes a while before
   * `write` is called, and the shell must not open the same document meanwhile (BUG-45).
   */
  saving?(ended: Promise<void>): void;
}

/** The result of a write. The user closing the save dialog (`cancelled`) is not an error. */
export type WriteResult =
  | { readonly ok: true; readonly name: string }
  | {
      readonly ok: false;
      readonly reason: 'cancelled' | 'denied' | 'failed';
      readonly detail?: string;
      /**
       * Addition: the shell's own words for the failure (the browser storage is full), shown
       * instead of the editor's general notice.
       */
      readonly message?: Message;
    };

/**
 * What a document is, by its original place (11-documents-and-files, ADR-0067): `new` was never
 * saved, `file` is a file, `browser` is kept in this browser (R-WEB-09).
 */
export type DocumentKind = 'new' | 'file' | 'browser';

/** The user settings the shell keeps (03-editor 6). Reading is synchronous. */
// eslint-disable-next-line @typescript-eslint/consistent-type-definitions -- a contract the shell implements (coding guide 4)
export interface SettingsStore {
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- as in 03-editor 6
  get<T>(key: string): T | undefined;
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- as in 03-editor 6
  set<T>(key: string, value: T): void;
  /** A setting changed elsewhere (another window, a settings screen). */
  onChange(listener: (key: string) => void): () => void;
}

/**
 * Why a document is view only: opened from a share link in view mode (R-WEB-06), or another tab
 * holds it (06-web 2).
 */
export type ReadOnlyReason = 'view' | 'otherTab';

/** A document to open (03-editor 6). */
export type OpenedDocument = {
  readonly store: DocumentStore;
  /** The `.ns.svg` or `.ns` text. `null` makes a new document (R-ALL-03). */
  readonly text: string | null;
  /** View only (03-editor 6.4). */
  readonly readOnly?: boolean;
  /** Why it is view only; only read when `readOnly` is true. */
  readonly readOnlyReason?: ReadOnlyReason;
  /** Model JSON from the local backup (`snapshot()`); opened instead of `text`, as dirty. */
  readonly restored?: string;
  /**
   * A ready-made document opened as a new, unsaved-but-clean document instead of `text`: an
   * example (R-EDIT-25). Nothing is selected (UX OP1).
   */
  readonly doc?: Doc;
};

/**
 * Addition: a shell that opens a document pasted as text (R-WEB-11): the model JSON or a share
 * link another AI gave (UX JP1). The editor asks before it opens one (UX JP2).
 */
export type PastedDocumentPort = {
  /** Whether the whole text is a document this shell opens. Synchronous: no parsing beyond it. */
  isDocument(text: string): boolean;
  /**
   * Opens it as a new document, as opening a share link does (asks first about an unsaved new
   * document, UX US1; says why when it does not open, UX LG6). Resolves when done or given up.
   */
  open(text: string): Promise<void>;
};

/** The screen brightness and UI font from the host (03-editor 6). */
export type Appearance = { readonly scheme: 'light' | 'dark'; readonly uiFont: string };

/**
 * What saving needs to make the subset font (ADR-0026, ADR-0039). The editor asks once, on the
 * first save, and keeps the answer. On the web: `createBrowserSubsetter()` from
 * `@ariadne-nsd/fonts/browser` and the bytes of `blockFont.files.ttf`.
 */
export type SaveFonts = () => Promise<{ readonly subsetter: Subsetter; readonly ttf: Uint8Array }>;

// Provided interfaces: the editor makes these and hands them to the shell.

/** What a command's `when`, `title` and `run` receive. */
export type CommandContext = {
  readonly state: EditorState;
  readonly store: DocumentStore;
  readonly settings: SettingsStore;
};

/** The menus of the menu bar (03-editor 5.1). */
export type MenuId = 'file' | 'edit' | 'diagram' | 'view' | 'help';

/** Submenus inside a menu (03-editor 5.1: "삽입 ▸", "감싸기 ▸", "최근 파일 ▸", "내보내기 ▸"). */
export type SubmenuId = 'recent' | 'export' | 'insert' | 'insertBefore' | 'wrap';

/** Where a command sits in the menu bar. Groups are separated by a line. */
export type MenuPlace = {
  readonly menu: MenuId;
  readonly group: number;
  readonly order: number;
  readonly submenu?: SubmenuId;
};

/** Where a command sits in the toolbar (03-editor 5.2, 06-web 7). */
export type ToolbarPlace = {
  readonly group: number;
  readonly order: number;
  readonly icon: string;
};

/** A command's title in the context menu (`CommandSpec.contextTitle`). */
export type ContextTitle = {
  readonly title: Message;
  /** The kind of block it acts on: its name on the screen fills the title's `{name}`. */
  readonly of?: WrapKind;
  /** The picture on its button, for a command the menu shows as a button at its top. */
  readonly icon?: ContextIcon;
};

/** The pictures of the context menu's buttons: the side of the branch a new one goes in at. */
export type ContextIcon = 'branch.left' | 'branch.right' | 'branch.above' | 'branch.below';

/** The place an icon of the context menu would put a new block at (UX CM2). */
export type InsertPreview = {
  readonly kind: ToolbarBlockKind;
  /** Below the selection, above it, or around it. */
  readonly mode: InsertMode;
};

/** What a block icon does with its kind: insert below or above, or wrap (UX W2). */
export type InsertMode = 'below' | 'above' | 'wrap';

/**
 * One command (03-editor 5). Menus, the toolbar, the context menu, the command palette and the
 * key table are all made from the list of these (ADR-0033).
 */
export type CommandSpec = {
  /** `'block.insert.if'`, `'edit.cut'` … */
  readonly id: string;
  /** The name in the screen language (R-NFR-04). A function when it depends on the situation. */
  readonly title: Message | ((ctx: CommandContext) => Message);
  /** The keys, for display. The key table of the editor fills them for its commands. */
  readonly keys: ReadonlyArray<string>;
  readonly menu?: MenuPlace;
  readonly toolbar?: ToolbarPlace;
  /** The kinds of selection the context menu shows this command for. */
  readonly context?: ReadonlyArray<SelectionKind>;
  /**
   * Addition: whether the context menu shows it for what is selected now, besides its kind. Left
   * out, it always does ("Method 만들기" only on a call by name, UX CB15).
   */
  inContext?(ctx: CommandContext): boolean;
  /**
   * Addition: the title in the context menu, where it says what the command acts on now
   * ("바깥 While 풀기", UX CM2). Left out, or `null`: `title`.
   */
  contextTitle?(ctx: CommandContext): ContextTitle | null;
  /** Whether it changes the document. Read-only documents refuse these (03-editor 6.4). */
  readonly edits: boolean;
  /**
   * Addition: the command runs only from a gesture that gives its arguments (a drop gives the
   * place), so `list` leaves it out: no menu, palette or key table shows it. `run` runs it.
   */
  readonly isHidden?: true;
  /** Whether it applies now, or why not. */
  when(ctx: CommandContext): true | Message;
  run(ctx: CommandContext, args?: unknown): void | Promise<void>;
  /** A menu item with a check mark ("접기 영역 보기 ✓"). */
  checked?(ctx: CommandContext): boolean;
};

/** The command list (03-editor 6). */
// eslint-disable-next-line @typescript-eslint/consistent-type-definitions -- a contract the shell implements (coding guide 4)
export interface CommandRegistry {
  /** Every command a list can show (not the hidden ones), with the keys of the key table. */
  list(): ReadonlyArray<CommandSpec>;
  /** Runs a command. If it does not apply, the reason goes to the status bar. */
  run(id: string, args?: unknown): void;
  /** Adds a shell's command (new, open, recent files). The returned function removes it. */
  register(spec: CommandSpec): () => void;
  /** "Applies now" may have changed (the shell redraws its menus). */
  onChange(listener: () => void): () => void;
  /** The context to evaluate `when`, `title` and `checked` with now. */
  context(): CommandContext;
}

/** One user or document setting (03-editor 6, UX W5). */
export type SettingSpec = {
  readonly id: string;
  readonly title: Message;
  /** Addition: a faint line under the title that says what the setting changes. */
  readonly hint?: Message;
  /** The allowed values. A boolean setting lists `[true, false]`. */
  readonly values: ReadonlyArray<string | number | boolean>;
  /** A screen name per allowed value, in the same order. */
  readonly valueTitles?: ReadonlyArray<Message>;
  readonly defaultValue: string | number | boolean;
  /** `user`: the preferences (`SettingsStore`); `document`: the model's settings. */
  readonly scope: 'user' | 'document';
  /** Listed on the screen only while the setting `id` has this value. */
  readonly shownWhen?: { readonly id: string; readonly value: string | number | boolean };
};

/** The settings the editor knows (03-editor 6). */
// eslint-disable-next-line @typescript-eslint/consistent-type-definitions -- a contract the shell implements (coding guide 4)
export interface SettingsSchema {
  list(): ReadonlyArray<SettingSpec>;
}

/** The document's state for the shell (03-editor 6.2). */
export type DocStatus = {
  readonly name: string;
  readonly dirty: boolean;
  readonly readOnly: boolean;
  /** Why it is view only, when the shell said so (`setReadOnly`, `open`); else absent. */
  readonly readOnlyReason?: ReadOnlyReason;
  /** Grows by one whenever the content or the view state changes. */
  readonly revision: number;
  /** Addition: the store's `kind`. */
  readonly kind: DocumentKind;
};

/** A short message in the status bar and a toast (03-editor 3: "막지 않고 알린다", UX NT2). */
export type Notice = {
  readonly id: number;
  readonly message: Message;
  /** A `warning` stays in its toast until it is closed or over; the others go away on their own. */
  readonly kind: NoticeKind;
  readonly level: 'info' | 'warn';
};

/**
 * What a warning is about (UX NT2). A later warning about the same thing takes its place, and it
 * goes away when that is over: `otherTab` when the document can be edited again, `condition` when
 * the swap of the branches is undone or the condition is edited, `sameName` when no two headers have
 * the same name, the others when the document is
 * saved.
 */
export type WarningTopic =
  'save' | 'drawing' | 'changedOutside' | 'otherTab' | 'condition' | 'sameName';

/** What the status bar, the toasts and the key hint show, besides `DocStatus`. */
export type ChromeState = {
  /** What is selected ("If block", "3 blocks"); `null` when nothing is. */
  readonly selection: Message | null;
  /** The latest notice, of any kind. */
  readonly notice: Notice | null;
  /** The warnings not closed yet and not over, the newest first. No other notice removes one. */
  readonly warnings: ReadonlyArray<Notice>;
  /** The first key of a two-key sequence waiting for the second (`'d'`), or `null`. */
  readonly pendingKeys: string | null;
  /** `editing` while the inline editor is open, `visual` while selecting a range. */
  readonly mode: 'normal' | 'editing' | 'visual';
  /** The key hint is due: 0.4 s passed since the first key (UX K1) and the setting is on. */
  readonly isKeyHintShown: boolean;
  /** The rows of the key hint (second key and command) while it is shown; empty otherwise. */
  readonly keyHintRows: ReadonlyArray<{ readonly step: string; readonly command: string }>;
  /** The row `j` / `k` / `↑` / `↓` or the pointer chose (Enter or a click runs it), or `null`. */
  readonly keyHintIndex: number | null;
  /** The title of the waiting key's group ("Insert after"), for the key hint. */
  readonly keyHintTitle: Message | null;
  /** The zoom, 0.4 ~ 3. */
  readonly zoom: number;
  /** A dialog a shell asked for (`confirm`, `prompt`), or `null`. The UI shows it as a modal. */
  readonly dialog: Dialog | null;
  /**
   * Addition: a list to choose one item from, such as the Methods a call block can call
   * (interaction rules "호출 블록"), or `null`. The UI shows it like a context menu.
   */
  readonly picker: Picker | null;
};

/**
 * A list the editor asks the user to choose from (addition to 03-editor 6). `j` `k` and the
 * arrow keys move, Enter or a digit chooses, Esc closes (08-keymap, UX K2).
 */
export type Picker = {
  readonly id: number;
  /** What is chosen ("Method to call"). */
  readonly title: Message;
  readonly items: ReadonlyArray<PickerItem>;
  /** Where the list opens, in page (client) coordinates. */
  readonly x: number;
  readonly y: number;
  /** The item that starts active, such as the Method a call block calls now. */
  readonly active: number;
  /** The user's answer: the index of the chosen item, or `null` when the list was closed. */
  choose(index: number | null): void;
};

/** One item of a `Picker`. */
export type PickerItem = {
  readonly title: Message;
  /** The title is the user's own text (a header), shown as it is, never looked up. */
  readonly isLiteral: boolean;
};

/**
 * A modal question from a shell ("Restore last time's changes?", "File name to download:").
 * Addition to 03-editor 6: the shell asks through the editor's UI instead of `window.confirm`.
 */
export type Dialog = {
  readonly id: number;
  readonly message: Message;
  /** The title bar's text. Absent: "Question". */
  readonly title?: Message;
  /** `null` for a yes/no question; otherwise a text box that starts with this value. */
  readonly input: string | null;
  readonly confirm: Message;
  readonly cancel: Message;
  /** A third button between "do it" and "cancel" (`choose`), or `null`. */
  readonly other: Message | null;
  /** A fourth button between "cancel" and "do it" (`choose` with `second`). Absent: none. */
  readonly second?: Message;
  /** Addition: the text box has several lines (UX JP3: pasted JSON). Enter adds a line. */
  readonly isMultiline?: boolean;
  /** Addition: checkboxes under the message (`select`, UX BC1). The answer is `answerChecks`. */
  readonly checks?: ReadonlyArray<DialogCheck>;
  /** The user confirmed a dialog with `checks`: the ids that are ticked. */
  answerChecks?: (ids: ReadonlyArray<string>) => void;
  /** The user's answer: the text (or `''` for a yes/no question), or `null` when cancelled. */
  answer(value: string | null): void;
  /** The user pressed the third button (`other`). */
  answerOther(): void;
  /** The user pressed the fourth button (`second`). */
  answerSecond?: () => void;
  /**
   * Esc or the close button: the modal closes without an answer (UX US2). Only `confirm` tells it
   * apart from the cancel button; `choose` and `prompt` end as cancelled.
   */
  dismiss(): void;
};

/** Addition: one checkbox of a dialog (`select`, UX BC1). */
export type DialogCheck = {
  readonly id: string;
  readonly title: Message;
  /** Shown at the end of the line, such as how many there are. */
  readonly detail?: Message;
  /** A warning under the title. */
  readonly warning?: Message;
  /** Whether it is ticked when the dialog opens. */
  readonly isChecked: boolean;
};

/** Addition: how `prompt` looks (UX JP3). */
export type PromptOptions = {
  readonly title?: Message;
  readonly confirm?: Message;
  readonly isMultiline?: boolean;
};

/** Where the context menu opens, in page (client) coordinates. */
export type ContextMenuRequest = { readonly x: number; readonly y: number };

/** The block kinds of the toolbar's block icons: the creatable kinds, then the call block. */
export type ToolbarBlockKind = NewBlockKind | 'call';

/** The editor as the shell sees it (03-editor 6). */
// eslint-disable-next-line @typescript-eslint/consistent-type-definitions -- a contract the shell implements (coding guide 4)
export interface EditorHandle {
  /** The shell's version it gave to `createEditor` (`EditorOptions.shellVersion`). */
  readonly shellVersion: string;
  readonly commands: CommandRegistry;
  readonly settingsSchema: SettingsSchema;
  /** Shows another document. Undo and the selection are emptied. `false`: it could not be opened. */
  open(doc: OpenedDocument): boolean;
  status(): DocStatus;
  onStatus(listener: (status: DocStatus) => void): () => void;
  /** The whole editor state, for the UI. Called again after every `onChange`. */
  state(): EditorState;
  /** The state changed (selection, document, zoom, editing …). */
  onChange(listener: (state: EditorState) => void): () => void;
  chromeState(): ChromeState;
  onChromeState(listener: () => void): () => void;
  /** The `.ns.svg` text of the document (saving, auto-save). Makes the subset font. */
  serialize(): Promise<string>;
  /** The pure SVG (R-EXP-02): the saved file's drawing and font without the model. */
  serializeImage(): Promise<string>;
  /** The document's current rendering (layout, scene, SVG): for print and PDF (R-EXP-03). */
  rendering(): Rendering;
  /** The model JSON of the document (local backup). No font, so it is light. */
  snapshot(): string;
  /**
   * What "Export as Structorizer" writes (R-EXP-05): the document's content and the diagram that
   * holds the selection, or the first diagram when nothing is selected.
   */
  exportTarget(): { readonly content: Content; readonly diagramId: Id };
  /** "Save": serialize → `store.write` → on success the document is no longer dirty. */
  save(): Promise<WriteResult>;
  /**
   * Addition: the document shown is kept nowhere (a share link's after "Edit", UX UM2): it counts
   * as unsaved without an edit, until it is saved.
   */
  markUnsaved(): void;
  /** `reason` tells the user why (the top-right label); it is dropped when `readOnly` is false. */
  setReadOnly(readOnly: boolean, reason?: ReadOnlyReason): void;
  setAppearance(appearance: Appearance): void;
  /** The value of a document setting (`scope: 'document'`). */
  documentSetting(id: string): unknown;
  /** Changes a document setting; undoable when it is part of the content (UX W5). */
  setDocumentSetting(id: string, value: unknown): void;
  /**
   * Starts dragging a new block from a block icon (R-EDIT-09). Call it once the pointer has moved
   * past 4 px, on the toolbar and on the icon strip of the context menu (UX CM2); the editor
   * follows the pointer, shows the drop place and runs the insert or wrap on release. Esc cancels.
   */
  startBlockDrag(kind: ToolbarBlockKind, event: PointerEvent): void;
  /**
   * Addition: marks on the diagram where a block icon of the context menu would put its block, like
   * a drop place (UX CM2). `null` takes the mark away.
   */
  previewInsert(preview: InsertPreview | null): void;
  /**
   * The state of the interaction now, the innermost one (03-editor 2.6). Read it when it is
   * needed: nothing tells that it changed.
   */
  interaction(): Interaction;
  /**
   * The surrounding UI tells that it opened a popup or a modal, and with `closeOverlay` that it
   * closed it. The canvas takes no keys in between but Esc, which calls `close` of the innermost
   * one. The editor's own (`dialog`, `picker`) are known without it.
   */
  openOverlay(overlay: OverlayKind, close: () => void): void;
  closeOverlay(overlay: OverlayKind): void;
  /** Gives the keyboard focus to the diagram (after a dialog closes). */
  focus(): void;
  /** The pointer is over a row of the key hint (`null`: it left); the row becomes the chosen one. */
  hoverKeyHint(index: number | null): void;
  /** A click on a row of the key hint: runs it like Enter on the chosen row. */
  runKeyHint(index: number): void;
  /**
   * Addition: shows a shell's message as the editor's own notices (06-web 7: a toast and the
   * status bar). The shell passes text, so it says which kind the notice is; without a kind it is
   * a `notice`. A `warning` may say what it is about, to go away when that is over.
   */
  notify(message: Message, kind?: NoticeKind, topic?: WarningTopic): void;
  /** Takes a warning out of `ChromeState.warnings`: the user closed its toast. */
  closeWarning(id: number): void;
  /**
   * Addition: asks a yes/no question in a modal. Resolves `true` for the confirm button, `false`
   * for the other one, and `null` without an answer: Esc or the close button (UX US2), another
   * modal in its place, or the editor closed. `title` replaces "Question" in the title bar, for a modal
   * that reports rather than asks (UX LG6).
   */
  confirm(
    message: Message,
    buttons?: { readonly confirm?: Message; readonly cancel?: Message; readonly title?: Message },
  ): Promise<boolean | null>;
  /**
   * Addition: asks a question with three answers in a modal: the confirm button (the default),
   * a third button `other`, or cancel (Esc, the close button). With `second`, a fourth button
   * sits between cancel and confirm (UX US1: "Save in Browser").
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
   * Addition: asks for a text in a modal. Resolves `null` when cancelled. `options` names the
   * title and the confirm button, and asks for a box of several lines (UX JP3).
   */
  prompt(message: Message, value: string, options?: PromptOptions): Promise<string | null>;
  /**
   * Addition: asks which of several things in a modal with checkboxes (UX BC1). Resolves the ids
   * that are ticked (at least one: the confirm button waits for it), or `null` when cancelled.
   */
  select(
    message: Message,
    checks: ReadonlyArray<DialogCheck>,
    buttons?: { readonly confirm?: Message; readonly title?: Message },
  ): Promise<ReadonlyArray<string> | null>;
  /** Addition: the diagram asks for the context menu (right click, Shift+F10). */
  onContextMenu(listener: (request: ContextMenuRequest) => void): () => void;
  /**
   * Addition: the page point where a popup for the keyboard appears: just under the selection's
   * left end, or near the canvas's top left corner when nothing is selected (the key hint, UX K3).
   * `top` is the selection's top edge, where a popup that does not fit below goes above.
   */
  popupAnchor(): { readonly x: number; readonly y: number; readonly top: number };
  dispose(): void;
}
