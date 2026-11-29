// The "새로 만든 직후" column of the table of text fields (interaction rules), compared with the
// table of values in the code (`fieldRules`, ADR-0056): where the caret starts in the field that
// opens on what was just made. The words of a cell give the caret: "기본 이름을 모두 선택한 채" is
// `selectAll`, a plain "인라인 에디터를 연다" is `end`, "선택만 한다" and a blank cell open nothing.
import { describe, expect, it } from 'vitest';

import type { TestEngine } from '../engine-test-support';
import { testEngine } from '../engine-test-support';
import { fieldRules } from '../session/fields';
import type { FieldName } from '../session/fields';
import type { Caret } from '../state/editor-state';
import { selectBlock } from '../state/selection';
import { indexDoc } from '../model/doc-index';
import { around, blockOf } from './rules-blocks';
import { perform } from './rules-fixture';
import { ruleTable, withNames } from './rules-table';
import type { CellCase } from './rules-table';

const read = ruleTable('### 텍스트 필드', ['요소', '필드']);
const made = '새로 만든 직후';
const at = read.header.indexOf(made);

/** The row of the document, by its element and field, and the cell of the column. */
const docRows = read.rows.map(([element = '', field = '', ...rest]) => ({
  row: `${element} · ${field}`,
  cell: rest[at - 2] ?? '',
}));

/**
 * The field of the table of values each row of the document is. `null`: the element has no field
 * that opens on something made (an endless loop, the cell of a default or of an opened block).
 */
const fieldOf: Readonly<Record<string, FieldName | null>> = {
  '처리 · 탈출 블록 · 텍스트': 'block',
  'While · For · Do-While · If · Case · 조건': 'block',
  '병렬 처리 · 위 띠의 텍스트': 'block',
  '무한 반복 · 없다': null,
  'If의 분기 라벨 · 라벨': 'branchLabel',
  'Case의 분기 라벨 · 라벨(필수 필드)': 'branchLabel',
  'default 분기의 라벨 · 없다': null,
  '병렬 처리의 분기 · 없다': null,
  '헤더 · 이름(필수 필드. Method는 괄호 안의 받는 것까지)': 'head',
  '호출 블록 · 인자(받는 것이 있는 Method를 호출하면 필수 필드)': 'call.args',
  '호출 블록 · 결과': 'call.result',
  '이름을 입력하는 호출 블록 · 이름(한 번 입력하면 필수 필드)': 'call.name',
  '같은 문서의 Method를 호출하는 호출 블록 · 이름': null,
  '접기 영역(이름 띠 · 접힌 칸) · 이름': 'fold',
  '빈 default 칸 · 입력한 텍스트': 'missingDefault',
  '펴 보인 블록 · 없다': null,
};

/** The caret a cell's words say, or `null` when the cell opens nothing. */
function caretOf(cell: string): Caret | null {
  if (cell === '' || cell.includes('선택만')) {
    return null;
  }
  return cell.includes('모두 선택') ? 'selectAll' : 'end';
}

const mapped = docRows.map(({ row, cell }) => ({
  row,
  column: made,
  doc: cell,
  field: fieldOf[row] ?? null,
  caret: caretOf(cell),
}));
const cases: ReadonlyArray<CellCase & { field: FieldName | null; caret: Caret | null }> = mapped;

/**
 * Cells whose words ("인라인 에디터를 연다") say `end` while the table of values has `selectAll`
 * for the field: a new Case label and the name of a call by a written name. The code starts
 * with the default shown selected there, as before ADR-0056; whether the words or the value
 * change is not decided (the caret of these two is not in the rules' table). Kept as todo.
 */
const undecided = new Set([
  'Case의 분기 라벨 · 라벨(필수 필드)',
  '이름을 입력하는 호출 블록 · 이름(한 번 입력하면 필수 필드)',
]);

/** The cells that name a field and a caret: the ones the table of values can be held to. */
const stated = withNames(cases.filter((c) => c.field !== null && c.caret !== null));
const decided = stated.filter((c) => !undecided.has(c.row));

const onBlock = (engine: TestEngine, id: string): void => {
  engine.select(selectBlock(indexDoc(engine.content()), id));
};

describe('the table of text fields, column "새로 만든 직후", and `fieldRules`', () => {
  it('T-2421: every row of the document is a field of the table of values or has none, and every field of the table is a row', () => {
    expect(Object.keys(fieldOf).sort()).toEqual(docRows.map((r) => r.row).sort());
    const named = new Set(Object.values(fieldOf).filter((name) => name !== null));
    expect([...named].sort()).toEqual(Object.keys(fieldRules).sort());
    // The rows without a field open nothing right after.
    for (const c of cases.filter((row) => row.field === null)) {
      expect(c.caret, c.row).toBeNull();
    }
  });

  it.each(decided)('T-2422: the caret of a field right after it is made: $name', (c) => {
    expect(c.field === null ? null : fieldRules[c.field].created, c.doc).toBe(c.caret);
  });

  it('T-2424: the cells left undecided are cells of the table', () => {
    // A renamed row of the document fails here, so the todos below do not outlive their rows.
    const rowsOfStated = stated.map((c) => c.row);
    for (const row of undecided) {
      expect(rowsOfStated).toContain(row);
    }
  });

  it.todo(
    'T-2425: the caret of a new Case label and of the name of a call by a written name: the words of the cell say end, the table of values says selectAll',
  );

  it('T-2423: the field a command opens on what it made starts its caret where the table says', async () => {
    // A new block, a new header, a new region and a new call's arguments: the cell's words.
    const run = async (command: string): Promise<TestEngine> => {
      const engine = testEngine(around(blockOf.process));
      await perform(engine, () => selectBlock(indexDoc(engine.content()), 'p0'), command);
      return engine;
    };
    const block = await run('block.insert.process');
    expect(block.session.state.editing?.caret).toBe(fieldRules.block.created);
    const head = await run('diagram.newMethod');
    expect(head.session.state.editing?.caret).toBe(fieldRules.head.created);
    const fold = await run('fold.make');
    expect(fold.session.state.editing?.caret).toBe(fieldRules.fold.created);

    const call = testEngine(around(blockOf.process));
    onBlock(call, 'p0');
    call.run('block.insert.call');
    const items = call.picker()?.items ?? [];
    call.picker()?.choose(items.findIndex((item) => item.title === 'takes(n)'));
    await call.settle();
    expect(call.session.state.editing?.field).toMatchObject({ part: 'args' });
    expect(call.session.state.editing?.caret).toBe(fieldRules['call.args'].created);
  });
});
