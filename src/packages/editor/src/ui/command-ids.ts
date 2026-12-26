// The command ids the UI knows by name. Everything else comes from the registry as data
// (ADR-0033); these are the few places where the UI attaches its own behaviour to an id.

import type { InsertMode, ToolbarBlockKind } from './engine-api';
import { isControlKind, toolbarKinds } from './engine-api';
import type { NewBlockKind } from '@ariadne-nsd/core';

/**
 * The block icons of the toolbar, in toolbar order (06-web 7): the creatable kinds, then the call
 * block, whose Method is chosen from a list when it goes in. For has no button but is listed
 * (UX TB1).
 */
export const toolbarBlockKinds: ReadonlyArray<ToolbarBlockKind> = [...toolbarKinds, 'call'];

/** The toolbar icon id of a block kind (`ToolbarPlace.icon`). */
export function blockIconId(kind: ToolbarBlockKind): string {
  return `block.${kind}`;
}

/** Returns the block kind whose toolbar icon this is, or `null` for other icons. */
export function blockKindOfIcon(icon: string): ToolbarBlockKind | null {
  return toolbarBlockKinds.find((kind) => blockIconId(kind) === icon) ?? null;
}

/** The modifier keys of a click or a key press. */
export type ModifierKeys = {
  readonly shiftKey: boolean;
  readonly ctrlKey: boolean;
  readonly metaKey: boolean;
};

/**
 * What the modifier keys mean on a block icon, wherever it is (10-screen-layout E3, UX W2): below
 * without a key, above with Shift, around with Ctrl or Cmd. Ctrl wins when both are down.
 */
export function insertModeOf(keys: ModifierKeys): InsertMode {
  if (keys.ctrlKey || keys.metaKey) return 'wrap';
  return keys.shiftKey ? 'above' : 'below';
}

/**
 * The command that puts in a block of a kind in a mode (05-editing-commands "블록 아이콘으로 삽입 ·
 * 감싸기"). A kind that cannot wrap goes in below instead.
 */
export function commandFor(kind: ToolbarBlockKind, mode: InsertMode): string {
  switch (mode) {
    case 'wrap':
      return canWrap(kind) ? `block.wrap.${kind}` : `block.insert.${kind}`;
    case 'above':
      return `block.insertBefore.${kind}`;
    case 'below':
      return `block.insert.${kind}`;
  }
}

/** The mode a command of `commandFor` puts its block in: `below` for a wrap that inserts instead. */
export function modeOfCommand(kind: ToolbarBlockKind, id: string): InsertMode {
  const modes = ['below', 'above', 'wrap'] as const;
  return modes.find((mode) => commandFor(kind, mode) === id) ?? 'below';
}

/** Whether a block icon's kind can wrap blocks: a kind that holds nothing cannot. */
export function canWrap(kind: ToolbarBlockKind): boolean {
  return kind !== 'call' && isControlKind(kind satisfies NewBlockKind);
}

/** The toolbar's zoom buttons, as [zoom out] [NN%] [zoom in] (06-web 7, M76 Z1). */
export const zoomCommandIds = {
  in: 'view.zoom.in',
  out: 'view.zoom.out',
  reset: 'view.zoom.reset',
} as const;

/**
 * The commands the UI itself registers, because what they do is open a part of the UI.
 * The engine's key table maps their keys (`?`, `Ctrl+Shift+P`, `F1`, `Ctrl+,`) to these ids.
 */
export const uiCommandIds = {
  commandPalette: 'edit.commandPalette',
  preferences: 'file.preferences',
  documentSettings: 'diagram.documentSettings',
  shortcuts: 'help.shortcuts',
  manual: 'help.manual',
  gallery: 'help.gallery',
  askAi: 'help.askAi',
  whatsNew: 'help.whatsNew',
  privacy: 'help.privacy',
  about: 'help.about',
  examples: 'help.examples',
} as const;

/** The prefix of the commands that open one example (the command palette): `example.<id>`. */
export const exampleCommandPrefix = 'example.';
