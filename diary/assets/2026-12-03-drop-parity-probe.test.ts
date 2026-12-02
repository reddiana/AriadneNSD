// Probe: where the keys (and the context menu, which runs the same commands) can put blocks, but a
// drop cannot. Not a test of the product: it asserts nothing and writes its findings to a file.
// To run it, copy this file to `src/packages/editor/src/input/drop-parity.probe.test.ts` and run
// vitest on it alone (delete the copy afterwards; about 20 seconds):
//   pnpm --filter @ariadne-nsd/editor exec vitest run src/input/drop-parity.probe.test.ts
// Output: `DROP_PARITY_OUT` (a folder) or the OS temp folder: `drop-parity.json`, `drop-parity.txt`.
// `DROP_PARITY_FILTER` (a substring of the fixture name) runs only some fixtures.
//
// Method. For each fixture document and each payload, two sets of documents, compared after the
// command ran (structure without ids, new or moved blocks marked with a star):
//   K: every selectable element x side (before / after), the payload's command run on it
//      (insert o/O, paste p/P, move up/down repeated until nothing new, as far as keys reach).
//   D: the screen swept for every distinct pointed zone, `findDrop` for the payload's drag source,
//      every distinct DropAction run with `runDrop`.
// A hole is a document in K that no drop produces. Documents only D produces are summarised.
import { mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import type {
  Block,
  Box,
  Content,
  Doc,
  FoldMark,
  Id,
  LayoutResult,
  NewBlockKind,
  Seq,
  Side,
  View,
} from '@ariadne-nsd/core';
import { childSeqs, layout } from '@ariadne-nsd/core';
import { afterAll, describe, it } from 'vitest';

import { currentDiagram } from '../commands/command-helpers';
import { runDrop } from '../commands/drop-command';
import {
  arm,
  branch,
  caseBlock,
  empty,
  ifBlock,
  proc,
  seq,
  testEngine,
  whileBlock,
} from '../engine-test-support';
import type { TestEngine } from '../engine-test-support';
import type { ContainerNode, ContainerTree } from '../model/container-tree';
import { containerTreeOf, ownerOf } from '../model/container-tree';
import { indexDoc } from '../model/doc-index';
import { spotOf } from '../model/tree-place';
import type { Selection } from '../state/selection';
import { foldBlocks, selectBlock, selectFold, selectRange, targetOf } from '../state/selection';
import type { DragSource, DropAction, Pointed } from './drop';
import { findDrop, zoneAt } from './drop';

// ---------------------------------------------------------------------------------------------
// Fixtures

type Fx = { readonly name: string; readonly content: Content; readonly view?: Partial<View> };
const fixtures: Fx[] = [];

const P = (id: string): Block => proc(id);
const E = (id: string): Block => empty(id);
const brF = (id: string, blocks: Block[], folds: FoldMark[] = []) => ({
  id,
  body: { blocks, folds },
});
const IF = (id: string, yes: Block[], no: Block[], yesFolds: FoldMark[] = []): Block =>
  ifBlock(id, brF(id + 't', yes, yesFolds), brF(id + 'f', no), id);
const WH = (id: string, body: Block[], folds: FoldMark[] = []): Block => ({
  ...(whileBlock(id, body, id) as Block & { body: Seq }),
  body: { blocks: body, folds },
});
const loop = (kind: 'for' | 'doWhile', id: string, body: Block[]): Block =>
  ({ id, kind, text: id, body: seq(body) }) as Block;
const ENDL = (id: string, body: Block[]): Block => ({ id, kind: 'endless', body: seq(body) });
const EXIT = (id: string): Block => ({ id, kind: 'exit', text: id });
const PAR = (id: string, bodies: Block[][]): Block => ({
  id,
  kind: 'parallel',
  text: id,
  branches: bodies.map((b, i) => branch(`${id}b${String(i + 1)}`, b)),
});
const CASE = (id: string, arms: Block[][], other: Block[] | null): Block =>
  caseBlock(
    id,
    arms.map((b, i) => arm(`${id}a${String(i + 1)}`, String(i + 1), b)),
    other === null ? null : branch(`${id}o`, other),
    id,
  );
const CALL = (id: string, diagram: string): Block => ({
  id,
  kind: 'call',
  target: { kind: 'local', diagram },
  args: '',
  result: '',
  siteFolds: [],
});
const F = (id: string, first: string, last: string): FoldMark => ({ id, first, last });

type Dg = { body: Block[]; folds?: FoldMark[]; head?: 'event' | 'method' | null };
const mk = (...dgs: Dg[]): Content => ({
  settings: { textKind: 'plain', theme: 'default', headStyle: 'title', locale: 'en' },
  diagrams: dgs.map((d, i) => ({
    id: `d${String(i + 1)}`,
    head:
      d.head === null
        ? null
        : { kind: d.head ?? 'event', text: `${(d.head ?? 'event') === 'event' ? 'ev' : 'm'}${String(i + 1)}` },
    body: { blocks: d.body, folds: d.folds ?? [] },
  })),
});
const add = (name: string, content: Content, view?: Partial<View>): void => {
  fixtures.push(view === undefined ? { name, content } : { name, content, view });
};
/** A fixture with a header, and the same with no header. */
const both = (name: string, body: Block[], folds: FoldMark[] = []): void => {
  add(name, mk({ body, folds }));
  add(`${name}~nohead`, mk({ body, folds, head: null }));
};
/** A fixture that has fold regions: also with the name bands off. */
const withFolds = (name: string, content: Content, view?: Partial<View>): void => {
  add(name, content, view);
  add(`${name}~nobands`, content, { ...view, bands: false });
};
const a = (n: number): Block[] => Array.from({ length: n }, (_, i) => P(`a${String(i)}`));

// Plain bodies.
both('flat3', [P('A'), P('B'), P('C')]);
both('one-empty', [E('e1')]);
add('end-empty', mk({ body: [P('A'), E('e1')] }));
add('start-empty', mk({ body: [E('e1'), P('A')] }));
add('mid-empty', mk({ body: [P('A'), E('e1'), P('B')] }));
// Loops and branches whose ends meet.
// A control block that holds an empty block together with other blocks.
add('while-end-empty', mk({ body: [WH('w', [P('A'), E('e1')])] }));
add('while-end-empty+Z', mk({ body: [WH('w', [P('A'), E('e1')]), P('Z')] }));
add('while-start-empty', mk({ body: [WH('w', [E('e1'), P('A')])] }));
add('while-mid-empty', mk({ body: [WH('w', [P('A'), E('e1'), P('B')])] }));
add('branch-end-empty', mk({ body: [IF('i', [P('A'), E('e1')], [P('B')])] }));
add('branch-start-empty', mk({ body: [IF('i', [E('e1'), P('A')], [P('B')])] }));
add('dowhile-end-empty', mk({ body: [loop('doWhile', 'd', [P('A'), E('e1')])] }));
add('while-if-empty(BUG-23)', mk({ body: [WH('w', [P('A'), IF('i', [P('B')], [E('e1')])])] }));
add('while-if-empty+Z', mk({ body: [WH('w', [P('A'), IF('i', [P('B')], [E('e1')])]), P('Z')] }));
add(
  'while-if-while(3 deep)',
  mk({ body: [WH('w1', [IF('i', [WH('w2', [P('A')])], [P('B')])])] }),
);
add('for-if-empty', mk({ body: [loop('for', 'f', [P('A'), IF('i', [P('B')], [E('e1')])])] }));
add('end-if', mk({ body: [P('A'), IF('i', [P('B')], [P('C')])] }));
add('end-while', mk({ body: [P('A'), WH('w', [P('B')])] }));
// Case.
add(
  'case-default',
  mk({ body: [P('A'), CASE('k', [[P('B')], [P('C')], [P('D')]], [P('E')]), P('Z')] }),
);
add('case-nodefault', mk({ body: [P('A'), CASE('k', [[P('B')], [P('C')]], null), P('Z')] }));
add('case-nodefault-end', mk({ body: [CASE('k', [[P('B')], [P('C')]], null)] }));
add(
  'case-end-of-branch',
  mk({ body: [IF('i', [P('A'), CASE('k', [[P('B')], [P('C')]], [P('D')])], [P('E')])] }),
);
// Other loops, parallel, exit.
add('dowhile', mk({ body: [P('A'), loop('doWhile', 'd', [P('B'), P('C')]), P('Z')] }));
add('dowhile-end', mk({ body: [loop('doWhile', 'd', [P('A'), loop('doWhile', 'd2', [P('B')])])] }));
add('endless', mk({ body: [P('A'), ENDL('n', [P('B'), P('C')]), P('Z')] }));
add('endless-end', mk({ body: [ENDL('n', [P('A'), ENDL('n2', [P('B')])])] }));
add('par2', mk({ body: [P('A'), PAR('p', [[P('B')], [P('C')]]), P('Z')] }));
add('par3', mk({ body: [P('A'), PAR('p', [[P('B')], [P('C')], [P('D')]]), P('Z')] }));
add('par-end-of-while', mk({ body: [WH('w', [P('A'), PAR('p', [[P('B')], [P('C')]])])] }));
add('par-first-in-while', mk({ body: [WH('w', [PAR('p', [[P('B')], [P('C')]]), P('A')])] }));
add(
  'par-branch-ends',
  mk({
    body: [PAR('p', [[P('B'), IF('i', [P('X')], [P('Y')])], [P('C'), WH('w', [P('Z')])]])],
  }),
);
add('exit-end-in-while', mk({ body: [WH('w', [P('A'), EXIT('x')])] }));
add('exit-end-top', mk({ body: [P('A'), EXIT('x')] }));
// Fold regions (name bands shown, then off).
withFolds('fold-start', mk({ body: a(4), folds: [F('f1', 'a0', 'a1')] }));
withFolds('fold-mid', mk({ body: a(4), folds: [F('f1', 'a1', 'a2')] }));
withFolds('fold-end', mk({ body: a(4), folds: [F('f1', 'a2', 'a3')] }));
withFolds('fold-single', mk({ body: a(3), folds: [F('f1', 'a1', 'a1')] }));
withFolds('fold-whole', mk({ body: a(3), folds: [F('f1', 'a0', 'a2')] }));
withFolds(
  'fold-in-branch-end',
  mk({
    body: [IF('i', [P('x0'), P('x1'), P('x2')], [P('y0')], [F('f1', 'x1', 'x2')]), P('z')],
  }),
);
withFolds(
  'fold-in-loop-body',
  mk({ body: [WH('w', [P('x0'), P('x1'), P('x2')], [F('f1', 'x1', 'x2')]), P('z')] }),
);
withFolds(
  'fold-nested-same-end',
  mk({ body: a(5), folds: [F('f1', 'a1', 'a3'), F('f2', 'a2', 'a3')] }),
);
withFolds(
  'fold-nested-same-end-3',
  mk({ body: a(5), folds: [F('f1', 'a0', 'a3'), F('f2', 'a1', 'a3'), F('f3', 'a2', 'a3')] }),
);
withFolds(
  'fold-nested-same-start',
  mk({ body: a(4), folds: [F('f1', 'a0', 'a2'), F('f2', 'a0', 'a1')] }),
);
withFolds(
  'fold-overlap-sibling',
  mk({ body: a(5), folds: [F('f1', 'a0', 'a1'), F('f2', 'a2', 'a3')] }),
);
withFolds(
  'fold-empty-only',
  mk({ body: [P('a0'), E('e1'), P('a1')], folds: [F('f1', 'e1', 'e1')] }),
);
withFolds('fold-empty-end', mk({ body: [P('a0'), E('e1')], folds: [F('f1', 'e1', 'e1')] }));
withFolds(
  'fold-ends-with-while',
  mk({ body: [P('a0'), P('a1'), WH('w', [P('x')])], folds: [F('f1', 'a1', 'w')] }),
);
withFolds(
  'fold-only-while',
  mk({ body: [P('a0'), WH('w', [P('x')]), P('a2')], folds: [F('f1', 'w', 'w')] }),
);
withFolds(
  'fold-ends-with-if',
  mk({
    body: [P('a0'), P('a1'), IF('i', [P('x')], [E('e1')])],
    folds: [F('f1', 'a1', 'i')],
  }),
);
withFolds(
  'fold-in-while-ends-with-if',
  mk({
    body: [WH('w', [P('a0'), P('a1'), IF('i', [P('x')], [E('e1')])], [F('f1', 'a1', 'i')])],
  }),
);
// Folded regions (the folded cell) at the start, middle, end.
add('folded-start', mk({ body: a(4), folds: [F('f1', 'a0', 'a1')] }), { folded: ['f1'] });
add('folded-mid', mk({ body: a(4), folds: [F('f1', 'a1', 'a2')] }), { folded: ['f1'] });
add('folded-end', mk({ body: a(4), folds: [F('f1', 'a2', 'a3')] }), { folded: ['f1'] });
add('folded-end~nobands', mk({ body: a(4), folds: [F('f1', 'a2', 'a3')] }), {
  folded: ['f1'],
  bands: false,
});
add(
  'folded-nested-outer',
  mk({ body: a(5), folds: [F('f1', 'a1', 'a3'), F('f2', 'a2', 'a3')] }),
  { folded: ['f1'] },
);
add(
  'folded-nested-inner',
  mk({ body: a(5), folds: [F('f1', 'a1', 'a3'), F('f2', 'a2', 'a3')] }),
  { folded: ['f2'] },
);
add(
  'folded-in-branch-end',
  mk({ body: [IF('i', [P('x0'), P('x1'), P('x2')], [P('y0')], [F('f1', 'x1', 'x2')]), P('z')] }),
  { folded: ['f1'] },
);
// Folded control blocks (the folded row).
add('folded-while', mk({ body: [P('A'), WH('w', [P('B'), P('C')]), P('Z')] }), { folded: ['w'] });
add('folded-while-end', mk({ body: [P('A'), WH('w', [P('B'), P('C')])] }), { folded: ['w'] });
add('folded-if-branch', mk({ body: [P('A'), IF('i', [P('B'), P('C')], [P('D')]), P('Z')] }), {
  folded: ['it'],
});
add('folded-if-branch-end', mk({ body: [P('A'), IF('i', [P('B'), P('C')], [P('D')])] }), {
  folded: ['if'],
});
add('folded-if-both', mk({ body: [IF('i', [P('B')], [P('D')]), P('Z')] }), {
  folded: ['it', 'if'],
});
add('folded-while-in-while-end', mk({ body: [WH('w1', [P('A'), WH('w2', [P('B')])])] }), {
  folded: ['w2'],
});
// Opened call blocks.
const method = (): Dg => ({ head: 'method', body: [P('X'), P('Y'), P('Z')] });
add('call-open-start', mk({ body: [CALL('c1', 'd2'), P('A'), P('B')] }, method()), {
  opened: [['c1']],
});
add('call-open-mid', mk({ body: [P('A'), CALL('c1', 'd2'), P('B')] }, method()), {
  opened: [['c1']],
});
add('call-open-end', mk({ body: [P('A'), P('B'), CALL('c1', 'd2')] }, method()), {
  opened: [['c1']],
});
add(
  'call-open-in-while-end',
  mk({ body: [WH('w', [P('A'), CALL('c1', 'd2')])] }, method()),
  { opened: [['c1']] },
);
add(
  'call-open-method-ends-with-if',
  mk({ body: [P('A'), CALL('c1', 'd2'), P('B')] }, {
    head: 'method',
    body: [P('X'), IF('mi', [P('Y')], [E('me')])],
  }),
  { opened: [['c1']] },
);
add('call-closed', mk({ body: [P('A'), CALL('c1', 'd2'), P('B')] }, method()));
// More than one diagram.
add('multi-dg', mk({ body: [P('A'), P('B')] }, { head: 'method', body: [P('X'), P('Y')] }));
add('multi-dg~nohead2', mk({ body: [P('A'), P('B')] }, { head: null, body: [P('X'), P('Y')] }));
add('multi-dg-end-empty', mk({ body: [P('A'), E('e1')] }, { head: 'method', body: [P('X')] }));

// ---------------------------------------------------------------------------------------------
// Structure signatures

type Mode = 'full' | 'loose' | 'pos';

const short = (b: Block): string =>
  b.kind === 'process'
    ? b.text
    : b.kind === 'call'
      ? `call(${b.target.kind === 'local' ? b.target.diagram : b.target.name})`
      : `${b.kind}(${'text' in b ? b.text : ''})`;

function collect(seqs: ReadonlyArray<Seq>, into: Map<Id, Block>): void {
  for (const s of seqs) {
    for (const b of s.blocks) {
      into.set(b.id, b);
      collect(
        childSeqs(b).map((c) => c.seq),
        into,
      );
    }
  }
}

function sigOf(content: Content, view: View, starred: (id: Id) => boolean, mode: Mode): string {
  const blocks = new Map<Id, Block>();
  collect(
    content.diagrams.map((d) => d.body),
    blocks,
  );
  const lab = (b: Block): string => {
    if (!starred(b.id)) {
      return short(b);
    }
    return mode === 'full' ? `★${short(b)}` : mode === 'loose' && b.kind !== 'process' ? `★${short(b)}` : '★';
  };
  const labById = (id: Id): string => {
    const b = blocks.get(id);
    return b === undefined ? '?' : lab(b);
  };
  const seqSig = (s: Seq): string => {
    const items = s.blocks.flatMap((b) => {
      if (mode !== 'full' && !starred(b.id) && b.kind === 'process' && b.text === '') {
        return [];
      }
      return [blockSig(b)];
    });
    const folds = s.folds.map((f) => `fold:${f.id}[${labById(f.first)}..${labById(f.last)}]`).sort();
    return `[${items.join(' ')}${folds.length === 0 ? '' : ` ${folds.join(' ')}`}]`;
  };
  const blockSig = (b: Block): string => {
    if (mode === 'pos' && starred(b.id)) {
      return '★';
    }
    const kids = childSeqs(b).map((c) => {
      const label = c.branch !== null && 'label' in c.branch && c.branch.label !== undefined ? c.branch.label : '';
      return `${c.slot}${String(c.armIndex)}${label}${seqSig(c.seq)}`;
    });
    return kids.length === 0 ? lab(b) : `${lab(b)}{${kids.join(' ')}}`;
  };
  const diagrams = content.diagrams.map(
    (d) => `D(${d.head === null ? '-' : `${d.head.kind}:${d.head.text}`})${seqSig(d.body)}`,
  );
  // `c1/` says an opened call site has its own folding: a marker, not a change of the picture.
  const viewSig = `view{${view.folded.filter((f) => !f.endsWith('/')).sort().join(',')}|${view.opened.map((p) => p.join('/')).join(',')}|${String(view.bands)}}`;
  return `${diagrams.join(' ; ')} ${viewSig}`;
}

function allIds(content: Content): Set<Id> {
  const blocks = new Map<Id, Block>();
  collect(
    content.diagrams.map((d) => d.body),
    blocks,
  );
  return new Set(blocks.keys());
}

// ---------------------------------------------------------------------------------------------
// Engines and selections

const baseView: View = { folded: [], opened: [], bands: true, resultSymbol: '←' };

function makeEngine(content: Content, view: View, selection: Selection | null): TestEngine {
  const e = testEngine(content);
  if (JSON.stringify(e.session.state.doc.view) !== JSON.stringify(view)) {
    e.session.setView(view);
  }
  e.select(selection);
  return e;
}

type SelKind =
  | 'none'
  | 'block'
  | 'range'
  | 'fold'
  | 'foldedFold'
  | 'foldedRow'
  | 'label'
  | 'head'
  | 'missingDefault'
  | 'peek';
type Sel = {
  readonly kind: SelKind;
  readonly desc: string;
  readonly selection: Selection | null;
  /** The block kind of a single selected block. */
  readonly blockKind?: string;
  /** For `none`: the diagram that was used last. */
  readonly current?: Id;
};

const hiddenIn = (n: ContainerNode): boolean => {
  for (let p = n.parent; p !== null; p = p.parent) {
    if (p.isFolded) {
      return true;
    }
  }
  return false;
};

function enumerate(doc: Doc): Sel[] {
  const tree = containerTreeOf(doc);
  const index = indexDoc(doc.content);
  const out: Sel[] = [];
  for (const d of doc.content.diagrams) {
    out.push({ kind: 'none', desc: `none@${d.id}`, selection: null, current: d.id });
  }
  for (const node of tree.nodes.values()) {
    if (node.path.length > 0 || hiddenIn(node)) {
      continue;
    }
    if (node.kind === 'diagram') {
      const d = index.diagrams.get(node.ref);
      if (d?.head !== null && d !== undefined) {
        out.push({
          kind: 'head',
          desc: `head:${node.ref}`,
          selection: { kind: 'head', diagram: node.ref },
        });
      }
    }
    if (node.kind === 'block' && node.block !== null) {
      out.push({
        kind: 'block',
        desc: `block:${node.ref}`,
        selection: selectBlock(index, node.ref),
        blockKind: node.block.kind,
      });
      if (node.block.kind === 'case' && node.block.otherwise === null) {
        out.push({
          kind: 'missingDefault',
          desc: `missingDefault:${node.ref}`,
          selection: { kind: 'missingDefault', block: node.ref },
        });
      }
      if (node.isOpened) {
        const first = node.seq?.blocks[0];
        const last = node.seq?.blocks.at(-1);
        for (const b of [first, last]) {
          if (b !== undefined) {
            out.push({
              kind: 'peek',
              desc: `peek:${node.ref}/${b.id}`,
              selection: { kind: 'peek', path: [node.ref], anchor: b.id, focus: b.id },
            });
          }
        }
      }
    }
    if (node.kind === 'branch') {
      out.push({
        kind: 'label',
        desc: `label:${node.ref}`,
        selection: { kind: 'branchLabel', branch: node.ref },
      });
    }
    if (node.kind === 'fold' && node.isShown) {
      out.push({
        kind: node.isFolded ? 'foldedFold' : 'fold',
        desc: `${node.isFolded ? 'foldedFold' : 'fold'}:${node.ref}`,
        selection: selectFold(node.ref, []),
      });
    }
    if (node.isFolded && node.kind !== 'fold' && node.seq !== null) {
      const first = node.seq.blocks[0];
      const last = node.seq.blocks.at(-1);
      if (first !== undefined && last !== undefined) {
        out.push({
          kind: 'foldedRow',
          desc: `foldedRow:${node.ref}`,
          selection: selectRange(index, first.id, last.id),
        });
      }
    }
    // Ranges of two blocks in the sequence this node owns.
    if (node.seq !== null && !node.isFolded && !node.isOpened && node.kind !== 'fold') {
      const bs = node.seq.blocks;
      for (let i = 0; i + 1 < bs.length; i += 1) {
        const x = bs[i];
        const y = bs[i + 1];
        const nx = x === undefined ? undefined : tree.nodes.get(x.id);
        const ny = y === undefined ? undefined : tree.nodes.get(y.id);
        if (
          x !== undefined &&
          y !== undefined &&
          nx !== undefined &&
          ny !== undefined &&
          !hiddenIn(nx) &&
          !hiddenIn(ny)
        ) {
          out.push({
            kind: 'range',
            desc: `range:${x.id}..${y.id}`,
            selection: selectRange(index, x.id, y.id),
          });
        }
      }
    }
  }
  return out;
}

/** The selection the engine really takes: the same, or `null` when it is refused. */
function taken(e: TestEngine, wanted: Selection | null): boolean {
  return wanted === null || JSON.stringify(e.session.state.selection) === JSON.stringify(wanted);
}

// ---------------------------------------------------------------------------------------------
// Keys side (K)

type Payload = { readonly name: string; readonly kind: NewBlockKind | 'paste' };
/** Every kind with a toolbar icon (For has none, so no drag can make it). */
const insertPayloads: Payload[] = (
  ['process', 'if', 'while', 'case', 'doWhile', 'endless', 'exit', 'parallel'] as const
).map((kind) => ({ name: kind, kind }));

const settleMicro = async (): Promise<void> => {
  for (let i = 0; i < 12; i += 1) {
    await Promise.resolve();
  }
};

function ownerDesc(tree: ContainerTree, to: ContainerNode | undefined): string {
  const owner = to === undefined ? null : ownerOf(to);
  if (owner === null) {
    return '?';
  }
  if (owner.kind === 'diagram') {
    return 'body';
  }
  if (owner.kind === 'branch') {
    return `branch(${owner.parent?.block?.kind ?? '?'})`;
  }
  return `${owner.block?.kind ?? '?'}.body`;
}

/** Describes the place a key puts blocks: what the hole is classified by. */
function spotKey(tree: ContainerTree, spot: ReturnType<typeof spotOf>): string {
  if (spot.kind !== 'place') {
    return spot.kind === 'nowhere' ? `nowhere:${spot.reason}` : spot.kind;
  }
  const p = spot.place;
  const to = tree.nodes.get(p.to);
  const owner = to === undefined ? null : ownerOf(to);
  const n = owner?.seq?.blocks.length ?? 0;
  const edge =
    to === undefined ? '' : p.side === 'after' && to.hi === n - 1 ? '@end' : p.side === 'before' && to.lo === 0 ? '@start' : '';
  const isEmptyTo = to?.block?.kind === 'process' && to.block.text === '';
  return `${p.side} ${to?.block?.kind ?? '?'}${isEmptyTo ? '(empty)' : ''} in ${ownerDesc(tree, to)}${edge} fold:${p.inside === null ? '-' : 'in'} besideEmpty:${String(p.besideEmpty)}`;
}

type KRec = {
  readonly sel: Sel;
  readonly side: Side;
  readonly cmd: string;
  readonly key: string;
};

async function runK(
  fx: Fx,
  view: View,
  payload: Payload,
  sel: Sel,
  side: Side,
  mode: Mode,
): Promise<{ sig: string; rec: KRec } | null> {
  const e = makeEngine(fx.content, view, sel.selection);
  if (!taken(e, sel.selection)) {
    return null;
  }
  if (sel.kind === 'none') {
    // The diagram used last is `current`: select something in it, then nothing.
    const d = fx.content.diagrams.find((x) => x.id === sel.current);
    const first = d?.body.blocks[0];
    if (d !== undefined && first !== undefined && fx.content.diagrams.length > 1) {
      e.select(d.head === null ? selectBlock(indexDoc(fx.content), first.id) : { kind: 'head', diagram: d.id });
      e.select(null);
    }
  }
  const before = e.content();
  const beforeView = e.session.state.doc.view;
  const ids = allIds(before);
  const tree = e.session.tree();
  const state = e.session.state;
  const current = state.selection === null ? currentDiagram(e.session.index(), state) : null;
  const spot = spotOf(tree, state.selection, side, current);
  const key = spotKey(tree, spot);
  const cmd =
    payload.kind === 'paste'
      ? side === 'after'
        ? 'edit.paste'
        : 'edit.pasteBefore'
      : side === 'after'
        ? `block.insert.${payload.kind}`
        : `block.insertBefore.${payload.kind}`;
  try {
    if (payload.kind === 'paste') {
      e.clipboard.data = { text: 'PASTED', json: null };
      e.run(cmd);
      await settleMicro();
    } else {
      e.run(cmd);
    }
  } catch {
    return null;
  }
  if (e.content() === before && e.session.state.doc.view === beforeView) {
    return null;
  }
  const sig = sigOf(e.content(), e.session.state.doc.view, (id) => !ids.has(id), mode);
  return { sig, rec: { sel, side, cmd, key } };
}

// ---------------------------------------------------------------------------------------------
// Drops side (D)

function axes(result: LayoutResult): { xs: number[]; ys: number[] } {
  const boxes: Box[] = [
    ...result.boxes.values(),
    ...result.regions.map((r) => r.box),
    ...result.diagrams.flatMap((d) => [d.box, d.body, ...(d.head === null ? [] : [d.head])]),
  ];
  const xs = new Set<number>();
  const ys = new Set<number>();
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const b of boxes) {
    for (const dx of [-1, 0, 1, 3, 6, 12]) {
      xs.add(b.x + dx);
    }
    for (const dx of [-3, -1, 0, 1]) {
      xs.add(b.x + b.width + dx);
    }
    xs.add(b.x + b.width / 2);
    for (const y of [b.y, b.y + b.height, b.y + b.height / 2]) {
      for (let dy = -24; dy <= 24; dy += 1) {
        ys.add(Math.floor(y) + dy);
      }
    }
    minX = Math.min(minX, b.x);
    maxX = Math.max(maxX, b.x + b.width);
    minY = Math.min(minY, b.y);
    maxY = Math.max(maxY, b.y + b.height);
  }
  xs.add(minX - 40);
  xs.add(maxX + 40);
  const sortedX = [...xs].sort((p, q) => p - q);
  for (let i = 0; i + 1 < sortedX.length; i += 1) {
    const lo = sortedX[i] ?? 0;
    const hi = sortedX[i + 1] ?? 0;
    if (hi - lo > 2) {
      xs.add((lo + hi) / 2);
    }
  }
  for (let y = Math.floor(minY) - 40; y <= maxY + 40; y += 4) {
    ys.add(y);
  }
  const keepY = [...ys].filter((y) => y >= minY - 40 && y <= maxY + 40).sort((p, q) => p - q);
  return { xs: [...xs].sort((p, q) => p - q), ys: keepY };
}

