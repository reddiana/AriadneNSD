// Before → after pictures of folding and peeking (06-folding), taken in
// the real app and joined as step strips. Output: docs/02-ux-design/assets/interaction-fold-*.png
//   pnpm --filter @ariadne-nsd/web exec playwright test -c playwright.doc-shots.config.ts interaction-fold
import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';

import {
  annotate,
  callBlock,
  deselect,
  drawingPng,
  editorBoxes,
  ifBlock,
  loop,
  model,
  openModel,
  proc,
  resetBlockIds,
  select,
  selectedBox,
  selectionText,
  settle,
  statusText,
  stepStrip,
} from './support';
import type { Json, Model } from './support';

test.use({ viewport: { width: 1366, height: 1000 } });

const ink = '#2b3240';

/** A fold region over the blocks `first` … `last` of a diagram. */
function region(first: Json, last: Json, name: string, at = 'f1'): Json {
  return { id: at, first: first.id, last: last.id, name };
}

function idOf(block: Json): string {
  return block.id as string;
}

function branchId(block: Json, which: 'yes' | 'no'): string {
  return (block[which] as Json).id as string;
}

/** One diagram with `folds` and the ids that start folded. */
function scene(body: Json[], folds: Json[] = [], folded: string[] = [], head?: Json): Model {
  return model(
    [{ id: 'd1', ...(head === undefined ? {} : { head }), body, folds }],
    {},
    { folded },
  );
}

async function open(page: Page, m: Model): Promise<void> {
  await openModel(page, m);
  await deselect(page);
}

/** Types into the open inline editor and closes it. */
async function typeName(page: Page, text: string): Promise<void> {
  await expect(page.locator('.ans-inline-editor')).toBeFocused();
  await page.keyboard.type(text);
  await page.keyboard.press('Enter');
  await settle(page);
}

// ---------------------------------------------------------------------------------------------
// 한눈에

test('kinds of what folds', async ({ page }) => {
  resetBlockIds();
  const scan = proc('센서 읽기');
  const fix = proc('보정');
  const loopBlock = loop('while', '재고가 남음', [proc('집는다'), proc('옮긴다'), proc('센다')]);
  const iffy = ifBlock(
    '온도 > 30',
    [proc('팬 켜기'), proc('경고 표시')],
    [proc('팬 끄기'), proc('상태 기록')],
  );
  const save = proc('결과 저장');
  const send = proc('전송');
  const m = scene(
    [scan, fix, loopBlock, iffy, save, send],
    [region(scan, fix, '준비', 'f1'), region(save, send, '마무리', 'f2')],
    ['f1', idOf(loopBlock), branchId(iffy, 'yes')],
  );
  await open(page, m);
  const boxes = [] as Awaited<ReturnType<typeof selectedBox>>[];
  // 1 the folded cell of the fold region, 2 the folded body of a loop, 3 a folded branch, 4 the name band.
  await select(page, '준비');
  await settle(page); // the outline follows the click a moment later
  boxes.push(await selectedBox(page));
  await deselect(page);
  await page.locator('.ans-document text').filter({ hasText: '블록 3개' }).first().click();
  await settle(page);
  boxes.push(await selectedBox(page));
  await deselect(page);
  await page.locator('.ans-document text').filter({ hasText: '블록 2개' }).first().click();
  await settle(page);
  boxes.push(await selectedBox(page));
  await deselect(page);
  await page.locator('.ans-document text').filter({ hasText: '마무리' }).first().click();
  await settle(page);
  boxes.push(await selectedBox(page));
  await deselect(page);
  const shot = await drawingPng(page);
  const sides = ['left', 'right', 'left', 'right'] as const;
  const callouts = boxes.map((box, index) => ({
    n: index + 1,
    side: sides[index] ?? 'left',
    color: ink,
    boxes: [{ x: box.x - shot.x, y: box.y - shot.y, width: box.width, height: box.height }],
  }));
  await annotate(page, shot, callouts, 64, 'interaction-fold-kinds.png');
});

