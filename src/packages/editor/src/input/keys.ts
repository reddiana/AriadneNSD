// The key table and the key reader (03-editor 4, 08-keymap). The table is data: the shortcut
// list, the command palette and the menus show the same entries as the dispatcher uses.
import { isControlKind } from '@ariadne-nsd/core';

import {
  blockKindOfCommand,
  blockKindOrder,
  blockKindUi,
  blockKinds,
  wrapKinds,
} from '../block-kind-ui';
import type { SelectionKind } from '../state/selection';

/**
 * One key binding. `keys` is written as in the key table: a two-key sequence is two keys with a
 * space (`'d d'`, `'a i'`), a chord joins with `+` (`'Ctrl+X'`, `'Ctrl+Shift+P'`, `'Alt+h'`),
 * a capital letter means the letter with Shift (`'O'`), and named keys use `KeyboardEvent.key`
 * names (`'ArrowUp'`, `'Enter'`, `'Delete'`, `'Escape'`).
 */
export type KeyBinding = {
  readonly keys: string;
  readonly command: string;
  readonly args?: unknown;
  /** Only while this kind of thing is selected. Listed before the general binding of the key. */
  readonly selection?: SelectionKind;
  /** `visual`: only while selecting a range with `v` (08-keymap). Default `normal`. */
  readonly mode?: 'normal' | 'visual';
  /** Shown in the shortcut list but read by the key reader itself (`Esc Esc`). */
  readonly isDisplayOnly?: boolean;
};

/**
 * The block kind letters after `a`, `A` and `s` (08-keymap), from the UI's table of kinds: every
 * kind inserts, a kind that holds blocks also wraps. `a p` / `A p` are `o` / `O` written like the
 * other kinds (UX KP1). The kinds that wrap are listed before the others that only insert.
 */
const letterKinds = [
  ...blockKinds.filter((kind) => kind === 'process'),
  ...wrapKinds,
  ...blockKinds.filter((kind) => kind !== 'process' && !isControlKind(kind)),
];

const insertBindings: ReadonlyArray<KeyBinding> = [
  ...letterKinds.flatMap((kind) => {
    const { letter } = blockKindUi[kind];
    return [
      { keys: `a ${letter}`, command: `block.insert.${kind}` },
      { keys: `A ${letter}`, command: `block.insertBefore.${kind}` },
      ...(isControlKind(kind) ? [{ keys: `s ${letter}`, command: `block.wrap.${kind}` }] : []),
    ];
  }),
  { keys: 'a c', command: 'block.insert.call' },
  { keys: 'A c', command: 'block.insertBefore.call' },
];

const visualWrapBindings: ReadonlyArray<KeyBinding> = wrapKinds.map((kind) => ({
  keys: `s ${blockKindUi[kind].letter}`,
  command: `block.wrap.${kind}`,
  mode: 'visual' as const,
}));

