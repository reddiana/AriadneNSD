// What the diagram shows, as a tree the selection and navigation rules can walk (03-editor 2.2):
// folded things count as one, opened call blocks show their Method's blocks in place. It is a
// view of the container tree, as a content of its own whose ids are the screen ids, and every
// made-up node says what it stands for: regions that are not drawn are passed over, a folded
// thing becomes one block, a drawn region and an opened call block a block with a body.
import type { Block, Branch, Content, Doc, Id, Path, Seq } from '@ariadne-nsd/core';
import { pathSeparator } from '@ariadne-nsd/core';

import type { ContainerNode, ContainerTree } from './container-tree';
import { bodiesOf, ownerOf } from './container-tree';
import type { DocIndex } from './doc-index';
import { indexDoc } from './doc-index';

/** What a shown id that is not a model id of this place stands for. */
export type ShownMeaning =
  /** The row of a folded branch or loop body. `owner` is the model id of the sequence's owner. */
  | { readonly kind: 'row'; readonly owner: Id; readonly path: Path }
  /** A fold region: its folded cell or its frame with the name band. */
  | {
      readonly kind: 'fold';
      readonly fold: Id;
      readonly path: Path;
      /** It belongs to the opened call site, not to the Method (R-EDIT-16). */
      readonly isSite: boolean;
    }
  /** A block or branch of a called Method shown inside an opened call block (R-EDIT-15). */
  | { readonly kind: 'peek'; readonly id: Id; readonly path: Path };

/** The shown tree of a document. */
export type ShownIndex = {
  readonly doc: Doc;
  /** The shown tree as a content. Its ids are screen ids. */
  readonly index: DocIndex;
  readonly meanings: ReadonlyMap<Id, ShownMeaning>;
  /** A model or screen id hidden in something folded → the shown id drawn in its place. */
  readonly hiddenBy: ReadonlyMap<Id, Id>;
  /** Every opened call block that is shown, by screen id. */
  readonly opened: ReadonlySet<Id>;
};

/** The shown id of a folded row: the owner's screen id behind `~`. */
export function rowId(ownerScreenId: Id): Id {
  return `~${ownerScreenId}`;
}

/** The screen id of something inside the opened call path `path` (`[]` outside). */
export function screenIdIn(path: Path, id: Id): Id {
  return path.length === 0 ? id : [...path, id].join(pathSeparator);
}

/** The shown tree of the document a container tree was built from. */
export function shownIndexOf(tree: ContainerTree): ShownIndex {
  const meanings = new Map<Id, ShownMeaning>();
  const hiddenBy = new Map<Id, Id>();
  const opened = new Set<Id>();

  const hide = (block: Block, node: ContainerNode, by: Id): void => {
    hiddenBy.set(screenIdIn(node.path, block.id), by);
    for (const inner of bodiesOf(block)) {
      for (const child of inner.seq.blocks) {
        hide(child, node, by);
      }
    }
  };

  /** The body of a loop block or branch: its items, or one row when it is folded. */
  const body = (owner: ContainerNode): Seq => {
    if (!owner.isFolded) {
      return { blocks: items(owner.items), folds: [] };
    }
    const id = rowId(owner.id);
    meanings.set(id, { kind: 'row', owner: owner.ref, path: owner.path });
    for (const block of owner.seq?.blocks ?? []) {
      hide(block, owner, id);
    }
    return { blocks: [{ id, kind: 'process', text: '' }], folds: [] };
  };

  const items = (nodes: ReadonlyArray<ContainerNode>): Block[] =>
    nodes.flatMap((node): Block[] => {
      if (node.kind !== 'fold') {
        return [blockOf(node)];
      }
      if (!node.isShown) {
        return items(node.items);
      }
      meanings.set(node.id, {
        kind: 'fold',
        fold: node.ref,
        path: node.path,
        isSite: node.isSite,
      });
      if (!node.isFolded) {
        return [
          { id: node.id, kind: 'while', text: '', body: { blocks: items(node.items), folds: [] } },
        ];
      }
      for (const block of ownerOf(node)?.seq?.blocks.slice(node.lo, node.hi + 1) ?? []) {
        hide(block, node, node.id);
      }
      return [{ id: node.id, kind: 'process', text: '' }];
    });

  const blockOf = (node: ContainerNode): Block => {
    const block = node.block;
    if (block === null) {
      throw new Error(`shownIndexOf: ${node.id} is not a block`);
    }
    const id = node.id;
    if (node.isReadOnly) {
      meanings.set(id, { kind: 'peek', id: block.id, path: node.path });
    }
    const branch = <B extends Branch>(old: B, at: number): B => {
      const made = node.items[at];
      if (made === undefined) {
        throw new Error(`shownIndexOf: ${id} has no branch ${String(at)}`);
      }
      if (made.isReadOnly) {
        meanings.set(made.id, { kind: 'peek', id: old.id, path: made.path });
      }
      return { ...old, id: made.id, body: body(made) };
    };
    switch (block.kind) {
      case 'process':
      case 'exit':
        return { ...block, id };
      case 'call':
        if (!node.isOpened) {
          return { ...block, id };
        }
        opened.add(id);
        return { id, kind: 'while', text: '', body: { blocks: items(node.items), folds: [] } };
      case 'if':
        return { ...block, id, yes: branch(block.yes, 0), no: branch(block.no, 1) };
      case 'parallel':
        return { ...block, id, branches: block.branches.map(branch) };
      case 'case':
        return {
          ...block,
          id,
          arms: block.arms.map(branch),
          otherwise: block.otherwise === null ? null : branch(block.otherwise, block.arms.length),
        };
      case 'while':
      case 'doWhile':
      case 'for':
      case 'endless':
        return { ...block, id, body: body(node) };
    }
  };

  const content: Content = {
    settings: tree.doc.content.settings,
    diagrams: tree.doc.content.diagrams.map((diagram, at) => ({
      ...diagram,
      body: { blocks: items(tree.diagrams[at]?.items ?? []), folds: [] },
    })),
  };
  return { doc: tree.doc, index: indexDoc(content), meanings, hiddenBy, opened };
}