type Swept = {
  readonly layout: LayoutResult;
  readonly index: ReturnType<typeof indexDoc>;
  readonly tree: ContainerTree;
  readonly points: ReadonlyArray<{ x: number; y: number }>;
  readonly count: number;
};

function sweep(doc: Doc): Swept {
  const result = layout(doc);
  const index = indexDoc(doc.content);
  const tree = containerTreeOf(doc);
  const { xs, ys } = axes(result);
  const seen = new Map<string, { x: number; y: number }>();
  let count = 0;
  for (const y of ys) {
    for (const x of xs) {
      count += 1;
      const pointed: Pointed | null = zoneAt(result, index, { x, y });
      if (pointed !== null) {
        const key = JSON.stringify(pointed);
        if (!seen.has(key)) {
          seen.set(key, { x, y });
        }
      }
    }
  }
  return { layout: result, index, tree, points: [...seen.values()], count };
}

const describeAction = (action: DropAction): string => {
  if (action.kind === 'wrap') {
    return `wrap:${action.blockKind}`;
  }
  const { spot } = action;
  if (spot.kind !== 'place') {
    return `put:${spot.kind}`;
  }
  const p = spot.place;
  return `put:${p.side}:${p.inside === null ? '-' : 'fold'}${p.besideEmpty ? ':besideEmpty' : ''}`;
};

