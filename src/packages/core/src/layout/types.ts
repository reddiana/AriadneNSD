// The result of layout (02-layout 1.1): where every diagram and block is, and where to click.
import type { Id } from '../model/types';

/** An axis-aligned rectangle in drawing coordinates (whole px, origin at the paper's top left). */
export type Box = {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
};

/** Text placed by layout: the lines and the measured width of the longest one. */
export type PlacedText = {
  readonly lines: ReadonlyArray<string>;
  readonly width: number;
};

/**
 * The comment of a block or diagram as drawn (R-BLK-17, ADR-0069): a strip across the top of the
 * block, above its own shape and in the same fill. In a diagram's header it is under the name.
 */
export type PlacedComment = {
  readonly box: Box;
  /** The mark before every line, that of the block text's language (UX CN3), and its left edge. */
  readonly mark: { readonly text: string; readonly x: number };
  /** The top left of the text in it, right of the marks. */
  readonly at: { readonly x: number; readonly y: number };
  readonly text: PlacedText;
};

/** A branch label of an If or Case, placed in the label row of the header. */
export type BranchLabel = {
  readonly text: string;
  /** The column of the branch below the header. */
  readonly column: Box;
};

/** A column of a parallel block: one branch between the bands. */
export type ParallelColumn = {
  readonly branchId: Id;
  /** The branch's cell: its sequence between the bands. */
  readonly column: Box;
};

/** A column of a Case: one branch under the header. */
export type CaseColumn = {
  /** The branch id; `null` for the drawn default cell of a Case without one (UX CD1). */
  readonly branchId: Id | null;
  readonly isDefault: boolean;
  readonly label: BranchLabel;
};

/**
 * One band of a Try block: the fixed English word `try`, `catch` or `finally`, and for a catch
 * its label (the exception variable) after it (R-BLK-16).
 */
export type TryBand = {
  readonly keyword: 'try' | 'catch' | 'finally';
  /** The branch of a catch or the finally; `null` for the `try` band. */
  readonly branchId: Id | null;
  /** The whole band, full width (the strip's fill runs through it). */
  readonly box: Box;
  /** Where the label of a catch is drawn, and edited: right of the keyword; for the inline editor. */
  readonly labelBox: Box;
  /** The label text of a catch (one line, may be empty); empty for `try` and `finally`. */
  readonly label: PlacedText;
};

/** The words of a call block in three parts: the result and its symbol, the name, the arguments. */
export type CallWords = {
  /** Text before the bold name (result and result symbol). */
  readonly before: string;
  readonly name: string;
  readonly after: string;
};

/**
 * One drawn thing, in paint order (outer before inner, frames after what they frame). The scene
 * builder turns these into display list elements; it does not measure text or look at the model.
 * The `box` of a block with a `comment` is its own shape, below the comment.
 * Inside an opened call block the ids are screen ids (`b4/b17`, `shown.ts`).
 */
