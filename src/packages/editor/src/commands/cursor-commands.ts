// The move, text editing, undo, selection and view commands.
import type { CommandSpec, ContextTitle, MenuPlace } from '../contracts';
import type { Navigation } from '../navigation/navigate';
import { extendBy } from '../navigation/extend-selection';
import { navigate } from '../navigation/navigate';
import { drawnSelection, fromShown, toShown } from '../navigation/shown-selection';
import { commentOfSelection, fieldOfSelection } from '../session/fields';
import { keep } from '../session/session';
import type { Caret } from '../state/editor-state';
import { isRangeable, zoomRange } from '../state/editor-state';
import { diagramOf, selectedBlocks, validSelection } from '../state/selection';
import { applies, blocksOf, contextOf, rows, take } from './command-table';
import { always, spec } from './spec';
import type { Id, StackBranchingKind } from '@ariadne-nsd/core';
import {
  hasBranchStack,
  hasUnlabeledBranches,
  moveBranch,
  moveDiagram,
  moveTo,
} from '@ariadne-nsd/core';
import type { NoticeMessage, RefusalMessage } from '../i18n/messages';
import { message } from '../i18n/messages';
import { moveStep } from '../model/tree-place';
import type { CommandContext } from './command-helpers';
import type { BranchPlace } from '../model/doc-index';
import type { Selection } from '../state/selection';
import { branchOfSelection, isArrangedByHand } from './command-helpers';

/** How far a header's key moves a diagram placed by hand, in drawing px (UX DG1). */
const diagramStepPx = 8;
const diagramStep = {
  up: { x: 0, y: -diagramStepPx },
  down: { x: 0, y: diagramStepPx },
  left: { x: -diagramStepPx, y: 0 },
  right: { x: diagramStepPx, y: 0 },
} as const;

/** What the context menu calls editing the text: by the field the selection has. */
function textTitle(selection: Selection | null): ContextTitle | null {
  switch (selection?.kind) {
    case 'branchLabel':
      return { title: 'command.edit.text.label' };
    case 'head':
    case 'fold':
      return { title: 'command.edit.text.name' };
    case 'missingDefault':
      return { title: 'command.edit.text.default' };
    case 'blocks':
    case 'peek':
    case undefined:
      return null;
  }
}

