// The state of the interaction as one value (interaction rules "상태", 03-editor 2.6, ADR-0067):
// what the next key or press means now. Nothing is kept here; the value is put together from what
// the parts keep. It is for reading: the DOM focus still decides where a key goes.
import type { EditField, EditorState } from './editor-state';

/** A list that opens over the editor and closes lightly (10-screen-layout "팝업", O1 to O4). */
export type PopupKind =
  /** A menu of the menu bar, with its submenus. */
  | 'menuBar'
  /** A list under a toolbar button (감싸기 ▾). */
  | 'toolbarList'
  | 'contextMenu'
  | 'palette'
  /** The list of Methods to call. */
  | 'picker';

/** A window that has to be answered or closed first (10-screen-layout "모달", O5 to O8). */
export type ModalKind =
  /** A question of the shell or the editor, with or without a text field. */
  | 'dialog'
  /** The open · save window. */
  | 'places'
  | 'preferences'
  | 'documentSettings'
  | 'shortcuts'
  | 'examples'
  | 'about'
  | 'whatsNew';

/** What the pointer drags: blocks or a new block's icon, a whole diagram, a diagram's width. */
export type DragKind = 'blocks' | 'diagram' | 'width';

/** What can be open over the canvas. */
export type OverlayKind = PopupKind | ModalKind;

export type Interaction =
  | { readonly kind: 'select' }
  | { readonly kind: 'range' }
  | { readonly kind: 'edit'; readonly field: EditField }
  | { readonly kind: 'pendingKeys'; readonly keys: string }
  | { readonly kind: 'popup'; readonly popup: PopupKind }
  | { readonly kind: 'modal'; readonly modal: ModalKind }
  | { readonly kind: 'drag'; readonly what: DragKind };

/** What the state is put together from. */
export type InteractionSources = {
  readonly state: Pick<EditorState, 'editing' | 'pendingKeys' | 'mode'>;
  /** The open popups and modals, the last opened last. */
  readonly overlays: ReadonlyArray<OverlayKind>;
  readonly drag: DragKind | null;
};

function isPopup(overlay: OverlayKind): overlay is PopupKind {
  switch (overlay) {
    case 'menuBar':
    case 'toolbarList':
    case 'contextMenu':
    case 'palette':
    case 'picker':
      return true;
    case 'dialog':
    case 'places':
    case 'preferences':
    case 'documentSettings':
    case 'shortcuts':
    case 'examples':
    case 'about':
    case 'whatsNew':
      return false;
  }
}

/** The innermost state of those that hold now (S3): the one the next `Esc` ends. */
export function interactionOf({ state, overlays, drag }: InteractionSources): Interaction {
  if (drag !== null) {
    return { kind: 'drag', what: drag };
  }
  const modal = overlays.filter((overlay): overlay is ModalKind => !isPopup(overlay)).at(-1);
  if (modal !== undefined) {
    return { kind: 'modal', modal };
  }
  const popup = overlays.filter(isPopup).at(-1);
  if (popup !== undefined) {
    return { kind: 'popup', popup };
  }
  if (state.editing !== null) {
    return { kind: 'edit', field: state.editing.field };
  }
  if (state.pendingKeys !== null) {
    return { kind: 'pendingKeys', keys: state.pendingKeys };
  }
  return { kind: state.mode === 'visual' ? 'range' : 'select' };
}
