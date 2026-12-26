// What the command groups share: the dependencies, the small closures several groups use, and
// the helpers that look at the selection.
import type { PastedDocumentPort, PickerItem, WriteResult } from '../contracts';
import type { EditorMessage, RefusalMessage } from '../i18n/messages';
import type { BranchPlace, DocIndex } from '../model/doc-index';
import { branchesOf, indexDoc, isBranching, placeOf, seqOfBlock } from '../model/doc-index';
import type { ContainerNode, ContainerTree } from '../model/container-tree';
import { containerTreeOf, ownerOf } from '../model/container-tree';
import type { PutSpot } from '../model/tree-place';
import { spotOf } from '../model/tree-place';
import { branchOf, chainOf } from '../model/tree-targets';
import { drawnDiagrams } from '../navigation/navigate';
import type { After, ClipboardPort, EditorSession } from '../session/session';
import { created } from '../session/session';
import type { EditorState } from '../state/editor-state';
import type { Selection } from '../state/selection';
import {
  diagramOf,
  selectBlock,
  selectFold,
  selectRange,
  selectedBlocks,
} from '../state/selection';
import type { Applies } from './spec';
import type {
  Content,
  Diagram,
  HeadKind,
  Id,
  IdGenerator,
  OkResult,
  Place,
  Result,
  Side,
  View,
} from '@ariadne-nsd/core';
import {
  addDefaultBranch,
  andThen,
  canHaveLastBranch,
  convertIfToCase,
  insertBranch,
} from '@ariadne-nsd/core';

/** What the editor's commands need besides the session. */
export type CommandDeps = {
  readonly session: EditorSession;
  readonly clipboard: ClipboardPort;
  readonly save: () => Promise<WriteResult>;
  readonly saveAs: () => Promise<WriteResult>;
  /** Sets the zoom, keeping the selection (or the middle) in place on the screen. */
  readonly zoomTo: (zoom: number) => void;
  /**
   * Asks the user to choose one item of a list, such as the Method to call. Resolves the index,
   * or `null` when the list was closed. `active` is the item that starts active. `at` is the
   * client point the list opens at (a drop); without it, by the selection.
   */
  readonly pick: (
    title: EditorMessage,
    items: ReadonlyArray<PickerItem>,
    active: number,
    at?: { readonly x: number; readonly y: number },
  ) => Promise<number | null>;
  /**
   * Addition: the shell that opens a pasted document (R-WEB-11, UX JP1). Absent: pasted text is
   * always blocks.
   */
  readonly pastedDocument?: PastedDocumentPort;
  /**
   * Addition: asks whether to open a pasted document as a new document (UX JP2). Absent: opens
   * without asking.
   */
  readonly askPastedDocument?: () => Promise<'open' | 'text' | 'cancel'>;
};

export { blockKinds, wrapKinds } from '../block-kind-ui';

/** Reads `{ block: Id }` from command arguments. */
export function blockArg(args: unknown): Id | null {
  if (
    typeof args === 'object' &&
    args !== null &&
    'block' in args &&
    typeof args.block === 'string'
  ) {
    return args.block;
  }
  return null;
}

/** Whether command arguments say the command came from its key (`{ fromKey: true }`). */
export function isKeyArg(args: unknown): boolean {
  return typeof args === 'object' && args !== null && 'fromKey' in args && args.fromKey === true;
}

/** Something found, or why not. */
export type Found<T> = { readonly value: T } | { readonly reason: RefusalMessage };

/** The only selected block, or why there is none. */
export function oneBlock(index: DocIndex, selection: Selection | null): Found<Id> {
  const ids = selectedBlocks(index, selection);
  const [only] = ids;
  if (only === undefined) {
    return { reason: 'reason.nothingSelected' };
  }
  return ids.length === 1 ? { value: only } : { reason: 'reason.selectOneBlock' };
}

/** The branch a branch command acts on: the selected label, or the branch around the blocks. */
export function branchOfSelection(
  tree: ContainerTree,
  index: DocIndex,
  selection: Selection | null,
): Found<Id> {
  if (selection?.kind === 'branchLabel') {
    return index.branches.has(selection.branch)
      ? { value: selection.branch }
      : { reason: 'reason.notFound' };
  }
  if (selectedBlocks(index, selection).length === 0) {
    return { reason: 'reason.selectBranchLabel' };
  }
  const branch = branchOf(chainOf(tree, selection));
  return branch === null ? { reason: 'reason.selectInBranch' } : { value: branch };
}

