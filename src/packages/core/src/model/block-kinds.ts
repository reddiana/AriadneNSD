// The block kinds as one table (ADR-0055). A row says of a kind what the interaction rules'
// table of block kinds says ("블록 종류": its group, its text, the rule of its branches) and how a
// new block of it is made. Below the table is the only code that knows how each kind's type holds
// its sequences (`childSeqs`, `withChildSeqs`). Commands and the editor read kinds through this
// module; only the drawing (layout, scene) and the file format handle each kind on their own.
import type {
  Arm,
  Block,
  BlockKind,
  Branch,
  Case,
  Catch,
  Endless,
  Exit,
  DoWhile,
  Id,
  If,
  Parallel,
  Process,
  Seq,
  Try,
  While,
} from './types';

/**
 * How the interaction rules group the kinds ("블록 종류": 분류). A loop block holds one body, a
 * branching block holds branches side by side, a leaf holds no blocks. Loop and branching blocks
 * together are the control blocks.
 */
export type BlockGroup = 'leaf' | 'loop' | 'branching';

/** What the one text of a kind is ("블록 종류": 텍스트): plain text, a condition, the top band's text. */
export type BlockTextRole = 'text' | 'condition' | 'band';

/** The rule of a branching kind's branches ("블록 종류": 분기의 규칙). */
export type BranchRule = {
  /** Whether each branch has a label of its own. A parallel block's branches have none. */
  readonly hasLabels: boolean;
  /**
   * The branches are fixed: none is inserted or deleted (an If's true and false). Inserting one
   * on an If turns it into a Case, which is a command of its own (`convertIfToCase`).
   */
  readonly isFixed: boolean;
  /** The fewest branches editing leaves, a default branch not counted. */
  readonly minimum: number;
  /**
   * A default branch may stand last (Case): it does not move, is not deleted, and its label is
   * fixed. A new branch "after" it goes before it.
   */
  readonly hasDefault: boolean;
};

/** Issues the ids a new block needs. An `IdGenerator` is one. */
export type BlockIds = { readonly next: (kind: 'block' | 'branch') => Id };

/** One row of the table: what is known of a kind without looking at a block of it. */
export type BlockKindDescriptor = {
  readonly group: BlockGroup;
  /**
   * The role of its text, or `null` when it has none: an endless loop has no text, a call block
   * has fields of its own (arguments, result, name).
   */
  readonly text: BlockTextRole | null;
  /** The rule of its branches; `null` unless the group is `branching`. */
  readonly branches: BranchRule | null;
  /**
   * Makes a new block with empty text whose inner sequences hold one empty block each. `first`,
   * when given, becomes its first inner sequence instead (wrapping: the loop's body, the true
   * branch, the first branch). `null` for a call block, which is made with its target
   * (`insertCall`).
   */
  readonly create: ((ids: BlockIds, first?: Seq) => Block) | null;
};

/** A new empty block: a process block without text (01-model 1.4). */
export function emptyBlock(ids: BlockIds): Process {
  return { id: ids.next('block'), kind: 'process', text: '' };
}

/** Whether a block is an empty block: a process block with no text (01-model 1.4). */
export function isEmptyBlock(block: Block): boolean {
  return block.kind === 'process' && block.text === '';
}

/** A sequence of one new empty block. */
export function emptySeq(ids: BlockIds): Seq {
  return { blocks: [emptyBlock(ids)], folds: [] };
}

const newBranch = (ids: BlockIds, body?: Seq): Branch => ({
  id: ids.next('branch'),
  body: body ?? emptySeq(ids),
});

const newArm = (ids: BlockIds, label: string, body?: Seq): Arm => ({
  id: ids.next('branch'),
  label,
  body: body ?? emptySeq(ids),
});

const newCatch = (ids: BlockIds, label = '', body?: Seq): Catch => ({
  id: ids.next('branch'),
  label,
  body: body ?? emptySeq(ids),
});

/**
 * The table of block kinds, in the order the file format lists them. The rows are the rows of the
 * interaction rules' table "블록 종류"; the rules' other columns follow from these (what wrapping
 * fills, what opens after an insert, what unwrapping leaves: see `docs`, ADR-0055).
 */
