// Command availability and refusals (03-editor 5, 02-interaction-rules): why each command is not available on each kind of selection, and the rarer ways the commands run.
import type { Call, Content, Head } from '@ariadne-nsd/core';
import { describe, expect, it } from 'vitest';

import {
  arm,
  branch,
  caseBlock,
  contentOf,
  empty,
  ifBlock,
  proc,
  testEngine,
  whileBlock,
} from '../engine-test-support';
import type { TestEngine } from '../engine-test-support';
import { indexDoc } from '../model/doc-index';
import type { Selection } from '../state/selection';
import { selectBlock, selectRange, selectedBlocks } from '../state/selection';

const withHeads = (
  content: Content,
  heads: Readonly<Record<string, readonly [Head['kind'], string]>>,
): Content => ({
  ...content,
  diagrams: content.diagrams.map((d) => {
    const head = heads[d.id];
    return head === undefined ? d : { ...d, head: { kind: head[0], text: head[1] } };
  }),
});

const call = (id: string, diagram: string): Call => ({
  id,
  kind: 'call',
  target: { kind: 'local', diagram },
  args: '',
  result: '',
  siteFolds: [],
});

// d1 (no header): p1; if i1 { r1: p2 | r2: p3 }; case k1 { a1: p4 } (no default);
//   case k2 { a2: p7 | default o2: p8 }; while w1 { p5 }; call c1 -> d2
// d2: Method "m(x)" { p6 }
// d3 (no header): p9
const sample = (): Content =>
  withHeads(
    contentOf(
      [
        proc('p1'),
        ifBlock('i1', branch('r1', [proc('p2')]), branch('r2', [proc('p3')])),
        caseBlock('k1', [arm('a1', '1', [proc('p4')])], null),
        caseBlock('k2', [arm('a2', '1', [proc('p7')])], branch('o2', [proc('p8')])),
        whileBlock('w1', [proc('p5')]),
        call('c1', 'd2'),
      ],
      [proc('p6')],
      [proc('p9')],
    ),
    { d2: ['method', 'm(x)'] },
  );

type Place =
  | 'none'
  | 'p1'
  | 'p2'
  | 'p6'
  | 'range'
  | 'i1'
  | 'k2'
  | 'c1'
  | 'label'
  | 'armLabel'
  | 'defaultLabel'
  | 'missing'
  | 'head';

const selectionAt = (content: Content, place: Place): Selection | null => {
  const ix = indexDoc(content);
  switch (place) {
    case 'none':
      return null;
    case 'range':
      return selectRange(ix, 'p1', 'i1');
    case 'label':
      return { kind: 'branchLabel', branch: 'r1' };
    case 'armLabel':
      return { kind: 'branchLabel', branch: 'a1' };
    case 'defaultLabel':
      return { kind: 'branchLabel', branch: 'o2' };
    case 'missing':
      return { kind: 'missingDefault', block: 'k1' };
    case 'head':
      return { kind: 'head', diagram: 'd2' };
    case 'p1':
    case 'p2':
    case 'p6':
    case 'i1':
    case 'k2':
    case 'c1':
      return selectBlock(ix, place);
  }
};

/** What the registry says of a command now: `true`, or the reason it is not available. */
const applies = (engine: TestEngine, id: string): unknown =>
  engine.registry
    .list()
    .find((spec) => spec.id === id)
    ?.when(engine.registry.context());

const notice = (engine: TestEngine): unknown => engine.session.chrome().notice?.message;

const selected = (engine: TestEngine): ReadonlyArray<string> =>
  selectedBlocks(engine.session.index(), engine.session.state.selection);

const bodyOf = (engine: TestEngine, owner: string): ReadonlyArray<string> =>
  engine.session
    .index()
    .seqs.get(owner)
    ?.seq.blocks.map((b) => b.id) ?? [];

const engineAt = (place: Place): TestEngine => {
  const engine = testEngine(sample());
  engine.select(selectionAt(engine.content(), place));
  return engine;
};