/** The empty block of a branch just made: what fills the branch takes its place (UX BL2, BL3). */
export function emptyOfNewBranch(content: Content, branch: Id): Id {
  const [empty] = indexDoc(content).branches.get(branch)?.branch.body.blocks ?? [];
  return empty?.id ?? '';
}

/** `true` when found, otherwise the reason: the `when` of a command. */
export function appliesIf<T>(found: Found<T>): Applies {
  return 'value' in found ? true : found.reason;
}

/** What a delete removes: blocks of one sequence, a branch, a diagram. */
export type Deleted =
  | { readonly kind: 'blocks'; readonly ids: ReadonlyArray<Id> }
  | { readonly kind: 'branch'; readonly place: BranchPlace }
  | { readonly kind: 'diagram'; readonly diagram: Id };

/**
 * What selecting a block of a content selects as drawn: the block, or the outermost folded region
 * it is hidden in (interaction rules T2).
 */
function selectDrawn(content: Content, view: View, id: Id): Selection {
  let region: ContainerNode | null = null;
  let node = containerTreeOf({ content, view }).nodes.get(id)?.parent ?? null;
  while (node !== null) {
    if (node.kind === 'fold' && node.isFolded) {
      region = node;
    }
    node = node.parent;
  }
  return region === null ? selectBlock(indexDoc(content), id) : selectFold(region.ref, region.path);
}

/** The side diagram after one in drawn order, or the one before it. */
function diagramBeside(index: DocIndex, diagram: Id): Id | null {
  const order = drawnDiagrams(index);
  const at = order.indexOf(diagram);
  return order[at + 1] ?? order[at - 1] ?? null;
}

/** The start of a diagram: its header, or its first block when it has none. */
function selectStart(content: Content, view: View, diagram: Id | null): Selection | null {
  const there = content.diagrams.find((d) => d.id === diagram);
  if (there === undefined) {
    return null;
  }
  if (there.head !== null) {
    return { kind: 'head', diagram: there.id };
  }
  const first = there.body.blocks[0];
  return first === undefined ? null : selectDrawn(content, view, first.id);
}

/**
 * What is selected after a delete (interaction rules C3): the next thing at the same level, the
 * one before it, then what held them; what is folded away is selected as what is drawn in its
 * place. When the diagram goes with the blocks, the start of the one beside it. Worked out on
 * the document as it is before the command; `view` says what is folded.
 */
export function afterDelete(
  index: DocIndex,
  view: View,
  deleted: Deleted,
): (ok: OkResult) => After {
  switch (deleted.kind) {
    case 'blocks': {
      // The block after the range, the one before it, or what holds them.
      const [first] = deleted.ids;
      const last = deleted.ids.at(-1);
      if (first === undefined || last === undefined) {
        return () => ({});
      }
      const seq = seqOfBlock(index, first);
      const found =
        seq.seq.blocks[placeOf(index, last).index + 1] ??
        seq.seq.blocks[placeOf(index, first).index - 1];
      const next = found?.id ?? seq.holder;
      const { diagram } = placeOf(index, first);
      const beside = diagramBeside(index, diagram);
      return (ok) => {
        // A diagram left with neither a header nor content is gone (invariant 7).
        if (!ok.content.diagrams.some((d) => d.id === diagram)) {
          return { selection: selectStart(ok.content, view, beside) };
        }
        return next === null ? {} : { selection: selectDrawn(ok.content, view, next) };
      };
    }
    case 'branch': {
      const { place } = deleted;
      // The label next to the branch is selected, or nothing.
      return (ok) => {
        const after = indexDoc(ok.content).blocks.get(place.block.id)?.block;
        if (after === undefined || !isBranching(after)) {
          return { selection: null };
        }
        const branches = branchesOf(after);
        const next = branches[place.column] ?? branches[place.column - 1];
        return { selection: next === undefined ? null : { kind: 'branchLabel', branch: next.id } };
      };
    }
    case 'diagram': {
      const beside = diagramBeside(index, deleted.diagram);
      return (ok) => ({ selection: selectStart(ok.content, view, beside) });
    }
  }
}

/** Selects the touched blocks of a result as one range, when they are blocks of one sequence. */
export function selectTouched(content: Content, touched: ReadonlyArray<Id>): Selection | null {
  const index = indexDoc(content);
  const blocks = touched.filter((id) => index.blocks.has(id));
  const [first] = blocks;
  const last = blocks.at(-1);
  if (first === undefined || last === undefined) {
    return null;
  }
  return placeOf(index, first).owner === placeOf(index, last).owner
    ? selectRange(index, first, last)
    : selectBlock(index, first);
}