export const blockDescriptors = {
  process: {
    group: 'leaf',
    text: 'text',
    branches: null,
    create: (ids: BlockIds): Process => emptyBlock(ids),
  },
  if: {
    group: 'branching',
    text: 'condition',
    branches: { hasLabels: true, isFixed: true, minimum: 2, hasDefault: false },
    create: (ids: BlockIds, first?: Seq): If => ({
      id: ids.next('block'),
      kind: 'if',
      text: '',
      yes: newBranch(ids, first),
      no: newBranch(ids),
    }),
  },
  case: {
    group: 'branching',
    text: 'condition',
    branches: { hasLabels: true, isFixed: false, minimum: 1, hasDefault: true },
    // A new Case has two branches and a default (interaction rules "Case 블록").
    create: (ids: BlockIds, first?: Seq): Case => ({
      id: ids.next('block'),
      kind: 'case',
      text: '',
      arms: [newArm(ids, '1', first), newArm(ids, '2')],
      otherwise: newBranch(ids),
    }),
  },
  while: {
    group: 'loop',
    text: 'condition',
    branches: null,
    create: (ids: BlockIds, first?: Seq): While => ({
      id: ids.next('block'),
      kind: 'while',
      text: '',
      body: first ?? emptySeq(ids),
    }),
  },
  doWhile: {
    group: 'loop',
    text: 'condition',
    branches: null,
    create: (ids: BlockIds, first?: Seq): DoWhile => ({
      id: ids.next('block'),
      kind: 'doWhile',
      text: '',
      body: first ?? emptySeq(ids),
    }),
  },
  endless: {
    group: 'loop',
    text: null,
    branches: null,
    create: (ids: BlockIds, first?: Seq): Endless => ({
      id: ids.next('block'),
      kind: 'endless',
      body: first ?? emptySeq(ids),
    }),
  },
  exit: {
    group: 'leaf',
    text: 'text',
    branches: null,
    create: (ids: BlockIds): Exit => ({
      id: ids.next('block'),
      kind: 'exit',
      text: '',
    }),
  },
  parallel: {
    group: 'branching',
    text: 'band',
    branches: { hasLabels: false, isFixed: false, minimum: 2, hasDefault: false },
    // A new parallel block has two branches (UX PB1).
    create: (ids: BlockIds, first?: Seq): Parallel => ({
      id: ids.next('block'),
      kind: 'parallel',
      text: '',
      branches: [newBranch(ids, first), newBranch(ids)],
    }),
  },
  try: {
    group: 'branching',
    // No text: `try`, `catch` and `finally` are fixed words in the drawing (R-BLK-16).
    text: null,
    branches: { hasLabels: true, isFixed: false, minimum: 1, hasDefault: true },
    // A new Try has one catch with an empty label and no finally.
    create: (ids: BlockIds, first?: Seq): Try => ({
      id: ids.next('block'),
      kind: 'try',
      body: first ?? emptySeq(ids),
      catches: [newCatch(ids)],
      finally: null,
    }),
  },
  call: { group: 'leaf', text: null, branches: null, create: null },
} as const satisfies Readonly<Record<BlockKind, BlockKindDescriptor>>;

type Table = typeof blockDescriptors;

/** The kinds of one group. */
type KindsOf<G extends BlockGroup> = {
  [K in BlockKind]: Table[K]['group'] extends G ? K : never;
}[BlockKind];

/** The kinds of the loop blocks: one body. */
export type LoopKind = KindsOf<'loop'>;

/** The kinds of the branching blocks: branches side by side. */
export type BranchingKind = KindsOf<'branching'>;

/** The kinds of the control blocks: the blocks that hold other blocks. */
export type ControlKind = LoopKind | BranchingKind;

/** A control block: a loop or branching block. */
export type ControlBlock = Extract<Block, { readonly kind: ControlKind }>;

/** A branching block. */
export type BranchingBlock = Extract<Block, { readonly kind: BranchingKind }>;

