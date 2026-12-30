// Before → after pictures of the Case block and If → Case (03-block-rules, "Case 블록"),
// taken in the real app and joined as step strips. Output: docs/02-ux-design/assets/*.png
//   pnpm --filter @ariadne-nsd/web exec playwright test -c playwright.doc-shots.config.ts interaction-blocks
import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';

import { drawnText } from '../e2e/support';

import {
  annotate,
  callBlock,
  caseBlock,
  deselect,
  drawingPng,
  drawingShot,
  editorBoxes,
  endless,
  exitBlock,
  ifBlock,
  loop,
  model,
  openModel,
  parallel,
  pointerAt,
  proc,
  report,
  resetBlockIds,
  select,
  selectedBox,
  selectionText,
  settle,
  statusText,
  stepStrip,
} from './support';
import type { Box, Json, Model, Shot } from './support';

test.use({ viewport: { width: 1366, height: 900 } });

/** "아래에 처리 삽입": on a branch label it inserts a branch to the right. */
const insertBelow = 'o';

function motor(): Model {
  resetBlockIds();
  return model([
    {
      id: 'd1',
      body: [
        caseBlock('명령', [
          ['시작', [proc('모터 켜기')]],
          ['정지', [proc('모터 끄기')]],
          ['default', [proc('오류 기록')]],
        ]),
      ],
    },
  ]);
}

test('Case: insert a branch to the right of a label', async ({ page }) => {
  await openModel(page, motor(), '모터.ns.svg');
  await deselect(page);
  await select(page, '정지');
  const before = await drawingPng(page);
  await page.keyboard.press(insertBelow);
  await settle(page);
  const editing = await drawingPng(page, await editorBoxes(page));
  await page.keyboard.type('점검');
  await page.keyboard.press('Enter');
  await deselect(page);
  const after = await drawingPng(page);
  await stepStrip(
    page,
    'interaction-case-insert-branch.png',
    [
      { ...before, caption: '분기 라벨 「정지」를 선택' },
      { ...editing, caption: '오른쪽에 새 분기, 라벨을 바로 입력' },
      { ...after, caption: '새 분기 「점검」' },
    ],
    [
      { keys: [insertBelow], label: '아래에 삽입' },
      { keys: [{ type: '점검' }, 'Enter'], label: '라벨 입력' },
    ],
  );
});

test('Case: insert next to default', async ({ page }) => {
  await openModel(page, motor(), '모터.ns.svg');
  await deselect(page);
  await select(page, 'default');
  const before = await drawingPng(page);
  await page.keyboard.press(insertBelow);
  await settle(page);
  const note = await statusText(page);
  expect(note).toContain('default 분기는 늘 맨 오른쪽이라 그 왼쪽에 삽입했습니다.');
  const editing = await drawingPng(page, await editorBoxes(page));
  await stepStrip(
    page,
    'interaction-case-default-insert.png',
    [
      { ...before, caption: 'default 라벨을 선택' },
      { ...editing, caption: 'default의 왼쪽에 삽입', note },
    ],
    [{ keys: [insertBelow], label: '아래에 삽입' }],
  );
});

test('If: insert turns it into a Case, undo brings it back', async ({ page }) => {
  resetBlockIds();
  await openModel(
    page,
    model([{ id: 'd1', body: [ifBlock('재고 > 0', [proc('출고')], [proc('품절 알림')])] }]),
    '재고.ns.svg',
  );
  await deselect(page);
  await drawnText(page, '참').click();
  const before = await drawingPng(page);
  await page.keyboard.press(insertBelow);
  await settle(page);
  const note = await statusText(page);
  expect(note).toContain('If를 Case로 바꾸고 분기를 삽입했습니다.');
  const editing = await drawingPng(page, await editorBoxes(page));
  await page.keyboard.press('Enter');
  await page.keyboard.press('Control+z');
  await deselect(page);
  const undone = await drawingPng(page);
  await stepStrip(
    page,
    'interaction-if-to-case.png',
    [
      { ...before, caption: '분기 라벨 「참」을 선택' },
      { ...editing, caption: 'Case로 바뀌고 새 분기가 삽입됨', note },
      { ...undone, caption: '실행 취소 한 번으로 If로' },
    ],
    [
      { keys: [insertBelow], label: '아래에 삽입' },
      { keys: ['Ctrl+Z'], label: '실행 취소' },
    ],
  );
});