/** The diagram to insert into when nothing is selected: the last used one, or the first. */
export function currentDiagram(index: DocIndex, state: EditorState): Id | null {
  const last = diagramOf(index, state.lastSelected);
  if (last !== null && index.diagrams.has(last)) {
    return last;
  }
  return diagramOf(index, state.selection) ?? index.content.diagrams[0]?.id ?? null;
}

/**
 * What the Event or Method header command does on a selection (interaction rules "새 Method로
 * 빼기와 새 다이어그램").
 */
export type HeadAction =
  | { readonly kind: 'add'; readonly diagram: Id }
  | { readonly kind: 'change'; readonly diagram: Id };

/**
 * The Event or Method header command's action: on a header it changes the kind; in a diagram
 * without a header it gives it one. In a diagram with a header, on blocks, it does nothing: `m`
 * there (and everywhere on blocks) is "새 Method로 빼기", a command of its own (UX XM3), and an
 * Event cannot be called, so `e` does not extract.
 */
export function headAction(
  index: DocIndex,
  selection: Selection | null,
  kind: HeadKind,
): Found<HeadAction> {
  if (selection === null) {
    return { reason: 'reason.nothingSelected' };
  }
  if (selection.kind === 'head') {
    return index.diagrams.get(selection.diagram)?.head?.kind === kind
      ? { reason: kind === 'method' ? 'reason.alreadyMethod' : 'reason.alreadyEvent' }
      : { value: { kind: 'change', diagram: selection.diagram } };
  }
  const diagram = diagramOf(index, selection);
  if (diagram === null) {
    return { reason: 'reason.unsupported' };
  }
  if ((index.diagrams.get(diagram)?.head ?? null) === null) {
    return { value: { kind: 'add', diagram } };
  }
  return { reason: kind === 'method' ? 'reason.hasHead' : 'reason.eventNotExtracted' };
}

/** The Methods of the document in drawn order: the list a call block's target is chosen from. */
export function methodsOf(index: DocIndex): ReadonlyArray<Diagram> {
  return drawnDiagrams(index).flatMap((id) => {
    const diagram = index.diagrams.get(id);
    return diagram?.head?.kind === 'method' ? [diagram] : [];
  });
}

/**
 * Puts blocks at a place of a content: a new block, a call block, pasted blocks, dragged blocks.
 * Without `besideEmpty` an empty block at the place gives up its place.
 */
export type PutOp = (
  content: Content,
  place: Place & { readonly besideEmpty?: boolean },
  ids: IdGenerator,
) => Result;

/** What every command group shares: the dependencies and the closures several groups use. */
export type CommandContext = {
  readonly deps: CommandDeps;
  readonly session: EditorSession;
  readonly index: () => DocIndex;
  readonly content: () => Content;
  readonly intoMissingDefault: (
    caseBlock: Id,
    op: (made: Content, empty: Id, ids: IdGenerator) => Result,
    after?: After | ((ok: OkResult) => After),
  ) => boolean;
  readonly insertWhen: (side: Side) => (state: EditorState) => Applies;
  /**
   * Inserts a branch beside `branch`, turning an If into a Case (M87 F6), and opens its label.
   * `fill` changes the new branch in the same undo step (an insert or a paste on a branch label,
   * UX BL3, BL2). `afterFill`, given what `fill` made, says what comes next instead of the label
   * (a call block whose name is typed first).
   */
  readonly runInsertBranch: (
    branch: Id,
    side: Side,
    fill?: (made: Content, branch: Id, ids: IdGenerator) => Result,
    /** What comes after what filled the branch, instead of selecting the branch and opening its label. */
    afterFill?: After | ((ok: OkResult) => After),
  ) => boolean;
  /**
   * Puts blocks at a spot of the insertion table (interaction rules "삽입 위치", C2), in one undo
   * step: at the place; into a new branch made beside a branch label (`side` of it); into the
   * default branch made for the empty default cell. Inserting, pasting and dropping share it.
   * Returns whether the document took the change.
   */
  readonly putAt: (
    spot: PutSpot,
    side: Side,
    op: PutOp,
    after?: After | ((ok: OkResult) => After),
    /** In a new branch: `label` selects the branch and opens its label; `filled` applies `after` to what was put in. */
    inBranch?: 'label' | 'filled',
  ) => boolean;
  /** The paste in flight: saving waits for it. */
  readonly pasting: { pending: Promise<void> };
};

