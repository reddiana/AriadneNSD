// The clipboard commands: copy, cut, paste and delete.
import type { ClipTextContext } from '../clipboard/clip-format';
import {
  clipFromJson,
  clipFromText,
  clipNamesFromJson,
  clipToJson,
  clipToText,
  diagramFromJson,
  diagramToJson,
  diagramToText,
} from '../clipboard/clip-format';
import type { CommandSpec, ContextTitle, ToolbarPlace } from '../contracts';
import type { NoticeMessage, RefusalMessage } from '../i18n/messages';
import { message } from '../i18n/messages';
import { branchTarget } from '../model/doc-index';
import { pasteKinds, spotOf } from '../model/tree-place';
import type { EditorState } from '../state/editor-state';
import type { Selection } from '../state/selection';
import { diagramOf } from '../state/selection';
import type { Row, Taken } from './command-table';
import { applies, blockIdsOf, blocksOf, rows, take } from './command-table';
import { always, spec } from './spec';
import type { Clip, Diagram, Id, Side } from '@ariadne-nsd/core';
import {
  copy,
  cut,
  deleteBlocks,
  deleteBranch,
  lineCommentMark,
  paste,
  pasteDiagram,
} from '@ariadne-nsd/core';
import type { CommandContext } from './command-helpers';
import { afterDelete, currentDiagram } from './command-helpers';

/**
 * What the context menu calls a paste: "below" and "above" only beside blocks. A header, the empty
 * default cell and the empty canvas have one place, a branch label makes a new branch (UX BL2).
 */
function pasteTitle(selection: Selection | null): ContextTitle | null {
  switch (selection?.kind) {
    case 'blocks':
    case 'fold':
    case 'peek':
      return null;
    case 'branchLabel':
      return { title: 'command.edit.paste.newBranch' };
    case 'head':
    case 'missingDefault':
    case undefined:
      return { title: 'command.edit.paste.here' };
  }
}