// ---------------------------------------------------------------------------------------------
// Block shapes

const ink = '#2b3240';

function one(body: Json[], head?: Json): Model {
  resetBlockIds();
  return model([{ id: 'd1', ...(head === undefined ? {} : { head }), body }]);
}

async function paperBox(page: Page): Promise<Box> {
  const box = await page.locator('.ans-document').boundingBox();
  if (box === null) throw new Error('no paper');
  return box;
}

test('the nine kinds of blocks', async ({ page }) => {
  const m = one([
    proc('센서 값을 읽는다'),
    ifBlock('온도 > 30', [proc('팬 켜기')], [proc('팬 끄기')]),
    caseBlock('모드', [
      ['자동', [proc('제어 시작')]],
      ['수동', [proc('입력 대기')]],
      ['default', [proc('오류 기록')]],
    ]),
    loop('while', 'i < n', [proc('i 증가')]),
    loop('doWhile', '입력이 없다', [proc('다시 읽기')]),
    endless([proc('상태 점검')]),
    exitBlock('return 0'),
    parallel('', [[proc('센서')], [proc('모터')]]),
    callBlock({ name: '기록' }, '합', ''),
  ]);
  await openModel(page, m, '블록 종류.ns.svg');
  await deselect(page);
  const picks: [string, string?][] = [
    ['센서 값을 읽는다'],
    ['온도 > 30'],
    ['모드'],
    ['i < n'],
    ['입력이 없다'],
    ['상태 점검', 'ArrowLeft'],
    ['return 0'],
    ['센서', 'ArrowUp ArrowUp'],
    ['기록(합)'],
  ];
  const boxes: Box[] = [];
  for (const [text, key] of picks) {
    await deselect(page);
    await select(page, text);
    for (const each of key?.split(' ') ?? []) await page.keyboard.press(each);
    await settle(page);
    boxes.push(await selectedBox(page));
  }
  await deselect(page);
  const shot = await drawingPng(page);
  const callouts = boxes.map((box, index) => ({
    n: index + 1,
    side: index % 2 === 0 ? ('left' as const) : ('right' as const),
    color: ink,
    boxes: [{ x: box.x - shot.x, y: box.y - shot.y, width: box.width, height: box.height }],
  }));
  await annotate(page, shot, callouts, 64, 'interaction-block-kinds.png');
});

test('endless loop: no text to edit', async ({ page }) => {
  const m = one([
    endless([proc('센서 읽기'), ifBlock('정지 버튼?', [exitBlock('break')], [proc('')])]),
  ]);
  await openModel(page, m, '무한 반복.ns.svg');
  await deselect(page);
  const paper = await paperBox(page);
  // The left band of the loop.
  const click = { x: paper.x + 34, y: paper.y + 100 };
  await page.mouse.click(click.x, click.y);
  await settle(page);
  expect(await selectionText(page)).toContain('무한 반복');
  const before = await drawingPng(page);
  await page.keyboard.press('Enter');
  await settle(page);
  const note = await statusText(page);
  expect(note).toContain('무한 반복에는 텍스트가 없습니다.');
  const after = await drawingPng(page);
  await stepStrip(
    page,
    'interaction-endless-loop.png',
    [
      {
        ...before,
        caption: '띠를 클릭해 선택',
        pointer: pointerAt(before, click.x, click.y),
      },
      { ...after, caption: '텍스트가 없어 편집을 거절', note },
    ],
    [{ keys: ['Enter'], label: '텍스트 편집' }],
  );
});

test('exit: insert and type', async ({ page }) => {
  await openModel(page, one([endless([proc('센서 읽기')])]), '탈출.ns.svg');
  await deselect(page);
  await select(page, '센서 읽기');
  const before = await drawingPng(page);
  await page.keyboard.press('a');
  await page.keyboard.press('x');
  await settle(page);
  const editing = await drawingPng(page, await editorBoxes(page));
  await page.keyboard.type('break');
  await page.keyboard.press('Enter');
  await deselect(page);
  const after = await drawingPng(page);
  await stepStrip(
    page,
    'interaction-exit-insert.png',
    [
      { ...before, caption: '처리 블록 「센서 읽기」를 선택' },
      { ...editing, caption: '아래에 탈출 블록, 빈 인라인 에디터가 열림' },
      { ...after, caption: '탈출 블록 「break」' },
    ],
    [
      { keys: ['a', 'x'], label: '아래에 탈출 삽입' },
      { keys: [{ type: 'break' }, 'Enter'], label: '텍스트 입력' },
    ],
  );
});