function runDrops(
  fx: Fx,
  view: View,
  swept: Swept,
  source: DragSource,
  selection: Selection | null,
  starred: (id: Id) => boolean,
  mode: Mode,
): Map<string, string> {
  const results = new Map<string, string>();
  const done = new Set<string>();
  const start = sigOf(fx.content, view, starred, mode);
  for (const point of swept.points) {
    const drop = findDrop(swept.layout, swept.index, point, source, selection, swept.tree);
    if (drop === null) {
      continue;
    }
    const key = JSON.stringify(drop.action);
    if (done.has(key)) {
      continue;
    }
    done.add(key);
    const e = makeEngine(fx.content, view, selection);
    try {
      if (!runDrop(e.session, drop.action)) {
        continue;
      }
    } catch {
      continue;
    }
    const sig = sigOf(e.content(), e.session.state.doc.view, starred, mode);
    if (sig !== start && !results.has(sig)) {
      results.set(sig, describeAction(drop.action));
    }
  }
  return results;
}

// ---------------------------------------------------------------------------------------------
// Move

type XSource = {
  readonly desc: string;
  readonly kind: 'block' | 'fold' | 'foldedFold' | 'foldedRow' | 'range';
  readonly selection: Selection;
  readonly ids: ReadonlyArray<Id>;
  readonly source: DragSource;
};

