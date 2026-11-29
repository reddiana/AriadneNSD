// Before → after pictures of the Case block and If → Case (02-interaction-rules, "Case 블록"),
// taken in the real app and joined as step strips. Output: docs/02-ux-design/assets/*.png
//   pnpm --filter @ariadne-nsd/web exec playwright test -c playwright.doc-shots.config.ts interaction-blocks
import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';

import { drawnText } from '../e2e/support';

import {
  boxOf,
  caseBlock,
  deselect,
  drawingPng,
  ifBlock,
  model,
  openModel,
  proc,
  resetBlockIds,
  select,
  settle,
  stepStrip,
} from './support';
import type { Box, Model } from './support';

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

async function statusText(page: Page): Promise<string> {
  return ((await page.locator('.ans-statusbar .ans-notice').textContent()) ?? '').trim();
}

/** The inline editor, if it sticks out of the paper. */
async function editorBoxes(page: Page): Promise<Box[]> {
  const editor = page.locator('.ans-inline-editor, .ans-editor').first();
  return (await editor.count()) > 0 ? [await boxOf(page, '.ans-inline-editor, .ans-editor')] : [];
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