const threeBranches = (): Model =>
  one([parallel('', [[proc('센서 읽기')], [proc('모터 구동')], [proc('로그 기록')]])]);

/** The page y of the middle of the top band of the parallel block (above its branches). */
async function topBandY(page: Page): Promise<number> {
  const paper = await paperBox(page);
  const rects = await page.evaluate(() =>
    [...document.querySelectorAll('.ans-document svg g rect')].map((r) => [
      Number(r.getAttribute('y')),
      Number(r.getAttribute('height')),
    ]),
  );
  const [outer, ...rest] = rects;
  if (outer === undefined) throw new Error('no rects');
  const branchesStart = rest.reduce((min, [y = 0]) => Math.min(min, y), Infinity);
  return paper.y + ((outer[0] ?? 0) + branchesStart) / 2;
}

/** The page y of the middle of the bottom band of the parallel block (below its branches). */
async function bottomBandY(page: Page): Promise<number> {
  const paper = await paperBox(page);
  const rects = await page.evaluate(() =>
    [...document.querySelectorAll('.ans-document svg g rect')].map((r) => [
      Number(r.getAttribute('y')),
      Number(r.getAttribute('height')),
    ]),
  );
  // The first rect is the block, the rest are the branches' blocks.
  const [outer, ...rest] = rects;
  if (outer === undefined) throw new Error('no rects');
  const branchesEnd = rest.reduce((max, [y = 0, h = 0]) => Math.max(max, y + h), 0);
  const bottom = (outer[0] ?? 0) + (outer[1] ?? 0);
  return paper.y + (branchesEnd + bottom) / 2;
}

test('parallel: select a branch or the block', async ({ page }) => {
  await openModel(page, threeBranches(), '병렬.ns.svg');
  await deselect(page);
  // A branch: the part of the top band right above it (beside the text in the middle).
  const middleBranch = await drawnText(page, '모터 구동').boundingBox();
  if (middleBranch === null) throw new Error('no parallel block');
  const branchClick = { x: middleBranch.x + 4, y: await topBandY(page) };
  await page.mouse.click(branchClick.x, branchClick.y);
  await settle(page);
  expect(await selectionText(page)).toContain('분기 2');
  const first = await drawingPng(page);
  await deselect(page);
  // The block: the bottom band.
  const paper = await paperBox(page);
  const blockClick = { x: paper.x + paper.width / 2, y: await bottomBandY(page) };
  await page.mouse.click(blockClick.x, blockClick.y);
  await settle(page);
  expect(await selectionText(page)).toContain('병렬 처리 블록');
  const second = await drawingPng(page);
  await stepStrip(
    page,
    'interaction-parallel-select.png',
    [
      {
        ...first,
        caption: '위 띠의 분기 위 구간 클릭: 분기 선택',
        pointer: pointerAt(first, branchClick.x, branchClick.y),
      },
      {
        ...second,
        caption: '아래 띠 · 양 끝 빗금 클릭: 블록 선택',
        pointer: pointerAt(second, blockClick.x, blockClick.y),
      },
    ],
    [null],
  );
});

test('parallel: insert a branch, and the two-branch minimum', async ({ page }) => {
  const two = (): Model => one([parallel('', [[proc('센서 읽기')], [proc('모터 구동')]])]);
  await openModel(page, two(), '병렬.ns.svg');
  await deselect(page);
  await select(page, '센서 읽기');
  await page.keyboard.press('ArrowUp');
  await settle(page);
  expect(await selectionText(page)).toContain('분기 1');
  const before = await drawingPng(page);
  await page.keyboard.press('o');
  await settle(page);
  expect(await selectionText(page)).toContain('분기 2');
  const after = await drawingPng(page);
  await stepStrip(
    page,
    'interaction-parallel-branch.png',
    [
      { ...before, caption: '분기를 선택' },
      { ...after, caption: '오른쪽에 새 분기, 선택된 채로(라벨 에디터 없음)' },
    ],
    [{ keys: ['o'], label: '오른쪽에 삽입' }],
  );

  await openModel(page, two(), '병렬.ns.svg');
  await deselect(page);
  await select(page, '모터 구동');
  await page.keyboard.press('ArrowUp');
  await settle(page);
  const selected = await drawingPng(page);
  await page.keyboard.press('Delete');
  await settle(page);
  const note = await statusText(page);
  expect(note).toContain('분기가 둘뿐이라 삭제할 수 없습니다.');
  const refused = await drawingPng(page);
  await stepStrip(
    page,
    'interaction-parallel-min.png',
    [
      { ...selected, caption: '분기가 둘뿐일 때 분기를 선택' },
      { ...refused, caption: '삭제를 거절, 그대로', note },
    ],
    [{ keys: ['Delete'], label: '삭제' }],
  );
});