// ---------------------------------------------------------------------------------------------
// 제어 블록의 안쪽

test('fold and unfold a loop', async ({ page }) => {
  resetBlockIds();
  const m = (): Model =>
    scene([
      proc('준비'),
      loop('while', '재고가 남음', [proc('집는다'), proc('옮긴다'), proc('센다')]),
    ]);
  await open(page, m());
  await select(page, '재고가 남음');
  const before = await drawingPng(page);
  await page.keyboard.press('f');
  await settle(page);
  const folded = await drawingPng(page);
  const foldedNote = await statusText(page);
  expect(foldedNote).toContain('접었습니다');
  await page.keyboard.press('f');
  await settle(page);
  const opened = await drawingPng(page);
  const openedNote = await statusText(page);
  expect(openedNote).toContain('폈습니다');
  await stepStrip(
    page,
    'interaction-fold-loop.png',
    [
      { ...before, caption: 'While 블록을 선택' },
      {
        ...folded,
        caption: '안쪽이 "⋯ 블록 3개" 한 줄로 접힘. While이 그대로 선택됨',
        note: foldedNote,
      },
      { ...opened, caption: '다시 누르면 접기 전의 모습으로 펴짐', note: openedNote },
    ],
    [
      { keys: ['f'], label: '접기 · 펴기' },
      { keys: ['f'], label: '접기 · 펴기' },
    ],
  );
});

test('fold an If: all branches, or one from its label', async ({ page }) => {
  resetBlockIds();
  const m = (): Model =>
    scene([
      ifBlock(
        '온도 > 30',
        [proc('팬 켜기'), proc('경고 표시')],
        [proc('팬 끄기'), proc('상태 기록')],
      ),
    ]);
  await open(page, m());
  await select(page, '온도 > 30');
  const before = await drawingPng(page);
  await page.keyboard.press('f');
  await settle(page);
  const all = await drawingPng(page);
  const allNote = await statusText(page);
  await stepStrip(
    page,
    'interaction-fold-if.png',
    [
      { ...before, caption: 'If 블록을 선택' },
      { ...all, caption: '접을 수 있는 분기가 모두 접힘. 분기마다 줄이 따로', note: allNote },
    ],
    [{ keys: ['f'], label: '접기 · 펴기' }],
  );

  await open(page, m());
  await select(page, '팬 켜기');
  await page.keyboard.press('k');
  await settle(page);
  const label = await drawingPng(page);
  await page.keyboard.press('f');
  await settle(page);
  const one = await drawingPng(page);
  const oneNote = await statusText(page);
  await stepStrip(
    page,
    'interaction-fold-branch-label.png',
    [
      { ...label, caption: '"참" 분기 라벨을 선택' },
      { ...one, caption: '그 분기만 접힘. 거짓 분기는 그대로', note: oneNote },
    ],
    [{ keys: ['f'], label: '접기 · 펴기' }],
  );
});

test('fold from a block inside: the nearest container folds', async ({ page }) => {
  resetBlockIds();
  await open(
    page,
    scene([
      proc('준비'),
      loop('while', '재고가 남음', [proc('집는다'), proc('옮긴다'), proc('센다')]),
    ]),
  );
  await select(page, '옮긴다');
  const before = await drawingPng(page);
  await page.keyboard.press('f');
  await settle(page);
  const after = await drawingPng(page);
  const note = await statusText(page);
  expect(note).toContain('While 블록의 안쪽을 접었습니다');
  await stepStrip(
    page,
    'interaction-fold-inner.png',
    [
      { ...before, caption: 'While 안의 블록 하나를 선택' },
      { ...after, caption: '가장 가까운 상위, While의 안쪽이 접히고 접힌 줄이 선택됨', note },
    ],
    [{ keys: ['f'], label: '접기 · 펴기' }],
  );
});

// ---------------------------------------------------------------------------------------------
// 접기 영역

