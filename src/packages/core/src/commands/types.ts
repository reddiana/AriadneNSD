// Shared types of the editing commands (01-model 4).
import type { IdGenerator } from '../model/id';
import type { Content, Id, Seq } from '../model/types';

/**
 * An editing command: a pure function from the content to a new content (01-model 4).
 * One command is one undo step.
 */
export type Command<A> = (content: Content, args: A) => Result;

/** The result of a command. */
export type Result = OkResult | FailResult;

/**
 * The command made a new content. When nothing had to change (for example "insert a process
 * block" on an empty block), `content` is the very same object that was passed in; the editor
 * then pushes nothing on the undo stack.
 */
export type OkResult = {
  readonly ok: true;
  readonly content: Content;
  /** Ids of the nodes made or changed. The editor picks the next selection from them. */
  readonly touched: ReadonlyArray<Id>;
  /** Something the editor should tell the user or ask about after the command. */
  readonly note?: Note;
};

/** A precondition did not hold. Nothing changed; the editor tells the user why. */
export type FailResult = {
  readonly ok: false;
  readonly reason: Reason;
};

/** Why a command did not run. `node` is the node the reason is about, when there is one. */
export type Reason = {
  readonly code: ReasonCode;
  readonly node?: Id;
};

/**
 * The reasons a command can refuse. The editor maps each code to a message in its catalog.
 * - `lastParallelBranches`: a parallel block keeps at least two branches (UX PB1, M84 B1).
 * - `askConvertIfToCase`: a branch was inserted on an If, which has two. The editor converts the
 *   If to a Case with `convertIfToCase` instead (M87 F6).
 * - `intoItself`: blocks were dropped inside one of themselves (`moveTo`).
 * - `noHead`: the diagram has no header, so it has no name to edit (`editHead`).
 * - `emptyHeadName`: a header name would be empty (interaction rules "Event 헤더").
 * - `duplicateHeadName`: a header name would equal another header's name, Events and Methods
 *   together, case sensitive, ignoring surrounding spaces (R-BLK-11).
 * - `methodHasCallers`: a Method that call blocks call cannot become an Event (R-BLK-11).
 * - `lastDiagram`: the only diagram of the document cannot be deleted (invariant 1).
 * - `foldExists`: a fold region with the same range is already there (invariant 5).
 * - `foldsCross`: the new fold region would cross the end of another one (invariant 5).
 * - `notCallable`: the call block calls nothing in this document (a written name), so it cannot
 *   be opened or replaced by the blocks (R-EDIT-08, R-EDIT-15).
 * - `emptyCallName`: the written name of a call block would be empty (R-BLK-08).
 * - `recursiveMethod`: the Method calls itself, so it cannot be inlined everywhere and deleted.
 * - `noCallers`: nothing calls the Method, so there is nowhere to inline it.
 */
export type ReasonCode =
  | 'notFound'
  | 'wrongKind'
  | 'notContiguous'
  | 'unsupported'
  | 'alreadyEmpty'
  | 'atTop'
  | 'atBottom'
  | 'atLeftmost'
  | 'atRightmost'
  | 'notInBranch'
  | 'defaultBranchFixed'
  | 'lastArm'
  | 'lastParallelBranches'
  | 'ifBranchesFixed'
  | 'askConvertIfToCase'
  | 'cannotWrapWithProcess'
  | 'noControlBlock'
  | 'emptyLabel'
  | 'defaultLabelFixed'
  | 'notConvertible'
  | 'emptyClip'
  | 'intoItself'
  | 'noHead'
  | 'emptyHeadName'
  | 'duplicateHeadName'
  | 'methodHasCallers'
  | 'lastDiagram'
  | 'foldExists'
  | 'foldsCross'
  | 'notCallable'
  | 'emptyCallName'
  | 'recursiveMethod'
  | 'noCallers';

/**
 * A note returned with a successful command.
 * - `checkCondition`: the branches of an If were swapped but the condition was not negated;
 *   tell the user to fix the condition (interaction rules "이동").
 */
export type Note = {
  readonly kind: 'checkCondition';
  readonly node: Id;
};

/**
 * What a command applies to. The editor turns its selection into this.
 * - `blocks`: a contiguous range in one sequence (ADR-0008). `first` and `last` may come in
 *   either order and may be the same block.
 * - `fold`: a whole fold region (its name band or folded box). Acts on the blocks of the region,
 *   blocks put next to it are placed by the editor (`Place`).
 */
export type Target =
  | { readonly kind: 'blocks'; readonly first: Id; readonly last: Id }
  | { readonly kind: 'fold'; readonly fold: Id };

/** Which side of a block blocks are put, or a branch is inserted. */
export type Side = 'after' | 'before';

/**
 * Where blocks are put (ADR-0054, interaction rules "삽입 위치"): next to block `to`. `inside` is
 * the innermost fold region that takes them in at its edge, with the regions around it; the
 * regions inside it and next to it do not. `null`: no region does. Left out, they are held as
 * `to` is. A region they go between the blocks of holds them either way.
 */
export type Place = {
  readonly to: Id;
  readonly side: Side;
  readonly inside?: Id | null;
};

/** The block kinds `insertBlock` can make. Call blocks are inserted with `insertCall`. */
export type NewBlockKind =
  'process' | 'if' | 'case' | 'while' | 'doWhile' | 'for' | 'endless' | 'exit' | 'parallel';

/**
 * The control block kinds a selection can be wrapped in (R-EDIT-06). A process or exit block
 * holds nothing, so it wraps nothing (UX XB1).
 */
export type WrapKind = Exclude<NewBlockKind, 'process' | 'exit'>;

/** Arguments shared by commands that make new ids. */
export type WithIds = {
  /**
   * Issues the new ids. Pass one built with `createIdGenerator(content, idsInView)` so ids still
   * referred to by the view state are not reused. When left out, one is made from the content.
   */
  readonly ids?: IdGenerator;
};

/** Copied blocks: a sequence, with the fold regions that lay inside the copied range. */
export type Clip = Seq;