// ---------------------------------------------------------------------------------------------
// Event and Method headers

const timer = (): Model => one([proc('tick++')], { kind: 'event', text: '타이머 인터럽트' });
const average = (): Model =>
  one([proc('합 ← 0'), proc('평균 ← 합 / n')], { kind: 'method', text: '평균(a, n)' });
const headless = (): Model => one([proc('tick++')]);

test('the kinds of header', async ({ page }) => {
  const shots: Shot[] = [];
  for (const m of [timer(), average(), headless()]) {
    await openModel(page, m);
    await deselect(page);
    shots.push(await drawingPng(page));
  }
  const [event, method, none] = shots as [Shot, Shot, Shot];
  await stepStrip(
    page,
    'interaction-head-kinds.png',
    [
      { ...event, caption: 'Event: 문서 밖에서 시작된다' },
      { ...method, caption: 'Method: 호출 블록으로 호출한다' },
      { ...none, caption: '헤더 없음: 종류가 없고 호출할 수 없다' },
    ],
    [null, null],
  );
});

test('a new Event header', async ({ page }) => {
  await openModel(page, headless(), '새 헤더.ns.svg');
  await deselect(page);
  await select(page, 'tick++');
  const before = await drawingPng(page);
  await page.keyboard.press('e');
  await settle(page);
  const editing = await drawingPng(page, await editorBoxes(page));
  await page.keyboard.type('버튼 눌림');
  await page.keyboard.press('Enter');
  await deselect(page);
  const after = await drawingPng(page);
  await stepStrip(
    page,
    'interaction-head-new.png',
    [
      { ...before, caption: '헤더 없는 다이어그램의 블록을 선택' },
      { ...editing, caption: '기본 이름 「Event 1」이 선택된 채 인라인 에디터가 열림' },
      { ...after, caption: 'Event 헤더 「버튼 눌림」' },
    ],
    [
      { keys: ['e'], label: 'Event 헤더 달기' },
      { keys: [{ type: '버튼 눌림' }, 'Enter'], label: '이름 입력' },
    ],
  );
});

test('a duplicate header name is not accepted', async ({ page }) => {
  resetBlockIds();
  const m = model([
    { id: 'd1', head: { kind: 'method', text: '정렬(a)' }, body: [proc('정렬한다')] },
    { id: 'd2', head: { kind: 'method', text: '출력(a)' }, body: [proc('출력한다')] },
  ]);
  await openModel(page, m, '이름 중복.ns.svg');
  await deselect(page);
  await select(page, '출력(a)');
  await page.keyboard.press('Enter');
  await page.keyboard.type('정렬(a)');
  await settle(page);
  const typing = await drawingPng(page, await editorBoxes(page));
  await page.keyboard.press('Enter');
  await settle(page);
  const note = await statusText(page);
  expect(note).toContain('같은 이름의 헤더가 이미 있습니다.');
  await expect(page.locator('.ans-inline-editor')).toBeVisible();
  const refused = await drawingPng(page, await editorBoxes(page));
  await stepStrip(
    page,
    'interaction-head-duplicate.png',
    [
      { ...typing, caption: '「출력(a)」를 「정렬(a)」로 고치는 중' },
      { ...refused, caption: '받아들이지 않고 인라인 에디터를 다시 연다', note },
    ],
    [{ keys: ['Enter'], label: '편집 완료' }],
  );
});

