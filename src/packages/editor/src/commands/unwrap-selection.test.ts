// What is selected after unwrapping a control block (interaction rules C3, "풀기"; UX UW1):
// what came out, or, when nothing did, the block a delete would select.
import type { Block } from '@ariadne-nsd/core';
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
import { selectBlock, selectedBlocks } from '../state/selection';

const select = (engine: TestEngine, id: string): void => {
  engine.select(selectBlock(indexDoc(engine.content()), id));
};

const selected = (engine: TestEngine): ReadonlyArray<string> =>
  selectedBlocks(engine.session.index(), engine.session.state.selection);

/** The engine on one diagram of these blocks, after selecting `id` and unwrapping. */
const unwrapped = (blocks: ReadonlyArray<Block>, id: string): TestEngine => {
  const engine = testEngine(contentOf(blocks));
  select(engine, id);
  engine.run('block.unwrap');
  return engine;
};

const bodyIds = (engine: TestEngine): ReadonlyArray<string> =>
  engine.content().diagrams[0]?.body.blocks.map((b) => b.id) ?? [];

describe('what is selected when unwrapping leaves nothing (UX UW1)', () => {
  const between = [proc('a'), whileBlock('w', [empty('e')]), proc('b')];

  it('T-2413: from the empty block inside a loop, the next block is selected', () => {
    const engine = unwrapped(between, 'e');
    expect(bodyIds(engine)).toEqual(['a', 'b']);
    expect(selected(engine)).toEqual(['b']);
  });

  it('T-2414: with the loop itself selected, the next block is selected', () => {
    const engine = unwrapped(between, 'w');
    expect(bodyIds(engine)).toEqual(['a', 'b']);
    expect(selected(engine)).toEqual(['b']);
  });

  it('T-2415: the last block of its sequence selects the one before it', () => {
    for (const id of ['e', 'w']) {
      const engine = unwrapped([proc('a'), whileBlock('w', [empty('e')])], id);
      expect(selected(engine)).toEqual(['a']);
    }
  });

  it('T-2416: inside another block, the next block of the same sequence is selected', () => {
    const inner = [whileBlock('w', [empty('e')]), proc('b')];
    const engine = unwrapped([whileBlock('o', inner), proc('z')], 'e');
    expect(selected(engine)).toEqual(['b']);
  });

  it('T-2417: from a branch label of a block with only empty branches, the next block is selected', () => {
    const cases: ReadonlyArray<Block> = [
      ifBlock('i', branch('y', [empty('e1')]), branch('n', [empty('e2')])),
      caseBlock('c', [arm('p', '1', [empty('e3')]), arm('q', '2', [empty('e4')])], null),
    ];
    for (const block of cases) {
      const engine = testEngine(contentOf([block, proc('b')]));
      engine.select({ kind: 'branchLabel', branch: block.id === 'i' ? 'y' : 'p' });
      engine.run('block.unwrap');
      expect(bodyIds(engine)).toEqual(['b']);
      expect(selected(engine)).toEqual(['b']);
    }
  });

  it('T-2418: the only block of its sequence selects the empty block that takes its place', () => {
    for (const id of ['e', 'w']) {
      const engine = unwrapped([whileBlock('w', [empty('e')])], id);
      expect(bodyIds(engine)).toHaveLength(1);
      expect(selected(engine)).toEqual(bodyIds(engine));
    }
  });

  it('T-2419: one undo brings the loop back', () => {
    const engine = unwrapped(between, 'e');
    engine.keys('u');
    expect(bodyIds(engine)).toEqual(['a', 'w', 'b']);
  });
});

describe('what is selected when the selected empty branch goes and another branch comes out', () => {
  it('T-2420: from the empty block of an empty branch, what came out is selected', () => {
    const block = ifBlock('i', branch('y', [empty('e')]), branch('n', [proc('b')]));
    const engine = unwrapped([block, proc('z')], 'e');
    expect(bodyIds(engine)).toEqual(['b', 'z']);
    expect(selected(engine)).toEqual(['b']);
  });
});
