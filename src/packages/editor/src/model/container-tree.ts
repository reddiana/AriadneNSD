// The container tree (ADR-0054): the interaction rules' "요소와 컨테이너" as one structure. Every
// container (diagram, loop block, branching block, branch, fold region, opened call block) is a
// node whose items are what it holds. A node says what it is, and a fold region that is not drawn
// (unfolded while the name bands are off) is still a node, marked `isShown: false`, so one walk
// serves the commands that see it and the ones that do not (rule T4). It is built from the same
// shown structure the layout draws (core `shownItems`). The shown tree the move keys walk is a
// view of it (`shown-index.ts`).
import type {
  Block,
  Call,
  Diagram,
  Doc,
  Id,
  Path,
  Seq,
  ShownAt,
  ShownItem,
} from '@ariadne-nsd/core';
import {
  insideCall,
  isFoldedAt,
  pathSeparator,
  screenId,
  shownItems,
  shownView,
  topLevel,
} from '@ariadne-nsd/core';

/** What a node is. A block node is any block; one with a sequence or branches is a container. */
export type ContainerKind = 'diagram' | 'block' | 'branch' | 'fold';

/** One node of the container tree. */
export type ContainerNode = {
  /** The screen id: the model id, behind the call path inside an opened call block. */
  readonly id: Id;
  readonly kind: ContainerKind;
  /** The model id. */
  readonly ref: Id;
  /** The opened call path it is seen through (`[]` outside). */
  readonly path: Path;
  readonly parent: ContainerNode | null;
  /**
   * What it holds, in drawn order: a diagram, loop block, branch, fold region and opened call
   * block hold blocks and fold regions; a branching block holds its branches.
   */
  readonly items: ReadonlyArray<ContainerNode>;
  /** The block, for a block node. */
  readonly block: Block | null;
  /**
   * The sequence the node owns: a diagram's, loop block's or branch's body, or the called
   * Method's body for an opened call block. `null` for the others.
   */
  readonly seq: Seq | null;
  /** The first and last index it takes in the sequence it lies in (a block: the same). */
  readonly lo: number;
  readonly hi: number;
  /** `false` for a fold region that is not drawn: unfolded while the name bands are off (T4). */
  readonly isShown: boolean;
  /** Its inside is drawn as one row or cell (T2). */
  readonly isFolded: boolean;
  /** Seen inside an opened call block: it cannot be edited there (C5). */
  readonly isReadOnly: boolean;
  /** A fold region of an opened call site, not of the Method (R-EDIT-16). */
  readonly isSite: boolean;
  /** A call block opened in place. */
  readonly isOpened: boolean;
};

/** The container tree of a document. */
export type ContainerTree = {
  readonly doc: Doc;
  readonly diagrams: ReadonlyArray<ContainerNode>;
  /** Every node by screen id. */
  readonly nodes: ReadonlyMap<Id, ContainerNode>;
};

type Draft = { -readonly [K in keyof Omit<ContainerNode, 'items'>]: ContainerNode[K] } & {
  items: ContainerNode[];
};

