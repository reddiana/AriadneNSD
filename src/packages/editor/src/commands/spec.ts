// Building command specs (03-editor 5): the shared parts of the editor's command lists.
import type {
  CommandContext,
  CommandSpec,
  ContextTitle,
  MenuPlace,
  ToolbarPlace,
} from '../contracts';
import type { Message, RefusalMessage } from '../i18n/messages';
import { isMessageKey } from '../i18n/messages';
import type { EditorState } from '../state/editor-state';
import type { Selection, SelectionKind } from '../state/selection';
import type { Row } from './command-table';
import { contextOf } from './command-table';

/** The catalog title of a command id: `command.<id>`. */
export function commandTitle(id: string): Message {
  const key = `command.${id}`;
  return isMessageKey(key) ? key : id;
}

/** `true` when a command applies, otherwise why not. */
export type Applies = true | RefusalMessage;

/** What a command is made of. */
export type SpecParts = {
  readonly edits: boolean;
  readonly when: (state: EditorState, ctx: CommandContext) => Applies;
  readonly run: (state: EditorState, args: unknown, ctx: CommandContext) => void | Promise<void>;
  readonly menu?: MenuPlace;
  readonly toolbar?: ToolbarPlace;
  /**
   * The command's row of the table of commands (interaction rules "명령마다 받는 대상"). The
   * kinds of selection its context-menu entry shows for come from it, unless `context` says.
   */
  readonly row?: Row;
  readonly context?: ReadonlyArray<SelectionKind>;
  /** Whether the context menu shows it for the selection now (`CommandSpec.inContext`). */
  readonly inContext?: (state: EditorState) => boolean;
  /** Its title in the context menu for the selection now (`CommandSpec.contextTitle`). */
  readonly contextTitle?: (state: EditorState) => ContextTitle | null;
  readonly title?: Message | ((ctx: CommandContext) => Message);
  readonly checked?: (state: EditorState) => boolean;
  /** No list of commands shows it (`CommandSpec.isHidden`). */
  readonly isHidden?: true;
  /**
   * The command also works on blocks shown inside an opened call block (R-EDIT-15). Other
   * commands that change the document refuse there: those blocks are the Method's, and editing
   * them would change every call of it (UX Q13).
   */
  readonly onPeek?: boolean;
};

/** Whether the selection is something shown inside an opened call block. */
export function isInsidePeek(selection: Selection | null): boolean {
  return (
    selection?.kind === 'peek' || (selection?.kind === 'fold' && (selection.path ?? []).length > 0)
  );
}

/** Makes a command spec. */
export function spec(id: string, parts: SpecParts): CommandSpec {
  const checked = parts.checked;
  const inContext = parts.inContext;
  const contextTitle = parts.contextTitle;
  // A command that only looks, or says so, also acts inside an opened call block (C5).
  const context =
    parts.context ??
    (parts.row === undefined
      ? undefined
      : contextOf(parts.row, !parts.edits || parts.onPeek === true));
  return {
    id,
    title: parts.title ?? commandTitle(id),
    keys: [],
    edits: parts.edits,
    when: (ctx) =>
      parts.edits && parts.onPeek !== true && isInsidePeek(ctx.state.selection)
        ? 'reason.peekReadOnly'
        : parts.when(ctx.state, ctx),
    run: (ctx, args) => parts.run(ctx.state, args, ctx),
    ...(parts.menu === undefined ? {} : { menu: parts.menu }),
    ...(parts.toolbar === undefined ? {} : { toolbar: parts.toolbar }),
    ...(context === undefined ? {} : { context }),
    ...(checked === undefined ? {} : { checked: (ctx: CommandContext) => checked(ctx.state) }),
    ...(parts.isHidden === undefined ? {} : { isHidden: parts.isHidden }),
    ...(inContext === undefined
      ? {}
      : { inContext: (ctx: CommandContext) => inContext(ctx.state) }),
    ...(contextTitle === undefined
      ? {}
      : { contextTitle: (ctx: CommandContext) => contextTitle(ctx.state) }),
  };
}

/** A command that always applies. */
export const always = (): Applies => true;