function movables(doc: Doc, sels: ReadonlyArray<Sel>): XSource[] {
  const index = indexDoc(doc.content);
  const out: XSource[] = [];
  let ranges = 0;
  for (const s of sels) {
    const selection = s.selection;
    if (selection === null) {
      continue;
    }
    if (s.kind === 'block' || s.kind === 'range' || s.kind === 'foldedRow') {
      if (s.kind === 'range') {
        ranges += 1;
        if (ranges > 3) {
          continue;
        }
      }
      const target = targetOf(selection);
      if (target === null || target.kind !== 'blocks') {
        continue;
      }
      const ids =
        selection.kind === 'blocks'
          ? blocksBetween(index, selection.anchor, selection.focus)
          : [];
      out.push({
        desc: s.desc,
        kind: s.kind,
        selection,
        ids,
        source: { kind: 'blocks', target, blocks: ids },
      });
    } else if ((s.kind === 'fold' || s.kind === 'foldedFold') && selection.kind === 'fold') {
      const ids = foldBlocks(index, selection.fold);
      out.push({
        desc: s.desc,
        kind: s.kind,
        selection,
        ids,
        source: { kind: 'blocks', target: { kind: 'fold', fold: selection.fold }, blocks: ids },
      });
    }
  }
  return out;
}

