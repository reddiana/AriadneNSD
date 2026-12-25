// What the context menu holds for a selection (05-editing-commands "컨텍스트 메뉴", UX CM2): the
// block icons of its strip, the buttons at its top and the lines of its list. The order of the
// lines is one table for every kind of selection, so a command keeps its place among the others.

import { toolbarBlockKinds } from './command-ids';
import type { CommandView, MessageFormatter } from './command-view';
import type { DropdownItem } from './dropdown';
import type {
  CommandRegistry,
  ContextIcon,
  InsertMode,
  MenuId,
  SelectionKind,
  ToolbarBlockKind,
} from './engine-api';
import { blockKinds, toolbarKinds } from './engine-api';
import { menuEntries } from './menu-model';

/** The block kinds of the strip: the toolbar's, then those with no toolbar icon (Try). */
export const stripKinds: ReadonlyArray<ToolbarBlockKind> = [
  ...toolbarBlockKinds,
  ...blockKinds.filter((kind) => !toolbarKinds.includes(kind)),
];

/** The command of a block icon in a mode. A kind that cannot wrap has none for `wrap`. */
export function stripCommandId(kind: ToolbarBlockKind, mode: InsertMode): string {
  const prefix = { below: 'insert', above: 'insertBefore', wrap: 'wrap' }[mode];
  return `block.${prefix}.${kind}`;
}

/** The mode of the keys held down, as on the toolbar (UX W2): Shift above, Ctrl around. */
export function heldMode(keys: {
  readonly shiftKey: boolean;
  readonly ctrlKey: boolean;
  readonly metaKey: boolean;
}): InsertMode | null {
  return keys.ctrlKey || keys.metaKey ? 'wrap' : keys.shiftKey ? 'above' : null;
}

/** One line of the list. */
export type ContextLine =
  | { readonly kind: 'command'; readonly command: CommandView; readonly title: string }
  | {
      readonly kind: 'submenu';
      readonly title: string;
      readonly items: ReadonlyArray<DropdownItem>;
    }
  /** The moves as arrow buttons on one line, so a move can be made again and again. */
  | { readonly kind: 'move'; readonly commands: ReadonlyArray<CommandView> };

/** What the context menu calls a command, and the picture on its button. */
export type ContextFace = { readonly title: string; readonly icon: ContextIcon | null };

/** The commands that say in the context menu what they act on now (`CommandSpec.contextTitle`). */
export function contextFaces(
  registry: CommandRegistry,
  format: MessageFormatter,
): ReadonlyMap<string, ContextFace> {
  const ctx = registry.context();
  return new Map(
    registry.list().flatMap((spec): [string, ContextFace][] => {
      const face = spec.contextTitle?.(ctx) ?? null;
      if (face === null) return [];
      const { title, of, icon = null } = face;
      const message = typeof title === 'string' ? { key: title } : title;
      const named =
        of === undefined
          ? title
          : { ...message, params: { ...message.params, name: format(`block.${of}`) } };
      return [[spec.id, { title: format(named), icon }]];
    }),
  );
}

const moveLine = 'move';
const pasteLine = 'paste';
const wrapLine = 'wrap';

/**
 * The lines of the list, group by group. The first group is what a call block is for; the last is
 * alone, since it takes the whole diagram away.
 */
const lineTable = {
  call: ['call.goTo', 'call.makeMethod', 'call.setTarget'],
  edit: ['edit.text', 'edit.cut', 'edit.copy', pasteLine, 'edit.delete', moveLine],
  structure: [
    wrapLine,
    'block.unwrap',
    'view.fold.toggle',
    'fold.make',
    'fold.remove',
    'diagram.extractMethod',
    'branch.convertCaseToIf',
    'branch.addFinally',
    'diagram.event',
    'diagram.method',
    'diagram.inlineMethod',
    'diagram.autoWidth',
    'diagram.autoArrange',
  ],
  whole: ['diagram.delete'],
} as const satisfies Readonly<Record<string, ReadonlyArray<string>>>;

