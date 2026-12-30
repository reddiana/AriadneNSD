// Model JSON serialization: docs/05-spec/01-file-format.md, section 3.
import type { Locale } from '../i18n/messages';
import { commentField } from '../model/comment';
import { existingPaths, seqFoldableIds, siteFoldedEntries } from '../model/site-folded';
import type {
  Arm,
  Block,
  Branch,
  Call,
  CallTarget,
  Diagram,
  Doc,
  FoldMark,
  Seq,
  SiteFold,
} from '../model/types';

/** The value of the `format` field. */
export const formatName = 'ariadne-nsd';

/** The file format version this code writes (01-file-format 5). */
export const currentFormatVersion = 6;

/**
 * Setting values read from a file that this version does not know, kept so that saving writes
 * them back unchanged (01-file-format 3.3). The model shows the default instead.
 */
export type KeptSettings = {
  /** The `textKind` as written in the file, when this version does not know it. The model has `plain`. */
  readonly textKind?: string;
  /**
   * The `locale` as written in the file, when this version does not know it, and the locale the
   * model draws in instead (the opener's screen language). Written back while that is unchanged.
   */
  readonly locale?: { readonly written: string; readonly drawnIn: Locale };
};

/** A document read from a file, with the setting values the model could not hold. */
export type LoadedDoc = {
  readonly doc: Doc;
  readonly kept: KeptSettings;
};

/**
 * Serializes a document to model JSON (01-file-format 3.1): 2-space indent, LF, keys in the order
 * of the table in 3.3, omitted fields left out. The same document always gives the same text.
 * The view lists only ids that exist, in document order, so the order of folding does not matter.
 */
export function serializeModelJson(doc: Doc, kept: KeptSettings = {}): string {
  return JSON.stringify(modelJson(doc, kept), null, 2);
}

/** The model JSON as a plain value, with keys in the order of 01-file-format 3.3. */
function modelJson(doc: Doc, kept: KeptSettings): unknown {
  const { settings } = doc.content;
  // An unknown textKind is shown as plain; while the model still has plain, write the kept value.
  const textKind =
    settings.textKind === 'plain' && kept.textKind !== undefined
      ? kept.textKind
      : settings.textKind;
  const locale = kept.locale?.drawnIn === settings.locale ? kept.locale.written : settings.locale;
  return {
    format: formatName,
    version: currentFormatVersion,
    settings: {
      textKind,
      theme: settings.theme,
      headStyle: settings.headStyle,
      locale,
      ...(settings.ifLabels === undefined ? {} : { ifLabels: settings.ifLabels }),
      // Omitted when off, so files without outlines stay as they were (01-file-format 3.3).
      ...(settings.textOutlines === true ? { textOutlines: true } : {}),
    },
    diagrams: doc.content.diagrams.map(diagramJson),
    view: viewJson(doc),
  };
}

function diagramJson(diagram: Diagram): unknown {
  return {
    id: diagram.id,
    ...(diagram.head === null
      ? {}
      : { head: { kind: diagram.head.kind, text: diagram.head.text } }),
    ...commentField(diagram),
    // Left out for the automatic place, so such diagrams are written as before (ADR-0066).
    ...(diagram.position === undefined
      ? {}
      : { position: { x: diagram.position.x, y: diagram.position.y } }),
    // Left out for the automatic width, so such diagrams are written as before (ADR-0065).
    ...(diagram.width === undefined ? {} : { width: diagram.width }),
    ...seqJson(diagram.body),
  };
}

/** A sequence has no object of its own: its blocks go to `body` and its folds to `folds`. */
function seqJson(seq: Seq): { body: unknown; folds?: unknown } {
  return {
    body: seq.blocks.map(blockJson),
    ...(seq.folds.length === 0 ? {} : { folds: seq.folds.map(foldJson) }),
  };
}

function foldJson(fold: FoldMark): unknown {
  return {
    id: fold.id,
    first: fold.first,
    last: fold.last,
    ...(fold.name === undefined ? {} : { name: fold.name }),
  };
}

function siteFoldJson(fold: SiteFold): unknown {
  return {
    id: fold.id,
    via: [...fold.via],
    first: fold.first,
    last: fold.last,
    ...(fold.name === undefined ? {} : { name: fold.name }),
  };
}

function branchJson(branch: Branch): unknown {
  return {
    id: branch.id,
    ...(branch.label === undefined ? {} : { label: branch.label }),
    ...seqJson(branch.body),
  };
}

function armJson(arm: Arm): unknown {
  return { id: arm.id, label: arm.label, ...seqJson(arm.body) };
}

/** Every kind starts with `id`, `kind` and its comment, left out without one (ADR-0069). */
function blockJson(block: Block): unknown {
  return { id: block.id, kind: block.kind, ...commentField(block), ...blockFields(block) };
}

/** The fields of a block's own kind. */
function blockFields(block: Block): object {
  switch (block.kind) {
    case 'process':
    case 'exit':
      return { text: block.text };
    case 'endless':
      return seqJson(block.body);
    case 'try':
      return {
        ...seqJson(block.body),
        catches: block.catches.map(armJson),
        ...(block.finally === null ? {} : { finally: branchJson(block.finally) }),
      };
    case 'parallel':
      return {
        text: block.text,
        branches: block.branches.map((branch) => ({ id: branch.id, ...seqJson(branch.body) })),
      };
    case 'if':
      return {
        text: block.text,
        yes: branchJson(block.yes),
        no: branchJson(block.no),
      };
    case 'case':
      return {
        text: block.text,
        arms: block.arms.map(armJson),
        ...(block.otherwise === null ? {} : { otherwise: branchJson(block.otherwise) }),
      };
    case 'while':
    case 'doWhile':
      return { text: block.text, ...seqJson(block.body) };
    case 'call':
      return callFields(block);
  }
}

function callFields(call: Call): object {
  return {
    target: targetJson(call.target),
    args: call.args,
    result: call.result,
    ...(call.siteFolds.length === 0 ? {} : { siteFolds: call.siteFolds.map(siteFoldJson) }),
  };
}

function targetJson(target: CallTarget): unknown {
  switch (target.kind) {
    case 'local':
      return { kind: target.kind, diagram: target.diagram };
    case 'named':
      return { kind: target.kind, name: target.name };
  }
}

// View state (01-model 2): weak references. Only existing ids are written, in document order.

function viewJson(doc: Doc): unknown {
  const { content, view } = doc;
  const folded = new Set(view.folded);
  const foldable = content.diagrams.flatMap((diagram) => [...seqFoldableIds(diagram.body, true)]);
  return {
    folded: [...foldable.filter((id) => folded.has(id)), ...siteFoldedEntries(doc)],
    opened: existingPaths(content, view.opened),
    bands: view.bands,
    comments: view.comments,
    resultSymbol: view.resultSymbol,
  };
}