test('a file with headers of the same name', async ({ page }) => {
  const doc = (textKind: string): Model => {
    resetBlockIds();
    return model(
      [
        {
          id: 'd1',
          head: { kind: 'method', text: '정렬(a)' },
          body: [proc('배열 전체를 정렬한다')],
        },
        {
          id: 'd2',
          head: { kind: 'method', text: '정렬(a)' },
          body: [proc('사본을 만들어 정렬한다')],
        },
        {
          id: 'd3',
          head: { kind: 'method', text: '정렬(a, lo, hi)' },
          body: [proc('lo에서 hi까지 정렬한다')],
        },
      ],
      { textKind },
    );
  };
  const panels = [];
  for (const [textKind, caption] of [
    ['java', 'Java 문서: 괄호 안까지 같은 둘'],
    ['python', 'Python 문서: 이름이 같은 셋'],
  ] as const) {
    await openModel(page, doc(textKind), '이름 중복.ns.svg');
    await expect(page.locator('.ans-toast')).toContainText('이름이 같은 헤더가 있습니다');
    await deselect(page);
    panels.push({ ...(await drawingPng(page)), caption });
  }
  await stepStrip(page, 'interaction-head-duplicate-file.png', panels, [null]);
});

test('head shapes side by side', async ({ page }) => {
  const doc = (headStyle: string): Model => {
    resetBlockIds();
    return model(
      [
        { id: 'd1', head: { kind: 'event', text: '타이머 인터럽트' }, body: [proc('tick++')] },
        { id: 'd2', head: { kind: 'method', text: '평균(a, n)' }, body: [proc('합 ← 0')] },
      ],
      { headStyle },
    );
  };
  const shots: Shot[] = [];
  for (const style of ['shape', 'title']) {
    await openModel(page, doc(style));
    await deselect(page);
    shots.push(await drawingPng(page));
  }
  const [shape, title] = shots as [Shot, Shot];
  await stepStrip(
    page,
    'interaction-head-shapes.png',
    [
      { ...shape, caption: '모자 · 아치' },
      { ...title, caption: '제목처럼' },
    ],
    [null],
  );
});

test('the parameters of a Method', async ({ page }) => {
  const pair = (head: string, args: string, result: string): Model => {
    resetBlockIds();
    return model([
      { id: 'd1', body: [callBlock('d2', args, result)] },
      {
        id: 'd2',
        head: { kind: 'method', text: head },
        body: [proc(head.startsWith('reset') ? '상태를 초기화한다' : '피벗을 정한다')],
      },
    ]);
  };
  const shots: Shot[] = [];
  for (const m of [
    pair('partition(a, lo, hi)', 'a, lo, hi', 'p'),
    pair('reset()', '', ''),
    pair('reset', '', ''),
  ]) {
    await openModel(page, m);
    await deselect(page);
    shots.push(await drawingPng(page));
  }
  const [first, empty, none] = shots as [Shot, Shot, Shot];
  await stepStrip(
    page,
    'interaction-method-params.png',
    [
      { ...first, caption: '괄호 안이 받는 것' },
      { ...empty, caption: '빈 괄호: 받는 것이 없다' },
      { ...none, caption: '괄호 없음: 받는 것이 없다' },
    ],
    [null, null],
    'column',
  );
});

// ---------------------------------------------------------------------------------------------
// If, Case and For

test('If: edit and restore a label', async ({ page }) => {
  await openModel(
    page,
    one([ifBlock('파일이 있다', [proc('읽기')], [proc('새로 만들기')])]),
    '파일.ns.svg',
  );
  await deselect(page);
  await drawnText(page, '참').click();
  const selected = await drawingPng(page);
  await page.keyboard.press('Enter');
  await settle(page);
  const editing = await drawingPng(page, await editorBoxes(page));
  await page.keyboard.type('있음');
  await page.keyboard.press('Enter');
  await deselect(page);
  const done = await drawingPng(page);
  await stepStrip(
    page,
    'interaction-if-label-edit.png',
    [
      { ...selected, caption: '분기 라벨 「참」을 선택' },
      { ...editing, caption: '라벨이 선택된 채 인라인 에디터가 열림' },
      { ...done, caption: '라벨 「있음」' },
    ],
    [
      { keys: ['Enter'], label: '텍스트 편집' },
      { keys: [{ type: '있음' }, 'Enter'], label: '라벨 입력' },
    ],
  );

  await openModel(
    page,
    one([ifBlock('파일이 있다', [proc('읽기')], [proc('새로 만들기')], { yes: '있음' })]),
    '파일.ns.svg',
  );
  await deselect(page);
  await drawnText(page, '있음').click();
  await page.keyboard.press('Enter');
  await settle(page);
  const before = await drawingPng(page, await editorBoxes(page));
  await page.keyboard.press('Backspace');
  await page.keyboard.press('Enter');
  await deselect(page);
  const restored = await drawingPng(page);
  expect(await drawnText(page, '참').count()).toBe(1);
  await stepStrip(
    page,
    'interaction-if-label-restore.png',
    [
      { ...before, caption: '「있음」을 편집하는 중' },
      { ...restored, caption: '기본값 「참」으로 복원' },
    ],
    [{ keys: ['Backspace', 'Enter'], label: '라벨을 비움' }],
  );
});