/** The key table of the MVP (08-keymap). Earlier entries win when keys and context match. */
export const keyBindings: ReadonlyArray<KeyBinding> = [
  // Move the selection.
  { keys: 'h', command: 'select.left' },
  { keys: 'ArrowLeft', command: 'select.left' },
  { keys: 'j', command: 'select.down' },
  { keys: 'ArrowDown', command: 'select.down' },
  { keys: 'k', command: 'select.up' },
  { keys: 'ArrowUp', command: 'select.up' },
  { keys: 'l', command: 'select.right' },
  { keys: 'ArrowRight', command: 'select.right' },
  { keys: 'Shift+ArrowUp', command: 'select.extendUp' },
  { keys: 'Shift+ArrowDown', command: 'select.extendDown' },
  { keys: '{', command: 'select.unitUp' },
  { keys: 'Ctrl+ArrowUp', command: 'select.unitUp' },
  { keys: '}', command: 'select.unitDown' },
  { keys: 'Ctrl+ArrowDown', command: 'select.unitDown' },
  { keys: 'Ctrl+ArrowLeft', command: 'select.branchLeft' },
  { keys: 'Ctrl+ArrowRight', command: 'select.branchRight' },
  { keys: 'g g', command: 'select.first' },
  { keys: 'G', command: 'select.last' },
  { keys: '[ [', command: 'select.previousDiagram' },
  { keys: 'Ctrl+Shift+ArrowLeft', command: 'select.previousDiagram' },
  { keys: '] ]', command: 'select.nextDiagram' },
  { keys: 'Ctrl+Shift+ArrowRight', command: 'select.nextDiagram' },
  { keys: 'v', command: 'select.visual' },
  { keys: 'V', command: 'select.visual' },
  { keys: 'Escape', command: 'select.parent', isDisplayOnly: true },
  { keys: 'Escape Escape', command: 'select.clear', isDisplayOnly: true },
  // Edit text.
  { keys: 'i', command: 'edit.textStart' },
  { keys: 'c c', command: 'edit.textClear' },
  { keys: 'Enter', command: 'edit.text' },
  { keys: 'F2', command: 'edit.text' },
  { keys: 'L', command: 'edit.branchLabel' },
  // The comment (M128 Q1): `gc` as in Vim, Shift+F2 as the notes of Excel.
  { keys: 'g c', command: 'edit.comment' },
  { keys: 'Shift+F2', command: 'edit.comment' },
  // Insert. On a branch label, o / O / x act on branches (interaction rules "분기 라벨 선택").
  { keys: 'o', command: 'branch.insert', selection: 'branchLabel' },
  { keys: 'O', command: 'branch.insertBefore', selection: 'branchLabel' },
  { keys: 'o', command: 'block.insert.process' },
  { keys: 'O', command: 'block.insertBefore.process' },
  ...insertBindings,
  // Headers and diagrams (interaction rules "새 Method로 빼기와 새 다이어그램").
  // On blocks `m` extracts them into a new Method; in a diagram without a header it first asks
  // whether to extract or to add a Method header (UX XM3). On a header it changes the kind.
  { keys: 'e', command: 'diagram.event' },
  { keys: 'm', command: 'diagram.method', selection: 'head' },
  { keys: 'm', command: 'diagram.extractMethod', args: { fromKey: true } },
  { keys: 'E', command: 'diagram.newEvent' },
  { keys: 'M', command: 'diagram.newMethod' },
  { keys: 'Shift+Delete', command: 'diagram.delete' },
  { keys: 'Shift+Backspace', command: 'diagram.delete' },
  // Move blocks, branches and (on a header) diagrams.
  { keys: 'Alt+h', command: 'edit.move.left' },
  { keys: 'Alt+ArrowLeft', command: 'edit.move.left' },
  { keys: 'Alt+j', command: 'edit.move.down' },
  { keys: 'Alt+ArrowDown', command: 'edit.move.down' },
  { keys: 'Alt+k', command: 'edit.move.up' },
  { keys: 'Alt+ArrowUp', command: 'edit.move.up' },
  { keys: 'Alt+l', command: 'edit.move.right' },
  { keys: 'Alt+ArrowRight', command: 'edit.move.right' },
  // The width of the diagram that holds the selection (UX UM2).
  { keys: '<', command: 'diagram.narrower' },
  { keys: '>', command: 'diagram.wider' },
  // Clipboard and delete. On a header, dd removes the header (08-keymap).
  { keys: 'd d', command: 'diagram.removeHead', selection: 'head' },
  { keys: 'y y', command: 'edit.copy' },
  { keys: 'Ctrl+C', command: 'edit.copy' },
  { keys: 'd d', command: 'edit.cut' },
  { keys: 'Ctrl+X', command: 'edit.cut' },
  { keys: 'p', command: 'edit.paste' },
  { keys: 'Ctrl+V', command: 'edit.paste' },
  { keys: 'P', command: 'edit.pasteBefore' },
  { keys: 'x', command: 'diagram.removeHead', selection: 'head' },
  { keys: 'Delete', command: 'diagram.removeHead', selection: 'head' },
  { keys: 'Backspace', command: 'diagram.removeHead', selection: 'head' },
  { keys: 'x', command: 'branch.delete', selection: 'branchLabel' },
  { keys: 'Delete', command: 'branch.delete', selection: 'branchLabel' },
  { keys: 'Backspace', command: 'branch.delete', selection: 'branchLabel' },
  { keys: 'x', command: 'edit.delete' },
  { keys: 'Delete', command: 'edit.delete' },
  { keys: 'Backspace', command: 'edit.delete' },
  // Undo.
  { keys: 'u', command: 'edit.undo' },
  { keys: 'Ctrl+Z', command: 'edit.undo' },
  { keys: 'U', command: 'edit.redo' },
  { keys: 'Ctrl+R', command: 'edit.redo' },
  { keys: 'Ctrl+Y', command: 'edit.redo' },
  { keys: 'Ctrl+Shift+Z', command: 'edit.redo' },
  // Wrap and unwrap.
  { keys: 'd s', command: 'block.unwrap' },
  // Fold (interaction rules 4). `f` alone folds; after `a`, `A` or `s` it is For (UX FB2).
  { keys: 'z a', command: 'view.fold.toggle' },
  { keys: 'f', command: 'view.fold.toggle' },
  { keys: 'z o', command: 'view.fold.open' },
  { keys: 'z c', command: 'view.fold.close' },
  { keys: 'z f', command: 'fold.make' },
  { keys: 'F', command: 'fold.make' },
  { keys: 'z d', command: 'fold.remove' },
  { keys: 'Ctrl+Shift+F', command: 'fold.remove' },
  // Calls: go to the called Method, or from a shown block to the Method's own (08-keymap).
  { keys: 'g d', command: 'call.goTo' },
  // File, view, help. The UI registers the palette, preferences and shortcut list commands.
  { keys: 'Ctrl+S', command: 'file.save' },
  { keys: 'Ctrl+Shift+S', command: 'file.saveAs' },
  // A shell command (R-EXP-03): the web shell prints through its print view.
  { keys: 'Ctrl+P', command: 'file.print' },
  { keys: '+', command: 'view.zoom.in' },
  { keys: '-', command: 'view.zoom.out' },
  { keys: '?', command: 'help.shortcuts' },
  { keys: 'Ctrl+Shift+P', command: 'edit.commandPalette' },
  { keys: 'F1', command: 'edit.commandPalette' },
  { keys: 'Ctrl+,', command: 'file.preferences' },
  // Selecting a range with v (08-keymap: Visual).
  { keys: 'j', command: 'select.extendDown', mode: 'visual' },
  { keys: 'ArrowDown', command: 'select.extendDown', mode: 'visual' },
  { keys: 'Shift+ArrowDown', command: 'select.extendDown', mode: 'visual' },
  { keys: 'k', command: 'select.extendUp', mode: 'visual' },
  { keys: 'ArrowUp', command: 'select.extendUp', mode: 'visual' },
  { keys: 'Shift+ArrowUp', command: 'select.extendUp', mode: 'visual' },
  { keys: 'y', command: 'edit.copy', mode: 'visual' },
  { keys: 'd', command: 'edit.cut', mode: 'visual' },
  { keys: 'x', command: 'edit.delete', mode: 'visual' },
  { keys: 'Delete', command: 'edit.delete', mode: 'visual' },
  ...visualWrapBindings,
];