export function cursorCommands(ctx: CommandContext) {
  const { deps, session, index, content } = ctx;

  // Move.

  /** What a move to the side says when the branch it moved is not what was selected (C1). */
  const movedBranchNotice = (branch: Id): NoticeMessage => {
    const holder = index().branches.get(branch)?.block;
    return holder !== undefined && hasUnlabeledBranches(holder)
      ? `notice.movedUnlabeledBranch.${holder.kind}`
      : message('notice.movedBranch', { label: session.labelText(branch) });
  };

  /** A branch of a block whose branches are stacked: a catch or the finally of a Try. */
  type StackBranch = { readonly place: BranchPlace; readonly kind: StackBranchingKind };

  const stackBranchOf = (branch: Id): StackBranch | null => {
    const place = index().branches.get(branch);
    return place !== undefined && hasBranchStack(place.block)
      ? { place, kind: place.block.kind }
      : null;
  };

  /** The stacked branch a selected branch label names. */
  const selectedStackBranch = (selection: Selection | null): StackBranch | null =>
    selection?.kind === 'branchLabel' ? stackBranchOf(selection.branch) : null;

  /**
   * Why a stacked branch did not move, in the words of its kind (R-BLK-16): the last branch
   * stays last, and the ends of the list are its first and last branch.
   */
  const stackRefusal = (branch: Id, code: string): RefusalMessage | null => {
    const stacked = stackBranchOf(branch);
    if (stacked === null) {
      return null;
    }
    if (stacked.place.isDefault) {
      return `reason.defaultBranchFixed.${stacked.kind}`;
    }
    if (code === 'atLeftmost') {
      return `reason.atLeftmost.${stacked.kind}`;
    }
    return code === 'atRightmost' || code === 'defaultBranchFixed'
      ? `reason.atRightmost.${stacked.kind}`
      : null;
  };

  /** Whether a branch moves among its list: the last one, a default or a finally, never does. */
  const sidewaysApplies = (selection: Selection | null): true | RefusalMessage => {
    const found = take(rows.moveSideways, session.tree(), selection);
    if ('reason' in found) {
      return found.reason;
    }
    const { link } = found;
    const branch = link.kind === 'body' ? link.node.ref : null;
    if (branch === null || index().branches.get(branch)?.isDefault !== true) {
      return true;
    }
    return stackRefusal(branch, 'defaultBranchFixed') ?? 'reason.defaultBranchFixed';
  };

  /** The diagram without a header whose whole body is selected, or `null`. */
  const headlessOf = (selection: Selection | null): Id | null => {
    const id = diagramOf(index(), selection);
    const diagram = id === null ? undefined : index().diagrams.get(id);
    if (diagram?.head !== null) {
      return null;
    }
    const { blocks } = diagram.body;
    const selected = selectedBlocks(index(), selection);
    return selected.length === blocks.length && selected[0] === blocks[0]?.id ? id : null;
  };

  const moveSpec = (direction: 'up' | 'down' | 'left' | 'right', order: number): CommandSpec => {
    // Up and down the selected blocks move; sideways it is the branch that moves, going up to
    // the nearest one (table 2). On a header the diagram moves among its kind either way.
    // Stacked branches run downwards (a Try's catches), so on the label of one up and down move
    // it as left and right move a branch of columns.
    const isVertical = direction === 'up' || direction === 'down';
    const row = isVertical ? rows.moveVertical : rows.moveSideways;
    // In a document arranged by hand a selected header moves its diagram by 8 px (UX DG1); a
    // diagram without a header moves with its whole body selected (UX UM2).
    const handMoved = (selection: Selection | null): Id | null => {
      if (!isArrangedByHand(content())) {
        return null;
      }
      return selection?.kind === 'head' ? selection.diagram : headlessOf(selection);
    };
    const handStep = diagramStep[direction];
    return spec(`edit.move.${direction}`, {
      edits: true,
      row,
      // On a branch label the context menu shows the two moves of its direction: up and down for a
      // catch, left and right for the others, and none for the last branch, which stays last.
      ...(isVertical ? { context: [...contextOf(row, false), 'branchLabel'] as const } : {}),
      inContext: ({ selection }) => {
        if (selection?.kind !== 'branchLabel') {
          return true;
        }
        const place = index().branches.get(selection.branch);
        return (
          place !== undefined && !place.isDefault && hasBranchStack(place.block) === isVertical
        );
      },
      when: (state) => {
        if (handMoved(state.selection) !== null) {
          return true;
        }
        const isAlongBlocks = isVertical && selectedStackBranch(state.selection) === null;
        return isAlongBlocks
          ? applies(row, session.tree(), state.selection)
          : sidewaysApplies(state.selection);
      },
      run: (state) => {
        const selection = state.selection;
        const byHand = handMoved(selection);
        if (byHand !== null) {
          session.moveDiagramBy(byHand, handStep.x, handStep.y);
          return;
        }
        // On a stacked branch, up is towards the first of the list (core's `left`) and down
        // towards the last (`right`).
        const onStack = isVertical ? selectedStackBranch(selection) : null;
        const way = onStack === null ? direction : direction === 'up' ? 'left' : 'right';
        const found = take(onStack === null ? row : rows.moveSideways, session.tree(), selection);
        if ('reason' in found) {
          return;
        }
        const { link } = found;
        if (link.kind === 'diagram') {
          // Up and left go earlier (UX Q6).
          const earlier = direction === 'up' || direction === 'left' ? 'up' : 'down';
          session.commit(
            moveDiagram(content(), { diagram: link.node.ref, direction: earlier }),
            keep,
          );
          return;
        }
        if (way === 'left' || way === 'right') {
          if (link.kind !== 'body') {
            return;
          }
          const branch = link.node.ref;
          // Said about the branch as it was, before it moved.
          const notice = movedBranchNotice(branch);
          const moved = moveBranch(content(), { branch, direction: way });
          const refusal = moved.ok ? null : stackRefusal(branch, moved.reason.code);
          if (refusal !== null) {
            session.notify(refusal);
            return;
          }
          const isMoved = session.commit(moved, keep);
          // A note of the command (check the condition of an If) is not written over.
          if (isMoved && !found.isSelected && moved.ok && moved.note === undefined) {
            session.notify(notice);
          }
          return;
        }
        const target = blocksOf(link);
        if (target === null) {
          return;
        }
        // Up and down: one step found in the container tree (ADR-0054).
        const step = moveStep(session.tree(), target, way);
        if ('reason' in step) {
          session.refuse({ code: step.reason });
          return;
        }
        const moved = moveTo(content(), {
          target,
          ...step.place,
          besideEmpty: true,
          ids: session.ids(),
        });
        session.commit(moved, keep);
      },
      menu: { menu: 'edit', group: 4, order },
    });
  };

  // Text editing.
  const textSpec = (id: string, caret: Caret | 'clear', menu?: MenuPlace): CommandSpec =>
    spec(id, {
      edits: true,
      when: (state) => {
        const field = fieldOfSelection(index(), state.selection);
        if ('reason' in field) {
          return field.reason;
        }
        const found = session.fieldText(field.value);
        return 'reason' in found ? found.reason : true;
      },
      run: (state) => {
        const field = fieldOfSelection(index(), state.selection);
        if ('value' in field) {
          const started = session.startEditing(field.value, caret);
          if (started !== true) {
            session.notify(started);
          }
        }
      },
      ...(menu === undefined ? {} : { menu }),
      context: ['blocks', 'branchLabel', 'missingDefault', 'head', 'fold'],
      contextTitle: ({ selection }) => textTitle(selection),
      // The name of a fold region of an opened call site is edited there (R-EDIT-16).
      onPeek: true,
    });

  const commentSpec = spec('edit.comment', {
    edits: true,
    when: (state) => {
      const field = commentOfSelection(index(), state.selection);
      return 'reason' in field ? field.reason : true;
    },
    run: (state) => {
      const field = commentOfSelection(index(), state.selection);
      if ('value' in field) {
        session.startEditing(field.value, 'selectAll');
      }
    },
    menu: { menu: 'edit', group: 3, order: 2 },
    context: ['blocks', 'head'],
  });

  const branchLabelSpec = spec('edit.branchLabel', {
    edits: true,
    when: (state) => {
      const branch = branchOfSelection(session.tree(), index(), state.selection);
      if ('reason' in branch) {
        return branch.reason;
      }
      const found = session.fieldText({ kind: 'branchLabel', branch: branch.value });
      return 'reason' in found ? found.reason : true;
    },
    run: (state) => {
      const branch = branchOfSelection(session.tree(), index(), state.selection);
      if ('value' in branch) {
        session.startEditing({ kind: 'branchLabel', branch: branch.value }, 'selectAll');
      }
    },
  });

  // Undo.
  const undoSpec = spec('edit.undo', {
    edits: true,
    when: (state) => (state.undo.length > 0 ? true : 'reason.nothingToUndo'),
    run: () => {
      session.history('undo');
    },
    menu: { menu: 'edit', group: 1, order: 1 },
    toolbar: { group: 2, order: 1, icon: 'edit.undo' },
  });

  const redoSpec = spec('edit.redo', {
    edits: true,
    when: (state) => (state.redo.length > 0 ? true : 'reason.nothingToRedo'),
    run: () => {
      session.history('redo');
    },
    menu: { menu: 'edit', group: 1, order: 2 },
    toolbar: { group: 2, order: 2, icon: 'edit.redo' },
  });

  // Selection (no menu; keys, the palette and the shortcut list show them).
  /**
   * What was selected last, in the shown tree. A fold region that is no longer drawn is its
   * blocks, or what they are folded into.
   */
  const lastShown = (last: Selection | null): Selection | null => {
    const shown = session.shown();
    const valid = validSelection(index(), last, last?.kind === 'fold' ? undefined : shown);
    const drawn =
      valid?.kind === 'fold' ? drawnSelection(shown, index(), session.tree(), valid) : valid;
    return toShown(shown, index(), drawn);
  };

  const navigationSpec = (id: string, navigation: Navigation): CommandSpec =>
    spec(id, {
      edits: false,
      when: always,
      run: (state) => {
        // Moves go over what is shown: folded things are one, opened calls hold their Method.
        const shown = session.shown();
        const result = navigate(
          shown.index,
          toShown(shown, index(), state.selection),
          lastShown(state.lastSelected),
          navigation,
        );
        if (result.kind === 'select') {
          session.select(fromShown(shown, index(), result.selection));
        } else if (result.reason !== undefined) {
          session.notify(`notice.${result.reason}`);
        }
      },
    });

  const extendSpec = (id: string, direction: 'up' | 'down'): CommandSpec =>
    spec(id, {
      edits: false,
      when: always,
      run: (state) => {
        if (state.selection === null) {
          session.runCommand(direction === 'up' ? 'select.up' : 'select.down');
          return;
        }
        const extended = extendBy(session.tree(), state.selection, direction);
        if (extended === null) {
          session.notify('notice.sameParentOnly');
        } else {
          session.select(extended);
        }
      },
    });

  const selectionSpecs: ReadonlyArray<CommandSpec> = [
    navigationSpec('select.left', { kind: 'step', direction: 'left' }),
    navigationSpec('select.down', { kind: 'step', direction: 'down' }),
    navigationSpec('select.up', { kind: 'step', direction: 'up' }),
    navigationSpec('select.right', { kind: 'step', direction: 'right' }),
    extendSpec('select.extendUp', 'up'),
    extendSpec('select.extendDown', 'down'),
    navigationSpec('select.unitUp', { kind: 'unit', direction: 'up' }),
    navigationSpec('select.unitDown', { kind: 'unit', direction: 'down' }),
    navigationSpec('select.branchLeft', { kind: 'branch', direction: 'left' }),
    navigationSpec('select.branchRight', { kind: 'branch', direction: 'right' }),
    navigationSpec('select.first', { kind: 'edge', end: 'first' }),
    navigationSpec('select.last', { kind: 'edge', end: 'last' }),
    navigationSpec('select.previousDiagram', { kind: 'diagram', direction: 'previous' }),
    navigationSpec('select.nextDiagram', { kind: 'diagram', direction: 'next' }),
    spec('select.visual', {
      edits: false,
      // Fold regions and blocks shown inside an opened call block widen the same way.
      when: (state) => (isRangeable(state.selection) ? true : 'reason.nothingSelected'),
      run: () => {
        session.setMode('visual');
        session.notify('notice.visual');
      },
    }),
    spec('select.parent', {
      edits: false,
      when: (state) => (state.selection === null ? 'reason.nothingSelected' : true),
      run: () => {
        const parent = session.parentSelection();
        if (parent === null) {
          session.notify('notice.noParent');
        } else {
          session.select(parent);
        }
      },
    }),
    spec('select.clear', {
      edits: false,
      when: (state) => (state.selection === null ? 'reason.nothingSelected' : true),
      run: () => {
        session.select(null);
      },
    }),
  ];

  // View.
  const zoomSpec = (id: string, order: number, next: (zoom: number) => number): CommandSpec =>
    spec(id, {
      edits: false,
      when: (state) => {
        const zoom = Math.min(zoomRange.max, Math.max(zoomRange.min, next(state.zoom)));
        return Math.abs(zoom - state.zoom) < 1e-9 ? 'reason.zoomLimit' : true;
      },
      run: (state) => {
        deps.zoomTo(next(state.zoom));
      },
      menu: { menu: 'view', group: 4, order },
    });

  return {
    undoSpec,
    redoSpec,
    textSpec,
    commentSpec,
    branchLabelSpec,
    moveSpec,
    selectionSpecs,
    zoomSpec,
  };
}