/** Makes the context the command groups share. */
export function commandContext(deps: CommandDeps): CommandContext {
  const { session } = deps;
  const index = (): DocIndex => session.index();
  const content = (): Content => session.state.doc.content;

  /** Puts the result of `op` into the empty default branch made for a Case (UX CD1). */
  const intoMissingDefault = (
    caseBlock: Id,
    op: (made: Content, empty: Id, ids: IdGenerator) => Result,
    after: After | ((ok: OkResult) => After) = {},
  ): boolean => {
    // One generator for both steps, so the second never reuses an id of the first.
    const ids = session.ids();
    return session.commit(
      andThen(addDefaultBranch(content(), { block: caseBlock, ids }), (made) => {
        const empty = made.touched[1];
        return empty === undefined ? made : op(made.content, empty, ids);
      }),
      after,
    );
  };

  const insertWhen =
    (side: Side) =>
    (state: EditorState): Applies => {
      // Where the table of places has a spot. Below a header is the start of its body
      // (M87 F4); above it there is nothing.
      const current = state.selection === null ? currentDiagram(index(), state) : null;
      const spot = spotOf(session.tree(), state.selection, side, current);
      if (spot.kind !== 'nowhere') {
        return true;
      }
      return spot.reason === 'aboveHead' ? 'reason.notOnHead' : 'reason.nothingSelected';
    };

  const runInsertBranch: CommandContext['runInsertBranch'] = (branch, side, fill, afterFill) => {
    const place = index().branches.get(branch);
    const ids = session.ids();
    // The new branch filled in the same step. With `afterFill` the result names what filled it.
    const filled = (result: Result): Result =>
      fill === undefined
        ? result
        : andThen(
            result,
            (made) => {
              const [madeBranch] = made.touched;
              return madeBranch === undefined ? made : fill(made.content, madeBranch, ids);
            },
            afterFill === undefined ? 'first' : 'next',
          );
    // The new branch is selected and its label opens; one without a label is only selected (M84 B1).
    const after = afterFill ?? created;
    if (place?.block.kind === 'if') {
      // An If has two branches: it becomes a Case with a new branch at once, one undo step, and
      // the status bar says so (M87 F6).
      const block = place.block.id;
      const isConverted = session.commit(filled(convertIfToCase(content(), { block, ids })), after);
      if (isConverted) {
        session.notify('notice.convertedIfToCase');
      }
      return isConverted;
    }
    const isApplied = session.commit(filled(insertBranch(content(), { branch, side, ids })), after);
    // After the last branch (a default, a finally) the new branch goes before it, as `O` would
    // put it: said in the words of the kind.
    if (isApplied && place?.isDefault === true && side === 'after') {
      const block = place.block;
      if (canHaveLastBranch(block)) {
        session.notify(`notice.defaultStaysLast.${block.kind}`);
      }
    }
    return isApplied;
  };

  /** `after` with the folded body or branch that holds the block `to` unfolded, if it is folded. */
  const unfolding = (
    to: Id,
    after: After | ((ok: OkResult) => After),
  ): After | ((ok: OkResult) => After) => {
    const node = session.tree().nodes.get(to);
    const owner = node === undefined ? null : ownerOf(node);
    if (owner === null || !owner.isFolded || owner.path.length > 0) {
      return after;
    }
    const { view } = session.state.doc;
    const unfolded: View = { ...view, folded: view.folded.filter((entry) => entry !== owner.ref) };
    return typeof after === 'function'
      ? (ok) => ({ ...after(ok), view: unfolded })
      : { ...after, view: unfolded };
  };

  const putAt: CommandContext['putAt'] = (spot, side, op, after = {}, inBranch = 'label') => {
    switch (spot.kind) {
      case 'place':
        // Blocks put into a folded body or branch (the folded row was selected, or dropped on)
        // unfold it in the same undo step, so they are seen (M101 Q2).
        return session.commit(
          op(content(), spot.place, session.ids()),
          unfolding(spot.place.to, after),
        );
      case 'newBranch':
        // What is put takes the place of the new branch's empty block.
        return runInsertBranch(
          spot.branch,
          spot.side,
          (made, branch, ids) =>
            op(made, { to: emptyOfNewBranch(made, branch), side: 'after' }, ids),
          inBranch === 'filled' ? after : undefined,
        );
      case 'defaultCell':
        return intoMissingDefault(
          spot.block,
          (made, empty, ids) => op(made, { to: empty, side: 'after' }, ids),
          after,
        );
    }
  };

  return {
    deps,
    session,
    index,
    content,
    intoMissingDefault,
    insertWhen,
    runInsertBranch,
    putAt,
    pasting: { pending: Promise.resolve() },
  };
}

/** Whether the diagrams are arranged by hand (UX DG1): one with a place is enough. */
export function isArrangedByHand(content: Content): boolean {
  return content.diagrams.some((each) => each.position !== undefined);
}