/** The keys of a command as the shortcut list and menus show them, in table order. */
export function keysOf(
  bindings: ReadonlyArray<KeyBinding>,
  command: string,
): ReadonlyArray<string> {
  const keys: string[] = [];
  for (const binding of bindings) {
    if (binding.command === command && (binding.mode ?? 'normal') === 'normal') {
      if (!keys.includes(binding.keys)) {
        keys.push(binding.keys);
      }
    }
  }
  return keys;
}

/** The parts of a keyboard event the key reader needs. */
export type KeyInput = {
  readonly code: string;
  readonly shiftKey: boolean;
  readonly ctrlKey: boolean;
  readonly altKey: boolean;
  readonly metaKey: boolean;
};

const ignoredCodes = /^(Shift|Control|Alt|Meta|OS)(Left|Right)$|^CapsLock$|^NumLock$|^Lang\d$/;

const symbolKeys: Readonly<Record<string, readonly [string, string]>> = {
  BracketLeft: ['[', '{'],
  BracketRight: [']', '}'],
  Slash: ['/', '?'],
  Equal: ['=', '+'],
  Minus: ['-', '_'],
  Comma: [',', '<'],
  Period: ['.', '>'],
  Semicolon: [';', ':'],
  NumpadAdd: ['+', '+'],
  NumpadSubtract: ['-', '-'],
};

const namedKeys: Readonly<Record<string, string>> = {
  Enter: 'Enter',
  NumpadEnter: 'Enter',
  Escape: 'Escape',
  Delete: 'Delete',
  Backspace: 'Backspace',
  Tab: 'Tab',
  Space: 'Space',
  ArrowUp: 'ArrowUp',
  ArrowDown: 'ArrowDown',
  ArrowLeft: 'ArrowLeft',
  ArrowRight: 'ArrowRight',
  Home: 'Home',
  End: 'End',
  PageUp: 'PageUp',
  PageDown: 'PageDown',
};

/**
 * Turns a key event into a key of the table, or `null` for a modifier key alone.
 * Letters are read by their place on the keyboard (`KeyboardEvent.code`), so they work while a
 * Korean input method is on (03-editor 4). Cmd on a Mac counts as Ctrl.
 */