// Places left out of a row are where the command applies (`true`).
const refusals: Readonly<Record<string, Partial<Record<Place, string>>>> = {
  'edit.cut': {
    none: 'reason.nothingSelected',
    missing: 'reason.nothingToCut',
    head: 'reason.notOnHead',
  },
  'edit.copy': {
    none: 'reason.nothingSelected',
    missing: 'reason.nothingToCopy',
  },
  'edit.paste': {},
  'edit.delete': {
    none: 'reason.nothingSelected',
    missing: 'reason.noDefaultToDelete',
  },
  'edit.text': {
    none: 'reason.nothingSelected',
    range: 'reason.selectOneBlock',
    defaultLabel: 'reason.defaultLabelFixed.case',
  },
  'edit.branchLabel': {
    none: 'reason.selectBranchLabel',
    p1: 'reason.selectInBranch',
    p6: 'reason.selectInBranch',
    range: 'reason.selectInBranch',
    i1: 'reason.selectInBranch',
    k2: 'reason.selectInBranch',
    c1: 'reason.selectInBranch',
    defaultLabel: 'reason.defaultLabelFixed.case',
    missing: 'reason.selectBranchLabel',
    head: 'reason.selectBranchLabel',
  },
  'edit.move.up': {
    none: 'reason.nothingSelected',
    label: 'reason.branchMovesSideways',
    armLabel: 'reason.branchMovesSideways',
    defaultLabel: 'reason.branchMovesSideways',
    missing: 'reason.nothingSelected',
  },
  // Sideways the branch around the selection moves (table 2): only `p2` is inside one. The
  // empty default cell stands for its Case, which is in no branch here.
  'edit.move.left': {
    none: 'reason.nothingSelected',
    p1: 'reason.notInBranch',
    p6: 'reason.notInBranch',
    range: 'reason.notInBranch',
    i1: 'reason.notInBranch',
    k2: 'reason.notInBranch',
    c1: 'reason.notInBranch',
    missing: 'reason.notInBranch',
    // The default branch is always the last one: it never moves (BUG-33).
    defaultLabel: 'reason.defaultBranchFixed',
  },
  // Nothing refuses these two (UX BL3). The rows stay: T-0558 checks only the commands listed here.
  'block.insert.if': {},
  'block.insert.call': {},
  'block.wrap.while': {
    none: 'reason.nothingSelected',
    missing: 'reason.nothingSelected',
    head: 'reason.cannotWrapHead',
  },
  'block.unwrap': {
    none: 'reason.nothingSelected',
    p1: 'reason.noControlBlock',
    p6: 'reason.noControlBlock',
    range: 'reason.noControlBlock',
    head: 'reason.notOnHead',
  },
  'branch.insert': {
    none: 'reason.selectBranchLabel',
    p1: 'reason.selectInBranch',
    p6: 'reason.selectInBranch',
    range: 'reason.selectInBranch',
    i1: 'reason.selectInBranch',
    k2: 'reason.selectInBranch',
    c1: 'reason.selectInBranch',
    missing: 'reason.selectBranchLabel',
    head: 'reason.selectBranchLabel',
  },
  'branch.delete': {
    none: 'reason.selectBranchLabel',
    p1: 'reason.selectInBranch',
    p6: 'reason.selectInBranch',
    range: 'reason.selectInBranch',
    i1: 'reason.selectInBranch',
    k2: 'reason.selectInBranch',
    c1: 'reason.selectInBranch',
    missing: 'reason.selectBranchLabel',
    head: 'reason.selectBranchLabel',
  },
  'branch.convertIfToCase': {
    none: 'reason.notIf',
    p1: 'reason.notIf',
    p2: 'reason.notIf',
    p6: 'reason.notIf',
    range: 'reason.notIf',
    k2: 'reason.notIf',
    c1: 'reason.notIf',
    armLabel: 'reason.notIf',
    defaultLabel: 'reason.notIf',
    missing: 'reason.notIf',
    head: 'reason.notIf',
  },
  'branch.convertCaseToIf': {
    none: 'reason.notConvertible',
    p1: 'reason.notConvertible',
    p2: 'reason.notConvertible',
    p6: 'reason.notConvertible',
    range: 'reason.notConvertible',
    i1: 'reason.notConvertible',
    c1: 'reason.notConvertible',
    label: 'reason.notConvertible',
    armLabel: 'reason.notConvertible',
    missing: 'reason.notConvertible',
    head: 'reason.notConvertible',
  },
  'call.setTarget': {
    none: 'reason.selectCall',
    p1: 'reason.selectCall',
    p2: 'reason.selectCall',
    p6: 'reason.selectCall',
    range: 'reason.selectOneBlock',
    i1: 'reason.selectCall',
    k2: 'reason.selectCall',
    label: 'reason.selectCall',
    armLabel: 'reason.selectCall',
    defaultLabel: 'reason.selectCall',
    missing: 'reason.selectCall',
    head: 'reason.selectCall',
  },
  'call.makeMethod': {
    none: 'reason.selectCall',
    p1: 'reason.selectCall',
    p2: 'reason.selectCall',
    p6: 'reason.selectCall',
    range: 'reason.selectOneBlock',
    i1: 'reason.selectCall',
    k2: 'reason.selectCall',
    c1: 'reason.callHasMethod',
    label: 'reason.selectCall',
    armLabel: 'reason.selectCall',
    defaultLabel: 'reason.selectCall',
    missing: 'reason.selectCall',
    head: 'reason.selectCall',
  },
  'diagram.event': { none: 'reason.nothingSelected', p6: 'reason.eventNotExtracted' },
  // The header is a Method's: it cannot be changed to what it is.
  'diagram.method': {
    none: 'reason.nothingSelected',
    p6: 'reason.hasHead',
    head: 'reason.alreadyMethod',
  },
  'diagram.extractMethod': {
    none: 'reason.nothingSelected',
    missing: 'reason.selectBlocksToExtract',
    head: 'reason.selectBlocksToExtract',
  },
  'diagram.removeHead': {
    none: 'reason.selectHead',
    p1: 'reason.selectHead',
    p2: 'reason.selectHead',
    p6: 'reason.selectHead',
    range: 'reason.selectHead',
    i1: 'reason.selectHead',
    k2: 'reason.selectHead',
    c1: 'reason.selectHead',
    label: 'reason.selectHead',
    armLabel: 'reason.selectHead',
    defaultLabel: 'reason.selectHead',
    missing: 'reason.selectHead',
  },
  'diagram.delete': { none: 'reason.nothingSelected' },
  'diagram.autoWidth': {
    none: 'reason.nothingSelected',
    p1: 'reason.autoWidth',
    p2: 'reason.autoWidth',
    p6: 'reason.autoWidth',
    range: 'reason.autoWidth',
    i1: 'reason.autoWidth',
    k2: 'reason.autoWidth',
    c1: 'reason.autoWidth',
    label: 'reason.autoWidth',
    armLabel: 'reason.autoWidth',
    defaultLabel: 'reason.autoWidth',
    missing: 'reason.autoWidth',
    head: 'reason.autoWidth',
  },
  'select.visual': {
    none: 'reason.nothingSelected',
    label: 'reason.nothingSelected',
    armLabel: 'reason.nothingSelected',
    defaultLabel: 'reason.nothingSelected',
    missing: 'reason.nothingSelected',
    head: 'reason.nothingSelected',
  },
  'select.clear': { none: 'reason.nothingSelected' },
};

const places: ReadonlyArray<Place> = [
  'none',
  'p1',
  'p2',
  'p6',
  'range',
  'i1',
  'k2',
  'c1',
  'label',
  'armLabel',
  'defaultLabel',
  'missing',
  'head',
];

const availability = Object.entries(refusals).flatMap(([id, row]) =>
  places.map((place) => [id, place, row[place] ?? true] as const),
);