/** The branching kinds whose branches are fixed: none is inserted or deleted (If). */
export type FixedBranchingKind = {
  [K in BranchingKind]: Table[K]['branches']['isFixed'] extends true ? K : never;
}[BranchingKind];

/** The branching kinds whose branches are a list editing may lengthen and shorten (Case, parallel). */
export type ListBranchingKind = Exclude<BranchingKind, FixedBranchingKind>;

/** A branching block whose branches are a list editing may lengthen and shorten. */
export type ListBranchingBlock = Extract<BranchingBlock, { readonly kind: ListBranchingKind }>;

/** The branching kinds whose branches have no labels (parallel). */
export type UnlabeledBranchingKind = {
  [K in BranchingKind]: Table[K]['branches']['hasLabels'] extends false ? K : never;
}[BranchingKind];

/** A branching block whose branches have no labels. */
export type UnlabeledBranchingBlock = Extract<
  BranchingBlock,
  { readonly kind: UnlabeledBranchingKind }
>;

/** A block with a text of its own. */
export type TextBlock = Extract<Block, { readonly text: string }>;

/** The block kinds `insertBlock` can make: every kind the table can create. */
export type NewBlockKind = {
  [K in BlockKind]: Table[K]['create'] extends null ? never : K;
}[BlockKind];

/** The creatable block kinds that have no text of their own (endless loop). */
export type NoTextBlockKind = {
  [K in NewBlockKind]: Table[K]['text'] extends null ? K : never;
}[NewBlockKind];

/** The control block kinds a selection can be wrapped in (R-EDIT-06). */
export type WrapKind = NewBlockKind & ControlKind;

// The table and the types must agree: a kind has a text role exactly when its type has `text`,
// is a loop exactly when its type has `body`, and has a branch rule exactly when its group is
// `branching`. A row that says otherwise does not compile.
type KindsWithTextRole = { [K in BlockKind]: Table[K]['text'] extends null ? never : K }[BlockKind];
type KindsWithBranches = {
  [K in BlockKind]: Table[K]['branches'] extends null ? never : K;
}[BlockKind];
type Agree<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;
type Checked<T extends true> = T;
/** The compile-time checks of the table against the model's types. */
export type BlockKindTableChecks = [
  Checked<Agree<KindsWithTextRole, TextBlock['kind']>>,
  // A Try holds a body of its own and branches besides: it is branching, not a loop.
  Checked<Agree<LoopKind | 'try', Extract<Block, { readonly body: Seq }>['kind']>>,
  Checked<Agree<KindsWithBranches, BranchingKind>>,
];

/** Every block kind, in the table's order. */
export const blockKinds = Object.keys(blockDescriptors) as ReadonlyArray<BlockKind>;

/** The descriptor of a kind. */
export function descriptorOf(kind: BlockKind): BlockKindDescriptor {
  return blockDescriptors[kind];
}

/** The group of a block's kind. */
export function groupOf(block: Block): BlockGroup {
  return blockDescriptors[block.kind].group;
}

/** Whether a kind's blocks hold other blocks: a loop or branching kind. */
export function isControlKind(kind: BlockKind): kind is ControlKind {
  return blockDescriptors[kind].group !== 'leaf';
}

/** Whether a block holds other blocks. */
export function isControlBlock(block: Block): block is ControlBlock {
  return isControlKind(block.kind);
}

/** Whether a block has branches side by side (If, Case, parallel). */
export function isBranching(block: Block): block is BranchingBlock {
  return blockDescriptors[block.kind].group === 'branching';
}

/** Whether a block has branches without labels (parallel). */
export function hasUnlabeledBranches(block: Block): block is UnlabeledBranchingBlock {
  return isBranching(block) && !blockDescriptors[block.kind].branches.hasLabels;
}

/** Whether a block has a text of its own. */
export function hasText(block: Block): block is TextBlock {
  return blockDescriptors[block.kind].text !== null;
}

/** The rule of the branches of a branching block. */
export function branchRuleOf(block: BranchingBlock): BranchRule {
  return blockDescriptors[block.kind].branches;
}

/** The kinds `insertBlock` can make, in the table's order. */
export const newBlockKinds = blockKinds.filter(
  (kind): kind is NewBlockKind => blockDescriptors[kind].create !== null,
);

