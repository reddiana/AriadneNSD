// The part of the engine API that the surrounding UI reads (03-editor 5 and 6, ../contracts.ts).
// The UI takes only the members it uses, so tests can give it a small fake engine and the
// compiler still checks every name against the engine's own types.

import type { EditorHandle as FullEditorHandle } from '../contracts';

export { isControlKind } from '@ariadne-nsd/core';

export type {
  Appearance,
  ChromeState,
  CommandContext,
  CommandRegistry,
  CommandSpec,
  ContextIcon,
  DocStatus,
  InsertMode,
  InsertPreview,
  MenuId,
  MenuPlace,
  Notice,
  SettingSpec,
  SettingsSchema,
  SettingsStore,
  SubmenuId,
  ToolbarBlockKind,
  ToolbarPlace,
} from '../contracts';
export { blockKindOfCommand, blockKindOrder, blockKindUi, toolbarKinds } from '../block-kind-ui';
export type { Message } from '../i18n/messages';
export type { Interaction, ModalKind, OverlayKind, PopupKind } from '../state/interaction';
export type { SelectionKind } from '../state/selection';
export type { ContextMenuRequest, Dialog, Picker, PickerItem } from '../contracts';

/** The members of the engine's handle that the UI uses. */
export type EditorHandle = Pick<
  FullEditorHandle,
  | 'shellVersion'
  | 'commands'
  | 'settingsSchema'
  | 'status'
  | 'onStatus'
  | 'chromeState'
  | 'onChromeState'
  | 'notify'
  | 'closeWarning'
  | 'documentSetting'
  | 'setDocumentSetting'
  | 'startBlockDrag'
  | 'previewInsert'
  | 'focus'
  | 'interaction'
  | 'openOverlay'
  | 'closeOverlay'
  | 'hoverKeyHint'
  | 'runKeyHint'
  | 'onContextMenu'
  | 'popupAnchor'
>;