describe('why a command is not available (03-editor 5)', () => {
  it.each(availability)('T-0558: %s with %s selected gives %j', (id, place, expected) => {
    expect(applies(engineAt(place), id)).toBe(expected);
  });

  it('T-0559: a refused command changes nothing and tells why in the status bar as a warning', () => {
    const engine = engineAt('head');
    const before = engine.content();
    engine.run('block.insertBefore.if');
    expect(engine.content()).toBe(before);
    expect(engine.session.chrome().notice).toMatchObject({
      message: 'reason.notOnHead',
      level: 'warn',
    });
  });

  it('T-0797 · BUG-10: copy and cut on the empty default cell say there is no block there, not no default to delete', () => {
    const engine = engineAt('missing');
    engine.run('edit.copy');
    expect(notice(engine)).toBe('reason.nothingToCopy');
    engine.run('edit.cut');
    expect(notice(engine)).toBe('reason.nothingToCut');
    engine.run('edit.delete');
    expect(notice(engine)).toBe('reason.noDefaultToDelete');
  });

  it('T-0798 · BUG-11: paste, wrap and unwrap on a header say it is a header, not that nothing is selected', async () => {
    const engine = engineAt('head');
    engine.clipboard.data = { text: 'x = 0', json: null };
    engine.run('edit.pasteBefore');
    await engine.settle();
    expect(notice(engine)).toBe('reason.cannotPasteOnHead');
    engine.run('block.wrap.while');
    expect(notice(engine)).toBe('reason.cannotWrapHead');
    engine.run('block.unwrap');
    expect(notice(engine)).toBe('reason.notOnHead');
  });

  it('T-0560: undo, redo and zoom reset are refused when there is nothing to do', () => {
    const engine = engineAt('p1');
    expect(applies(engine, 'edit.undo')).toBe('reason.nothingToUndo');
    expect(applies(engine, 'edit.redo')).toBe('reason.nothingToRedo');
    expect(applies(engine, 'view.zoom.reset')).toBe('reason.zoomLimit');
    engine.run('view.zoom.out');
    expect(engine.session.state.zoom).toBe(0.9);
    expect(applies(engine, 'view.zoom.reset')).toBe(true);
  });

  it('T-0561: deleting the only diagram is refused', () => {
    const engine = testEngine(contentOf([proc('b1')]));
    engine.select(selectBlock(indexDoc(engine.content()), 'b1'));
    expect(applies(engine, 'diagram.delete')).toBe('reason.lastDiagram');
  });
});

describe('inserting and pasting below a header (M87 F4)', () => {
  // d1: Event "e" { fold region f over p1, p2; p3 }; d2: Method "m" { an empty block }
  const headed = (): Content => {
    const content = withHeads(contentOf([proc('p1'), proc('p2'), proc('p3')], [empty('e1')]), {
      d1: ['event', 'e'],
      d2: ['method', 'm'],
    });
    const [d1, d2] = content.diagrams;
    if (d1 === undefined || d2 === undefined) {
      throw new Error('no diagrams');
    }
    return {
      ...content,
      diagrams: [
        { ...d1, body: { ...d1.body, folds: [{ id: 'f', first: 'p1', last: 'p2' }] } },
        d2,
      ],
    };
  };
  const onHead = (diagram = 'd1'): TestEngine => {
    const engine = testEngine(headed());
    engine.select({ kind: 'head', diagram });
    return engine;
  };
  const folds = (engine: TestEngine): ReadonlyArray<string> =>
    (engine.content().diagrams[0]?.body.folds ?? []).map((f) => `${f.id}:${f.first}-${f.last}`);

  it('T-1604: o, a then a kind and the toolbar insert at the very start of the body, outside the regions starting there', () => {
    for (const run of [
      (engine: TestEngine) => engine.keys('o'),
      (engine: TestEngine) => engine.keys('a', 'i'),
      (engine: TestEngine) => {
        engine.run('block.insert.while');
      },
    ]) {
      const engine = onHead();
      run(engine);
      const ids = bodyOf(engine, 'd1');
      expect(ids.slice(1)).toEqual(['p1', 'p2', 'p3']);
      expect(folds(engine)).toEqual(['f:p1-p2']);
      expect(engine.session.state.selection).toMatchObject({ anchor: ids[0], focus: ids[0] });
      expect(engine.session.state.undo).toHaveLength(1);
    }
    // An empty body: the new block takes the empty block's place.
    const engine = onHead('d2');
    engine.keys('a', 'i');
    const [only] = bodyOf(engine, 'd2');
    expect(bodyOf(engine, 'd2')).toHaveLength(1);
    expect(engine.session.index().blocks.get(only ?? '')?.block.kind).toBe('if');
  });

  it('T-1605: a call inserted below a header goes at the start of the body too', async () => {
    const engine = onHead();
    engine.run('block.insert.call');
    engine.picker()?.choose(0);
    await engine.settle();
    const ids = bodyOf(engine, 'd1');
    expect(ids.slice(1)).toEqual(['p1', 'p2', 'p3']);
    expect(engine.session.index().blocks.get(ids[0] ?? '')?.block.kind).toBe('call');
    expect(folds(engine)).toEqual(['f:p1-p2']);
  });

  it('T-1606: p pastes at the very start of the body; above a header insert and paste are still refused', async () => {
    const engine = testEngine(headed());
    engine.select(selectBlock(engine.session.index(), 'p3'));
    engine.run('edit.copy');
    await engine.settle();
    engine.select({ kind: 'head', diagram: 'd1' });
    engine.keys('p');
    await engine.settle();
    const ids = bodyOf(engine, 'd1');
    expect(ids.slice(1)).toEqual(['p1', 'p2', 'p3']);
    expect(engine.session.index().blocks.get(ids[0] ?? '')?.block).toMatchObject({ text: 'p3' });
    expect(folds(engine)).toEqual(['f:p1-p2']);
    const before = engine.content();
    engine.select({ kind: 'head', diagram: 'd1' });
    engine.keys('O');
    expect(notice(engine)).toBe('reason.notOnHead');
    engine.keys('P');
    await engine.settle();
    expect(notice(engine)).toBe('reason.cannotPasteOnHead');
    expect(engine.content()).toBe(before);
  });
});

