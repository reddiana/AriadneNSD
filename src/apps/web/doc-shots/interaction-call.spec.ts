// Before → after pictures of the call block (02-interaction-rules, "호출 블록"), taken in the real
// app and joined as step strips. Output: docs/02-ux-design/assets/interaction-call-*.png
//   pnpm --filter @ariadne-nsd/web exec playwright test -c playwright.doc-shots.config.ts interaction-call
import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';

import { drawnText } from '../e2e/support';

import {
  boxOf,
  callBlock,
  deselect,
  drawingPng,
  editorBoxes,
  model,
  openModel,
  proc,
  resetBlockIds,
  select,
  settle,
  stepStrip,
  union,
} from './support';
import type { Box, Model, Shot } from './support';

test.use({ viewport: { width: 1366, height: 900 } });

const callText = 'p ← partition(a, 0, n − 1)';
const headText = 'partition(a, lo, hi)';

/** A Method `partition` and a diagram that calls it. */
function pair(head = headText, args = 'a, 0, n − 1', result = 'p', symbol = '←'): Model {
  resetBlockIds();
  return model(
    [
      { id: 'd1', body: [proc('정렬 준비'), callBlock('d2', args, result)] },
      { id: 'd2', head: { kind: 'method', text: head }, body: [proc('피벗을 정한다')] },
    ],
    {},
    { resultSymbol: symbol },
  );
}

/** A diagram with one process block and the Method `partition`. */
function base(): Model {
  resetBlockIds();
  return model([
    { id: 'd1', body: [proc('정렬 준비')] },
    {
      id: 'd2',
      head: { kind: 'method', text: headText },
      body: [proc('피벗을 정한다')],
    },
    { id: 'd3', head: { kind: 'method', text: 'merge(a, mid)' }, body: [proc('둘을 합친다')] },
  ]);
}

/** The left diagram (the calls) and the right one (the Method), CSS px from the paper's left edge. */
let calls: readonly [number, number] = [12, 252];
let method: readonly [number, number] = [304, 488];

/** Reads where the Method starts on the paper and sets the two slices (call after `openModel`). */
async function edges(page: Page, head = headText): Promise<void> {
  const paper = await boxOf(page, '.ans-document');
  const at = await drawnText(page, head).first().boundingBox();
  if (at === null) throw new Error('no head');
  const cut = at.x - paper.x;
  calls = [12, cut - 60];
  method = [cut - 12, paper.width - 12];
}

/**
 * A picture of a slice of the paper and of what floats out of it (an inline editor, a list), so
 * that panels of the calling diagram alone fit a strip.
 */
async function slice(
  page: Page,
  [from, to]: readonly [number, number],
  extra: ReadonlyArray<Box> = [],
  height?: number,
): Promise<Shot> {
  await settle(page);
  const paper = await boxOf(page, '.ans-document');
  const at = {
    x: paper.x + from,
    y: paper.y + 12,
    width: to - from,
    height: height ?? paper.height - 24,
  };
  const out = union(at, ...extra);
  const left = out.x < at.x ? Math.floor(out.x - 4) : at.x;
  const top = out.y < at.y ? Math.floor(out.y - 4) : at.y;
  const right =
    out.x + out.width > at.x + at.width ? Math.ceil(out.x + out.width + 4) : at.x + at.width;
  const bottom =
    out.y + out.height > at.y + at.height ? Math.ceil(out.y + out.height + 4) : at.y + at.height;
  const clip = { x: left, y: top, width: right - left, height: bottom - top };
  const png = await page.screenshot({ clip });
  return { png, width: clip.width, height: clip.height, x: clip.x, y: clip.y };
}

async function boxes(locator: Locator): Promise<Box[]> {
  const box = await locator.boundingBox();
  return box === null ? [] : [box];
}

test('fields of a call block: arguments first, Tab to the result', async ({ page }) => {
  await openModel(page, pair());
  await edges(page);
  await deselect(page);
  await select(page, callText);
  const selected = await slice(page, calls, [], 96);
  await page.keyboard.press('Enter');
  await settle(page);
  const args = await slice(page, calls, await editorBoxes(page), 96);
  await page.keyboard.press('Tab');
  await settle(page);
  const result = await slice(page, calls, await editorBoxes(page), 96);
  await stepStrip(
    page,
    'interaction-call-fields.png',
    [
      { ...selected, caption: '호출 블록을 선택' },
      { ...args, caption: '편집은 인자 칸에서 시작' },
      { ...result, caption: '칸 이동: 결과 칸. 이름은 칸이 아니다' },
    ],
    [
      { keys: ['Enter'], label: '텍스트 편집' },
      { keys: ['Tab'], label: '칸 이동' },
    ],
  );
});

