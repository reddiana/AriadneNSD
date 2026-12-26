// The table of commands (interaction rules "명령마다 받는 대상", C1): what each command takes of
// the chain of a selection (table 1 is `chainOf`), and what it goes up the chain to (table 2).
// One row per command. From a row come the command's target, whether it applies now (`when`),
// the kinds of selection its context-menu entry shows for (the matrix of commands and elements),
// and whether it acted on something other than what is selected (the notice of C1). A cell of
// the matrix changes here, and nowhere else in `commands/`.
import type { Id, Target } from '@ariadne-nsd/core';

import type { RefusalMessage } from '../i18n/messages';
import type { ContainerNode, ContainerTree } from '../model/container-tree';
import { ownerOf } from '../model/container-tree';
import { isControl } from '../model/doc-index';
import type { Link } from '../model/tree-targets';
import { chainOf } from '../model/tree-targets';
import type { Selection, SelectionKind } from '../state/selection';

/**
 * A kind of target, as table 2 names them ("받는 대상").
 * - `range`: a block range, also one shown inside an opened call block.
 * - `branch`: a branch, which is all its blocks.
 * - `region`: a fold region.
 * - `diagram`: a diagram.
 * - `block`: a block that holds others, or calls: a control block, a call block.
 * - `inside`: the inside of a loop block, its body.
 * - `opened`: the opened call block the selection is seen in.
 */
export type TargetKind = 'range' | 'branch' | 'region' | 'diagram' | 'block' | 'inside' | 'opened';

/** What is selected, as the columns of the matrix name it: a kind of selection, or nothing. */
export type Element = SelectionKind | 'none';

/** One row of table 2: what a command takes, and what it goes up to. */
export type Row = {
  /** What it takes when that is what is selected ("받는 대상"). */
  readonly takes: ReadonlyArray<TargetKind>;
  /**
   * What it goes up the chain to when the selected thing is not one of `takes`: the nearest one
   * ("상위로 올라가는가"). Empty for a command that does not go up.
   */
  readonly up: ReadonlyArray<TargetKind>;
  /** Narrows the links it takes of those kinds. */
  readonly accepts?: (link: Link) => boolean;
  /**
   * Why it does not apply, by what is selected: the "거절" cells of the matrix, and `otherwise`
   * for the rest.
   */
  readonly refusal: Readonly<Partial<Record<Element, RefusalMessage>>> & {
    readonly otherwise: RefusalMessage;
  };
};

/** What a command takes: a link of the chain, and whether it is the selected thing itself (C1). */
export type Taken = {
  readonly link: Link;
  readonly kind: TargetKind;
  /** `false`: it went up to it, so the command says where it applied. */
  readonly isSelected: boolean;
};

/** The kind of target a link of the chain is. */
export function kindOf(link: Link): TargetKind {
  switch (link.kind) {
    case 'range':
      return 'range';
    case 'body':
      return link.node.kind === 'branch' ? 'branch' : 'inside';
    case 'region':
      return 'region';
    case 'block':
      return 'block';
    case 'call':
      return 'opened';
    case 'diagram':
      return 'diagram';
  }
}

/** Whether a link is not seen inside an opened call block, where nothing is edited (C5). */
const isEditable = (link: Link): boolean =>
  link.kind === 'range' ? link.path.length === 0 : !link.node.isReadOnly;

/**
 * The target a row takes of a chain (C1): the selected thing when the row takes it, otherwise
 * the nearest thing above it the row goes up to. `null`: nothing.
 */
export function takenBy(row: Row, chain: ReadonlyArray<Link>): Taken | null {
  for (const link of chain) {
    // The selected thing itself, not a container around it or what it stands for.
    const isSelected = link.kind === 'range' || link.role === 'selected';
    const kind = kindOf(link);
    if ((isSelected ? row.takes : row.up).includes(kind) && (row.accepts?.(link) ?? true)) {
      return { link, kind, isSelected };
    }
  }
  return null;
}

/** The target a row takes for a selection, or why it takes nothing (C1). */
export function take(
  row: Row,
  tree: ContainerTree,
  selection: Selection | null,
): Taken | { readonly reason: RefusalMessage } {
  return takenBy(row, chainOf(tree, selection)) ?? { reason: whyNot(row, selection) };
}

