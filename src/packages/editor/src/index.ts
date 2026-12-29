// The public API of @ariadne-nsd/editor.

export * from './ui';

// The version of the editor package itself (ADR-0064), shown in Help › About.
export { editorVersion } from './version';

// The editor engine (03-editor): making an editor and the contracts with the shell (6).
export type { EditorOptions, NewDocumentDefaults, ReadDocument } from './create-editor';
export {
  createEditor,
  documentSettingIds,
  readDocument,
  rememberedHeadStyle,
  settingIds,
  settingSpecs,
} from './create-editor';
export type {
  Appearance,
  ChromeState,
  CommandContext,
  CommandRegistry,
  CommandSpec,
  ContextIcon,
  ContextTitle,
  DocStatus,
  DocumentKind,
  DocumentStore,
  EditorHandle,
  InsertMode,
  InsertPreview,
  MenuId,
  MenuPlace,
  Notice,
  OpenedDocument,
  PastedDocumentPort,
  Picker,
  PickerItem,
  PromptOptions,
  ReadOnlyReason,
  SaveFonts,
  SettingSpec,
  SettingsSchema,
  SettingsStore,
  SubmenuId,
  ToolbarBlockKind,
  ToolbarPlace,
  WriteResult,
  WarningTopic,
} from './contracts';

// The editor area's CSS, for a shell whose tab moves to another window.
export { installStyles } from './dom/styles';

// Making an element in code the web and Obsidian share.
export { createHtmlElement } from './dom/html-element';

// State and selection (03-editor 2).
export type { Caret, EditField, Editing, EditorState } from './state/editor-state';
export { clampZoom, zoomRange } from './state/editor-state';
export type { DragKind, Interaction, ModalKind, OverlayKind, PopupKind } from './state/interaction';
export type { SeqRef, Selection, SelectionKind } from './state/selection';

// Messages (coding guide 8). The UI and the shells format the editor's messages with these.
export type {
  EditorMessage,
  Message,
  MessageKey,
  MessageParams,
  NoticeKind,
} from './i18n/messages';
export { formatMessage, isMessageKey, message } from './i18n/messages';

// The key table (08-keymap) and the clipboard formats (03-editor 3.3).
export type { KeyBinding } from './input/keys';
export { keyBindings, keysOf, strokeOf } from './input/keys';
export type { ClipboardData } from './clipboard/clip-format';
export { clipMimeType } from './clipboard/clip-format';
export type { ClipboardPort } from './session/session';

// The examples a user can open as a new document (R-EDIT-25).
export type { ExampleCard, ExampleText } from './examples/example-list';
export { exampleList } from './examples/example-list';
export type { ExampleInfo } from './examples/examples';
export { examples } from './examples/examples';
export { loadExamples } from './examples/load-examples';
export type { SubsetToWoff } from './examples/thumbnail';
export { exampleThumbnailSvg } from './examples/thumbnail';

// The algorithm gallery's diagrams, for the gallery page's generated images and links.
export type { GalleryCategory, GalleryEntry } from './gallery/gallery';
export { gallery } from './gallery/gallery';
// The structogram tutorial's symbol pictures, for the tutorial page's generated images and links.
export type { TutorialSymbol } from './tutorial/symbols';
export { tutorialSymbols } from './tutorial/symbols';