describe('copy, cut and wrap on a branch label (M87 F7)', () => {
  it('T-1609: copy and wrap take all the blocks of the branch, as its folded row does', async () => {
    const engine = testEngine(sample());
    const content = engine.content();
    engine.select({ kind: 'branchLabel', branch: 'r1' });
    engine.run('edit.copy');
    await engine.settle();
    expect(engine.content()).toBe(content);
    expect(notice(engine)).toEqual({ key: 'notice.copied', params: { count: 1 } });
    expect(engine.clipboard.data.text).toContain('p2');
    engine.select({ kind: 'branchLabel', branch: 'o2' });
    engine.keys('s', 'w');
    const [loop] = bodyOf(engine, 'o2');
    expect(engine.session.index().blocks.get(loop ?? '')?.block.kind).toBe('while');
    expect(bodyOf(engine, loop ?? '')).toEqual(['p8']);
    expect(engine.session.state.undo).toHaveLength(1);
  });

  it('T-1610: cut copies the blocks of the branch and deletes the branch, in one undo step', async () => {
    const engine = testEngine(
      contentOf([
        caseBlock(
          'k1',
          [arm('a1', '1', [proc('p1'), proc('p2')]), arm('a2', '2', [proc('p3')])],
          branch('o1', [proc('p4')]),
        ),
      ]),
    );
    engine.select({ kind: 'branchLabel', branch: 'a1' });
    engine.run('edit.cut');
    await engine.settle();
    const block = engine.session.index().blocks.get('k1')?.block;
    expect(block?.kind === 'case' ? block.arms.map((a) => a.id) : null).toEqual(['a2']);
    expect(engine.session.state.selection).toEqual({ kind: 'branchLabel', branch: 'a2' });
    expect(engine.session.state.undo).toHaveLength(1);
    expect(engine.clipboard.data.text).toContain('p1');
    expect(engine.clipboard.data.text).toContain('p2');
    expect(notice(engine)).toEqual({ key: 'notice.cut', params: { count: 2 } });
  });

  it('T-1611: where delete refuses the branch, cut refuses with the same notice and copies nothing', async () => {
    for (const [branchId, reason] of [
      ['r1', 'reason.ifBranchesFixed'],
      ['o2', 'reason.defaultBranchFixed'],
      ['a2', 'reason.tooFewBranches.case'],
    ] as const) {
      const engine = testEngine(sample());
      const before = engine.content();
      engine.select({ kind: 'branchLabel', branch: branchId });
      engine.run('edit.delete');
      expect(notice(engine)).toBe(reason);
      engine.session.clearNotice();
      engine.run('edit.cut');
      await engine.settle();
      expect(notice(engine)).toBe(reason);
      expect(engine.content()).toBe(before);
      expect(engine.clipboard.data.text).toBeNull();
    }
  });
});

describe('paste on a branch label (UX BL2)', () => {
  const threeArms = (): Content =>
    contentOf([
      caseBlock(
        'k1',
        [arm('a1', 'one', [proc('p1')]), arm('a2', 'two', [proc('p2')])],
        branch('o1', [proc('p3')]),
      ),
    ]);
  /** The first block's text of each branch of `k1`, left to right, the default last. */
  const columns = (engine: TestEngine): ReadonlyArray<ReadonlyArray<string>> => {
    const block = engine.session.index().blocks.get('k1')?.block;
    if (block?.kind !== 'case') {
      return [];
    }
    return [...block.arms, ...(block.otherwise === null ? [] : [block.otherwise])].map((item) =>
      item.body.blocks.map((inner) => ('text' in inner ? inner.text : '')),
    );
  };
  const copied = { text: 'x\ny', json: null };

  it('T-1612 · UX BL2: below puts the blocks into a new branch on the right, above on the left, and opens its label, in one undo step', async () => {
    for (const [command, expected] of [
      ['edit.paste', [['p1'], ['x', 'y'], ['p2'], ['p3']]],
      ['edit.pasteBefore', [['x', 'y'], ['p1'], ['p2'], ['p3']]],
    ] as const) {
      const engine = testEngine(threeArms());
      engine.select({ kind: 'branchLabel', branch: 'a1' });
      engine.clipboard.data = copied;
      engine.run(command);
      await engine.settle();
      expect(columns(engine)).toEqual(expected);
      expect(engine.session.state.undo).toHaveLength(1);
      const selection = engine.session.state.selection;
      expect(selection?.kind).toBe('branchLabel');
      expect(engine.session.state.editing?.field).toEqual({
        kind: 'branchLabel',
        branch: selection?.kind === 'branchLabel' ? selection.branch : '',
      });
    }
  });

  it('T-1646 · UX BL2: right of the default the branch goes left of it, with the same notice as inserting', async () => {
    const engine = testEngine(threeArms());
    engine.select({ kind: 'branchLabel', branch: 'o1' });
    engine.clipboard.data = copied;
    engine.run('edit.paste');
    await engine.settle();
    expect(columns(engine)).toEqual([['p1'], ['p2'], ['x', 'y'], ['p3']]);
    expect(notice(engine)).toBe('notice.defaultStaysLast.case');
  });

  it('T-1647 · UX BL2: on an If it becomes a Case holding the blocks in its new branch, and one undo brings the If back', async () => {
    const engine = engineAt('label');
    const before = engine.content();
    engine.clipboard.data = copied;
    engine.run('edit.paste');
    await engine.settle();
    const block = engine.session.index().blocks.get('i1')?.block;
    expect(block?.kind === 'case' ? block.arms[1]?.body.blocks.length : 0).toBe(2);
    expect(notice(engine)).toBe('notice.convertedIfToCase');
    engine.session.cancelEditing();
    engine.run('edit.undo');
    expect(engine.content()).toBe(before);
  });

  it('T-1648 · UX BL2: on a parallel branch the new branch is only selected; a cut branch can be put back beside another', async () => {
    const engine = testEngine(
      contentOf([
        {
          id: 'x1',
          kind: 'parallel',
          text: '',
          branches: [
            branch('r1', [proc('p1')]),
            branch('r2', [proc('p2')]),
            branch('r3', [proc('p3')]),
          ],
        },
      ]),
    );
    const texts = (): ReadonlyArray<string> => {
      const block = engine.session.index().blocks.get('x1')?.block;
      return block?.kind === 'parallel'
        ? block.branches.map((item) =>
            item.body.blocks.map((inner) => ('text' in inner ? inner.text : '')).join(),
          )
        : [];
    };
    engine.select({ kind: 'branchLabel', branch: 'r1' });
    engine.run('edit.cut');
    await engine.settle();
    engine.select({ kind: 'branchLabel', branch: 'r3' });
    engine.run('edit.paste');
    await engine.settle();
    expect(texts()).toEqual(['p2', 'p3', 'p1']);
    expect(engine.session.state.selection?.kind).toBe('branchLabel');
    expect(engine.session.state.editing).toBeNull();
  });
});

