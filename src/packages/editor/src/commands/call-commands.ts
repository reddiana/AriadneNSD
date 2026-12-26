// The call block commands (R-BLK-07, interaction rules "호출 블록").
import type { CommandSpec, PickerItem } from '../contracts';
import { blockKindOrder, toolbarKinds } from '../block-kind-ui';
import { message } from '../i18n/messages';
import { created, keep } from '../session/session';
import type { EditorState } from '../state/editor-state';
import type { Selection } from '../state/selection';
import type { PutSpot } from '../model/tree-place';
import { spotKinds, spotOf } from '../model/tree-place';
import { diagramOf, foldPath, selectBlock, selectFold, selectRange } from '../state/selection';
import { ownerOf } from '../model/container-tree';
import { screenIdIn } from '../model/shown-index';
import { drawnSelection } from '../navigation/shown-selection';
import type { Applies } from './spec';
import { spec } from './spec';
import type { Diagram, Id, Side, View } from '@ariadne-nsd/core';
import {
  andThen,
  foldedAfterInline,
  hasOwnSite,
  headName,
  inlineMethod,
  insertCall,
  insertNamedCall,
  makeMethod,
  nameCallTarget,
  newDiagram,
  newMethodAndCall,
  setCallTarget,
  sitePrefix,
} from '@ariadne-nsd/core';
import type { Found, CommandContext, PutOp } from './command-helpers';
import { oneBlock, appliesIf, selectTouched, currentDiagram, methodsOf } from './command-helpers';

/** What the list of Methods answered: a Method, a new one (`null`), or a written name. */
export type PickedCall = { readonly method: Diagram | null; readonly isNamed: boolean };

/**
 * Putting a call block: the list of Methods, then the block at a spot. The insert commands and
 * the drop of the toolbar's call icon share it, so a dropped call goes in as an inserted one.
 */
export function callPutting(ctx: CommandContext) {
  const { deps, session, index, content, putAt } = ctx;

  /**
   * Asks which Method to call: every Method, then "New Method, and call it", then "Call by a
   * written name" (R-BLK-08). `method: null` is a new Method; `isNamed` a written name.
   */
  const pickMethod = async (
    current: Id | null,
    at?: { readonly x: number; readonly y: number },
  ): Promise<PickedCall | null> => {
    const methods = methodsOf(index());
    const items: PickerItem[] = [
      ...methods.map((m) => ({ title: m.head?.text ?? '', isLiteral: true })),
      { title: 'picker.newMethod', isLiteral: false },
      { title: 'picker.namedCall', isLiteral: false },
    ];
    const active = Math.max(
      0,
      methods.findIndex((m) => m.id === current),
    );
    const chosen = await deps.pick('picker.callTarget', items, active, at);
    if (chosen === null) {
      return null;
    }
    // The document may have become view only while the list was open.
    if (session.state.readOnly) {
      session.notify('reason.readOnly', 'warn');
      return null;
    }
    return { method: methods[chosen] ?? null, isNamed: chosen === methods.length + 1 };
  };

  /** Puts the picked call at a spot; a new Method goes after the diagram `beside` (UX NP1). */
  const putCall = (picked: PickedCall, spot: PutSpot, side: Side, beside: Id | null): void => {
    const { method, isNamed } = picked;
    const op: PutOp = (made, place, ids) => {
      if (isNamed) {
        return insertNamedCall(made, { ...place, name: '', ids });
      }
      return method === null
        ? newMethodAndCall(made, { ...place, after: beside, ids })
        : insertCall(made, { ...place, diagram: method.id, ids });
    };
    // A new branch beside a label takes the call block (UX BL3). Its label opens, unless a name
    // comes first: that of the new Method, or the written one.
    putAt(spot, side, op, created, method === null || isNamed ? 'filled' : 'label');
  };

  /** A new Method holding one call, made where a call is dropped on the empty space (M105). */
  const putCallInNewMethod = (picked: PickedCall): void => {
    const ids = session.ids();
    const made = newDiagram(content(), { kind: 'method', after: null, ids });
    const [diagram] = made.ok ? made.touched : [];
    const empty = made.ok
      ? made.content.diagrams.find((d) => d.id === diagram)?.body.blocks[0]
      : undefined;
    if (!made.ok || diagram === undefined || empty === undefined) {
      return;
    }
    const place = { to: empty.id, side: 'after', ids } as const;
    const { method, isNamed } = picked;
    const filled = isNamed
      ? insertNamedCall(made.content, { ...place, name: '' })
      : method === null
        ? newMethodAndCall(made.content, { ...place, after: diagram })
        : insertCall(made.content, { ...place, diagram: method.id });
    if (!filled.ok) {
      return;
    }
    const call = filled.touched.at(-1);
    if (call === undefined) {
      return;
    }
    // Closing the name of the new Method selects the call in it, as for a dropped block (XM4).
    session.commit(
      { ...filled, touched: [diagram, ...filled.touched] },
      { edit: 'created', extracted: { call, count: 0 } },
    );
  };

  return { pickMethod, putCall, putCallInNewMethod };
}