function blocksBetween(index: ReturnType<typeof indexDoc>, anchor: Id, focus: Id): Id[] {
  const pa = index.blocks.get(anchor);
  const pf = index.blocks.get(focus);
  if (pa === undefined || pf === undefined) {
    return [];
  }
  const s = index.seqs.get(pa.owner)?.seq.blocks ?? [];
  const lo = Math.min(pa.index, pf.index);
  const hi = Math.max(pa.index, pf.index);
  return s.slice(lo, hi + 1).map((b) => b.id);
}

/** The containers (and fold regions) a block lies in, as text. */
function whereIs(doc: Doc, id: Id): { containers: string; folds: string } {
  const tree = containerTreeOf(doc);
  const node = tree.nodes.get(id);
  const cs: string[] = [];
  const fs: string[] = [];
  for (let p = node?.parent ?? null; p !== null; p = p.parent) {
    if (p.kind === 'fold') {
      fs.unshift(p.ref);
    } else if (p.kind === 'diagram') {
      cs.unshift('body');
    } else if (p.kind === 'branch') {
      cs.unshift(`${p.parent?.block?.kind ?? '?'}.branch`);
    } else {
      cs.unshift(`${p.block?.kind ?? '?'}.body`);
    }
  }
  return { containers: cs.join('>'), folds: fs.join('>') };
}