test('insert a call: the list of Methods, then the arguments from the head', async ({ page }) => {
  await openModel(page, base());
  await edges(page);
  await deselect(page);
  await select(page, '정렬 준비');
  await page.keyboard.press('a');
  await page.keyboard.press('c');
  const menu = page.getByRole('menu', { name: '호출할 Method' });
  await expect(menu).toBeVisible();
  const list = await drawingPng(page, await boxes(menu));
  await page.keyboard.press('Enter');
  await settle(page);
  const editing = await slice(page, calls, await editorBoxes(page), 96);
  await page.keyboard.press('Enter');
  await deselect(page);
  const done = await slice(page, calls, [], 96);
  await stepStrip(
    page,
    'interaction-call-insert.png',
    [
      { ...list, caption: '「정렬 준비」를 선택하고 호출 삽입: Method 목록' },
      { ...editing, caption: '인자 칸에 헤더의 괄호 안이 미리 든다' },
      { ...done, caption: '완성' },
    ],
    [
      { keys: ['Enter'], label: 'partition 선택' },
      { keys: ['Enter'], label: '인자 확정' },
    ],
  );
});

test('rename the head: the calls follow', async ({ page }) => {
  await openModel(page, pair());
  await edges(page);
  await deselect(page);
  await select(page, headText);
  await page.keyboard.press('Enter');
  await settle(page);
  const editing = await slice(page, method, await editorBoxes(page));
  await page.keyboard.type('분할(a, lo, hi)');
  await page.keyboard.press('Enter');
  await deselect(page);
  const after = await slice(page, calls, [], 96);
  await stepStrip(
    page,
    'interaction-call-rename.png',
    [
      { ...editing, caption: 'Method 헤더의 이름을 편집' },
      { ...after, caption: '호출 블록의 이름이 따라 바뀜' },
    ],
    [{ keys: [{ type: '분할(a, lo, hi)' }, 'Enter'], label: '이름 입력' }],
  );
});

test('remove the parentheses of the head', async ({ page }) => {
  await openModel(page, pair());
  await edges(page);
  await deselect(page);
  const before = await slice(page, calls, [], 96);
  await select(page, headText);
  await page.keyboard.press('Enter');
  await page.keyboard.type('partition');
  await page.keyboard.press('Enter');
  await deselect(page);
  const after = await slice(page, calls, [], 96);
  await page.locator('.ans-canvas[tabindex]').focus();
  await page.keyboard.press('Control+z');
  await deselect(page);
  expect(await drawnText(page, headText).count()).toBe(1);
  const undone = await slice(page, calls, [], 96);
  await stepStrip(
    page,
    'interaction-call-no-params.png',
    [
      { ...before, caption: '헤더 partition(a, lo, hi)' },
      { ...after, caption: '헤더 partition: 이름과 결과만 남음' },
      { ...undone, caption: '실행 취소로 인자가 돌아옴' },
    ],
    [
      { keys: ['Enter', { type: 'partition' }, 'Enter'], label: '헤더의 괄호를 지움' },
      { keys: ['Ctrl+Z'], label: '실행 취소' },
    ],
  );
});

test('call by a written name', async ({ page }) => {
  await openModel(page, base());
  await edges(page);
  await deselect(page);
  await select(page, '정렬 준비');
  await page.keyboard.press('a');
  await page.keyboard.press('c');
  const menu = page.getByRole('menu', { name: '호출할 Method' });
  await expect(menu).toBeVisible();
  for (let i = 0; i < 3; i++) await page.keyboard.press('j');
  await settle(page);
  const list = await drawingPng(page, await boxes(menu));
  await page.keyboard.press('Enter');
  await settle(page);
  const typing = await slice(page, calls, await editorBoxes(page), 96);
  await page.keyboard.type('crc16');
  await page.keyboard.press('Enter');
  await page.keyboard.press('Enter');
  await page.keyboard.type('buf, n');
  await page.keyboard.press('Tab');
  await page.keyboard.type('r');
  await page.keyboard.press('Enter');
  await deselect(page);
  const done = await slice(page, calls, [], 96);
  await stepStrip(
    page,
    'interaction-call-named.png',
    [
      { ...list, caption: '목록에서 「이름을 입력해 호출하기」' },
      { ...typing, caption: '이름의 인라인 에디터가 바로 열림' },
      { ...done, caption: '인자 · 결과도 입력한 호출 블록' },
    ],
    [
      { keys: ['j', 'j', 'j', 'Enter'], label: '이름을 입력해 호출하기' },
      { keys: [{ type: 'crc16' }, 'Enter'], label: '이름 입력' },
    ],
  );
});