describe('copy on a header and paste of a diagram (UX HC1)', () => {
  const heads = (engine: TestEngine): ReadonlyArray<string> =>
    engine.content().diagrams.map((d) => d.head?.text ?? '');
  /** An engine on a Method between two diagrams without a header, its header selected. */
  const atMethod = (): TestEngine => {
    const engine = testEngine(
      withHeads(contentOf([proc('b1')], [proc('b2', 'work')], [proc('b3')]), {
        d2: ['method', 'm(x)'],
      }),
    );
    engine.select({ kind: 'head', diagram: 'd2' });
    return engine;
  };

  it('T-1649 · UX HC1: copy on a header takes the whole diagram, as indented text and as model JSON', async () => {
    const engine = atMethod();
    const before = engine.content();
    engine.run('edit.copy');
    await engine.settle();
    expect(notice(engine)).toBe('notice.copiedDiagram');
    expect(engine.clipboard.data.text).toBe('m(x)\n    work');
    expect(engine.content()).toBe(before);
    engine.run('edit.cut');
    expect(notice(engine)).toBe('reason.notOnHead');
  });

  it('T-1650 · UX HC1: pasted, below or above and on any selection, it is a new diagram after the selected one, under a new name, its header selected', async () => {
    for (const [place, command] of [
      ['head', 'edit.paste'],
      ['head', 'edit.pasteBefore'],
      ['b2', 'edit.paste'],
    ] as const) {
      const engine = atMethod();
      engine.run('edit.copy');
      await engine.settle();
      if (place !== 'head') {
        engine.select(selectBlock(indexDoc(engine.content()), place));
      }
      engine.run(command);
      await engine.settle();
      expect(heads(engine)).toEqual(['', 'm(x)', 'm 2(x)', '']);
      expect(engine.session.state.selection).toEqual({
        kind: 'head',
        diagram: engine.content().diagrams[2]?.id,
      });
      expect(engine.session.state.undo).toHaveLength(1);
    }
  });
});

describe('paste with nothing selected (UX PS1)', () => {
  it('T-1651 · UX PS1: the blocks go at the end of the current diagram and are selected', async () => {
    const engine = testEngine(sample());
    engine.select(selectionAt(engine.content(), 'p6'));
    engine.select(null);
    engine.clipboard.data = { text: 'x\ny', json: null };
    engine.run('edit.paste');
    await engine.settle();
    expect(bodyOf(engine, 'd2')).toHaveLength(3);
    expect(selected(engine)).toEqual(bodyOf(engine, 'd2').slice(1));
  });
});

describe('the Event and Method command titles (interaction rules "새 Method로 빼기와 새 다이어그램")', () => {
  const title = (engine: TestEngine, id: string): unknown => {
    const spec = engine.registry.list().find((s) => s.id === id);
    return typeof spec?.title === 'function' ? spec.title(engine.registry.context()) : spec?.title;
  };

  it.each([
    ['none', 'diagram.method', 'command.diagram.method'],
    ['p1', 'diagram.method', 'command.diagram.method.add'],
    ['p1', 'diagram.event', 'command.diagram.event.add'],
    ['head', 'diagram.event', 'command.diagram.event.change'],
    ['p6', 'diagram.method', 'command.diagram.method'],
    ['head', 'diagram.method', 'command.diagram.method.change'],
    ['p6', 'diagram.event', 'command.diagram.event'],
  ] as const)('T-0562: with %s selected, %s is called %s', (place, id, expected) => {
    expect(title(engineAt(place), id)).toBe(expected);
  });
});

describe('unwrap on what is not a block (UX Q8)', () => {
  // d1: fold region t1 over p1; while w1 { fold region f1 over a; b }; call c1 -> d2
  // d2: Method "m(x)" { fold region f2 over p6, p7 }
  const withRegions = (): Content =>
    withHeads(
      {
        ...contentOf([]),
        diagrams: [
          {
            id: 'd1',
            head: null,
            body: {
              blocks: [
                proc('p1'),
                {
                  id: 'w1',
                  kind: 'while',
                  text: 'w',
                  body: {
                    blocks: [proc('a'), proc('b')],
                    folds: [{ id: 'f1', first: 'a', last: 'a' }],
                  },
                },
                call('c1', 'd2'),
              ],
              folds: [{ id: 't1', first: 'p1', last: 'p1' }],
            },
          },
          {
            id: 'd2',
            head: null,
            body: {
              blocks: [proc('p6'), proc('p7')],
              folds: [{ id: 'f2', first: 'p6', last: 'p7' }],
            },
          },
        ],
      },
      { d2: ['method', 'm(x)'] },
    );

  /** The engine with the call block c1 opened: f3, its copy of the Method's region f2, is shown. */
  const opened = (): TestEngine => {
    const engine = testEngine(withRegions());
    engine.select(selectBlock(indexDoc(engine.content()), 'c1'));
    engine.keys('z', 'o');
    return engine;
  };

  it('T-1363 · UX Q8: on a branch label it unwraps the If and selects the blocks that came out', () => {
    const engine = engineAt('label');
    engine.keys('d', 's');
    expect(bodyOf(engine, 'd1').slice(0, 3)).toEqual(['p1', 'p2', 'p3']);
    expect(selected(engine)).toEqual(['p2', 'p3']);
    expect(notice(engine)).toBe('notice.unwrapped.if');
    expect(engine.session.state.undo).toHaveLength(1);
  });

  it('T-1364 · UX Q8: on the empty default cell it unwraps the Case', () => {
    const engine = engineAt('missing');
    engine.run('block.unwrap');
    expect(bodyOf(engine, 'd1')).not.toContain('k1');
    expect(selected(engine)).toEqual(['p4']);
  });

  it('T-1365 · UX Q8: on a fold region it unwraps the loop holding it and keeps the region selected', () => {
    const engine = testEngine(withRegions());
    engine.select({ kind: 'fold', fold: 'f1' });
    engine.run('block.unwrap');
    expect(bodyOf(engine, 'd1')).toEqual(['p1', 'a', 'b', 'c1']);
    expect(engine.session.state.selection).toEqual({ kind: 'fold', fold: 'f1' });
  });

  it('T-1366 · UX Q8: a fold region no control block holds has nothing to unwrap', () => {
    const engine = testEngine(withRegions());
    engine.select({ kind: 'fold', fold: 't1' });
    expect(applies(engine, 'block.unwrap')).toBe('reason.noControlBlock');
  });

  it('T-1367 · R-EDIT-15: a fold region shown in an opened call block cannot be unwrapped', () => {
    const engine = opened();
    engine.select({ kind: 'fold', fold: 'f3', path: ['c1'] });
    expect(engine.session.state.selection?.kind).toBe('fold');
    expect(applies(engine, 'block.unwrap')).toBe('reason.peekReadOnly');
  });

  it('T-1368 · R-EDIT-15: copying a fold region shown in an opened call block copies its blocks', async () => {
    const engine = opened();
    engine.select({ kind: 'fold', fold: 'f3', path: ['c1'] });
    engine.run('edit.copy');
    await engine.settle();
    expect(notice(engine)).toEqual({ key: 'notice.copied', params: { count: 2 } });
  });

  it('T-1369: interaction rules: Delete in the menu on a branch label deletes the branch, as the keys do', () => {
    const engine = testEngine(
      contentOf([
        caseBlock(
          'k1',
          [arm('a1', '1', [proc('p1')]), arm('a2', '2', [proc('p2')])],
          branch('o1', [proc('p3')]),
        ),
      ]),
    );
    engine.select({ kind: 'branchLabel', branch: 'a1' });
    engine.run('edit.delete');
    const k1 = engine.session.index().blocks.get('k1')?.block;
    expect(k1?.kind === 'case' ? k1.arms.map((item) => item.id) : []).toEqual(['a2']);
    expect(engine.session.state.selection).toEqual({ kind: 'branchLabel', branch: 'a2' });
  });
});