export type LayoutNode =
  | {
      readonly kind: 'process';
      readonly id: Id;
      readonly comment?: PlacedComment;
      readonly box: Box;
      readonly text: PlacedText;
      /** The only, empty block of an If or Case branch: drawn with `∅` (UX E1, R-LAY-09). */
      readonly isEmptyBranch: boolean;
    }
  | (CallWords & {
      readonly kind: 'call';
      readonly comment?: PlacedComment;
      readonly id: Id;
      readonly box: Box;
      /**
       * The lines, each with its part of the words, when the text wraps in a diagram with a set
       * width (ADR-0065). Left out when it is one line: the words above.
       */
      readonly lines?: ReadonlyArray<CallWords>;
    })
  | {
      readonly kind: 'loop';
      readonly id: Id;
      readonly comment?: PlacedComment;
      readonly loop: 'while' | 'doWhile';
      readonly box: Box;
      /** The header: on top for While, at the bottom for Do-While (02-layout 1.4). */
      readonly head: Box;
      readonly text: PlacedText;
    }
  | {
      readonly kind: 'if';
      readonly id: Id;
      readonly comment?: PlacedComment;
      readonly box: Box;
      readonly head: Box;
      readonly text: PlacedText;
      /** The x of the diagonals' vertex: the border between the true and false branches. */
      readonly splitX: number;
      readonly yes: BranchLabel;
      readonly no: BranchLabel;
    }
  | {
      readonly kind: 'case';
      readonly id: Id;
      readonly comment?: PlacedComment;
      readonly box: Box;
      readonly head: Box;
      readonly text: PlacedText;
      /** The arms in order, then the default column (always last). */
      readonly columns: ReadonlyArray<CaseColumn>;
    }
  | {
      /**
       * An endless loop (UX EL1): empty strips on top, on the left and at the bottom, as thick
       * as the loop strip; the body lies inside them and reaches the right edge.
       */
      readonly kind: 'endless';
      readonly id: Id;
      readonly comment?: PlacedComment;
      readonly box: Box;
    }
  | {
      /**
       * A Try block (R-BLK-16): one left strip, as wide as a loop's, runs unbroken over the whole
       * height; the bands `try`, `catch …` and `finally` are full width, in order, each above its
       * body. No line separates a band from the strip or from the body above it.
       */
      readonly kind: 'try';
      readonly id: Id;
      readonly comment?: PlacedComment;
      readonly box: Box;
      readonly strip: Box;
      /** `try`, the catches in order, then `finally` when there is one. */
      readonly bands: ReadonlyArray<TryBand>;
    }
  | {
      /** An exit block (UX XB1): a wedge pointing left, its text right of it. */
      readonly kind: 'exit';
      readonly id: Id;
      readonly comment?: PlacedComment;
      readonly box: Box;
      readonly text: PlacedText;
    }
  | {
      /**
       * A parallel block (UX PB1): a top and a bottom band whose ends are cut slanting, and the
       * branches side by side between them. The top band holds the text, if any.
       */
      readonly kind: 'parallel';
      readonly id: Id;
      readonly comment?: PlacedComment;
      readonly box: Box;
      readonly top: Box;
      readonly bottom: Box;
      readonly text: PlacedText;
      readonly columns: ReadonlyArray<ParallelColumn>;
    }
  | {
      /**
       * A folded branch or loop body: one row "⋯ n blocks" in its place (R-EDIT-13). `id` is the
       * branch's id, or the loop block's for its body.
       */
      readonly kind: 'foldedSeq';
      readonly id: Id;
      readonly box: Box;
      /** The words after the dots, in the drawing language. */
      readonly text: string;
    }
  | {
      /** A folded fold region: one cell with its name (R-EDIT-14). `id` is the region's. */
      readonly kind: 'foldCell';
      readonly id: Id;
      readonly box: Box;
      readonly name: PlacedText;
      /** Without a name of its own the default name is drawn slanted (visual design 4.2). */
      readonly isNamed: boolean;
    }
  | {
      /**
       * An unfolded fold region with name bands on: a thick border and the name band on top
       * (interaction rules "접기 · 펼치기"). Painted after the blocks inside it.
       */
      readonly kind: 'foldFrame';
      readonly id: Id;
      readonly box: Box;
      readonly band: Box;
      readonly name: PlacedText;
      readonly isNamed: boolean;
    }
  | (CallWords & {
      readonly comment?: PlacedComment;
      /**
       * An opened call block (R-EDIT-15): a 3px border and a band with the call's
       * text; the called Method's blocks are drawn inside. Painted after them.
       */
      readonly kind: 'peek';
      readonly id: Id;
      readonly box: Box;
      readonly band: Box;
    })
  | {
      /**
       * The header of a diagram (02-layout 1.5): an Event hat or Method arch (`shape`), or a
       * label, a bold name and a rule (`title`). `id` is the diagram's id.
       */
      readonly kind: 'diagramHead';
      readonly id: Id;
      readonly headKind: 'event' | 'method';
      /** The kind in the drawing language, drawn over a header like a title. */
      readonly label: string;
      readonly style: 'shape' | 'title';
      readonly box: Box;
      readonly text: PlacedText;
      readonly comment?: PlacedComment;
    }
  | {
      /** The comment of a diagram without a header: on the paper, above the body. */
      readonly kind: 'diagramComment';
      readonly id: Id;
      readonly comment: PlacedComment;
    }
  | {
      /** The empty default cell drawn for a Case without a default branch (UX CD1). */
      readonly kind: 'missingDefault';
      readonly caseId: Id;
      readonly box: Box;
    };

