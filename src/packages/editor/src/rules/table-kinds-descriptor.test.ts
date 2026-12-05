// The table of block kinds of the interaction rules ("블록 종류") against core's table of block
// kinds (ADR-0055): a row of the document is the descriptor's kinds, the columns 분류,
// 텍스트 and 분기의 규칙 are the descriptor's values word for word, and the other three columns
// (wrapping, right after an insert, unwrapping) say nothing a kind's group and text do not
// already say. The behavior cell by cell is in `table-blocks.test.ts`.
import type {
  Block,
  BlockGroup,
  BlockKind,
  BlockTextRole,
  BranchRule,
  Seq,
} from '@ariadne-nsd/core';
import {
  blockDescriptors,
  blockKinds,
  childSeqs,
  createIdGenerator,
  isEmptyBlock,
  newBlockKinds,
} from '@ariadne-nsd/core';
import { describe, expect, it } from 'vitest';

import { contentOf, proc } from '../engine-test-support';
import { cellOf, ruleTable } from './rules-table';

const kinds = ruleTable('### 블록 종류', ['종류', '분류']);

/** The kinds a row of the document's table speaks of. */
const rowKinds: Readonly<Record<string, ReadonlyArray<BlockKind>>> = {
  처리: ['process'],
  탈출: ['exit'],
  'While · Do-While': ['while', 'doWhile'],
  '무한 반복': ['endless'],
  If: ['if'],
  Case: ['case'],
  '병렬 처리': ['parallel'],
  Try: ['try'],
  호출: ['call'],
};

/** The words of the column 분류 and the group they name. */
const groupWords: Readonly<Record<string, BlockGroup>> = {
  '안에 블록이 없다': 'leaf',
  '안에 블록이 없다(펴 보면 Method의 블록이 보인다)': 'leaf',
  '반복 블록': 'loop',
  '분기 블록': 'branching',
};

/** The words of the column 텍스트 and the role they name; a call block's fields are its own. */
const textWords: Readonly<Record<string, BlockTextRole | null>> = {
  텍스트: 'text',
  조건: 'condition',
  '위 띠의 텍스트(비울 수 있다)': 'band',
  없다: null,
  '인자 · 결과. 이름을 입력하는 호출 블록은 이름도': null,
};

/** The words of the column 분기의 규칙 and the rule they state. */
const branchWords: Readonly<Record<string, BranchRule | null>> = {
  '—': null,
  '분기는 참 · 거짓 둘이다. 분기를 삽입하면 Case로 바꾼다': {
    hasLabels: true,
    isFixed: true,
    minimum: 2,
    hasDefault: false,
  },
  'default가 아닌 분기 하나 이상과 default. default는 항상 맨 오른쪽이고 삭제할 수 없다': {
    hasLabels: true,
    isFixed: false,
    minimum: 1,
    hasDefault: true,
  },
  '분기는 둘 이상이고 라벨이 없다': {
    hasLabels: false,
    isFixed: false,
    minimum: 2,
    hasDefault: false,
  },
  '분기는 라벨이 있는 catch 하나 이상과 finally(없어도 된다). finally는 항상 맨 아래이고 더하고 삭제할 수 있다':
    {
      hasLabels: true,
      isFixed: false,
      minimum: 1,
      hasDefault: true,
    },
};

const rows = Object.entries(rowKinds).flatMap(([row, list]) =>
  list.map((kind) => ({ row, kind, name: `${row} (${kind})` })),
);

const isEmptySeq = (seq: Seq): boolean =>
  seq.blocks.length === 1 && seq.blocks[0] !== undefined && isEmptyBlock(seq.blocks[0]);

describe('the table of block kinds and the block kind descriptor', () => {
  it('T-2204 · QA-12: every kind of the descriptor is in one row of the table', () => {
    expect(kinds.rows.map((cells) => cells[0])).toEqual(Object.keys(rowKinds));
    expect(
      Object.values(rowKinds)
        .flat()
        .sort((a, b) => a.localeCompare(b)),
    ).toEqual([...blockKinds].sort((a, b) => a.localeCompare(b)));
  });

  it.each(rows)(
    'T-2205 · QA-12: the group, text and branch rule of a row are the descriptor: $name',
    ({ row, kind }) => {
      const descriptor = blockDescriptors[kind];
      const group = cellOf(kinds, row, '분류');
      const text = cellOf(kinds, row, '텍스트');
      const branches = cellOf(kinds, row, '분기의 규칙');
      expect(Object.keys(groupWords)).toContain(group);
      expect(Object.keys(textWords)).toContain(text);
      expect(Object.keys(branchWords)).toContain(branches);
      expect(descriptor.group).toBe(groupWords[group]);
      expect(descriptor.text).toBe(textWords[text]);
      expect(descriptor.branches).toEqual(branchWords[branches]);
    },
  );

  // A call block's row and a Try's row are their own: a Try opens its first catch label and
  // unwrapping keeps only the try body (ADR-0058).
  it.each(rows.filter(({ kind }) => kind !== 'call' && kind !== 'try'))(
    'T-2206 · QA-12: wrapping, the insert and unwrapping follow from the group and text: $name',
    ({ row, kind }) => {
      const { group, text } = blockDescriptors[kind];
      const wrapping = cellOf(kinds, row, '감싸면 선택한 블록이 들어가는 곳');
      const inserted = cellOf(kinds, row, '새로 삽입한 직후');
      const unwrapping = cellOf(kinds, row, '풀면');

      // Wrapping: a leaf wraps nothing; a control block takes the blocks into its first line.
      expect(wrapping === '감쌀 수 없다').toBe(group === 'leaf');
      // Right after an insert: a kind with a text opens it, one without is only selected.
      expect(inserted.endsWith('인라인 에디터를 연다')).toBe(text !== null);
      expect(inserted === '선택만 한다').toBe(text === null);
      // Unwrapping: every kind of a group says the same.
      expect(unwrapping).toBe(
        {
          leaf: '—',
          loop: '본문의 블록이 남는다',
          branching: '내용이 있는 분기를 순서대로 이어 붙인다',
        }[group],
      );
    },
  );

  it.each(newBlockKinds.map((kind) => ({ kind })))(
    'T-2207 · QA-12: a new block holds one empty block in each line, the wrapped blocks in the first: $kind',
    ({ kind }) => {
      const create = blockDescriptors[kind].create as (
        ids: ReturnType<typeof createIdGenerator>,
        first?: Seq,
      ) => Block;
      const ids = createIdGenerator(contentOf([proc('p1')]));
      const made = create(ids);
      expect(made.kind).toBe(kind);
      expect(childSeqs(made).every((child) => isEmptySeq(child.seq))).toBe(true);
      expect(childSeqs(made).length > 0).toBe(blockDescriptors[kind].group !== 'leaf');

      const first: Seq = { blocks: [proc('p1')], folds: [] };
      const [head, ...rest] = childSeqs(create(ids, first));
      if (blockDescriptors[kind].group === 'leaf') {
        expect(head).toBeUndefined();
        return;
      }
      expect(head?.seq).toBe(first);
      expect(rest.every((child) => isEmptySeq(child.seq))).toBe(true);
    },
  );
});