/** Whether a row applies to a selection now, or why not: the `when` of its command. */
export function applies(
  row: Row,
  tree: ContainerTree,
  selection: Selection | null,
): true | RefusalMessage {
  const found = take(row, tree, selection);
  return 'reason' in found ? found.reason : true;
}

/** Why a row does not apply to a selection. */
export function whyNot(row: Row, selection: Selection | null): RefusalMessage {
  return row.refusal[selection?.kind ?? 'none'] ?? row.refusal.otherwise;
}

function rangeOf(owner: ContainerNode, lo: number, hi: number): Target | null {
  const first = owner.seq?.blocks[lo];
  const last = owner.seq?.blocks[hi];
  return first === undefined || last === undefined
    ? null
    : { kind: 'blocks', first: first.id, last: last.id };
}

/**
 * The blocks a link is, as the target of a core command: a block range, all the blocks of a
 * branch or loop body, a fold region. A region shown inside an opened call block is its blocks
 * there, as the Method has them.
 */
export function blocksOf(link: Link): Target | null {
  switch (link.kind) {
    case 'range':
      return rangeOf(link.owner, link.lo, link.hi);
    case 'body':
      return rangeOf(link.node, 0, (link.node.seq?.blocks.length ?? 0) - 1);
    case 'region': {
      const { node } = link;
      if (!node.isReadOnly) {
        return { kind: 'fold', fold: node.ref };
      }
      const owner = ownerOf(node);
      return owner === null ? null : rangeOf(owner, node.lo, node.hi);
    }
    case 'block':
    case 'call':
    case 'diagram':
      return null;
  }
}

/** The ids of the blocks a link is, in order: those `blocksOf` names. */
export function blockIdsOf(link: Link): ReadonlyArray<Id> {
  const ids = (owner: ContainerNode | null, lo: number, hi: number): ReadonlyArray<Id> =>
    (owner?.seq?.blocks ?? []).slice(lo, hi + 1).map((block) => block.id);
  switch (link.kind) {
    case 'range':
      return ids(link.owner, link.lo, link.hi);
    case 'body':
      return ids(link.node, 0, (link.node.seq?.blocks.length ?? 0) - 1);
    case 'region':
      return ids(ownerOf(link.node), link.node.lo, link.node.hi);
    case 'block':
    case 'call':
    case 'diagram':
      return [];
  }
}

// Table 1 by kind of selection, for what a menu shows without looking at the document.

/** What a selection of each kind is: the first links of its chain. */
const selectedAs: Readonly<Record<SelectionKind, ReadonlyArray<TargetKind>>> = {
  blocks: ['range', 'block'],
  branchLabel: ['branch'],
  head: ['diagram'],
  fold: ['region'],
  // The empty default cell stands for its Case: only what goes up takes it.
  missingDefault: [],
  peek: ['range', 'block', 'branch'],
};

/** What can be around a selection of each kind: the rest of its chain. A header has nothing. */
const around: Readonly<Record<SelectionKind, ReadonlyArray<TargetKind>>> = {
  blocks: ['region', 'branch', 'inside', 'block'],
  branchLabel: ['block', 'region', 'branch', 'inside'],
  head: [],
  fold: ['region', 'branch', 'inside', 'block'],
  missingDefault: ['block', 'region', 'branch', 'inside'],
  peek: ['region', 'branch', 'inside', 'block', 'opened'],
};

/** Every kind of selection: the keys of the two tables above, so a new kind is added there. */
const selectionKinds = Object.keys(selectedAs) as ReadonlyArray<SelectionKind>;

/**
 * The kinds of selection a row can apply to: the cells of its matrix row that are not "거절".
 * The context menu shows the command for these (interaction rules "컨텍스트 메뉴"). `onPeek`:
 * the command also acts on what is shown inside an opened call block (C5).
 */
export function contextOf(row: Row, onPeek: boolean): ReadonlyArray<SelectionKind> {
  return selectionKinds.filter(
    (kind) =>
      (kind !== 'peek' || onPeek) &&
      (selectedAs[kind].some((target) => row.takes.includes(target)) ||
        around[kind].some((target) => row.up.includes(target))),
  );
}