describe('rarer ways the commands run (02-interaction-rules)', () => {
  it('T-0563: the insert process command on a Case branch label adds a branch after it, as o does', () => {
    const engine = engineAt('armLabel');
    engine.run('block.insert.process');
    const k1 = engine.session.index().blocks.get('k1')?.block;
    expect(k1?.kind === 'case' ? k1.arms.length : 0).toBe(2);
    expect(engine.session.state.selection?.kind).toBe('branchLabel');
    expect(engine.session.state.editing?.field.kind).toBe('branchLabel');
  });

  it('T-0564: a branch added after the default branch goes before it, and the user is told', () => {
    const engine = engineAt('defaultLabel');
    engine.run('branch.insert');
    const k2 = engine.session.index().blocks.get('k2')?.block;
    expect(k2?.kind === 'case' ? k2.arms.map((a) => a.id) : []).toHaveLength(2);
    expect(k2?.kind === 'case' ? k2.otherwise?.id : null).toBe('o2');
    expect(notice(engine)).toBe('notice.defaultStaysLast.case');
  });

  it('T-0565: with nothing selected after a header, a new block goes at the end of that diagram', () => {
    const engine = engineAt('head');
    engine.select(null);
    engine.run('block.insert.process');
    expect(bodyOf(engine, 'd2')).toHaveLength(2);
    expect(bodyOf(engine, 'd2')[0]).toBe('p6');
  });

  it('T-0566: a Case with one branch and a default becomes an If and stays selected', () => {
    const engine = engineAt('k2');
    engine.run('branch.convertCaseToIf');
    expect(engine.session.index().blocks.get('k2')?.block.kind).toBe('if');
    expect(selected(engine)).toEqual(['k2']);
  });

  it('T-0568: pasting on the empty default cell makes the default branch with the pasted blocks', async () => {
    const engine = engineAt('p1');
    engine.run('edit.copy');
    await engine.settle();
    engine.select({ kind: 'missingDefault', block: 'k1' });
    engine.run('edit.paste');
    await engine.settle();
    const k1 = engine.session.index().blocks.get('k1')?.block;
    const pasted = k1?.kind === 'case' ? k1.otherwise?.body.blocks : undefined;
    expect(pasted?.map((b) => b.kind === 'process' && b.text)).toEqual(['p1']);
    expect(engine.session.state.undo).toHaveLength(1);
  });

  it('T-0569: a paste is dropped when the document became view only while the clipboard was read', async () => {
    const engine = engineAt('p1');
    engine.run('edit.copy');
    await engine.settle();
    const before = engine.content();
    engine.run('edit.paste');
    engine.session.setReadOnly(true);
    await engine.settle();
    expect(engine.content()).toBe(before);
    expect(notice(engine)).toBe('reason.readOnly');
  });

  it('T-0570: pasting an empty clipboard says so', async () => {
    const engine = engineAt('p1');
    engine.run('edit.paste');
    await engine.settle();
    expect(notice(engine)).toBe('reason.emptyClip');
  });

  it('T-0571: a call block inserted on the empty default cell makes the default branch', async () => {
    const engine = engineAt('missing');
    engine.run('block.insert.call');
    engine.picker()?.choose(0);
    await engine.settle();
    const k1 = engine.session.index().blocks.get('k1')?.block;
    const made = k1?.kind === 'case' ? k1.otherwise?.body.blocks : undefined;
    expect(made?.map((b) => b.kind)).toEqual(['call']);
    expect(engine.session.state.undo).toHaveLength(1);
  });

  it('T-0572: a call block is not inserted when the document became view only while the list was open', async () => {
    const engine = engineAt('p1');
    const before = engine.content();
    engine.run('block.insert.call');
    engine.session.setReadOnly(true);
    engine.picker()?.choose(0);
    await engine.settle();
    expect(engine.content()).toBe(before);
    expect(notice(engine)).toBe('reason.readOnly');
  });

  it('T-0573: choosing "New Method" as a call target makes the Method and edits its name, in one undo step', async () => {
    const engine = engineAt('c1');
    engine.run('call.setTarget');
    expect(engine.picker()?.active).toBe(0);
    engine.picker()?.choose(1);
    await engine.settle();
    const made = engine.content().diagrams.find((d) => !['d1', 'd2', 'd3'].includes(d.id));
    expect(made?.head).toEqual({ kind: 'method', text: 'Method 1' });
    const c1 = engine.session.index().blocks.get('c1')?.block;
    expect(c1?.kind === 'call' ? c1.target : null).toEqual({ kind: 'local', diagram: made?.id });
    expect(engine.session.state.editing?.field).toEqual({ kind: 'head', diagram: made?.id });
    expect(engine.session.state.undo).toHaveLength(1);
  });

  it('T-0574: closing the call target list changes nothing', async () => {
    const engine = engineAt('c1');
    const before = engine.content();
    engine.run('call.setTarget');
    engine.picker()?.choose(null);
    await engine.settle();
    expect(engine.content()).toBe(before);
  });

  it.each([
    // Drawn order: d1, d3, then the Method d2.
    ['p1', 'd1', ['p9']],
    ['p9', 'd3', { kind: 'head', diagram: 'd2' }],
    ['p6', 'd2', ['p9']],
  ] as const)(
    'T-0575: deleting the diagram of %s (%s) selects the next diagram drawn: %j',
    (block, diagram, expected) => {
      const engine = testEngine(sample());
      engine.select(selectBlock(indexDoc(engine.content()), block));
      engine.run('diagram.delete');
      expect(engine.content().diagrams.map((d) => d.id)).not.toContain(diagram);
      expect(notice(engine)).toBe('notice.diagramDeleted');
      if (Array.isArray(expected)) {
        expect(selected(engine)).toEqual(expected);
      } else {
        expect(engine.session.state.selection).toEqual(expected);
      }
    },
  );
});

