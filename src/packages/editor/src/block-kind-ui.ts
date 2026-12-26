// How the editor's UI offers each creatable block kind (ADR-0055, 06-web 7, 08-keymap):
// its letter after `a`, `A` and `s`, whether it has a toolbar button, and the toolbar and menu
// order. Kept in `editor`, not in core's table: keys and buttons are screen choices.
import type { NewBlockKind, WrapKind } from '@ariadne-nsd/core';
import { isControlKind } from '@ariadne-nsd/core';

/** One creatable block kind's key letter. */
export type BlockKindUi = {
  /** The second key after `a` (insert below), `A` (insert above) and, for control blocks, `s` (wrap). */
  readonly letter: string;
  /** Whether the toolbar has an icon for it (the Try block has none, ADR-0058). */
  readonly hasToolbarIcon: boolean;
};

/**
 * Every creatable block kind in toolbar and menu order (06-web 7): the five, then the endless
 * loop, exit and parallel blocks (sketch M84 B2). Adding a kind to core's table fails to compile
 * until it is placed here.
 */
export const blockKindUi = {
  // `a p` / `A p` are `o` / `O` written like the other kinds (UX KP1).
  process: { letter: 'p', hasToolbarIcon: true },
  if: { letter: 'i', hasToolbarIcon: true },
  // `s`, not `k`: the key hint uses `j` / `k` to move between its rows (the second key is never `j` or `k`).
  case: { letter: 's', hasToolbarIcon: true },
  while: { letter: 'w', hasToolbarIcon: true },
  doWhile: { letter: 'd', hasToolbarIcon: true },
  // UX EL1 · XB1 · PB1: `e` endless loop, `x` exit, `t` parallel (thread, together).
  endless: { letter: 'e', hasToolbarIcon: true },
  exit: { letter: 'x', hasToolbarIcon: true },
  parallel: { letter: 't', hasToolbarIcon: true },
  // R-BLK-16: `y` (tr-y), since `t` is the parallel block's.
  try: { letter: 'y', hasToolbarIcon: false },
} as const satisfies Readonly<Record<NewBlockKind, BlockKindUi>>;

/** The creatable block kinds in toolbar and menu order. */
export const blockKinds = Object.keys(blockKindUi) as ReadonlyArray<NewBlockKind>;

/** The kinds with an icon in the toolbar, in order. */
export const toolbarKinds: ReadonlyArray<NewBlockKind> = blockKinds.filter(
  (kind) => blockKindUi[kind].hasToolbarIcon,
);

/** The kinds a selection can be wrapped in, in toolbar and menu order. */
export const wrapKinds: ReadonlyArray<WrapKind> = blockKinds.filter((kind): kind is WrapKind =>
  isControlKind(kind),
);

/** A block kind the UI can put in: the creatable kinds and the call block. */
type InsertKind = NewBlockKind | 'call';

/**
 * The one order of the block kinds wherever the UI lists them (UX MI1): the toolbar's icons, with
 * the call block last, then the kinds without a toolbar icon (Try).
 */
export const blockKindOrder: ReadonlyArray<InsertKind> = [
  ...toolbarKinds,
  'call',
  ...blockKinds.filter((kind) => !toolbarKinds.includes(kind)),
];

/**
 * The block kind a command puts in or wraps in (`block.insert.<kind>`, `block.insertBefore.<kind>`,
 * `block.wrap.<kind>`), or `null` for the others. Its row in a popup menu has the kind's icon.
 */
export function blockKindOfCommand(id: string): InsertKind | null {
  const name = /^block\.(?:insert|insertBefore|wrap)\.(\w+)$/.exec(id)?.[1];
  return blockKindOrder.find((kind) => kind === name) ?? null;
}