test('make a fold region and name it', async ({ page }) => {
  resetBlockIds();
  await open(page, scene([proc('센서 읽기'), proc('값 보정'), proc('기록'), proc('전송')]));
  await select(page, '센서 읽기');
  await page.keyboard.press('Shift+ArrowDown');
  await settle(page);
  const picked = await drawingPng(page);
  await page.keyboard.press('z');
  await page.keyboard.press('f');
  await settle(page);
  const naming = await drawingPng(page, await editorBoxes(page));
  const note = await statusText(page);
  await page.keyboard.type('점검');
  await page.keyboard.press('Enter');
  await settle(page);
  const done = await drawingPng(page);
  expect(await selectionText(page)).toContain('점검');
  await stepStrip(
    page,
    'interaction-fold-make.png',
    [
      { ...picked, caption: '블록 둘을 선택' },
      { ...naming, caption: '바로 접히고 기본 이름이 선택된 채 이름을 입력', note },
      { ...done, caption: '이름이 접힌 칸에 보임. 접힌 칸이 선택됨' },
    ],
    [
      { keys: ['z', 'f'], label: '접기 영역 만들기' },
      { keys: [{ type: '점검' }, 'Enter'], label: '이름 입력' },
    ],
  );
});

test('unfold a fold region, hide the name bands', async ({ page }) => {
  resetBlockIds();
  const a = proc('센서 읽기');
  const b = proc('값 보정');
  await open(page, scene([a, b, proc('기록')], [region(a, b, '점검')], ['f1']));
  await select(page, '점검');
  const folded = await drawingPng(page);
  await page.keyboard.press('f');
  await settle(page);
  const opened = await drawingPng(page);
  const openedNote = await statusText(page);
  await page.keyboard.press('Control+Shift+p');
  await page.keyboard.type('접기 영역 보기');
  await settle(page);
  await page.keyboard.press('Enter');
  await settle(page);
  const hidden = await drawingPng(page);
  await stepStrip(
    page,
    'interaction-fold-unfold.png',
    [
      { ...folded, caption: '접힌 칸을 선택' },
      { ...opened, caption: '이름 띠와 굵은 테두리로 펴짐. 영역은 남음', note: openedNote },
      { ...hidden, caption: '이름 띠를 끄면 테두리도 사라져 영역이 없는 것과 같음' },
    ],
    [
      { keys: ['f'], label: '접기 · 펴기' },
      { keys: ['Ctrl+Shift+P', { type: '접기 영역 보기' }, 'Enter'], label: '접기 영역 보기 끄기' },
    ],
  );
});

test('with the name bands off, unfolding selects the blocks', async ({ page }) => {
  resetBlockIds();
  const a = proc('센서 읽기');
  const b = proc('값 보정');
  const m = scene([a, b, proc('기록')], [region(a, b, '점검')], ['f1']);
  m.view.bands = false;
  await open(page, m);
  await select(page, '점검');
  const folded = await drawingPng(page);
  await page.keyboard.press('f');
  await settle(page);
  const opened = await drawingPng(page);
  await stepStrip(
    page,
    'interaction-fold-unfold-nobands.png',
    [
      { ...folded, caption: '이름 띠를 끈 문서의 접힌 칸을 선택' },
      { ...opened, caption: '펴면 영역의 블록들이 선택됨' },
    ],
    [{ keys: ['f'], label: '접기 · 펴기' }],
  );
});

test('remove a fold region', async ({ page }) => {
  resetBlockIds();
  const a = proc('센서 읽기');
  const b = proc('값 보정');
  await open(page, scene([a, b, proc('기록')], [region(a, b, '점검')]));
  await select(page, '값 보정');
  const before = await drawingPng(page);
  await page.keyboard.press('z');
  await page.keyboard.press('d');
  await settle(page);
  const after = await drawingPng(page);
  const note = await statusText(page);
  await stepStrip(
    page,
    'interaction-fold-remove.png',
    [
      { ...before, caption: '접기 영역 안의 블록을 선택' },
      { ...after, caption: '영역과 이름만 사라지고 블록과 선택은 그대로', note },
    ],
    [{ keys: ['z', 'd'], label: '접기 영역 풀기' }],
  );
});

