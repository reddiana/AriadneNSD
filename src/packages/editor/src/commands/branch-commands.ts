// The branch commands.
import type { CommandSpec } from '../contracts';
import { created } from '../session/session';
import type { EditorState } from '../state/editor-state';
import { ancestorsOf } from '../model/doc-index';
import { selectedBlocks } from '../state/selection';
import type { Applies } from './spec';
import { spec } from './spec';
import type { Id, Side, StackBranchingKind } from '@ariadne-nsd/core';
import {
  addFinally,
  convertCaseToIf,
  convertIfToCase,
  deleteBranch,
  hasBranchStack,
} from '@ariadne-nsd/core';
import type { EditorMessage } from '../i18n/messages';
import type { CommandContext } from './command-helpers';
import {
  afterDelete,
  appliesIf,
  blockArg,
  branchOfSelection,
  oneBlock,
  selectTouched,
} from './command-helpers';

export function branchCommands(ctx: CommandContext) {
  const { session, index, content, runInsertBranch } = ctx;

  // Branches.
  const branchInsertSpec = (
    side: Side,
    id: 'branch.insert' | 'branch.insertBefore',
    order: number,
  ): CommandSpec => {
    /** The kind of the block whose branches are stacked, when the selection is in one of them. */
    const stackOf = (state: EditorState): StackBranchingKind | null => {
      const branch = branchOfSelection(session.tree(), index(), state.selection);
      const block = 'value' in branch ? index().branches.get(branch.value)?.block : undefined;
      return block !== undefined && hasBranchStack(block) ? block.kind : null;
    };
    // Stacked branches run downwards: on one the command says so in the words of its kind
    // (a Try: "catch below", "catch above").
    const titleOf = (state: EditorState): EditorMessage => {
      const stack = stackOf(state);
      return stack === null ? `command.${id}` : `command.${id}.${stack}`;
    };
    return spec(id, {
      edits: true,
      when: (state) => appliesIf(branchOfSelection(session.tree(), index(), state.selection)),
      run: (state) => {
        const branch = branchOfSelection(session.tree(), index(), state.selection);
        if ('value' in branch) {
          runInsertBranch(branch.value, side);
        }
      },
      menu: { menu: 'diagram', group: 3, order },
      context: ['branchLabel'],
      title: ({ state }) => titleOf(state),
      contextTitle: (state) => ({
        title: titleOf(state),
        icon:
          stackOf(state) === null
            ? side === 'before'
              ? 'branch.left'
              : 'branch.right'
            : side === 'before'
              ? 'branch.above'
              : 'branch.below',
      }),
    });
  };

  const branchDeleteSpec = spec('branch.delete', {
    edits: true,
    when: (state) => appliesIf(branchOfSelection(session.tree(), index(), state.selection)),
    run: (state) => {
      const branch = branchOfSelection(session.tree(), index(), state.selection);
      const place = 'value' in branch ? index().branches.get(branch.value) : undefined;
      if (place === undefined) {
        return;
      }
      session.commit(
        deleteBranch(content(), { branch: place.branch.id }),
        afterDelete(index(), state.doc.view, { kind: 'branch', place }),
      );
    },
    // Not in the context menu: Delete there does the same and shows its key (UX CM2).
    menu: { menu: 'diagram', group: 3, order: 3 },
  });

  /** The If or Case a convert command acts on: the argument, the selected block or label. */
  const convertTarget = (state: EditorState, args: unknown): Id | null => {
    const fromArgs = blockArg(args);
    if (fromArgs !== null) {
      return fromArgs;
    }
    const selection = state.selection;
    if (selection?.kind === 'branchLabel') {
      return index().branches.get(selection.branch)?.block.id ?? null;
    }
    const block = oneBlock(index(), selection);
    return 'value' in block ? block.value : null;
  };

  const convertIfSpec = spec('branch.convertIfToCase', {
    edits: true,
    when: (state) => {
      const id = convertTarget(state, undefined);
      return id !== null && index().blocks.get(id)?.block.kind === 'if' ? true : 'reason.notIf';
    },
    run: (state, args) => {
      const block = convertTarget(state, args);
      if (block === null) {
        return;
      }
      session.commit(convertIfToCase(content(), { block, ids: session.ids() }), created);
    },
  });

  /** Whether "Case를 If로 바꾸기" applies: a Case with one branch and the default (UX MD3). */
  const convertCaseWhen = (state: EditorState): Applies => {
    const id = convertTarget(state, undefined);
    const block = id === null ? undefined : index().blocks.get(id)?.block;
    return block?.kind === 'case' && block.arms.length === 1 && block.otherwise !== null
      ? true
      : 'reason.notConvertible';
  };

  // No longer asked after deleting a branch: a command of its own (M87 F6).
  const convertCaseSpec = spec('branch.convertCaseToIf', {
    edits: true,
    when: convertCaseWhen,
    run: (state, args) => {
      const block = convertTarget(state, args);
      if (block !== null) {
        session.commit(convertCaseToIf(content(), { block }));
      }
    },
    menu: { menu: 'diagram', group: 3, order: 4 },
    context: ['blocks', 'branchLabel'],
    inContext: (state) => convertCaseWhen(state) === true,
  });

  /**
   * The Try "finally 더하기" acts on: the selected Try, the Try of a selected catch or finally
   * label, or the nearest Try around the selected blocks (R-BLK-16).
   */
  const tryTarget = (state: EditorState, args: unknown): Id | null => {
    const fromArgs = blockArg(args);
    if (fromArgs !== null) {
      return fromArgs;
    }
    const selection = state.selection;
    if (selection?.kind === 'branchLabel') {
      const block = index().branches.get(selection.branch)?.block;
      return block?.kind === 'try' ? block.id : null;
    }
    const [focus] = selectedBlocks(index(), selection).slice(-1);
    if (focus === undefined) {
      return null;
    }
    return (
      ancestorsOf(index(), focus).find((id) => index().blocks.get(id)?.block.kind === 'try') ?? null
    );
  };

  const addFinallyWhen = (state: EditorState, args?: unknown): Applies => {
    const id = tryTarget(state, args);
    const block = id === null ? undefined : index().blocks.get(id)?.block;
    if (block?.kind !== 'try') {
      return 'reason.notTry';
    }
    return block.finally === null ? true : 'reason.hasFinally';
  };

  const addFinallySpec = spec('branch.addFinally', {
    edits: true,
    when: (state) => addFinallyWhen(state),
    run: (state, args) => {
      const block = tryTarget(state, args);
      if (block === null) {
        return;
      }
      // The new finally's empty block is selected.
      session.commit(addFinally(content(), { block, ids: session.ids() }), (ok) => ({
        selection: selectTouched(ok.content, ok.touched.slice(1)),
      }));
    },
    menu: { menu: 'diagram', group: 3, order: 5 },
    context: ['blocks', 'branchLabel'],
    inContext: (state) => addFinallyWhen(state) === true,
  });

  return { branchInsertSpec, branchDeleteSpec, convertIfSpec, convertCaseSpec, addFinallySpec };
}
