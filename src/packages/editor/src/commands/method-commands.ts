// The header, diagram and extract-Method commands.
import type { CommandSpec } from '../contracts';
import { message } from '../i18n/messages';
import type { EditorSession } from '../session/session';
import { created, keep } from '../session/session';
import type { EditorState } from '../state/editor-state';
import type { Selection } from '../state/selection';
import { diagramOf } from '../state/selection';
import { always, commandTitle, spec } from './spec';
import type { Content, HeadKind, Id, Target } from '@ariadne-nsd/core';
import {
  clearDiagramPositions,
  deleteDiagram,
  extractMethod,
  newDiagram,
  setHead,
} from '@ariadne-nsd/core';
import type { Found, CommandContext } from './command-helpers';
import { afterDelete, appliesIf, headAction, isArrangedByHand, isKeyArg } from './command-helpers';
import { blocksOf, rows, take } from './command-table';

/** How far one press of a width key goes, in drawing px (UX UM2). */
const widthStep = 8;

export function methodCommands(ctx: CommandContext) {
  const { deps, session, index, content } = ctx;

  // Headers and diagrams (R-BLK-10, R-BLK-11, R-EDIT-18).
  const headKindSpec = (kind: HeadKind, order: number): CommandSpec => {
    const id = `diagram.${kind}`;
    return spec(id, {
      edits: true,
      title: (ctx) => {
        const { selection } = ctx.state;
        const action = headAction(index(), selection, kind);
        if (!('value' in action)) {
          // A header that is of this kind already: still the words of changing it.
          return commandTitle(selection?.kind === 'head' ? `${id}.change` : id);
        }
        switch (action.value.kind) {
          case 'add':
            return commandTitle(`${id}.add`);
          case 'change':
            return commandTitle(`${id}.change`);
        }
      },
      when: (state) => appliesIf(headAction(index(), state.selection, kind)),
      run: (state) => {
        const action = headAction(index(), state.selection, kind);
        if (!('value' in action)) {
          return;
        }
        const { diagram } = action.value;
        // A new header opens its name for typing, the default name selected (R-BLK-10).
        const isNew = action.value.kind === 'add';
        session.commit(setHead(content(), { diagram, kind }), isNew ? created : {});
      },
      menu: { menu: 'diagram', group: 5, order },
      context: ['blocks', 'head'],
    });
  };

  /**
   * What "새 Method로 빼기" takes: selected blocks, a fold region, or the blocks of a branch whose
   * label is selected (R-EDIT-19, UX BL4): its row of the table of commands.
   */
  const extractTarget = (selection: Selection | null): Found<Target> => {
    const found = take(rows.extract, session.tree(), selection);
    if ('reason' in found) {
      return found;
    }
    const target = blocksOf(found.link);
    return target === null ? { reason: 'reason.notFound' } : { value: target };
  };

  // Extract into a new Method (R-EDIT-19).
  const runExtract = (): void => {
    const target = extractTarget(session.state.selection);
    if ('value' in target) {
      extractInto(session, content(), target.value);
    }
  };

  /**
   * `m` on blocks of a diagram without a header could mean either: a small list just below the
   * selection asks which (UX XM3). Enter or `1` extracts, `2` gives the diagram a Method header.
   */
  const askExtractOrHead = async (diagram: Id): Promise<void> => {
    const chosen = await deps.pick(
      'picker.methodKey',
      [
        { title: 'command.diagram.extractMethod', isLiteral: false },
        { title: 'command.diagram.method.add', isLiteral: false },
      ],
      0,
    );
    if (chosen === null) {
      return;
    }
    if (session.state.readOnly) {
      session.notify('reason.readOnly', 'warn');
      return;
    }
    if (chosen === 0) {
      runExtract();
    } else {
      session.commit(setHead(content(), { diagram, kind: 'method' }), created);
    }
  };

  const extractSpec = spec('diagram.extractMethod', {
    edits: true,
    row: rows.extract,
    when: (state) => appliesIf(extractTarget(state.selection)),
    run: async (state, args) => {
      const diagram = diagramOf(index(), state.selection);
      const isHeaderless =
        diagram !== null && (index().diagrams.get(diagram)?.head ?? null) === null;
      if (isKeyArg(args) && isHeaderless && 'value' in extractTarget(state.selection)) {
        await askExtractOrHead(diagram);
        return;
      }
      runExtract();
    },
    menu: { menu: 'diagram', group: 4, order: 2 },
  });

  const removeHeadSpec = spec('diagram.removeHead', {
    edits: true,
    when: (state) => (state.selection?.kind === 'head' ? true : 'reason.selectHead'),
    run: (state) => {
      if (state.selection?.kind !== 'head') {
        return;
      }
      const diagram = state.selection.diagram;
      session.commit(setHead(content(), { diagram, kind: null }));
    },
    // Not in the context menu: Delete there does the same and shows its key (UX CM2).
    menu: { menu: 'diagram', group: 5, order: 3 },
  });

  const newDiagramSpec = (kind: HeadKind, id: string, order: number): CommandSpec =>
    spec(id, {
      edits: true,
      when: always,
      run: (state) => {
        // After the diagram holding the selection (UX NP1).
        const after = diagramOf(index(), state.selection);
        session.commit(newDiagram(content(), { kind, after, ids: session.ids() }), created);
      },
      menu: { menu: 'diagram', group: 6, order },
    });

  const deleteDiagramSpec = spec('diagram.delete', {
    edits: true,
    when: (state) => {
      if (diagramOf(index(), state.selection) === null) {
        return 'reason.nothingSelected';
      }
      return index().content.diagrams.length > 1 ? true : 'reason.lastDiagram';
    },
    run: (state) => {
      const ix = index();
      const diagram = diagramOf(ix, state.selection);
      if (diagram === null) {
        return;
      }
      const isApplied = session.commit(
        deleteDiagram(content(), { diagram }),
        afterDelete(ix, state.doc.view, { kind: 'diagram', diagram }),
      );
      if (isApplied) {
        session.notify('notice.diagramDeleted');
      }
    },
    menu: { menu: 'diagram', group: 6, order: 3 },
    context: ['head'],
  });

  // The width by key (UX UM2, M121): 8 px at a time from the width it is drawn with.
  const drawnWidthOf = (state: EditorState): { diagram: Id; width: number } | null => {
    const diagram = diagramOf(index(), state.selection);
    const drawn = state.layout.diagrams.find((each) => each.id === diagram);
    return drawn === undefined ? null : { diagram: drawn.id, width: Math.round(drawn.box.width) };
  };
  const widthSpec = (id: string, step: number, order: number): CommandSpec =>
    spec(id, {
      edits: true,
      when: (state) => {
        const drawn = drawnWidthOf(state);
        if (drawn === null) {
          return 'reason.nothingSelected';
        }
        const smallest = session.smallestDiagramWidth(drawn.diagram) ?? 0;
        return step < 0 && drawn.width <= smallest ? 'reason.narrowestWidth' : true;
      },
      run: (state) => {
        const drawn = drawnWidthOf(state);
        if (drawn !== null) {
          const smallest = session.smallestDiagramWidth(drawn.diagram) ?? 0;
          session.commitDiagramWidth(drawn.diagram, Math.max(smallest, drawn.width + step));
        }
      },
      menu: { menu: 'diagram', group: 6, order },
      context: ['head'],
    });

  // The automatic width again (UX LT3): what a double click on the width handle does.
  const autoWidthSpec = spec('diagram.autoWidth', {
    edits: true,
    when: (state) => {
      const diagram = diagramOf(index(), state.selection);
      if (diagram === null) {
        return 'reason.nothingSelected';
      }
      return index().diagrams.get(diagram)?.width === undefined ? 'reason.autoWidth' : true;
    },
    run: (state) => {
      const diagram = diagramOf(index(), state.selection);
      if (diagram !== null) {
        session.commitDiagramWidth(diagram, null);
      }
    },
    menu: { menu: 'diagram', group: 6, order: 6 },
    context: ['head'],
  });

  // Arranged by hand from here on (UX UM2, M121): every diagram stays where it is drawn, and
  // Alt+arrows move the selected one.
  const manualArrangeSpec = spec('diagram.manualArrange', {
    edits: true,
    when: () => (isArrangedByHand(content()) ? 'reason.manualArrange' : true),
    run: () => {
      session.arrangeByHand();
    },
    menu: { menu: 'diagram', group: 6, order: 7 },
    context: ['head'],
  });

  // The automatic arrangement again (UX DG1): every place of every diagram is taken away.
  const autoArrangeSpec = spec('diagram.autoArrange', {
    edits: true,
    when: () => (isArrangedByHand(content()) ? true : 'reason.autoArrange'),
    run: () => {
      session.commit(clearDiagramPositions(content()), keep);
    },
    menu: { menu: 'diagram', group: 6, order: 8 },
    context: ['head'],
  });

  const diagramSpecs: ReadonlyArray<CommandSpec> = [
    headKindSpec('event', 1),
    headKindSpec('method', 2),
    removeHeadSpec,
    extractSpec,
    newDiagramSpec('event', 'diagram.newEvent', 1),
    newDiagramSpec('method', 'diagram.newMethod', 2),
    deleteDiagramSpec,
    widthSpec('diagram.narrower', -widthStep, 4),
    widthSpec('diagram.wider', widthStep, 5),
    autoWidthSpec,
    manualArrangeSpec,
    autoArrangeSpec,
  ];

  return { diagramSpecs };
}

/**
 * "새 Method로 빼기" on a target, by the key, the menus or a drop on the empty space (R-EDIT-19,
 * M105): the name is typed at once, and closing the field goes back to the call block left in
 * place (UX XM2).
 */
export function extractInto(session: EditorSession, content: Content, target: Target): void {
  const result = extractMethod(content, { target, ids: session.ids() });
  if (!result.ok) {
    session.refuse(result.reason);
    return;
  }
  const [diagram, call] = result.touched;
  const made = result.content.diagrams.find((d) => d.id === diagram);
  if (diagram === undefined || call === undefined || made === undefined) {
    return;
  }
  const count = made.body.blocks.length;
  const isApplied = session.commit(result, { edit: 'created', extracted: { call, count } });
  if (isApplied) {
    const key = result.removedFolds > 0 ? 'notice.extractedFoldsRemoved' : 'notice.extracted';
    session.notify(message(key, { count }));
  }
}
