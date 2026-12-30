// How much a document draws (01-model 3, "한도"). A small file can ask for a huge picture: a Method
// opened in a thousand places is drawn a thousand times, and a header's name in every call of it.
// The size is counted before anything is laid out, so such a document cannot freeze the app.
import { childSeqs, hasText } from '../model/block-kinds';
import { maxNesting, nestingOf, rangesAround } from '../model/nesting';
import type { Block, Content, Diagram, Id, Path, Seq, View } from '../model/types';
import { pathSeparator } from '../model/site-folded';
import { placeSiteFolds } from './shown';

/**
 * The most a document from a link or a pasted text may draw, and the most any document draws with
 * its opened call blocks. One block or fold region counts 1, and so does every `textUnit`
 * characters of text.
 */
export const maxDrawnSize = 20_000;

/** This many characters of text count as much as one block. */
const textUnit = 100;

type Heads = ReadonlyMap<Id, Diagram>;

function textSize(text: string | undefined): number {
  return (text?.length ?? 0) / textUnit;
}

/** A block's own size: itself and the text drawn in it, without the blocks inside. */
function ownSize(block: Block, heads: Heads): number {
  return shapeSize(block, heads) + textSize(block.comment);
}

function shapeSize(block: Block, heads: Heads): number {
  if (block.kind === 'call') {
    const { target } = block;
    const name = target.kind === 'local' ? heads.get(target.diagram)?.head?.text : target.name;
    return 1 + textSize(name) + textSize(block.args) + textSize(block.result);
  }
  return hasText(block) ? 1 + textSize(block.text) : 1;
}

function seqSize(seq: Seq, heads: Heads): number {
  let size = 0;
  const own = new Map<Id, number>();
  for (const block of seq.blocks) {
    const blockSize = ownSize(block, heads);
    own.set(block.id, blockSize);
    size += blockSize;
    for (const child of childSeqs(block)) {
      size += textSize(child.branch?.label) + seqSize(child.seq, heads);
    }
  }
  for (const fold of seq.folds) {
    // A region without a name is called by its first block's text.
    size += 1 + (fold.name === undefined ? (own.get(fold.first) ?? 0) : textSize(fold.name));
  }
  return size;
}

function headsOf(content: Content): Heads {
  return new Map(content.diagrams.map((diagram) => [diagram.id, diagram]));
}

/** What the content draws with every call block closed (see `maxDrawnSize` for the unit). */
export function contentSize(content: Content): number {
  const heads = headsOf(content);
  return content.diagrams.reduce(
    (size, diagram) =>
      size +
      1 +
      textSize(diagram.head?.text) +
      textSize(diagram.comment) +
      seqSize(diagram.body, heads),
    0,
  );
}

/**
 * Whether the opened call blocks stay within the limits: all that is drawn with them within
 * `maxDrawnSize` more than the content itself, and no block deeper than `maxNesting`.
 */
export function isOpenedWithinLimits(content: Content, view: View): boolean {
  if (view.opened.length === 0) {
    return true;
  }
  const heads = headsOf(content);
  const calls = new Map<Id, Extract<Block, { kind: 'call' }>>();
  const noteCalls = (seq: Seq): void => {
    for (const block of seq.blocks) {
      if (block.kind === 'call') {
        calls.set(block.id, block);
      }
      for (const child of childSeqs(block)) {
        noteCalls(child.seq);
      }
    }
  };
  for (const diagram of content.diagrams) {
    noteCalls(diagram.body);
  }
  const methods = new Map<Id, { readonly size: number; readonly nesting: number }>();
  const methodOf = (diagram: Diagram): { readonly size: number; readonly nesting: number } => {
    let known = methods.get(diagram.id);
    if (known === undefined) {
      known = { size: seqSize(diagram.body, heads), nesting: nestingOf(diagram.body) };
      methods.set(diagram.id, known);
    }
    return known;
  };
  const outside = content.diagrams.reduce(
    (deepest, diagram) => Math.max(deepest, methodOf(diagram).nesting),
    0,
  );

  let size = 0;
  /** How deep the deepest block inside each opened path is; `null` once a limit is passed. */
  const insides = new Map<string, number>();
  const insideOf = (path: Path): number | null => {
    if (path.length === 0) {
      return outside;
    }
    if (path.length > maxNesting) {
      return null;
    }
    const key = path.join(pathSeparator);
    const known = insides.get(key);
    if (known !== undefined) {
      return known;
    }
    const around = insideOf(path.slice(0, -1));
    if (around === null) {
      return null;
    }
    const target = calls.get(path.at(-1) ?? '')?.target;
    const method = target?.kind === 'local' ? heads.get(target.diagram) : undefined;
    const outermost = calls.get(path[0] ?? '');
    let inside = around;
    size += 1;
    if (method !== undefined && outermost !== undefined) {
      const { size: methodSize, nesting } = methodOf(method);
      size += methodSize + outermost.siteFolds.length;
      if (size > maxDrawnSize) {
        return null;
      }
      const site = siteRegions(method, outermost, path.slice(1), heads);
      size += site.size;
      inside += 1 + nesting + site.nesting;
    }
    if (size > maxDrawnSize || inside > maxNesting) {
      return null;
    }
    insides.set(key, inside);
    return inside;
  };
  return view.opened.every((path) => insideOf(path) !== null);
}

/** How deep the call site's own fold regions nest on the Method, and how much their names draw. */
function siteRegions(
  method: Diagram,
  outermost: Extract<Block, { kind: 'call' }>,
  via: Path,
  heads: Heads,
): { readonly nesting: number; readonly size: number } {
  const here = outermost.siteFolds.filter(
    (fold) => fold.via.length === via.length && fold.via.every((id, at) => id === via[at]),
  );
  let deepest = 0;
  let size = 0;
  for (const [seq, ranges] of placeSiteFolds(method.body, here)) {
    for (const { fold, lo } of ranges) {
      const first = seq.blocks[lo];
      size +=
        fold.name === undefined && first !== undefined
          ? ownSize(first, heads)
          : textSize(fold.name);
    }
    for (const around of rangesAround(seq.blocks.length, ranges)) {
      deepest = Math.max(deepest, around);
    }
  }
  return { nesting: deepest, size };
}
