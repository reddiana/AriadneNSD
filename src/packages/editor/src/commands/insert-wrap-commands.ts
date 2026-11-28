// The insert, wrap, unwrap and inline commands.
import type { EditorMessage } from '../i18n/messages';
import { message } from '../i18n/messages';
import { branchTarget, indexDoc, isOpenable } from '../model/doc-index';
import { chainOf, unwrapBlockOf } from '../model/tree-targets';
import type { Selection } from '../state/selection';
import { foldPath, selectedBlocks, targetOf } from '../state/selection';
import { spec } from './spec';
import type { Block, BlockKind, Id, NewBlockKind, Side, Target, View } from '@ariadne-nsd/core';
import {
  foldedAfterInline,
  hasOwnSite,
  headName,
  inlineCall,
  insertBlock,
  sitePrefix,
  unwrap,
  wrap,
} from '@ariadne-nsd/core';
import type { CommandContext } from './command-helpers';
import {
  blockKinds,
  wrapKinds,
  kindNames,
  selectTouched,
  currentDiagram,
  headStart,
  emptyOfNewBranch,
} from './command-helpers';

export function insertWrapCommands(ctx: CommandContext) {
  const { session, index, content, intoMissingDefault, afterInsert, insertWhen, runInsertBranch } =
    ctx;

  // Insert, wrap.

  const runInsert = (kind: NewBlockKind, side: Side): void => {
    const state = session.state;
    const selection = state.selection;
    if (selection?.kind === 'branchLabel') {
      // A new branch beside the label. A process block is its empty block; any other block
      // takes that block's place (UX BL3).
      runInsertBranch(
        selection.branch,
        side,
        kind === 'process'
          ? undefined
          : (made, branch, ids) => {
              const target = emptyOfNewBranch(made, branch);
              return insertBlock(made, { target, side: 'after', kind, ids });
            },
      );
      return;
    }
    if (selection?.kind === 'missingDefault') {
      intoMissingDefault(
        selection.block,
        (made, empty, ids) =>
          insertBlock(made, {
            target: { kind: 'blocks', first: empty, last: empty },
            side,
            kind,
            ids,
          }),
        afterInsert,
      );
      return;
    }
    if (selection?.kind === 'head') {
      const start = headStart(index(), selection.diagram);
      if (start !== null) {
        session.commit(insertBlock(content(), { ...start, kind, ids: session.ids() }), afterInsert);
      }
      return;
    }
    const diagram = currentDiagram(index(), state);
    const target: Target | null =
      targetOf(selection) ?? (diagram === null ? null : { kind: 'diagramEnd', diagram });
    if (target === null) {
      session.notify('reason.nothingSelected', 'warn');
      return;
    }
    // o / O put a new block even next to an empty one (UX KP2); a control block fills it.
    session.commit(
      insertBlock(content(), { target, side, kind, ids: session.ids(), besideEmpty: true }),
      afterInsert,
    );
  };

  const insertSpecs = blockKinds.flatMap((kind, order) => [
    spec(`block.insert.${kind}`, {
      edits: true,
      when: insertWhen('after'),
      run: () => {
        runInsert(kind, 'after');
      },
      menu: { menu: 'diagram', group: 1, order: order + 11, submenu: 'insert' },
      // For has no toolbar icon: it looks like While and confused people (UX TB1). Keys and menus.
      ...(kind === 'for' ? {} : { toolbar: { group: 4, order: order + 1, icon: `block.${kind}` } }),
      context: ['blocks', 'missingDefault'],
    }),
    spec(`block.insertBefore.${kind}`, {
      edits: true,
      when: insertWhen('before'),
      run: () => {
        runInsert(kind, 'before');
      },
      menu: { menu: 'diagram', group: 1, order: order + 1, submenu: 'insertBefore' },
    }),
  ]);

  const wrapSpecs = wrapKinds.map((kind, order) =>
    spec(`block.wrap.${kind}`, {
      edits: true,
      when: (state) => {
        const selection = state.selection;
        if (selection?.kind === 'head') {
          return 'reason.cannotWrapHead';
        }
        // On a branch label the blocks of the branch are wrapped (M87 F7).
        return selection?.kind === 'blocks' ||
          selection?.kind === 'fold' ||
          selection?.kind === 'branchLabel'
          ? true
          : 'reason.nothingSelected';
      },
      run: (state) => {
        const selection = state.selection;
        const target =
          selection?.kind === 'branchLabel'
            ? branchTarget(index(), selection.branch)
            : targetOf(selection);
        if (target === null) {
          return;
        }
        session.commit(wrap(content(), { target, kind, ids: session.ids() }), afterInsert);
      },
      menu: { menu: 'diagram', group: 2, order: order + 1, submenu: 'wrap' },
      context: ['blocks', 'fold', 'branchLabel'],
    }),
  );

  const unwrapSpec = spec('block.unwrap', {
    edits: true,
    // Greyed out when nothing would come off: same checks as core's `unwrap`.
    when: (state) => {
      const selection = state.selection;
      if (selection?.kind === 'head') {
        return 'reason.notOnHead';
      }
      const found = unwrapBlockOf(chainOf(session.tree(), selection));
      if (found !== null) {
        return found.node.block?.kind !== 'call' || isOpenable(index(), found.node.ref)
          ? true
          : 'reason.notCallable';
      }
      if (selection?.kind === 'fold' && foldPath(selection).length === 0) {
        return index().folds.has(selection.fold)
          ? 'reason.noControlBlock'
          : 'reason.nothingSelected';
      }
      return selection?.kind === 'blocks' && selectedBlocks(index(), selection).length > 0
        ? 'reason.noControlBlock'
        : 'reason.nothingSelected';
    },
    run: (state) => {
      const found = unwrapBlockOf(chainOf(session.tree(), state.selection));
      const block = found?.node.block ?? null;
      if (found === null || block === null) {
        return;
      }
      if (block.kind === 'call') {
        runInline(block.id, state.doc.view);
        return;
      }
      runUnwrap(block, state.selection, found.role === 'selected');
    },
    menu: { menu: 'diagram', group: 2, order: 10 },
    context: ['blocks', 'branchLabel', 'fold', 'missingDefault'],
  });

  /**
   * Takes off a control block: the selected one, or the nearest one around the selection (UX Q8).
   * Blocks and a fold region inside it stay selected; the selected block itself, a branch label
   * and the empty default cell go with it, so what came out is selected instead.
   */
  const runUnwrap = (block: Block, selection: Selection | null, isSelected: boolean): void => {
    const result = unwrap(content(), {
      target: { kind: 'blocks', first: block.id, last: block.id },
      ids: session.ids(),
    });
    const isApplied = session.commit(result, (ok) => {
      const isKept =
        (!isSelected && selection?.kind === 'blocks') ||
        (selection?.kind === 'fold' && indexDoc(ok.content).folds.has(selection.fold));
      return { selection: isKept ? selection : selectTouched(ok.content, ok.touched) };
    });
    if (isApplied) {
      session.notify(unwrappedNotice(block.kind));
    }
  };

  /**
   * Replaces a call block with its Method's blocks (R-EDIT-08). The copies show the way the
   * Method's blocks were shown at this call: folded as they were here, the regions of this call
   * site folded as they were, calls opened inside it still opened (UX CB8, ADR-0046).
   */
  const runInline = (call: Id, view: View): void => {
    const block = index().blocks.get(call)?.block;
    const target = block?.kind === 'call' ? block.target : null;
    const head =
      target?.kind === 'local' ? (index().diagrams.get(target.diagram)?.head ?? null) : null;
    const result = inlineCall(content(), {
      block: call,
      ids: session.ids(),
      ownRegions: hasOwnSite(new Set(view.folded), sitePrefix([call])),
    });
    if (!result.ok) {
      session.refuse(result.reason);
      return;
    }
    const renamed = result.renamed;
    const folded = foldedAfterInline(content(), view, call, renamed);
    const opened = view.opened.flatMap((path) => {
      if (path[0] !== call) {
        return [path];
      }
      const [inner, ...rest] = path.slice(1);
      const copy = inner === undefined ? undefined : renamed.get(inner);
      return copy === undefined ? [] : [[copy, ...rest]];
    });
    const isApplied = session.commit(result, (ok) => ({
      selection: selectTouched(ok.content, ok.touched),
      view: { ...view, folded, opened },
    }));
    if (isApplied) {
      session.notify(message('notice.inlined', { name: head === null ? '' : headName(head) }));
    }
  };

  return { insertSpecs, wrapSpecs, unwrapSpec };
}

/** The notice after unwrapping a block of this kind. */
function unwrappedNotice(kind: BlockKind): EditorMessage {
  // The new kinds have names in the screen language, so they have notices of their own.
  if (kind === 'endless') {
    return 'notice.unwrappedEndless';
  }
  if (kind === 'parallel') {
    return 'notice.unwrappedParallel';
  }
  return message('notice.unwrapped', { kind: kindNames[kind] ?? kind });
}