const nothingSelected = 'reason.nothingSelected';

/** Table 2 of the interaction rules, one row per command ("명령이 받는 대상"). */
export const rows = {
  /** 복사: a block range, a branch, a fold region, a diagram, a range shown in an opened call. */
  copy: {
    takes: ['range', 'branch', 'region', 'diagram'],
    up: [],
    refusal: { missingDefault: 'reason.nothingToCopy', otherwise: nothingSelected },
  },
  /** 잘라내기: what copy takes, but not a diagram. */
  cut: {
    takes: ['range', 'branch', 'region'],
    up: [],
    accepts: isEditable,
    refusal: {
      head: 'reason.notOnHead',
      missingDefault: 'reason.nothingToCut',
      otherwise: nothingSelected,
    },
  },
  /** 삭제: a block range, a branch, a fold region; on a header the header alone. */
  delete: {
    takes: ['range', 'branch', 'region', 'diagram'],
    up: [],
    accepts: isEditable,
    refusal: { missingDefault: 'reason.noDefaultToDelete', otherwise: nothingSelected },
  },
  /** 이동(위 · 아래): a block range, a fold region, a diagram among its kind. */
  moveVertical: {
    takes: ['range', 'region', 'diagram'],
    up: [],
    accepts: isEditable,
    refusal: { branchLabel: 'reason.branchMovesSideways', otherwise: nothingSelected },
  },
  /** 이동(왼쪽 · 오른쪽): a branch, going up; on a header the diagram among its kind. */
  moveSideways: {
    takes: ['branch', 'diagram'],
    up: ['branch'],
    accepts: isEditable,
    refusal: {
      blocks: 'reason.notInBranch',
      fold: 'reason.notInBranch',
      missingDefault: 'reason.notInBranch',
      otherwise: nothingSelected,
    },
  },
  /** 감싸기: a block range, a branch, a fold region. */
  wrap: {
    takes: ['range', 'branch', 'region'],
    up: [],
    accepts: isEditable,
    refusal: { head: 'reason.cannotWrapHead', otherwise: nothingSelected },
  },
  /** 풀기: a control block or a call block, going up. */
  unwrap: {
    takes: ['block'],
    up: ['block'],
    accepts: (link) =>
      isEditable(link) &&
      link.kind === 'block' &&
      link.node.block !== null &&
      (link.node.block.kind === 'call' || isControl(link.node.block)),
    refusal: {
      head: 'reason.notOnHead',
      blocks: 'reason.noControlBlock',
      fold: 'reason.noControlBlock',
      otherwise: nothingSelected,
    },
  },
  /**
   * 접기 · 펴기: the inside of a control block, a branch, a fold region, a call block (opened in
   * place), going up. What folds in whose place is `foldTargets`.
   */
  fold: {
    takes: ['block', 'branch', 'region', 'range'],
    up: ['inside', 'branch', 'region', 'block', 'opened'],
    refusal: { none: nothingSelected, head: 'reason.notOnHead', otherwise: 'reason.nothingToFold' },
  },
  /** 접기 영역 만들기: a block range (a range shown in an opened call: at that call site), a branch. */
  makeFold: {
    takes: ['range', 'branch'],
    up: [],
    refusal: {
      fold: 'reason.foldExists',
      head: 'reason.selectBlocksToFold',
      missingDefault: 'reason.selectBlocksToFold',
      otherwise: nothingSelected,
    },
  },
  /** 접기 영역 풀기: a fold region, going up. In an opened call block only that call site's. */
  removeFold: {
    takes: ['region'],
    up: ['region'],
    accepts: (link) => link.kind === 'region' && (isEditable(link) || link.node.isSite),
    refusal: { none: nothingSelected, head: 'reason.notOnHead', otherwise: 'reason.noFoldRegion' },
  },
  /** 새 Method로 빼기: a block range, a branch, a fold region. */
  extract: {
    takes: ['range', 'branch', 'region'],
    up: [],
    accepts: isEditable,
    refusal: {
      head: 'reason.selectBlocksToExtract',
      missingDefault: 'reason.selectBlocksToExtract',
      otherwise: nothingSelected,
    },
  },
} satisfies Record<string, Row>;