type MoveHole = { readonly path: string; readonly key: string; readonly sig: string };

function stepKey(prev: Doc, next: Doc, id: Id, dir: string, kind: string): string {
  const a1 = whereIs(prev, id);
  const b1 = whereIs(next, id);
  const lenA = a1.containers === '' ? 0 : a1.containers.split('>').length;
  const lenB = b1.containers === '' ? 0 : b1.containers.split('>').length;
  const cont =
    lenA === lenB && a1.containers === b1.containers
      ? 'same-container'
      : lenB > lenA
        ? `enter ${b1.containers.split('>').at(-1) ?? ''}`
        : `leave ${a1.containers.split('>').at(-1) ?? ''}`;
  const fa = a1.folds === '' ? 0 : a1.folds.split('>').length;
  const fb = b1.folds === '' ? 0 : b1.folds.split('>').length;
  const fold = fa === fb && a1.folds === b1.folds ? 'fold:same' : fb > fa ? 'fold:enter' : fa > fb ? 'fold:leave' : 'fold:swap';
  return `${kind} ${dir} ${cont} ${fold}`;
}

// ---------------------------------------------------------------------------------------------
// Results

type Hole = {
  readonly fixture: string;
  readonly payload: string;
  readonly key: string;
  readonly detail: string;
  readonly sig: string;
  readonly isLoose: boolean;
};
const holes: Hole[] = [];
const dOnly: { fixture: string; payload: string; action: string; count: number }[] = [];
const stats: Record<string, unknown>[] = [];
const notes: string[] = [];