export function callCommands(ctx: CommandContext) {
  const { session, index, content, insertWhen } = ctx;
  const { pickMethod, putCall } = callPutting(ctx);

  // Call blocks (R-BLK-07, interaction rules "호출 블록").

  const runInsertCall = async (side: Side): Promise<void> => {
    const selection = session.state.selection;
    const picked = await pickMethod(null);
    if (picked === null) {
      return;
    }
    const current =
      selection === null ? currentDiagram(index(), { ...session.state, selection }) : null;
    const spot = spotOf(session.tree(), selection, side, current);
    if (spot.kind === 'nowhere') {
      session.notify('reason.nothingSelected', 'warn');
      return;
    }
    putCall(picked, spot, side, diagramOf(index(), selection));
  };

  const callPlace = blockKindOrder.indexOf('call');
  const insertCallSpecs: ReadonlyArray<CommandSpec> = [
    spec('block.insert.call', {
      edits: true,
      when: insertWhen('after'),
      run: () => runInsertCall('after'),
      menu: { menu: 'diagram', group: 1, order: callPlace + 11, submenu: 'insert' },
      toolbar: { group: 4, order: toolbarKinds.length + 1, icon: 'block.call' },
      context: spotKinds('after'),
    }),
    spec('block.insertBefore.call', {
      edits: true,
      when: insertWhen('before'),
      run: () => runInsertCall('before'),
      menu: { menu: 'diagram', group: 1, order: callPlace + 1, submenu: 'insertBefore' },
      context: spotKinds('before'),
    }),
  ];

  /** The one selected call block, or why there is none. */
  const selectedCall = (state: EditorState): Found<Id> => {
    const block = oneBlock(index(), state.selection);
    if ('reason' in block) {
      return block.reason === 'reason.nothingSelected' ? { reason: 'reason.selectCall' } : block;
    }
    return index().blocks.get(block.value)?.block.kind === 'call'
      ? block
      : { reason: 'reason.selectCall' };
  };

  const setTargetSpec = spec('call.setTarget', {
    edits: true,
    when: (state) => appliesIf(selectedCall(state)),
    run: async (state) => {
      const found = selectedCall(state);
      if (!('value' in found)) {
        return;
      }
      const call = found.value;
      const block = index().blocks.get(call)?.block;
      const current =
        block?.kind === 'call' && block.target.kind === 'local' ? block.target.diagram : null;
      const picked = await pickMethod(current);
      if (picked === null) {
        return;
      }
      if (picked.isNamed) {
        // The name it shows now is where the written name starts (UX CB6).
        const shown = block?.kind === 'call' ? session.callName(block) : '';
        session.commit(nameCallTarget(content(), { block: call, name: shown }), created);
        return;
      }
      if (picked.method !== null) {
        session.commit(setCallTarget(content(), { block: call, diagram: picked.method.id }), keep);
        return;
      }
      // A new Method to call: made and chosen in one undo step, then its name is written.
      const made = newDiagram(content(), {
        kind: 'method',
        after: diagramOf(index(), state.selection),
        ids: session.ids(),
      });
      session.commit(
        andThen(
          made,
          (next) => {
            const [diagram] = next.touched;
            return diagram === undefined
              ? next
              : setCallTarget(next.content, { block: call, diagram });
          },
          'first',
        ),
        created,
      );
    },
    menu: { menu: 'diagram', group: 4, order: 1 },
    context: ['blocks'],
  });

  /** The one selected call block calling by a written name, or why there is none (R-EDIT-26). */
  const selectedNamedCall = (state: EditorState): Found<Id> => {
    const found = selectedCall(state);
    if (!('value' in found)) {
      return found;
    }
    const block = index().blocks.get(found.value)?.block;
    return block?.kind === 'call' && block.target.kind === 'named'
      ? found
      : { reason: 'reason.callHasMethod' };
  };

  /** Whether Method 만들기 applies: a call by a written name that has a name (UX CB15). */
  const makeMethodApplies = (state: EditorState): Applies => {
    const found = selectedNamedCall(state);
    if (!('value' in found)) {
      return found.reason;
    }
    const block = index().blocks.get(found.value)?.block;
    const name = block === undefined ? '' : session.callName(block);
    return headName({ kind: 'method', text: name }) === '' ? 'reason.noCallName' : true;
  };

  /** Whether the selection is one call block calling by a written name. */
  const isNamedCall = (state: EditorState): boolean => 'value' in selectedNamedCall(state);

  /**
   * Method 만들기 (R-EDIT-26): makes the Method a call by name calls, links the call blocks of
   * that name to it, and goes to its header, in one undo step (UX CB15).
   */
  const runMakeMethod = (call: Id): void => {
    session.commit(makeMethod(content(), { block: call, ids: session.ids() }));
  };

  const makeMethodSpec = spec('call.makeMethod', {
    edits: true,
    when: makeMethodApplies,
    run: (state) => {
      const found = selectedNamedCall(state);
      if ('value' in found) {
        runMakeMethod(found.value);
      }
    },
    menu: { menu: 'diagram', group: 4, order: 4 },
    context: ['blocks'],
    inContext: isNamedCall,
  });

  /**
   * The Method "Method 풀어 넣고 지우기" acts on: the one the selected call block calls (`from`
   * is that call), or the selected Method header (`from` is `null`).
   */
  const inlineMethodTarget = (
    state: EditorState,
  ): Found<{ readonly diagram: Id; readonly from: Id | null }> => {
    const ix = index();
    const selection = state.selection;
    if (selection?.kind === 'head') {
      return ix.diagrams.get(selection.diagram)?.head?.kind === 'method'
        ? { value: { diagram: selection.diagram, from: null } }
        : { reason: 'reason.selectCallOrMethod' };
    }
    const found = selectedCall(state);
    if (!('value' in found)) {
      return found.reason === 'reason.selectCall' ? { reason: 'reason.selectCallOrMethod' } : found;
    }
    const block = ix.blocks.get(found.value)?.block;
    if (block?.kind !== 'call' || block.target.kind !== 'local') {
      return { reason: 'reason.notCallable' };
    }
    return { value: { diagram: block.target.diagram, from: block.id } };
  };

  /** Whether "Method 풀어 넣고 지우기" can run: the same checks as core's `inlineMethod`. */
  const inlineMethodApplies = (state: EditorState): Applies => {
    const found = inlineMethodTarget(state);
    if (!('value' in found)) {
      return found.reason;
    }
    const diagram = found.value.diagram;
    const callers = [...index().blocks.values()].filter(
      ({ block }) =>
        block.kind === 'call' && block.target.kind === 'local' && block.target.diagram === diagram,
    );
    if (callers.some((place) => place.diagram === diagram)) {
      return 'reason.recursiveMethod';
    }
    return callers.length > 0 ? true : 'reason.noCallers';
  };

  /**
   * Method 풀어 넣고 지우기: every call of the Method becomes a copy of its blocks, each shown
   * the way 풀기 shows it (UX CB8), and the Method goes, in one undo step. The blocks put in at
   * the call it was started from are selected; from the header, those at the first call.
   */
  const runInlineMethod = (diagram: Id, from: Id | null, view: View): void => {
    const before = content();
    const head = index().diagrams.get(diagram)?.head ?? null;
    const folded = new Set(view.folded);
    const result = inlineMethod(before, {
      diagram,
      ids: session.ids(),
      ownRegions: (call) => hasOwnSite(folded, sitePrefix([call])),
    });
    if (!result.ok) {
      session.refuse(result.reason);
      return;
    }
    let after = view;
    for (const site of result.sites) {
      const renamed = site.renamed;
      const opened = after.opened.flatMap((path) => {
        if (path[0] !== site.call) {
          return [path];
        }
        const [inner, ...rest] = path.slice(1);
        const copy = inner === undefined ? undefined : renamed.get(inner);
        return copy === undefined ? [] : [[copy, ...rest]];
      });
      after = {
        ...after,
        folded: foldedAfterInline(before, after, site.call, renamed),
        opened,
      };
    }
    const shown = result.sites.find((site) => site.call === from) ?? result.sites[0];
    const isApplied = session.commit(result, (ok) => ({
      selection: selectTouched(ok.content, shown?.blocks ?? []),
      view: after,
    }));
    if (isApplied) {
      session.notify(
        message('notice.methodInlined', {
          count: result.sites.length,
          name: head === null ? '' : headName(head),
        }),
      );
    }
  };

  const inlineMethodSpec = spec('diagram.inlineMethod', {
    edits: true,
    when: inlineMethodApplies,
    run: (state) => {
      const found = inlineMethodTarget(state);
      if ('value' in found) {
        runInlineMethod(found.value.diagram, found.value.from, state.doc.view);
      }
    },
    menu: { menu: 'diagram', group: 4, order: 5 },
    context: ['blocks', 'head'],
    // On a call block calling a Method of this document, or on a Method header.
    inContext: (state) => 'value' in inlineMethodTarget(state),
  });

  /**
   * What a fold region shown in an opened call is in its Method: the region the Method has on the
   * same blocks (UX CB9), or those blocks, since the one shown is this place's own (UX CB14). When
   * they are inside something folded there, it is the folded cell.
   */
  const methodRegion = (selection: Extract<Selection, { kind: 'fold' }>): Selection | null => {
    const node = session.tree().nodes.get(screenIdIn(foldPath(selection), selection.fold));
    const seq = node === undefined ? null : (ownerOf(node)?.seq ?? null);
    const first = seq?.blocks[node?.lo ?? 0]?.id;
    const last = seq?.blocks[node?.hi ?? 0]?.id;
    if (seq === null || first === undefined || last === undefined) {
      return null;
    }
    const own = seq.folds.find((fold) => fold.first === first && fold.last === last);
    return drawnSelection(
      session.shown(),
      index(),
      session.tree(),
      own === undefined ? selectRange(index(), first, last) : selectFold(own.id, []),
    );
  };

  /**
   * `gd` (08-keymap): from a call block to the header of the Method it calls; from a block shown
   * in an opened call to the Method's own block (interaction rules "호출 블록 펴 보기"). On a
   * call by a written name it makes the Method first (Method 만들기, UX CB15).
   */
  const goToTarget = (state: EditorState): Found<Selection> => {
    const selection = state.selection;
    const ix = index();
    if (selection?.kind === 'peek') {
      return { value: selectBlock(ix, selection.focus) };
    }
    if (selection?.kind === 'fold' && foldPath(selection).length > 0) {
      const own = methodRegion(selection);
      return own === null ? { reason: 'reason.selectCall' } : { value: own };
    }
    const found = selectedCall(state);
    if (!('value' in found)) {
      return found;
    }
    const block = ix.blocks.get(found.value)?.block;
    if (block?.kind !== 'call' || block.target.kind !== 'local') {
      return { reason: 'reason.notCallable' };
    }
    return { value: { kind: 'head', diagram: block.target.diagram } };
  };

  const goToSpec = spec('call.goTo', {
    edits: false,
    when: (state) => {
      if (isNamedCall(state)) {
        return state.readOnly ? 'reason.readOnly' : makeMethodApplies(state);
      }
      return appliesIf(goToTarget(state));
    },
    run: (state) => {
      const named = selectedNamedCall(state);
      if ('value' in named) {
        runMakeMethod(named.value);
        return;
      }
      const found = goToTarget(state);
      if ('value' in found) {
        session.select(found.value);
      }
    },
    menu: { menu: 'diagram', group: 4, order: 3 },
    context: ['blocks', 'peek'],
    // On a call by name the context menu has "Method 만들기" instead.
    inContext: (state) => !isNamedCall(state),
    contextTitle: ({ selection }) =>
      selection?.kind === 'peek' ? { title: 'command.call.goTo.edit' } : null,
  });

  return { insertCallSpecs, setTargetSpec, makeMethodSpec, inlineMethodSpec, goToSpec };
}