export function strokeOf(input: KeyInput): string | null {
  const { code, shiftKey } = input;
  if (ignoredCodes.test(code)) {
    return null;
  }
  const ctrl = input.ctrlKey || input.metaKey;
  const alt = input.altKey;
  const letter = /^Key([A-Z])$/.exec(code)?.[1];
  if (letter !== undefined) {
    if (ctrl) {
      return `Ctrl+${alt ? 'Alt+' : ''}${shiftKey ? 'Shift+' : ''}${letter}`;
    }
    const typed = shiftKey ? letter : letter.toLowerCase();
    return alt ? `Alt+${typed}` : typed;
  }
  const digit = /^(?:Digit|Numpad)(\d)$/.exec(code)?.[1];
  const symbol = symbolKeys[code];
  if (digit !== undefined || symbol !== undefined) {
    const typed = digit ?? (shiftKey ? symbol?.[1] : symbol?.[0]) ?? '';
    return `${ctrl ? 'Ctrl+' : ''}${alt ? 'Alt+' : ''}${typed}`;
  }
  const named = namedKeys[code] ?? (/^F\d{1,2}$/.test(code) ? code : null);
  if (named === null) {
    return null;
  }
  return `${ctrl ? 'Ctrl+' : ''}${alt ? 'Alt+' : ''}${shiftKey ? 'Shift+' : ''}${named}`;
}

/** What the key reader is in when a key comes. */
export type KeyContext = {
  readonly mode: 'normal' | 'visual';
  readonly selection: SelectionKind | null;
};

/** What a key does. */
export type KeyOutcome =
  /** Run this binding's command. */
  | { readonly kind: 'command'; readonly binding: KeyBinding }
  /** The first key of a two-key sequence: wait for the second (no time limit, UX K1). */
  | { readonly kind: 'pending'; readonly first: string }
  /** A waiting sequence ended by a key that does not continue it, or by Esc. Both are dropped. */
  | { readonly kind: 'cancelled'; readonly keys: string; readonly isEscape: boolean }
  /** No binding. */
  | { readonly kind: 'unbound'; readonly keys: string };

/**
 * Reads one key. `pending` is the first key of a sequence when one is waiting. Pure: the caller
 * keeps `pending` and the 0.4 s key hint timer.
 */
export function readKey(
  bindings: ReadonlyArray<KeyBinding>,
  pending: string | null,
  stroke: string,
  context: KeyContext,
): KeyOutcome {
  const usable = bindings.filter(
    (binding) =>
      binding.isDisplayOnly !== true &&
      (binding.mode ?? 'normal') === context.mode &&
      (binding.selection === undefined || binding.selection === context.selection),
  );
  if (pending !== null) {
    const keys = `${pending} ${stroke}`;
    const binding = usable.find((b) => b.keys === keys);
    return binding === undefined
      ? { kind: 'cancelled', keys, isEscape: stroke === 'Escape' }
      : { kind: 'command', binding };
  }
  if (usable.some((b) => b.keys.startsWith(`${stroke} `))) {
    return { kind: 'pending', first: stroke };
  }
  const binding = usable.find((b) => b.keys === stroke);
  return binding === undefined ? { kind: 'unbound', keys: stroke } : { kind: 'command', binding };
}

/** One row of the key hint: the second key and the command it runs in this context. */
export type KeyHintRow = { readonly step: string; readonly command: string };

/**
 * The rows of the key hint of a waiting first key: the second keys that run something in this
 * mode and selection. The rows of block kinds are in the toolbar's order (UX MI1), the others in
 * key order. The key reader moves through these rows and the hint draws
 * them, so both read this one list. Each row runs the same binding `readKey` finds for it.
 */
export function keyHintRows(
  bindings: ReadonlyArray<KeyBinding>,
  pending: string,
  context: KeyContext,
): ReadonlyArray<KeyHintRow> {
  const rows = new Map<string, KeyHintRow>();
  for (const binding of bindings) {
    if (
      binding.isDisplayOnly === true ||
      (binding.mode ?? 'normal') !== context.mode ||
      (binding.selection !== undefined && binding.selection !== context.selection) ||
      !binding.keys.startsWith(`${pending} `)
    ) {
      continue;
    }
    const step = binding.keys.slice(pending.length + 1);
    if (!rows.has(step)) {
      rows.set(step, { step, command: binding.command });
    }
  }
  const placeOf = (row: KeyHintRow): number => {
    const kind = blockKindOfCommand(row.command);
    return kind === null ? blockKindOrder.length : blockKindOrder.indexOf(kind);
  };
  return [...rows.values()].sort((a, b) => placeOf(a) - placeOf(b) || a.step.localeCompare(b.step));
}
