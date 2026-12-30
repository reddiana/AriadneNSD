// The invariants of a document (01-model 3). Checked after every command and after reading a file.
import { childSeqs, isEmptyBlock, shapeProblem } from './block-kinds';
import { maxNesting, nestingOf } from './nesting';
import type { Block, Content, Diagram, Id, Seq } from './types';

/** One broken invariant. `invariant` is its number in 01-model 3. */
export type Violation = {
  readonly invariant: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;
  /** Where: the id of the node the problem is on, when there is one. */
  readonly node?: Id;
  /** A developer-facing description, in English. */
  readonly message: string;
};

/** The largest set width and position of a diagram, in px. Far above any drawing. */
export const maxDiagramPx = 1_000_000;

/**
 * Checks invariants 1–10 of 01-model 3 and lists every violation (empty when the content is
 * valid). Header name rules are not invariants and are not checked here.
 */
export function checkInvariants(content: Content): ReadonlyArray<Violation> {
  const found: Violation[] = [];
  const report = (invariant: Violation['invariant'], message: string, node?: Id): void => {
    found.push(node === undefined ? { invariant, message } : { invariant, message, node });
  };

  // 1. At least one diagram.
  if (content.diagrams.length === 0) {
    report(1, 'the document has no diagram');
  }

  // 3. Unique ids. Collected while walking, together with the other per-node checks.
  const seen = new Set<Id>();
  const note = (id: Id): void => {
    if (seen.has(id)) {
      report(3, `id ${id} is used more than once`, id);
    }
    seen.add(id);
  };

  const methods = new Set(
    content.diagrams.filter((d) => d.head?.kind === 'method').map((d) => d.id),
  );

  const checkSeq = (seq: Seq, owner: Id): void => {
    // 2. No empty sequence.
    if (seq.blocks.length === 0) {
      report(2, `the sequence of ${owner} has no blocks`, owner);
    }
    for (const block of seq.blocks) {
      checkBlock(block);
    }
    checkFolds(seq, owner, report);
    for (const fold of seq.folds) {
      note(fold.id);
    }
  };

  const checkBlock = (block: Block): void => {
    note(block.id);
    // 4. A branching block has the branches its kind needs. The types say so; a file may not.
    const problem = shapeProblem(block);
    if (problem !== null) {
      report(4, problem, block.id);
      return;
    }
    if (block.kind === 'call') {
      for (const fold of block.siteFolds) {
        note(fold.id);
      }
      // 6. A local call names an existing Method.
      if (block.target.kind === 'local' && !methods.has(block.target.diagram)) {
        report(
          6,
          `call ${block.id} names ${block.target.diagram}, which is not a Method here`,
          block.id,
        );
      }
      return;
    }
    for (const child of childSeqs(block)) {
      if (child.branch !== null) {
        note(child.branch.id);
      }
      checkSeq(child.seq, child.owner);
    }
  };

  for (const diagram of content.diagrams) {
    note(diagram.id);
    // 10. Not nested deeper than the walks over it can go. The rest is not looked at then.
    if (nestingOf(diagram.body) > maxNesting) {
      report(10, `diagram ${diagram.id} nests deeper than ${String(maxNesting)}`, diagram.id);
      continue;
    }
    checkSeq(diagram.body, diagram.id);
    // 7. A diagram with neither header nor content only when it is the only diagram.
    if (content.diagrams.length > 1 && isBlank(diagram)) {
      report(7, `diagram ${diagram.id} has neither a header nor content`, diagram.id);
    }
    // 8. A set width is a positive integer, at most `maxDiagramPx` (ADR-0065).
    if (diagram.width !== undefined && !isDiagramWidth(diagram.width)) {
      report(8, `diagram ${diagram.id} has the width ${String(diagram.width)}`, diagram.id);
    }
    // 9. A set position has integers x and y from 0 to `maxDiagramPx` (ADR-0066).
    if (diagram.position !== undefined && !isDiagramPosition(diagram.position)) {
      report(
        9,
        `diagram ${diagram.id} has a position that is not two integers from 0 to ${String(maxDiagramPx)}`,
        diagram.id,
      );
    }
  }
  return found;
}

/**
 * Throws if the content breaks an invariant. A broken invariant after a command is a bug in the
 * command; the editor catches this, rolls back and logs it (coding guide 5).
 */
export function assertInvariants(content: Content): void {
  const violations = checkInvariants(content);
  if (violations.length > 0) {
    const lines = violations.map((v) => `invariant ${String(v.invariant)}: ${v.message}`);
    throw new Error(`Document invariants broken:\n${lines.join('\n')}`);
  }
}

/** Whether a value can be a diagram's set width: whole px from 1 to `maxDiagramPx` (ADR-0065). */
export function isDiagramWidth(value: number): boolean {
  return Number.isInteger(value) && value > 0 && value <= maxDiagramPx;
}

/** Whether a value can be a diagram's position: whole px from 0 to `maxDiagramPx` (ADR-0066). */
export function isDiagramPosition(value: { readonly x: number; readonly y: number }): boolean {
  return [value.x, value.y].every((at) => Number.isInteger(at) && at >= 0 && at <= maxDiagramPx);
}

/** Whether a diagram has nothing: no header, no comment and one empty block (invariant 7). */
export function isBlank(diagram: Diagram): boolean {
  const [only] = diagram.body.blocks;
  return (
    diagram.head === null &&
    diagram.comment === undefined &&
    diagram.body.blocks.length === 1 &&
    only !== undefined &&
    isEmptyBlock(only)
  );
}

// 5. Fold regions: ends in this sequence and in order; regions nest or stay apart; no two alike.
function checkFolds(
  seq: Seq,
  owner: Id,
  report: (invariant: 5, message: string, node?: Id) => void,
): void {
  const position = new Map<Id, number>(seq.blocks.map((block, index) => [block.id, index]));
  const ranges: { id: Id; at: number; a: number; b: number }[] = [];
  for (const [at, fold] of seq.folds.entries()) {
    const a = position.get(fold.first);
    const b = position.get(fold.last);
    if (a === undefined || b === undefined) {
      report(5, `fold ${fold.id} on ${owner} names a block outside its sequence`, fold.id);
      continue;
    }
    if (a > b) {
      report(5, `fold ${fold.id} on ${owner} ends before it starts`, fold.id);
      continue;
    }
    ranges.push({ id: fold.id, at, a, b });
  }
  // By start, the longer first: a region then stands right after the ones around it, so each is
  // compared with the innermost one still open and not with every other.
  ranges.sort((left, right) => left.a - right.a || right.b - left.b || left.at - right.at);
  const open: typeof ranges = [];
  for (const range of ranges) {
    while ((open.at(-1)?.b ?? range.a) < range.a) {
      open.pop();
    }
    const around = open.at(-1);
    if (around !== undefined && around.b <= range.b) {
      const isSame = around.a === range.a && around.b === range.b;
      if (isSame || around.b < range.b) {
        const [first, second] = around.at < range.at ? [around, range] : [range, around];
        const problem = isSame ? 'have the same range' : 'overlap without nesting';
        report(5, `folds ${first.id} and ${second.id} ${problem}`, second.id);
        continue;
      }
    }
    open.push(range);
  }
}