/** The moves, as the two pairs of arrow buttons. */
const movePairs = [
  ['edit.move.up', 'edit.move.down'],
  ['edit.move.left', 'edit.move.right'],
] as const;

/** Cut, copy and paste keep their lines when they do not apply, as in the menus of the system. */
const clipboardIds: ReadonlySet<string> = new Set([
  'edit.cut',
  'edit.copy',
  'edit.paste',
  'edit.pasteBefore',
]);

/** The buttons at the top of the menu, where there is no strip. */
const branchTiles = ['branch.insertBefore', 'branch.insert'];
const canvasTiles = ['diagram.newMethod', 'diagram.newEvent'];

/** The menus a right click on the empty canvas shows below its own commands (UX CM1). */
const canvasMenus: ReadonlyArray<MenuId> = ['file', 'help'];

const stripIds: ReadonlySet<string> = new Set(
  stripKinds.flatMap((kind) =>
    (['below', 'above', 'wrap'] as const).map((mode) => stripCommandId(kind, mode)),
  ),
);

const tableIds: ReadonlySet<string> = new Set<string>([
  ...Object.values(lineTable).flat(),
  ...movePairs.flat(),
  ...clipboardIds,
  ...stripIds,
  ...branchTiles,
]);

/** The block icons for a selection. */
export type StripModel = {
  /** Whether icons can also insert above and wrap: the strip then has the mode buttons. */
  readonly hasModes: boolean;
  /**
   * The command of an icon in a mode, `undefined` for a kind that cannot wrap. With a key held
   * (`isHeld`) an icon that has no such command inserts, as on the toolbar.
   */
  readonly commandOf: (
    kind: ToolbarBlockKind,
    mode: InsertMode,
    isHeld: boolean,
  ) => CommandView | undefined;
};

/** Everything the context menu shows for a kind of selection. */
export type ContextMenuModel = {
  readonly strip: StripModel | null;
  /** The commands shown as buttons with a picture at the top. */
  readonly tiles: ReadonlyArray<CommandView>;
  readonly groups: ReadonlyArray<ReadonlyArray<ContextLine>>;
};

/** What `contextMenuModel` needs besides the commands. */
export type ContextMenuInput = {
  readonly commands: ReadonlyArray<CommandView>;
  /** The kind of the selection; `null` on the empty canvas. */
  readonly kind: SelectionKind | null;
  readonly faces: ReadonlyMap<string, ContextFace>;
  /** Shift is held, or the strip inserts above: paste goes above too. */
  readonly isAbove: boolean;
  /**
   * The moves shown (`shownMoves` when the menu opened). They stay while it is open, so the arrow
   * buttons keep their places when a move can go no further.
   */
  readonly moves: ReadonlyArray<string>;
  readonly submenuTitle: (submenu: string) => string;
  readonly wrapTitle: string;
};

/** The moves to show: each pair of which one applies now. */
export function shownMoves(
  commands: ReadonlyArray<CommandView>,
  kind: SelectionKind | null,
): ReadonlyArray<string> {
  const applying = new Set(
    commands
      .filter((command) => command.isEnabled && kind !== null && command.context.includes(kind))
      .map((command) => command.id),
  );
  return movePairs.filter((pair) => pair.some((id) => applying.has(id))).flat();
}