export function clipboardCommands(ctx: CommandContext) {
  const { deps, session, index, content, putAt, pasting } = ctx;
  /** What a row of the table of commands takes for the selection now, or why nothing (C1). */
  const taken = (row: Row, state: EditorState): Taken | { readonly reason: RefusalMessage } =>
    take(row, session.tree(), state.selection);

  // Clipboard and delete.
  /** How copied blocks are drawn as text: as in the diagram. */
  const drawn = (): ClipTextContext => ({
    // The fixed words as drawn: in the document's drawing language (ADR-0041).
    locale: content().settings.locale,
    ifLabels: content().settings.ifLabels,
    resultSymbol: session.state.doc.view.resultSymbol,
    diagrams: new Map(content().diagrams.map((diagram) => [diagram.id, diagram])),
    commentMark: lineCommentMark(content().settings.textKind),
  });
  const write = async (text: string, json: string, notice: NoticeMessage): Promise<void> => {
    const where = await deps.clipboard.write({ text, json });
    session.notify(where === 'memory' ? 'notice.clipboardLocal' : notice);
  };
  const writeClip = (clip: Clip, notice: NoticeMessage): Promise<void> =>
    write(clipToText(clip, drawn()), clipToJson(clip, index().diagrams), notice);
  /** Copy on a header takes the whole diagram (UX HC1). */
  const writeDiagram = (diagram: Diagram): Promise<void> =>
    write(
      diagramToText(diagram, drawn()),
      diagramToJson(diagram, index().diagrams),
      'notice.copiedDiagram',
    );

  const copySpec = spec('edit.copy', {
    edits: false,
    // A header is its diagram (UX HC1), a branch label the blocks of its branch (M87 F7), and
    // blocks shown in an opened call block are copied as the Method has them (R-EDIT-15).
    row: rows.copy,
    when: (state) => applies(rows.copy, session.tree(), state.selection),
    run: async (state) => {
      const found = taken(rows.copy, state);
      if ('reason' in found) {
        return;
      }
      if (found.link.kind === 'diagram') {
        const diagram = index().diagrams.get(found.link.node.ref);
        if (diagram !== undefined) {
          await writeDiagram(diagram);
        }
        return;
      }
      const target = blocksOf(found.link);
      if (target === null) {
        session.notify('reason.nothingToCopy');
        return;
      }
      const copied = copy(content(), { target });
      if (!copied.ok) {
        session.refuse(copied.reason);
        return;
      }
      await writeClip(copied.clip, message('notice.copied', { count: copied.clip.blocks.length }));
    },
    menu: { menu: 'edit', group: 2, order: 2 },
    contextTitle: ({ selection }) =>
      selection?.kind === 'head' ? { title: 'command.edit.copy.diagram' } : null,
    toolbar: { group: 3, order: 2, icon: 'edit.copy' },
  });

  /**
   * Cut on a branch label: copies the blocks of the branch and deletes the branch, as delete does
   * there, in one undo step (M87 F7). A branch that cannot be deleted refuses as delete does.
   */
  const cutBranch = async (branch: Id): Promise<void> => {
    const ix = index();
    const place = ix.branches.get(branch);
    const target = branchTarget(ix, branch);
    if (place === undefined || target === null) {
      return;
    }
    const deleted = deleteBranch(content(), { branch });
    if (!deleted.ok) {
      session.refuse(deleted.reason);
      return;
    }
    const copied = copy(content(), { target });
    if (!copied.ok) {
      session.refuse(copied.reason);
      return;
    }
    if (
      session.commit(deleted, afterDelete(ix, session.state.doc.view, { kind: 'branch', place }))
    ) {
      await writeClip(copied.clip, message('notice.cut', { count: copied.clip.blocks.length }));
    }
  };

  const cutSpec = spec('edit.cut', {
    edits: true,
    row: rows.cut,
    when: (state) => applies(rows.cut, session.tree(), state.selection),
    run: async (state) => {
      const found = taken(rows.cut, state);
      if ('reason' in found) {
        return;
      }
      // A branch label: its blocks are copied and the branch is deleted (M87 F7).
      if (found.link.kind === 'body') {
        await cutBranch(found.link.node.ref);
        return;
      }
      const target = blocksOf(found.link);
      if (target === null) {
        return;
      }
      const after = afterDelete(index(), state.doc.view, {
        kind: 'blocks',
        ids: blockIdsOf(found.link),
      });
      const result = cut(content(), { target, ids: session.ids() });
      if (!result.ok) {
        session.refuse(result.reason);
        return;
      }
      const isApplied = session.commit(result, after);
      if (isApplied) {
        await writeClip(result.clip, message('notice.cut', { count: result.clip.blocks.length }));
      }
    },
    menu: { menu: 'edit', group: 2, order: 1 },
    toolbar: { group: 3, order: 1, icon: 'edit.cut' },
  });

  // A paste reads the system clipboard asynchronously. Saving waits for it, so Ctrl+V then
  // Ctrl+S saves the pasted document, not the one before it.
  const pasteNow = async (side: Side, release: () => void): Promise<void> => {
    const data = await deps.clipboard.read();
    // A whole AriadneNSD document pasted as text (the model JSON or a share link from another
    // AI) opens as a new document after asking (UX JP1 · JP2). Blocks copied in the app come with
    // the custom format and paste as they are.
    const pasted = deps.pastedDocument;
    if (data.json === null && data.text !== null && pasted?.isDocument(data.text) === true) {
      // Saving no longer waits: the modals that follow may save (UX US1).
      release();
      const answer = deps.askPastedDocument === undefined ? 'open' : await deps.askPastedDocument();
      if (answer === 'open') {
        await pasted.open(data.text);
        return;
      }
      if (answer === 'cancel') {
        return;
      }
    }
    const diagram = data.json === null ? null : diagramFromJson(data.json);
    const clip =
      diagram?.body ??
      (data.json === null ? null : clipFromJson(data.json)) ??
      (data.text === null ? null : clipFromText(data.text));
    if (clip === null) {
      session.notify('reason.emptyClip');
      return;
    }
    // The names of the Methods the copied calls called: another document links by name.
    const names = data.json === null ? new Map<Id, string>() : clipNamesFromJson(data.json);
    // The selection may have changed while the clipboard was read.
    const state = session.state;
    if (state.readOnly) {
      session.notify('reason.readOnly');
      return;
    }
    const selection = state.selection;
    if (diagram !== null) {
      // A copied diagram comes back as a new one, whatever is selected (UX HC1).
      const beside = diagramOf(index(), selection);
      session.commit(
        pasteDiagram(content(), { diagram, after: beside, names, ids: session.ids() }),
      );
      return;
    }
    // With nothing selected the blocks go at the end of the current diagram, as inserted blocks
    // do (UX PS1).
    const current = selection === null ? currentDiagram(index(), state) : null;
    const spot = spotOf(session.tree(), selection, side, current);
    if (spot.kind === 'nowhere') {
      if (spot.reason === 'aboveHead') {
        session.notify('reason.cannotPasteOnHead');
      }
      return;
    }
    // Beside a branch label a new branch takes the blocks, and its label opens (UX BL2).
    putAt(spot, side, (made, place, ids) => paste(made, { ...place, clip, names, ids }));
  };

  const runPaste = async (side: Side): Promise<void> => {
    let release = (): void => undefined;
    pasting.pending = new Promise((resolve) => {
      release = resolve;
    });
    try {
      await pasteNow(side, release);
    } finally {
      release();
    }
  };

  const pasteSpec = (side: Side, id: string, order: number, toolbar?: ToolbarPlace): CommandSpec =>
    spec(id, {
      edits: true,
      // What the clipboard holds decides the rest: above a header only a diagram can go. Inside
      // an opened call block nothing is pasted (C5, `spec`).
      when: always,
      run: async () => {
        await runPaste(side);
      },
      menu: { menu: 'edit', group: 2, order },
      ...(toolbar === undefined ? {} : { toolbar }),
      context: pasteKinds,
      contextTitle: ({ selection }) => pasteTitle(selection),
    });

  const deleteSpec = spec('edit.delete', {
    edits: true,
    // On a header, Delete removes the header (08-keymap); on a branch label, the branch, as the
    // keys do (interaction rules "분기 라벨 선택").
    row: rows.delete,
    when: (state) => applies(rows.delete, session.tree(), state.selection),
    run: (state) => {
      const found = taken(rows.delete, state);
      if ('reason' in found) {
        return;
      }
      if (found.link.kind === 'diagram') {
        session.runCommand('diagram.removeHead');
        return;
      }
      if (found.link.kind === 'body') {
        session.runCommand('branch.delete');
        return;
      }
      const target = blocksOf(found.link);
      if (target === null) {
        return;
      }
      session.commit(
        deleteBlocks(content(), { target, ids: session.ids() }),
        afterDelete(index(), state.doc.view, { kind: 'blocks', ids: blockIdsOf(found.link) }),
      );
    },
    menu: { menu: 'edit', group: 2, order: 5 },
    contextTitle: ({ selection }) =>
      selection?.kind === 'head'
        ? { title: 'command.diagram.removeHead' }
        : selection?.kind === 'branchLabel'
          ? { title: 'command.branch.delete' }
          : null,
  });

  return { cutSpec, copySpec, pasteSpec, deleteSpec };
}