/** The kinds a selection can be wrapped in, in the table's order. */
export const wrapKinds = newBlockKinds.filter((kind): kind is WrapKind => isControlKind(kind));

/**
 * A new block of the given kind with empty text. Its inner sequences are one empty block each;
 * with `first`, that sequence is the first of them (the wrapped blocks).
 */
export function createBlock(kind: NewBlockKind, ids: BlockIds, first?: Seq): Block {
  const create: (ids: BlockIds, first?: Seq) => Block = blockDescriptors[kind].create;
  return create(ids, first);
}

/** Whether the branches of a branching block are a list editing may lengthen and shorten. */
export function hasBranchList(block: BranchingBlock): block is ListBranchingBlock {
  return !blockDescriptors[block.kind].branches.isFixed;
}

/** A label for a new Case branch: the smallest positive number not used as a label yet. */
export function freshArmLabel(arms: ReadonlyArray<Arm>): string {
  const used = new Set(arms.map((arm) => arm.label));
  let n = 1;
  while (used.has(String(n))) {
    n += 1;
  }
  return String(n);
}

// How each kind's type holds its sequences.

/** A sequence directly inside a block. */
export type ChildSeq = {
  readonly seq: Seq;
  /** The id that owns the sequence: the branch's, or the block's own for a loop body. */
  readonly owner: Id;
  /** The branch holding the sequence; `null` for a loop body. */
  readonly branch: Branch | Arm | null;
  readonly slot: 'yes' | 'no' | 'arm' | 'otherwise' | 'parallel' | 'body';
  /**
   * The position among the arms (or among a parallel block's branches); `-1` for `yes`, `no`,
   * `otherwise` and a body.
   */
  readonly armIndex: number;
};

const ofBranch = (
  branch: Branch | Arm,
  slot: Exclude<ChildSeq['slot'], 'body'>,
  armIndex = -1,
): ChildSeq => ({ seq: branch.body, owner: branch.id, branch, slot, armIndex });

/** The sequences directly inside a block, left to right. */
export function childSeqs(block: Block): ReadonlyArray<ChildSeq> {
  switch (block.kind) {
    case 'process':
    case 'exit':
    case 'call':
      return [];
    case 'if':
      return [ofBranch(block.yes, 'yes'), ofBranch(block.no, 'no')];
    case 'case': {
      const arms = block.arms.map((arm, armIndex) => ofBranch(arm, 'arm', armIndex));
      return block.otherwise === null ? arms : [...arms, ofBranch(block.otherwise, 'otherwise')];
    }
    case 'parallel':
      return block.branches.map((branch, armIndex) => ofBranch(branch, 'parallel', armIndex));
    case 'try': {
      const body: ChildSeq = {
        seq: block.body,
        owner: block.id,
        branch: null,
        slot: 'body',
        armIndex: -1,
      };
      const catches = block.catches.map((item, armIndex) => ofBranch(item, 'arm', armIndex));
      return block.finally === null
        ? [body, ...catches]
        : [body, ...catches, ofBranch(block.finally, 'otherwise')];
    }
    case 'while':
    case 'doWhile':
    case 'endless':
      return [{ seq: block.body, owner: block.id, branch: null, slot: 'body', armIndex: -1 }];
  }
}

/** What takes the place of one inner sequence: the sequence, and a new id for its branch. */
export type ChildChange = {
  readonly seq: Seq;
  /** The branch's new id. Left out, the branch keeps its id; a loop body has none. */
  readonly id?: Id;
};

/**
 * The block with each inner sequence replaced by what `change` gives for it, asked left to right.
 * When nothing changes the very same block is returned, so unchanged subtrees stay shared
 * (ADR-0029).
 */