afterAll(() => {
  const out = process.env['DROP_PARITY_OUT'] ?? path.join(tmpdir(), 'drop-parity');
  mkdirSync(out, { recursive: true });
  writeFileSync(
    path.join(out, 'drop-parity.json'),
    JSON.stringify({ stats, holes, dOnly, notes }, null, 1),
    'utf8',
  );
  const groups = new Map<string, { n: number; fixtures: Set<string>; loose: number; sample: Hole }>();
  for (const h of holes) {
    const k = `${h.payload} | ${h.key}`;
    const g = groups.get(k) ?? { n: 0, fixtures: new Set(), loose: 0, sample: h };
    g.n += 1;
    g.fixtures.add(h.fixture);
    g.loose += h.isLoose ? 1 : 0;
    groups.set(k, g);
  }
  const lines = [...groups.entries()]
    .sort((p, q) => p[0].localeCompare(q[0]))
    .map(
      ([k, g]) =>
        `${k}  x${String(g.n)} (loose-only ${String(g.loose)}) fixtures=${String(g.fixtures.size)} [${[...g.fixtures].slice(0, 6).join(', ')}]\n    e.g. ${g.sample.fixture}: ${g.sample.detail}\n    ${g.sample.sig}`,
    );
  writeFileSync(path.join(out, 'drop-parity.txt'), `${lines.join('\n')}\n`, 'utf8');
});

const filter = process.env['DROP_PARITY_FILTER'];