describe('pasting an AriadneNSD document as text (R-WEB-11, UX JP1 · JP2)', () => {
  const documentText = '{"format":"ariadne-nsd","version":1}';

  /** An engine whose shell recognizes `documentText`, with the answers the question gets. */
  const pastingEngine = (place: Place, answers: ('open' | 'text' | 'cancel')[]) => {
    const opened: string[] = [];
    const asked: true[] = [];
    const engine = testEngine(
      sample(),
      {},
      {
        pastedDocument: {
          isDocument: (text) => text === documentText,
          open: (text) => {
            opened.push(text);
            return Promise.resolve();
          },
        },
        askPastedDocument: () => {
          asked.push(true);
          return Promise.resolve(answers.shift() ?? 'cancel');
        },
      },
    );
    engine.select(selectionAt(engine.content(), place));
    return { engine, opened, asked };
  };

  it('T-1389 · R-WEB-11 · UX JP2: a pasted document asks first; "Open as New Document" opens it and leaves this document as it is', async () => {
    const { engine, opened, asked } = pastingEngine('p1', ['open']);
    engine.clipboard.data = { text: documentText, json: null };
    const before = engine.content();
    engine.run('edit.paste');
    await engine.settle();
    expect(asked).toHaveLength(1);
    expect(opened).toEqual([documentText]);
    expect(engine.content()).toBe(before);
    expect(engine.session.state.undo).toHaveLength(0);
  });

  it('T-1390 · R-WEB-11 · UX JP2: "Paste as Text" pastes a process block per line as before; cancel does nothing', async () => {
    const { engine, opened } = pastingEngine('p1', ['text', 'cancel']);
    engine.clipboard.data = { text: documentText, json: null };
    engine.run('edit.paste');
    await engine.settle();
    expect(bodyOf(engine, 'd1').slice(0, 2)).toEqual(['p1', selected(engine)[0]]);
    const before = engine.content();
    engine.run('edit.paste');
    await engine.settle();
    expect(engine.content()).toBe(before);
    expect(opened).toEqual([]);
  });

  it('T-1391 · R-WEB-11 · UX JP2 · UX PS1: with nothing selected, paste asks too, and "Paste as Text" puts the lines at the end', async () => {
    const { engine, opened, asked } = pastingEngine('none', ['open', 'text']);
    expect(applies(engine, 'edit.paste')).toBe(true);
    engine.clipboard.data = { text: documentText, json: null };
    engine.run('edit.paste');
    await engine.settle();
    expect(asked).toHaveLength(1);
    expect(opened).toEqual([documentText]);
    const before = bodyOf(engine, 'd1').length;
    engine.run('edit.paste');
    await engine.settle();
    expect(bodyOf(engine, 'd1')).toHaveLength(before + 1);
    expect(opened).toEqual([documentText]);
  });

  it('T-1392 · R-WEB-11 · UX JP1: blocks copied in the app and other text paste without asking', async () => {
    const { engine, asked } = pastingEngine('p1', []);
    engine.run('edit.copy');
    await engine.settle();
    // The custom format wins, even with a document in the text.
    engine.clipboard.data = { ...engine.clipboard.data, text: documentText };
    engine.run('edit.paste');
    await engine.settle();
    engine.clipboard.data = { text: 'a\nb', json: null };
    engine.run('edit.paste');
    await engine.settle();
    expect(asked).toEqual([]);
    expect(engine.session.state.undo).toHaveLength(2);
  });

  it('T-1393 · R-WEB-11 · UX JP2: saving does not wait for the question about a pasted document', async () => {
    let answer: (value: 'cancel') => void = () => undefined;
    const engine = testEngine(
      sample(),
      {},
      {
        pastedDocument: { isDocument: () => true, open: () => Promise.resolve() },
        askPastedDocument: () =>
          new Promise((resolve) => {
            answer = resolve;
          }),
      },
    );
    engine.select(selectionAt(engine.content(), 'p1'));
    engine.clipboard.data = { text: documentText, json: null };
    engine.run('edit.paste');
    await engine.settle();
    engine.run('file.save');
    await engine.settle();
    expect(engine.saves).toHaveLength(1);
    answer('cancel');
    await engine.settle();
  });
});

const kindOf = (engine: TestEngine, id: string): string | undefined =>
  engine.session.index().blocks.get(id)?.block.kind;

/** The arms of the Case `id`, and the blocks of the arm at `at`. */
const armsOf = (engine: TestEngine, id: string) => {
  const block = engine.session.index().blocks.get(id)?.block;
  return block?.kind === 'case' ? block.arms : [];
};

const kindsIn = (engine: TestEngine, id: string, at: number): ReadonlyArray<string> =>
  armsOf(engine, id)[at]?.body.blocks.map((b) => b.kind) ?? [];