export function withChildSeqs(block: Block, change: (child: ChildSeq) => ChildChange): Block {
  // One pass, in the order of `childSeqs`, with no list in between: every command walks the
  // whole content through this (`updateSeq`).
  const branch = <B extends Branch | Arm>(
    old: B,
    slot: Exclude<ChildSeq['slot'], 'body'>,
    armIndex = -1,
  ): B => {
    const { seq, id } = change(ofBranch(old, slot, armIndex));
    return seq === old.body && (id === undefined || id === old.id)
      ? old
      : { ...old, id: id ?? old.id, body: seq };
  };
  switch (block.kind) {
    case 'process':
    case 'exit':
    case 'call':
      return block;
    case 'if': {
      const yes = branch(block.yes, 'yes');
      const no = branch(block.no, 'no');
      return yes === block.yes && no === block.no ? block : { ...block, yes, no };
    }
    case 'case': {
      const arms = mapKeeping(block.arms, (arm, at) => branch(arm, 'arm', at));
      const otherwise = block.otherwise === null ? null : branch(block.otherwise, 'otherwise');
      return arms === block.arms && otherwise === block.otherwise
        ? block
        : { ...block, arms, otherwise };
    }
    case 'parallel': {
      const branches = mapKeeping(block.branches, (item, at) => branch(item, 'parallel', at));
      return branches === block.branches ? block : { ...block, branches };
    }
    case 'try': {
      const body = change({
        seq: block.body,
        owner: block.id,
        branch: null,
        slot: 'body',
        armIndex: -1,
      }).seq;
      const catches = mapKeeping(block.catches, (item, at) => branch(item, 'arm', at));
      const last = block.finally === null ? null : branch(block.finally, 'otherwise');
      return body === block.body && catches === block.catches && last === block.finally
        ? block
        : { ...block, body, catches, finally: last };
    }
    case 'while':
    case 'doWhile':
    case 'endless': {
      const body = change({
        seq: block.body,
        owner: block.id,
        branch: null,
        slot: 'body',
        armIndex: -1,
      }).seq;
      return body === block.body ? block : { ...block, body };
    }
  }
}

/** `items.map(change)`, or `items` itself when every item stays the very same. */
function mapKeeping<T>(
  items: ReadonlyArray<T>,
  change: (item: T, at: number) => T,
): ReadonlyArray<T> {
  const next = items.map(change);
  return next.every((item, at) => item === items[at]) ? items : next;
}

/**
 * The block with its list of branches edited: the list is the branches editing may insert,
 * delete and move, so not a Case's default. `make` gives a new branch of the kind: a Case's has
 * a number label not used yet, a parallel block's has none.
 */
export function withBranchList(
  block: ListBranchingBlock,
  edit: <B extends Branch | Arm>(
    list: ReadonlyArray<B>,
    make: (ids: BlockIds) => B,
  ) => ReadonlyArray<B>,
): ListBranchingBlock {
  switch (block.kind) {
    case 'case':
      return {
        ...block,
        arms: edit(block.arms, (ids) => newArm(ids, freshArmLabel(block.arms))),
      };
    case 'parallel':
      return { ...block, branches: edit(block.branches, (ids) => newBranch(ids)) };
    case 'try':
      return { ...block, catches: edit(block.catches, (ids) => newCatch(ids)) };
  }
}

/**
 * What is wrong with the shape of a block read from a file, or `null` (invariant 4 of 01-model 3):
 * the types allow less than a file may hold.
 */
export function shapeProblem(block: Block): string | null {
  switch (block.kind) {
    case 'process':
    case 'exit':
    case 'call':
    case 'while':
    case 'doWhile':
    case 'endless':
      return null;
    case 'if':
      // An If has two branches. The type says so; a file may not.
      return isObject(block.yes) && isObject(block.no)
        ? null
        : `If ${block.id} does not have two branches`;
    case 'case':
      // A Case has at least one branch, counting the default.
      return block.arms.length === 0 && block.otherwise === null
        ? `Case ${block.id} has no branch`
        : null;
    case 'parallel':
      // A parallel block has at least one branch (editing keeps two, UX PB1).
      return block.branches.length === 0 ? `parallel ${block.id} has no branch` : null;
    case 'try':
      // A Try has at least one catch (R-BLK-16).
      return block.catches.length === 0 ? `Try ${block.id} has no catch` : null;
  }
}

function isObject(value: unknown): boolean {
  return typeof value === 'object' && value !== null;
}