const oneArm = (): Model =>
  one([
    caseBlock('명령', [
      ['시작', [proc('모터 켜기')]],
      ['default', [proc('오류 기록')]],
    ]),
  ]);

test('Case: the last branch stays, and Case to If', async ({ page }) => {
  await openModel(page, oneArm(), '명령.ns.svg');
  await deselect(page);
  await select(page, '시작');
  const selected = await drawingPng(page);
  await page.keyboard.press('Delete');
  await settle(page);
  const note = await statusText(page);
  const refused = await drawingPng(page);
  await stepStrip(
    page,
    'interaction-case-min.png',
    [
      { ...selected, caption: 'default가 아닌 분기가 하나뿐일 때 라벨을 선택' },
      { ...refused, caption: '삭제를 거절, 그대로', note },
    ],
    [{ keys: ['Delete'], label: '삭제' }],
  );

  await openModel(page, oneArm(), '명령.ns.svg');
  await deselect(page);
  await select(page, '명령');
  const caseShot = await drawingPng(page);
  await page.keyboard.press('Control+Shift+P');
  await page.keyboard.type('If로 바꾸기');
  await page.waitForTimeout(200);
  await page.keyboard.press('Enter');
  await deselect(page);
  const ifShot = await drawingPng(page);
  await stepStrip(
    page,
    'interaction-case-to-if.png',
    [
      { ...caseShot, caption: 'Case 블록을 선택' },
      { ...ifShot, caption: 'If로: 분기 라벨이 따라오고 default는 거짓 분기' },
    ],
    [{ label: 'Case를 If로 바꾸기' }],
  );
});

test('Case: the empty default and default only', async ({ page }) => {
  const noDefault = (): Model =>
    one([
      caseBlock('명령', [
        ['시작', [proc('모터 켜기')]],
        ['정지', [proc('모터 끄기')]],
      ]),
    ]);
  await openModel(page, noDefault(), '명령.ns.svg');
  await deselect(page);
  // The empty default cell is the last cell of the row under the condition.
  const paper = await paperBox(page);
  const cell = await page.evaluate(() => {
    const rects = [...document.querySelectorAll('.ans-document svg g rect')].map((r) => ({
      x: Number(r.getAttribute('x')),
      y: Number(r.getAttribute('y')),
      width: Number(r.getAttribute('width')),
      height: Number(r.getAttribute('height')),
    }));
    return rects.reduce((last, r) => (r.x > last.x ? r : last));
  });
  await page.mouse.click(paper.x + cell.x + cell.width / 2, paper.y + cell.y + cell.height / 2);
  await settle(page);
  expect(await selectionText(page)).toContain('default');
  const selected = await drawingPng(page);
  await page.keyboard.press('Enter');
  await settle(page);
  const editing = await drawingPng(page, await editorBoxes(page));
  await page.keyboard.type('기본 처리');
  await page.keyboard.press('Enter');
  await deselect(page);
  const made = await drawingPng(page);
  await stepStrip(
    page,
    'interaction-case-empty-default.png',
    [
      { ...selected, caption: '빈 default 칸 「∅」를 선택' },
      { ...editing, caption: '텍스트 편집: default 분기가 생기고 인라인 에디터가 열림' },
      { ...made, caption: 'default 분기 「기본 처리」' },
    ],
    [
      { keys: ['Enter'], label: '텍스트 편집' },
      { keys: [{ type: '기본 처리' }, 'Enter'], label: '텍스트 입력' },
    ],
  );

  await openModel(
    page,
    one([caseBlock('명령', [['default', [proc('오류 기록')]]])]),
    '명령.ns.svg',
  );
  await deselect(page);
  const clip = await drawingShot(page, 'interaction-case-default-only.png');
  report('interaction-case-default-only.png', clip);
});