test('nested fold regions, and the same range twice', async ({ page }) => {
  resetBlockIds();
  const a = proc('센서 읽기');
  const b = proc('값 보정');
  const c = proc('기록');
  const d = proc('전송');
  await open(page, scene([a, b, c, d], [region(a, b, '측정')]));
  await select(page, '센서 읽기');
  await page.keyboard.press('Shift+ArrowDown');
  await page.keyboard.press('Shift+ArrowDown');
  await settle(page);
  const picked = await drawingPng(page);
  await page.keyboard.press('z');
  await page.keyboard.press('f');
  await typeName(page, '수집');
  const made = await drawingPng(page);
  await page.keyboard.press('f');
  await settle(page);
  const opened = await drawingPng(page);
  await stepStrip(
    page,
    'interaction-fold-nested.png',
    [
      { ...picked, caption: '접기 영역 "측정"과 그 곁의 블록까지 선택' },
      { ...made, caption: '바깥 영역을 만들고 이름 "수집"을 입력' },
      { ...opened, caption: '펴면 바깥 영역 안에 "측정"이 겹쳐 보임' },
    ],
    [
      { keys: ['z', 'f'], label: '접기 영역 만들기' },
      { keys: ['f'], label: '접기 · 펴기' },
    ],
  );

  // The same range again: nothing is made, the editor tells.
  await open(page, scene([a, b, c, d], [region(a, b, '측정')]));
  await select(page, '센서 읽기');
  await page.keyboard.press('Shift+ArrowDown');
  await settle(page);
  const same = await drawingPng(page);
  await page.keyboard.press('z');
  await page.keyboard.press('f');
  await settle(page);
  const refused = await drawingPng(page);
  const note = await statusText(page);
  await stepStrip(
    page,
    'interaction-fold-same-range.png',
    [
      { ...same, caption: '영역과 같은 범위를 선택' },
      { ...refused, caption: '아무 일도 하지 않고 알림', note },
    ],
    [{ keys: ['z', 'f'], label: '접기 영역 만들기' }],
  );
});

test('a folded cell moves as one block', async ({ page }) => {
  resetBlockIds();
  const a = proc('센서 읽기');
  const b = proc('값 보정');
  await open(page, scene([a, b, proc('기록'), proc('전송')], [region(a, b, '점검')], ['f1']));
  await select(page, '점검');
  const before = await drawingPng(page);
  await page.keyboard.press('Alt+ArrowDown');
  await settle(page);
  const after = await drawingPng(page);
  await stepStrip(
    page,
    'interaction-fold-move.png',
    [
      { ...before, caption: '접힌 칸을 선택' },
      { ...after, caption: '안의 블록 둘이 함께 한 칸 아래로. 영역은 그대로' },
    ],
    [{ keys: ['Alt+↓'], label: '아래로 이동' }],
  );
});

// ---------------------------------------------------------------------------------------------
// 호출 블록 펴 보기

/** `주문 접수` → call of the Method 결제 → `완료 처리`, and the Method itself. */
function peekModel(): { m: Model; call: string } {
  resetBlockIds();
  const call = callBlock('d2', 'order');
  const d2Body = [proc('카드를 검증한다'), proc('승인을 요청한다'), proc('영수증을 만든다')];
  const m = model([
    { id: 'd1', body: [proc('주문 접수'), call, proc('완료 처리')], folds: [] },
    { id: 'd2', head: { kind: 'method', text: '결제(order)' }, body: d2Body, folds: [] },
  ]);
  return { m, call: idOf(call) };
}

