// The insert, wrap, unwrap and inline commands.
import { blockKindUi } from '../block-kind-ui';
import type { BlockCommandTitleKey, EditorMessage } from '../i18n/messages';
import { message } from '../i18n/messages';
import { indexDoc, isOpenable } from '../model/doc-index';
import { spotKinds, spotOf } from '../model/tree-place';
import type { Selection } from '../state/selection';
import { created } from '../session/session';
import { applies, blocksOf, rows, take } from './command-table';
import { spec } from './spec';
import type { Block, BlockKind, Id, NewBlockKind, Side, View } from '@ariadne-nsd/core';
import {
  foldedAfterInline,
  hasOwnSite,
  headName,
  inlineCall,
  insertBlock,
  isControlKind,
  sitePrefix,
  unwrap,
  wrap,
} from '@ariadne-nsd/core';
import type { CommandContext } from './command-helpers';
import { blockKinds, wrapKinds, selectTouched, currentDiagram } from './command-helpers';

export function insertWrapCommands(ctx: CommandContext) {
  const { session, index, content, insertWhen, putAt } = ctx;

  // Insert, wrap.

  const runInsert = (kind: NewBlockKind, side: Side): void => {
    const state = session.state;
    const current = state.selection === null ? currentDiagram(index(), state) : null;
    const spot = spotOf(session.tree(), state.selection, side, current);
    if (spot.kind === 'nowhere') {
      session.notify('reason.nothingSelected', 'warn');
      return;
    }
    // o / O put a new block even next to an empty one (UX KP2); a control block fills it. In a
    // new branch or default branch a process block is the empty block made with it (UX BL3).
    const staysBeside = spot.kind === 'place' && spot.isBeside && kind === 'process';
    putAt(
      spot,
      side,
      (made, place, ids) =>
        insertBlock(made, {
          ...place,
          besideEmpty: place.besideEmpty === true || staysBeside,
          kind,
          ids,
        }),
      created,
    );
  };

  const insertSpecs = blockKinds.flatMap((kind, order) => [
    spec(`block.insert.${kind}`, {
      title: `command.block.insert.${kind}` satisfies BlockCommandTitleKey,
      edits: true,
      when: insertWhen('after'),
      run: () => {
        runInsert(kind, 'after');
      },
      menu: { menu: 'diagram', group: 1, order: order + 11, submenu: 'insert' },
      // For has no toolbar icon: it looks like While and confused people (UX TB1). Keys and menus.
      ...(blockKindUi[kind].hasToolbarIcon
        ? { toolbar: { group: 4, order: order + 1, icon: `block.${kind}` } }
        : {}),
      context: spotKinds('after'),
    }),
    spec(`block.insertBefore.${kind}`, {
      title: `command.block.insertBefore.${kind}` satisfies BlockCommandTitleKey,
      edits: true,
      when: insertWhen('before'),
      run: () => {
        runInsert(kind, 'before');
      },
      menu: { menu: 'diagram', group: 1, order: order + 1, submenu: 'insertBefore' },
      context: spotKinds('before'),
    }),
  ]);

  const wrapSpecs = wrapKinds.map((kind, order) =>
    spec(`block.wrap.${kind}`, {
      title: `command.block.wrap.${kind}` satisfies BlockCommandTitleKey,
      edits: true,
      // On a branch label the blocks of the branch are wrapped (M87 F7).
      row: rows.wrap,
      when: (state) => applies(rows.wrap, session.tree(), state.selection),
      run: (state) => {
        const found = take(rows.wrap, session.tree(), state.selection);
        const target = 'reason' in found ? null : blocksOf(found.link);
        if (target === null) {
          return;
        }
        session.commit(wrap(content(), { target, kind, ids: session.ids() }), created);
      },
      menu: { menu: 'diagram', group: 2, order: order + 1, submenu: 'wrap' },
    }),
  );

  const unwrapSpec = spec('block.unwrap', {
    edits: true,
    // Greyed out when nothing would come off: the selected control or call block, or the nearest
    // control block around the selection (UX Q8).
    row: rows.unwrap,
    when: (state) => {
      const found = take(rows.unwrap, session.tree(), state.selection);
      if ('reason' in found) {
        return found.reason;
      }
      const block = found.link.kind === 'block' ? found.link.node.block : null;
      return block?.kind !== 'call' || isOpenable(index(), block.id) ? true : 'reason.notCallable';
    },
    run: (state) => {
      const found = take(rows.unwrap, session.tree(), state.selection);
      if ('reason' in found || found.link.kind !== 'block') {
        return;
      }
      const block = found.link.node.block;
      if (block === null) {
        return;
      }
      if (block.kind === 'call') {
        runInline(block.id, state.doc.view);
        return;
      }
      runUnwrap(block, state.selection, found.isSelected);
    },
    menu: { menu: 'diagram', group: 2, order: 10 },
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

/** The notice after unwrapping a block of this kind: each control kind has its own words. */
function unwrappedNotice(kind: BlockKind): EditorMessage {
  return isControlKind(kind) ? `notice.unwrapped.${kind}` : 'notice.unwrapped.while';
}