describe('drop parity probe', () => {
  for (const fx of fixtures) {
    if (filter !== undefined && !fx.name.includes(filter)) {
      continue;
    }
    it(fx.name, { timeout: 3_600_000 }, async () => {
      const t0 = Date.now();
      const view: View = { ...baseView, ...fx.view };
      const doc: Doc = { content: fx.content, view };
      const sels = enumerate(doc);
      const swept = sweep(doc);
      const t1 = Date.now();
      const stat: Record<string, unknown> = {
        fixture: fx.name,
        sweepPoints: swept.count,
        zones: swept.points.length,
        selections: sels.length,
      };
      const before = allIds(fx.content);
      const isNew = (id: Id): boolean => !before.has(id);

      // Payloads 1 and 2 (and While): insert against new-block drops.
      for (const payload of insertPayloads) {
        const k = new Map<string, KRec>();
        for (const sel of sels) {
          for (const side of ['after', 'before'] as const) {
            const r = await runK(fx, view, payload, sel, side, 'full');
            if (r !== null && !k.has(r.sig)) {
              k.set(r.sig, r.rec);
            }
          }
        }
        const d = runDrops(
          fx,
          view,
          swept,
          { kind: 'new', blockKind: payload.kind as NewBlockKind },
          null,
          isNew,
          'full',
        );
        // Loose comparison: recompute the K sigs in loose mode only for the holes.
        const dl = runDrops(
          fx,
          view,
          swept,
          { kind: 'new', blockKind: payload.kind as NewBlockKind },
          null,
          isNew,
          'loose',
        );
        let nHoles = 0;
        for (const [sig, rec] of k) {
          if (d.has(sig)) {
            continue;
          }
          nHoles += 1;
          const loose = await runK(fx, view, payload, rec.sel, rec.side, 'loose');
          holes.push({
            fixture: fx.name,
            payload: payload.name,
            key: `${rec.sel.kind}${rec.sel.blockKind === undefined ? '' : `:${rec.sel.blockKind}`} | ${rec.key}`,
            detail: `${rec.sel.desc} ${rec.cmd}`,
            sig,
            isLoose: loose !== null && dl.has(loose.sig),
          });
        }
        let nDOnly = 0;
        const dOnlyKinds = new Map<string, number>();
        for (const [sig, action] of d) {
          if (!k.has(sig)) {
            nDOnly += 1;
            dOnlyKinds.set(action, (dOnlyKinds.get(action) ?? 0) + 1);
          }
        }
        for (const [action, count] of dOnlyKinds) {
          dOnly.push({ fixture: fx.name, payload: payload.name, action, count });
        }
        stat[payload.name] = { K: k.size, D: d.size, holes: nHoles, dOnly: nDOnly };
      }

      // Payload 3: paste against the places any new block can be dropped at.
      {
        const paste: Payload = { name: 'paste', kind: 'paste' };
        const k = new Map<string, KRec>();
        for (const sel of sels) {
          for (const side of ['after', 'before'] as const) {
            const r = await runK(fx, view, paste, sel, side, 'pos');
            if (r !== null && !k.has(r.sig)) {
              k.set(r.sig, r.rec);
            }
          }
        }
        const d = new Map<string, string>();
        for (const { kind } of insertPayloads) {
          for (const [sig, action] of runDrops(
            fx,
            view,
            swept,
            { kind: 'new', blockKind: kind as NewBlockKind },
            null,
            isNew,
            'pos',
          )) {
            d.set(sig, action);
          }
        }
        let nHoles = 0;
        for (const [sig, rec] of k) {
          if (d.has(sig)) {
            continue;
          }
          nHoles += 1;
          holes.push({
            fixture: fx.name,
            payload: 'paste',
            key: `${rec.sel.kind}${rec.sel.blockKind === undefined ? '' : `:${rec.sel.blockKind}`} | ${rec.key}`,
            detail: `${rec.sel.desc} ${rec.cmd}`,
            sig,
            isLoose: false,
          });
        }
        stat['paste'] = { K: k.size, D: d.size, holes: nHoles };
      }

      // Payload 4: move. Keys step by step (BFS) against one drop.
      {
        let nHoles = 0;
        let nK = 0;
        let nD = 0;
        let nDOnly = 0;
        let capped = 0;
        for (const x of movables(doc, sels)) {
          const starred = (id: Id): boolean => x.ids.includes(id);
          const start = sigOf(fx.content, view, starred, 'full');
          const visited = new Map<string, MoveHole>();
          const queue: {
            content: Content;
            view: View;
            selection: Selection | null;
            path: string[];
          }[] = [{ content: fx.content, view, selection: x.selection, path: [] }];
          const seen = new Set<string>([start]);
          const ids0 = x.ids[0] ?? '';
          while (queue.length > 0 && visited.size < 80) {
            const cur = queue.shift();
            if (cur === undefined) {
              break;
            }
            for (const dir of ['up', 'down'] as const) {
              const e = makeEngine(cur.content, cur.view, cur.selection);
              if (!taken(e, cur.selection)) {
                continue;
              }
              const prevDoc = e.session.state.doc;
              try {
                e.run(`edit.move.${dir}`);
              } catch {
                continue;
              }
              if (e.content() === cur.content) {
                continue;
              }
              const sig = sigOf(e.content(), e.session.state.doc.view, starred, 'full');
              if (seen.has(sig)) {
                continue;
              }
              seen.add(sig);
              const path = [...cur.path, dir];
              visited.set(sig, {
                path: path.join(','),
                key: stepKey(prevDoc, e.session.state.doc, ids0, dir, x.kind),
                sig,
              });
              queue.push({
                content: e.content(),
                view: e.session.state.doc.view,
                selection: e.session.state.selection,
                path,
              });
            }
          }
          const d = runDrops(fx, view, swept, x.source, x.selection, starred, 'full');
          nK += visited.size;
          capped += visited.size >= 80 ? 1 : 0;
          nD += d.size;
          for (const [sig, h] of visited) {
            if (!d.has(sig)) {
              nHoles += 1;
              holes.push({
                fixture: fx.name,
                payload: 'move',
                key: h.key,
                detail: `${x.desc} via ${h.path}`,
                sig,
                isLoose: false,
              });
            }
          }
          for (const [sig, action] of d) {
            if (!visited.has(sig)) {
              nDOnly += 1;
              dOnly.push({ fixture: fx.name, payload: 'move', action, count: 1 });
            }
          }
        }
        stat['move'] = { K: nK, D: nD, holes: nHoles, dOnly: nDOnly, capped };
      }
      stat['ms'] = { sweep: t1 - t0, total: Date.now() - t0 };
      stats.push(stat);
      notes.push(`${fx.name} ${String(Date.now() - t0)}ms`);
    });
  }
});