test('a call left without a name', async ({ page }) => {
  await openModel(page, base());
  await edges(page);
  await deselect(page);
  await select(page, '정렬 준비');
  await page.keyboard.press('a');
  await page.keyboard.press('c');
  for (let i = 0; i < 3; i++) await page.keyboard.press('j');
  await page.keyboard.press('Enter');
  await settle(page);
  const typing = await slice(page, calls, await editorBoxes(page), 96);
  await page.keyboard.press('Enter');
  await deselect(page);
  const empty = await slice(page, calls, [], 96);
  await stepStrip(
    page,
    'interaction-call-unnamed.png',
    [
      { ...typing, caption: '이름의 인라인 에디터' },
      { ...empty, caption: '아무것도 입력하지 않으면 「(이름 없음)」' },
    ],
    [{ keys: ['Enter'], label: '입력 없이 확정' }],
  );
});

test('make the Method of a call by name', async ({ page }) => {
  resetBlockIds();
  await openModel(
    page,
    model([{ id: 'd1', body: [proc('정렬 준비'), callBlock({ name: 'crc16' }, 'buf, n', 'r')] }]),
  );
  await deselect(page);
  await select(page, 'r ← crc16(buf, n)');
  const before = await drawingPng(page);
  await page.keyboard.press('g');
  await page.keyboard.press('d');
  await settle(page);
  const after = await drawingPng(page);
  expect(await drawnText(page, 'crc16(buf, n)').count()).toBe(1);
  await stepStrip(
    page,
    'interaction-call-make-method.png',
    [
      { ...before, caption: '이름을 입력한 호출 블록을 선택' },
      { ...after, caption: '그 이름의 Method가 생기고 선택은 헤더로' },
    ],
    [{ keys: ['g', 'd'], label: 'Method 만들기' }],
  );
});

test('the Method is removed: the call keeps its text', async ({ page }) => {
  await openModel(page, pair());
  await edges(page);
  await deselect(page);
  await select(page, headText);
  const selected = await slice(page, method);
  await page.keyboard.press('Delete');
  await settle(page);
  await deselect(page);
  expect(await drawnText(page, callText).count()).toBe(1);
  const after = await drawingPng(page);
  await stepStrip(
    page,
    'interaction-call-method-removed.png',
    [
      { ...selected, caption: 'Method 헤더를 선택' },
      { ...after, caption: '호출 블록은 보이던 이름 그대로 남는다' },
    ],
    [{ keys: ['Delete'], label: '헤더 제거' }],
  );
});

test('result symbol', async ({ page }) => {
  const shots: Shot[] = [];
  for (const symbol of ['←', '=']) {
    await openModel(page, pair(headText, 'a, 0, n − 1', 'p', symbol));
    await edges(page);
    await deselect(page);
    shots.push(await slice(page, calls, [], 96));
  }
  const [arrow, equal] = shots as [Shot, Shot];
  await stepStrip(
    page,
    'interaction-call-result-symbol.png',
    [
      { ...arrow, caption: '결과 기호 ←' },
      { ...equal, caption: '결과 기호 =' },
    ],
    [null],
  );
});

test('an empty argument comes back from the head', async ({ page }) => {
  await openModel(page, pair());
  await edges(page);
  await deselect(page);
  await select(page, callText);
  await page.keyboard.press('Enter');
  await settle(page);
  const before = await slice(page, calls, await editorBoxes(page), 96);
  await page.keyboard.press('Backspace');
  await settle(page);
  const emptied = await slice(page, calls, await editorBoxes(page), 96);
  await page.keyboard.press('Enter');
  await deselect(page);
  const after = await slice(page, calls, [], 96);
  await stepStrip(
    page,
    'interaction-call-arg-required.png',
    [
      { ...before, caption: '인자 칸' },
      { ...emptied, caption: '인자 칸을 비움' },
      { ...after, caption: '헤더의 괄호 안 텍스트가 다시 든다' },
    ],
    [
      { keys: ['Backspace'], label: '비움' },
      { keys: ['Enter'], label: '확정' },
    ],
  );
});