/** Builds the context menu. A command that does not apply is left out (UX CM2 Q3). */
export function contextMenuModel(input: ContextMenuInput): ContextMenuModel {
  const { commands, kind, faces } = input;
  const byId = new Map(commands.map((command) => [command.id, command]));
  const line = (command: CommandView): ContextLine => ({
    kind: 'command',
    command,
    title: faces.get(command.id)?.title ?? command.title,
  });
  if (kind === null) {
    return {
      strip: null,
      tiles: canvasTiles.flatMap((id) => {
        const command = byId.get(id);
        return command?.isEnabled === true ? [command] : [];
      }),
      groups: [
        [byId.get('edit.paste')].flatMap((paste) => (paste === undefined ? [] : [line(paste)])),
        ...canvasGroups(commands, line, input.submenuTitle),
      ].filter((group) => group.length > 0),
    };
  }

  const inContext = (id: string): CommandView | undefined => {
    const command = byId.get(id);
    return command?.context.includes(kind) === true ? command : undefined;
  };
  const shown = (id: string): CommandView | undefined => {
    const command = inContext(id);
    return command?.isEnabled === true || clipboardIds.has(id) ? command : undefined;
  };
  const linesOf = (id: string): ReadonlyArray<ContextLine> => {
    switch (id) {
      case moveLine: {
        const moves = input.moves.flatMap((move) => inContext(move) ?? []);
        return moves.length === 0 ? [] : [{ kind: 'move', commands: moves }];
      }
      case wrapLine: {
        // Where the strip has the mode "감싸기" the menu needs no list of its own.
        const wraps =
          kind === 'branchLabel'
            ? stripKinds.flatMap((one) => shown(stripCommandId(one, 'wrap')) ?? [])
            : [];
        return wraps.length === 0
          ? []
          : [
              {
                kind: 'submenu',
                title: input.wrapTitle,
                items: wraps.map((command) => ({ kind: 'command', group: 0, command })),
              },
            ];
      }
      case pasteLine: {
        // A header has one place to paste, whatever the strip says.
        const above = input.isAbove && kind !== 'head' ? shown('edit.pasteBefore') : undefined;
        const command = above ?? shown('edit.paste');
        return command === undefined ? [] : [line(command)];
      }
      default: {
        const command = shown(id);
        return command === undefined ? [] : [line(command)];
      }
    }
  };
  // A command that names this kind of selection but has no line in the table still shows.
  const others = commands.filter(
    (command) => command.menu !== null && !tableIds.has(command.id) && shown(command.id),
  );
  const { call, edit, structure, whole } = lineTable;
  return {
    strip: stripOf(kind, inContext),
    tiles: branchTiles.flatMap((id) => shown(id) ?? []),
    groups: [
      call.flatMap(linesOf),
      edit.flatMap(linesOf),
      [...structure.flatMap(linesOf), ...others.map(line)],
      whole.flatMap(linesOf),
    ].filter((group) => group.length > 0),
  };
}

/** The strip, where a new block can go in beside or into the selection. */
function stripOf(
  kind: SelectionKind,
  inContext: (id: string) => CommandView | undefined,
): StripModel | null {
  // Beside a branch label a branch goes in, not a block: the menu has its two buttons for that.
  const hasPlace = stripKinds.some(
    (one) => inContext(stripCommandId(one, 'below'))?.isEnabled === true,
  );
  if (kind === 'branchLabel' || !hasPlace) return null;
  return {
    hasModes: stripKinds.some((one) => inContext(stripCommandId(one, 'wrap')) !== undefined),
    commandOf: (one, mode, isHeld) =>
      inContext(stripCommandId(one, mode)) ??
      (isHeld ? inContext(stripCommandId(one, 'below')) : undefined),
  };
}

/** The File and Help menus in one list, for the empty canvas. */
function canvasGroups(
  commands: ReadonlyArray<CommandView>,
  line: (command: CommandView) => ContextLine,
  submenuTitle: (submenu: string) => string,
): ReadonlyArray<ReadonlyArray<ContextLine>> {
  return canvasMenus.flatMap((menu) => {
    const groups = new Map<number, ContextLine[]>();
    for (const entry of menuEntries(commands, menu)) {
      const group = groups.get(entry.group) ?? [];
      groups.set(entry.group, group);
      group.push(
        entry.kind === 'command'
          ? line(entry.command)
          : {
              kind: 'submenu',
              title: submenuTitle(entry.submenu),
              items: entry.commands.map((command) => ({ kind: 'command', group: 0, command })),
            },
      );
    }
    return [...groups.values()];
  });
}