/** Builds the container tree of a document. */
export function containerTreeOf(doc: Doc): ContainerTree {
  const view = shownView(doc.view);
  // Every region as an item, drawn or not: the name bands decide `isShown`, not the structure.
  const all = { ...view, bands: true };
  const nodes = new Map<Id, ContainerNode>();
  const diagrams = new Map(doc.content.diagrams.map((diagram) => [diagram.id, diagram]));
  const calls = new Map<Id, Call>();
  const collect = (seq: Seq): void => {
    for (const block of seq.blocks) {
      if (block.kind === 'call') {
        calls.set(block.id, block);
      }
      for (const inner of bodiesOf(block)) {
        collect(inner.seq);
      }
    }
  };
  for (const diagram of doc.content.diagrams) {
    collect(diagram.body);
  }

  const pathOf = (at: ShownAt): Path =>
    at.prefix === '' ? [] : at.prefix.slice(0, -pathSeparator.length).split(pathSeparator);

  const make = (
    parent: ContainerNode | null,
    at: ShownAt,
    part: Pick<ContainerNode, 'kind' | 'ref'> & Partial<ContainerNode>,
  ): Draft => {
    const node: Draft = {
      id: screenId(at.prefix, part.ref),
      path: pathOf(at),
      parent,
      block: null,
      seq: null,
      lo: 0,
      hi: 0,
      isShown: true,
      isFolded: false,
      isReadOnly: at.prefix !== '',
      isSite: false,
      isOpened: false,
      ...part,
      items: [],
    };
    nodes.set(node.id, node);
    return node;
  };

  const fill = (owner: Draft, seq: Seq, at: ShownAt): void => {
    const index = new Map(seq.blocks.map((block, i) => [block.id, i]));
    const place = (items: ReadonlyArray<ShownItem>, parent: Draft): void => {
      for (const item of items) {
        if (item.kind === 'block') {
          const i = index.get(item.block.id) ?? 0;
          parent.items.push(blockNode(item.block, parent, at, i));
          continue;
        }
        const { fold } = item;
        const node = make(parent, at, {
          kind: 'fold',
          ref: fold.id,
          lo: index.get(fold.blocks[0]?.id ?? '') ?? 0,
          hi: index.get(fold.blocks.at(-1)?.id ?? '') ?? 0,
          isShown: fold.isFolded || view.bands,
          isFolded: fold.isFolded,
          isSite: fold.site !== null,
        });
        place(item.items, node);
        parent.items.push(node);
      }
    };
    place(shownItems(seq, at, all), owner);
  };

  const blockNode = (block: Block, parent: Draft, at: ShownAt, i: number): ContainerNode => {
    const id = screenId(at.prefix, block.id);
    const inside = block.kind === 'call' ? openedAt(block, id, at) : null;
    const node = make(parent, at, {
      kind: 'block',
      ref: block.id,
      block,
      lo: i,
      hi: i,
      isOpened: inside !== null,
    });
    if (inside !== null) {
      node.seq = inside.body;
      fill(node, inside.body, inside.at);
      return node;
    }
    switch (block.kind) {
      case 'process':
      case 'exit':
      case 'call':
        return node;
      case 'while':
      case 'doWhile':
      case 'for':
      case 'endless':
        node.seq = block.body;
        node.isFolded = isFoldedAt(view.folded, at.prefix, block.id);
        fill(node, block.body, at);
        return node;
      case 'if':
      case 'case':
      case 'parallel':
        for (const inner of bodiesOf(block)) {
          const branch = make(node, at, {
            kind: 'branch',
            ref: inner.owner,
            seq: inner.seq,
            isFolded: isFoldedAt(view.folded, at.prefix, inner.owner),
          });
          fill(branch, inner.seq, at);
          node.items.push(branch);
        }
        return node;
    }
  };

  const openedAt = (
    block: Call,
    id: Id,
    at: ShownAt,
  ): { readonly at: ShownAt; readonly body: Seq } | null => {
    if (!view.opened.has(id) || block.target.kind !== 'local') {
      return null;
    }
    const method: Diagram | undefined = diagrams.get(block.target.diagram);
    const outermost = at.site === null ? block : calls.get(at.site.call);
    if (method?.head?.kind !== 'method' || outermost === undefined) {
      return null;
    }
    return { at: insideCall(at, block, id, method, outermost), body: method.body };
  };

  const roots = doc.content.diagrams.map((diagram) => {
    const node = make(null, topLevel, { kind: 'diagram', ref: diagram.id, seq: diagram.body });
    fill(node, diagram.body, topLevel);
    return node;
  });
  return { doc, diagrams: roots, nodes };
}

/** The sequences inside a block with their owners, left to right. */
export function bodiesOf(block: Block): ReadonlyArray<{ readonly owner: Id; readonly seq: Seq }> {
  switch (block.kind) {
    case 'process':
    case 'exit':
    case 'call':
      return [];
    case 'parallel':
      return block.branches.map((branch) => ({ owner: branch.id, seq: branch.body }));
    case 'if':
      return [
        { owner: block.yes.id, seq: block.yes.body },
        { owner: block.no.id, seq: block.no.body },
      ];
    case 'case':
      return [...block.arms, ...(block.otherwise === null ? [] : [block.otherwise])].map(
        (branch) => ({ owner: branch.id, seq: branch.body }),
      );
    case 'while':
    case 'doWhile':
    case 'for':
      return [{ owner: block.id, seq: block.body }];
    case 'endless':
      return [{ owner: block.id, seq: block.body }];
  }
}

/** The node owning the sequence a block or fold region lies in: the nearest one that is not a region. */
export function ownerOf(node: ContainerNode): ContainerNode | null {
  let current = node.parent;
  while (current !== null && current.kind === 'fold') {
    current = current.parent;
  }
  return current;
}

/** The container a node is drawn in: its parent, passing regions that are not drawn (T4). */
export function shownParent(node: ContainerNode): ContainerNode | null {
  let current = node.parent;
  while (current !== null && current.kind === 'fold' && !current.isShown) {
    current = current.parent;
  }
  return current;
}

/** Every fold region lying on the sequence a node owns, outer ones first. */
export function regionsOn(owner: ContainerNode): ReadonlyArray<ContainerNode> {
  const out: ContainerNode[] = [];
  const visit = (items: ReadonlyArray<ContainerNode>): void => {
    for (const item of items) {
      if (item.kind === 'fold') {
        out.push(item);
        visit(item.items);
      }
    }
  };
  visit(owner.items);
  return out;
}