/**
 * A click region: the place that selects something, separate from its bounding box
 * (02-layout 1.1). Regions are listed outer before inner; a later region that contains the point
 * is on top (03-editor 3.1: the innermost wins).
 */
export type HitRegion =
  /** A process or call block: the whole box. */
  | { readonly kind: 'block'; readonly blockId: Id; readonly box: Box }
  /**
   * The header of a control block (If, Case, loop), or another part that selects it: the strips
   * of an endless loop, the bottom band and the cut ends of a parallel block.
   */
  | { readonly kind: 'head'; readonly blockId: Id; readonly box: Box }
  /**
   * The label row of one branch of an If or Case, or the part of a parallel block's top band
   * above one branch (sketch M84 B1). `branchId` is `null` for the drawn default of a Case
   * without one; `index` counts the columns from the left.
   */
  | {
      readonly kind: 'branchLabel';
      readonly blockId: Id;
      readonly branchId: Id | null;
      readonly index: number;
      readonly box: Box;
    }
  /** The empty default cell of a Case without a default branch (UX CD1). */
  | { readonly kind: 'missingDefault'; readonly blockId: Id; readonly box: Box }
  /** The header of a diagram (Event or Method). */
  | { readonly kind: 'diagramHead'; readonly diagramId: Id; readonly box: Box }
  /** The row of a folded branch or loop body. `owner` is the branch's or the loop block's id. */
  | { readonly kind: 'foldedSeq'; readonly owner: Id; readonly box: Box }
  /** A fold region's name band (unfolded) or its cell (folded). */
  | { readonly kind: 'fold'; readonly foldId: Id; readonly isFolded: boolean; readonly box: Box }
  /** The band of an opened call block. */
  | { readonly kind: 'peekBand'; readonly blockId: Id; readonly box: Box }
  /**
   * The fold triangle (`▸` `▾`) in front of a name band, a folded cell or an opened call's band.
   * Drawn on the editing layer only, so it is not saved (UX Q2); the room is in the layout.
   */
  | {
      readonly kind: 'toggle';
      readonly what: 'fold' | 'peek';
      /** The fold region's or the call block's id. */
      readonly target: Id;
      /** Whether it is open now: `▾` (open) or `▸` (folded). */
      readonly isOpen: boolean;
      readonly box: Box;
    };

/** Where one diagram is. */
export type DiagramLayout = {
  readonly id: Id;
  /** The whole diagram: header and body. */
  readonly box: Box;
  /** The header, or `null` for a diagram without one. */
  readonly head: Box | null;
  readonly body: Box;
};

/** The result of `layout`. Pure data: the same document gives the same result (R-FMT-03). */
export type LayoutResult = {
  /** The whole picture including the paper margin (`space.paper`). */
  readonly width: number;
  readonly height: number;
  readonly diagrams: ReadonlyArray<DiagramLayout>;
  /**
   * Bounding boxes by id: blocks, branches (the branch's sequence below the header), diagrams,
   * fold regions. A block hidden in a folded branch or region gets the box of what is drawn in
   * its place, so selecting it outlines that (02-layout 1.1).
   */
  readonly boxes: ReadonlyMap<Id, Box>;
  readonly regions: ReadonlyArray<HitRegion>;
  /** Where the comments are drawn, by the id of their block (a screen id) or diagram. */
  readonly comments: ReadonlyMap<Id, PlacedComment>;
  /**
   * The drawn blocks and diagrams whose comment is not drawn because comments are off
   * (`view.comments`): the editor marks them on its own layer (R-LAY-12).
   */
  readonly hiddenComments: ReadonlyArray<Id>;
  /** What to draw, in paint order. */
  readonly nodes: ReadonlyArray<LayoutNode>;
};