describe('commands on a branch label take blocks (UX BL3, BL4)', () => {
  it('T-1656 · UX BL3: a control or exit block on a branch label goes into a new branch beside it', () => {
    for (const [command, kind] of [
      ['block.insert.while', 'while'],
      ['block.insert.exit', 'exit'],
      ['block.insert.endless', 'endless'],
    ] as const) {
      const engine = engineAt('armLabel');
      engine.run(command);
      expect(armsOf(engine, 'k1')).toHaveLength(2);
      expect(kindsIn(engine, 'k1', 1)).toEqual([kind]);
      const made = armsOf(engine, 'k1')[1]?.id;
      expect(engine.session.state.selection).toEqual({ kind: 'branchLabel', branch: made });
      expect(engine.session.state.editing?.field).toEqual({ kind: 'branchLabel', branch: made });
      engine.session.commitEditing('two');
      expect(armsOf(engine, 'k1')[1]?.label).toBe('two');
      // The branch, its block and its label are one undo step (UX UN3).
      expect(engine.session.state.undo).toHaveLength(1);
    }
    const before = engineAt('armLabel');
    before.run('block.insertBefore.if');
    expect(kindsIn(before, 'k1', 0)).toEqual(['if']);
  });

  it('T-1657 · UX BL3: on a branch label of an If the If becomes a Case, and the user is told', () => {
    const engine = engineAt('label');
    engine.run('block.insert.while');
    expect(kindOf(engine, 'i1')).toBe('case');
    expect(kindsIn(engine, 'i1', 1)).toEqual(['while']);
    expect(notice(engine)).toBe('notice.convertedIfToCase');
    expect(engine.session.state.undo).toHaveLength(1);
  });

  it('T-1658 · UX BL3: a call on a branch label goes into a new branch, whose label opens', async () => {
    const engine = engineAt('armLabel');
    engine.run('block.insert.call');
    engine.picker()?.choose(0);
    await engine.settle();
    expect(kindsIn(engine, 'k1', 1)).toEqual(['call']);
    expect(engine.session.state.editing?.field.kind).toBe('branchLabel');
    expect(engine.session.state.undo).toHaveLength(1);
  });

  it('T-1659 · UX BL3: a call needing a name opens that name first, in one undo step', async () => {
    // The list: the one Method m, then "New Method", then "Call by a written name".
    const made = engineAt('armLabel');
    made.run('block.insert.call');
    made.picker()?.choose(1);
    await made.settle();
    expect(kindsIn(made, 'k1', 1)).toEqual(['call']);
    expect(made.session.state.editing?.field.kind).toBe('head');
    made.session.commitEditing('twice');
    expect(made.session.state.undo).toHaveLength(1);

    const named = engineAt('armLabel');
    named.run('block.insert.call');
    named.picker()?.choose(2);
    await named.settle();
    expect(named.session.state.editing?.field).toMatchObject({ kind: 'call', part: 'name' });
    named.session.commitEditing('later');
    expect(named.session.state.undo).toHaveLength(1);
  });

  it('T-1660 · UX BL4: new Method from a branch label takes the blocks of the branch', () => {
    const engine = engineAt('armLabel');
    engine.run('diagram.extractMethod');
    expect(kindsIn(engine, 'k1', 0)).toEqual(['call']);
    const field = engine.session.state.editing?.field;
    expect(field?.kind).toBe('head');
    expect(bodyOf(engine, field?.kind === 'head' ? field.diagram : '')).toEqual(['p4']);
  });

  it('T-1661 · UX BL4: a fold region from a branch label holds the blocks of the branch; a folded branch opens', () => {
    for (const isFolded of [false, true]) {
      const engine = engineAt('label');
      if (isFolded) {
        engine.run('view.fold.toggle');
      }
      engine.run('fold.make');
      const marks = engine.session.index().seqs.get('r1')?.seq.folds ?? [];
      expect(marks).toMatchObject([{ first: 'p2', last: 'p2' }]);
      const made = marks[0]?.id ?? '';
      expect(engine.session.state.doc.view.folded).toEqual([made]);
      expect(engine.session.state.selection).toEqual({ kind: 'fold', fold: made });
      expect(engine.session.state.editing?.field).toEqual({ kind: 'fold', fold: made });
    }
  });
});

describe('text typed on something just made joins its undo step (UX UN3)', () => {
  it('T-1662 · UX UN3: a wrap and its condition are one undo step', () => {
    const engine = engineAt('p1');
    engine.run('block.wrap.while');
    engine.session.commitEditing('more');
    expect(engine.session.state.undo).toHaveLength(1);
    engine.run('edit.undo');
    expect(bodyOf(engine, 'd1')[0]).toBe('p1');
    engine.run('edit.redo');
    expect(engine.session.index().blocks.get(bodyOf(engine, 'd1')[0] ?? '')?.block).toMatchObject({
      kind: 'while',
      text: 'more',
    });
  });

  it('T-1663 · UX UN3: a new branch label and a new header name join the step that made them', () => {
    const branched = engineAt('armLabel');
    branched.run('branch.insert');
    branched.session.commitEditing('two');
    expect(branched.session.state.undo).toHaveLength(1);

    const converted = engineAt('i1');
    converted.run('branch.convertIfToCase');
    converted.session.commitEditing('maybe');
    expect(converted.session.state.undo).toHaveLength(1);

    const headed = engineAt('p1');
    headed.run('diagram.newMethod');
    headed.session.commitEditing('twice');
    expect(headed.session.state.undo).toHaveLength(1);
  });

  it('T-1664 · UX UN3: a header name refused for a clash still joins the step when typed again', () => {
    const engine = engineAt('p1');
    engine.run('diagram.newMethod');
    engine.session.commitEditing('m(x)');
    expect(notice(engine)).toBe('reason.duplicateHeadName');
    engine.session.commitEditing('twice');
    expect(engine.session.state.undo).toHaveLength(1);
  });

  it('T-1665 · UX UN3: nothing made, nothing joined: text on a kept empty block is its own step', () => {
    // Below a header, a process block takes the place of an empty first block: nothing changes.
    const engine = testEngine(
      withHeads(contentOf([proc('p1')], [empty('p6')]), { d2: ['method', 'm'] }),
    );
    engine.select(selectBlock(engine.session.index(), 'p1'));
    engine.run('block.insert.process');
    engine.session.commitEditing('a');
    expect(engine.session.state.undo).toHaveLength(1);
    engine.select({ kind: 'head', diagram: 'd2' });
    engine.run('block.insert.process');
    engine.session.commitEditing('b');
    expect(engine.session.state.undo).toHaveLength(2);
    engine.run('edit.undo');
    expect(bodyOf(engine, 'd1')).toHaveLength(2);
  });

  it('T-1666 · UX UN3: editing again later is a step of its own', () => {
    const engine = engineAt('p1');
    engine.run('block.insert.while');
    engine.session.commitEditing('a');
    engine.run('edit.text');
    engine.session.commitEditing('b');
    expect(engine.session.state.undo).toHaveLength(2);
  });
});

describe('a call to a Method with empty parentheses (UX CB18)', () => {
  it('T-1801 · UX CB18: inserting it opens the result field only', async () => {
    const engine = testEngine(
      withHeads(contentOf([proc('p1')], [empty('p6')]), { d2: ['method', 'reset()'] }),
    );
    engine.select(selectBlock(engine.session.index(), 'p1'));
    engine.run('block.insert.call');
    engine.picker()?.choose(0);
    await engine.settle();
    expect(engine.session.state.editing?.field).toMatchObject({ kind: 'call', part: 'result' });
    expect(engine.session.switchCallPart('r')).toBe(false);
  });
});