test('peek a call block', async ({ page }) => {
  await open(page, peekModel().m);
  await select(page, '결제(order)');
  const before = await drawingPng(page);
  await page.keyboard.press('f');
  await settle(page);
  const peeked = await drawingPng(page);
  const note = await statusText(page);
  expect(note).toContain('펴 보였습니다');
  await stepStrip(
    page,
    'interaction-fold-peek.png',
    [
      { ...before, caption: '호출 블록을 선택' },
      { ...peeked, caption: '보라 테두리와 띠 안에 Method의 블록이 보임. Method는 그대로', note },
    ],
    [{ keys: ['f'], label: '접기 · 펴기' }],
  );
});

test('a peeked block cannot be edited', async ({ page }) => {
  const { m, call } = peekModel();
  await open(page, { ...m, view: { ...m.view, opened: [[call]] } });
  // The peeked copy is the first "승인을 요청한다"; the Method's own is further down.
  await page.locator('.ans-document text').filter({ hasText: '승인을 요청한다' }).first().click();
  await settle(page);
  const picked = await drawingPng(page);
  const where = await selectionText(page);
  await page.keyboard.press('x');
  await settle(page);
  const after = await drawingPng(page);
  const note = await statusText(page);
  expect(note).toContain('편집할 수 없습니다');
  await stepStrip(
    page,
    'interaction-fold-peek-readonly.png',
    [
      { ...picked, caption: `펴 보인 블록을 선택. 상태 표시줄: ${where}` },
      { ...after, caption: '삭제되지 않고 편집할 수 없다고 알림', note },
    ],
    [{ keys: ['x'], label: '삭제' }],
  );
});

test('the third peek of a Method is told', async ({ page }) => {
  resetBlockIds();
  const top = callBlock('d2', 'n');
  const self = callBlock('d2', 'n-1');
  const m = model(
    [
      { id: 'd1', body: [proc('시작'), top], folds: [] },
      {
        id: 'd2',
        head: { kind: 'method', text: '재귀(n)' },
        body: [proc('n을 줄인다'), self],
        folds: [],
      },
    ],
    {},
    { opened: [[idOf(top)], [idOf(top), idOf(self)]] },
  );
  await open(page, m);
  const deepest = page.locator('.ans-document text').filter({ hasText: /재귀.*1/ });
  // The lowest one in the left column is the innermost call block.
  const boxes = await deepest.evaluateAll((nodes) =>
    nodes.map((node) => {
      const r = node.getBoundingClientRect();
      return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
    }),
  );
  const left = boxes.filter((b) => b.x < 400).sort((a, b) => b.y - a.y)[0];
  if (left === undefined) throw new Error('no innermost call');
  await page.mouse.click(left.x, left.y);
  await settle(page);
  const before = await drawingPng(page);
  await page.keyboard.press('f');
  await settle(page);
  const after = await drawingPng(page);
  const note = await statusText(page);
  expect(note).toContain('3번째');
  await stepStrip(
    page,
    'interaction-fold-peek-recursion.png',
    [
      { ...before, caption: '같은 Method를 두 번 펴 본 곳의 안쪽 호출 블록을 선택' },
      { ...after, caption: '세 번째부터는 펼 때마다 알림. 펴는 것은 막지 않음', note },
    ],
    [{ keys: ['f'], label: '접기 · 펴기' }],
  );
});

test('a fold region made inside a peeked call stays at that place', async ({ page }) => {
  const { m, call } = peekModel();
  await open(page, { ...m, view: { ...m.view, opened: [[call]] } });
  await page.locator('.ans-document text').filter({ hasText: '카드를 검증한다' }).first().click();
  await page.keyboard.press('Shift+ArrowDown');
  await settle(page);
  const picked = await drawingPng(page);
  await page.keyboard.press('z');
  await page.keyboard.press('f');
  await typeName(page, '검증');
  const done = await drawingPng(page);
  await stepStrip(
    page,
    'interaction-fold-peek-region.png',
    [
      { ...picked, caption: '펴 보인 블록 둘을 선택' },
      { ...done, caption: '이 위치에만 접기 영역이 생김. 오른쪽 Method에는 생기지 않음' },
    ],
    [{ keys: ['z', 'f'], label: '만들기' }],
  );
});
