// Before → after pictures of the editing commands (05-editing-commands), taken in
// the real app and joined as step strips. Output: docs/02-ux-design/assets/interaction-edit-*.png
//   pnpm --filter @ariadne-nsd/web exec playwright test -c playwright.doc-shots.config.ts interaction-edit
import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';

import { command, drawnText } from '../e2e/support';

import {
  boxOf,
  callBlock,
  caseBlock,
  deselect,
  drawingPng,
  editorBoxes,
  ifBlock,
  loop,
  model,
  openModel,
  pointerAt,
  proc,
  resetBlockIds,
  select,
  selectionText,
  settle,
  statusText,
  stepStrip,
} from './support';
import type { Box, Json, Model, Shot } from './support';

test.use({ viewport: { width: 1366, height: 1000 } });

test.beforeEach(async ({ context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
});

function one(body: Json[], head?: Json): Model {
  resetBlockIds();
  return model([{ id: 'd1', ...(head === undefined ? {} : { head }), body }]);
}

/** The middle of a drawn text, in page coordinates. */
async function click(page: Page, text: string): Promise<{ x: number; y: number }> {
  const box = await drawnText(page, text).boundingBox();
  if (box === null) throw new Error(`no ${text}`);
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

/**
 * A picture of the paper with the toolbar's block icons over it (a second page puts them
 * together, so the editor page stays alive), and the place of an icon in it.
 */
async function withToolbar(
  page: Page,
  paper: Shot,
  icon: string,
): Promise<{ shot: Shot; at: { x: number; y: number } }> {
  await settle(page);
  const bar = await boxOf(page, '.ans-toolbar');
  const first = await boxOf(page, '[data-command="block.insert.process"]');
  const wrap = await page
    .locator('.ans-toolbar button', { hasText: '감싸기' })
    .first()
    .boundingBox();
  if (wrap === null) throw new Error('no wrap button');
  const left = Math.floor(first.x - 6);
  const right = Math.ceil(wrap.x + wrap.width + 2);
  const clip = { x: left, y: bar.y, width: right - left, height: bar.height };
  const tools = await page.screenshot({ clip });
  const target = await boxOf(page, `[data-command="${icon}"]`);
  const width = Math.max(clip.width, paper.width);
  const gap = 10;
  const height = clip.height + gap + paper.height;
  const aux = await page.context().newPage();
  await aux.setViewportSize({ width: Math.ceil(width), height: Math.ceil(height) });
  await aux.setContent(
    `<style>html,body{margin:0;background:#fff}</style>
     <div id="c" style="position:relative;width:${String(width)}px;height:${String(height)}px;background:#fff">
       <img src="data:image/png;base64,${tools.toString('base64')}" style="position:absolute;left:0;top:0;width:${String(clip.width)}px;height:${String(clip.height)}px">
       <div style="position:absolute;left:0;right:0;top:${String(clip.height)}px;height:1px;background:#c9cfda"></div>
       <img src="data:image/png;base64,${paper.png.toString('base64')}" style="position:absolute;left:0;top:${String(clip.height + gap)}px;width:${String(paper.width)}px;height:${String(paper.height)}px">
     </div>`,
  );
  await aux.waitForTimeout(150);
  const png = await aux.locator('#c').screenshot();
  await aux.close();
  return {
    shot: { png, width, height, x: 0, y: 0 },
    at: { x: target.x + target.width / 2 - left, y: target.y + target.height / 2 - bar.y },
  };
}

/** How many times a text is drawn on the paper. */
async function drawnCount(page: Page, text: string): Promise<number> {
  return page.locator('.ans-document text').filter({ hasText: text }).count();
}

/** The status bar's notice, or nothing when it shows none. */
async function notice(page: Page): Promise<string | undefined> {
  const at = page.locator('.ans-statusbar .ans-notice');
  if ((await at.count()) === 0) return undefined;
  return ((await at.textContent()) ?? '').trim();
}

/** The strip of block icons and the list: the menu itself is only what holds the two. */
async function menuBoxes(page: Page): Promise<Box[]> {
  const parts = await page.locator('.ans-context-menu > .ans-dropdown').all();
  const boxes = await Promise.all(parts.map((part) => part.boundingBox()));
  return boxes.filter((box) => box !== null);
}

// ---------------------------------------------------------------------------------------------
// 텍스트 편집

test('text edit: open, type, Enter or Esc completes', async ({ page }) => {
  const m = (): Model => one([proc('센서 읽기'), proc('값 기록')]);
  // Esc completes as Enter does.
  await openModel(page, m());
  await deselect(page);
  await select(page, '센서 읽기');
  await page.keyboard.press('Enter');
  await page.keyboard.type('온도 읽기');
  await page.keyboard.press('Escape');
  await settle(page);
  expect(await drawnText(page, '온도 읽기').count()).toBe(1);

  await openModel(page, m());
  await deselect(page);
  await select(page, '센서 읽기');
  const selected = await drawingPng(page);
  await page.keyboard.press('Enter');
  await settle(page);
  const opened = await drawingPng(page, await editorBoxes(page));
  await page.keyboard.type('온도 읽기');
  await page.keyboard.press('Enter');
  await settle(page);
  expect(await drawnText(page, '온도 읽기').count()).toBe(1);
  const done = await drawingPng(page);
  await stepStrip(
    page,
    'interaction-edit-text.png',
    [
      { ...selected, caption: '블록을 선택' },
      { ...opened, caption: '인라인 에디터: 텍스트 전체가 선택됨' },
      { ...done, caption: '입력한 대로 완료' },
    ],
    [
      { keys: ['Enter'], label: '텍스트 편집' },
      { keys: [{ type: '온도 읽기' }, 'Enter'], label: '입력 · 완료 (Esc도 같다)' },
    ],
  );
});

test('text edit: an emptied head name comes back', async ({ page }) => {
  await openModel(page, one([proc('값을 더한다')], { kind: 'method', text: '합계' }));
  await deselect(page);
  await select(page, '합계');
  await page.keyboard.press('Enter');
  await page.keyboard.press('Backspace');
  await settle(page);
  const emptied = await drawingPng(page, await editorBoxes(page));
  await page.keyboard.press('Enter');
  await deselect(page);
  expect(await drawnText(page, '합계').count()).toBe(1);
  const restored = await drawingPng(page);
  await stepStrip(
    page,
    'interaction-edit-text-restore.png',
    [
      { ...emptied, caption: '필수 텍스트를 비움' },
      { ...restored, caption: '편집 전의 이름으로 복원되고 에디터가 닫힘' },
    ],
    [{ keys: ['Enter'], label: '완료' }],
  );
});

test('text edit: the label of default cannot be edited', async ({ page }) => {
  await openModel(
    page,
    one([
      caseBlock('명령', [
        ['시작', [proc('모터 켜기')]],
        ['default', [proc('오류 기록')]],
      ]),
    ]),
  );
  await deselect(page);
  const at = await click(page, 'default');
  await page.mouse.click(at.x, at.y);
  await settle(page);
  const selected = await drawingPng(page);
  await page.keyboard.press('Enter');
  await settle(page);
  const note = await statusText(page);
  expect(note).toContain('default 분기의 라벨은 바꿀 수 없습니다.');
  const after = await drawingPng(page);
  await stepStrip(
    page,
    'interaction-edit-text-default.png',
    [
      {
        ...selected,
        caption: 'default 분기 라벨을 선택',
        pointer: pointerAt(selected, at.x, at.y),
      },
      { ...after, caption: '편집하지 못하고 알림', note },
    ],
    [{ keys: ['Enter'], label: '텍스트 편집' }],
  );
});

// ---------------------------------------------------------------------------------------------
// 블록 아이콘

test('icons: click inserts below, Shift+click above', async ({ page }) => {
  const m = (): Model => one([proc('센서 읽기'), proc('값 기록')]);
  await openModel(page, m());
  await deselect(page);
  await select(page, '센서 읽기');
  const before = await drawingPng(page);
  const bar = await withToolbar(page, before, 'block.insert.if');
  await command(page, 'block.insert.if').click();
  await settle(page);
  const below = await drawingPng(page, await editorBoxes(page));
  await openModel(page, m());
  await deselect(page);
  await select(page, '센서 읽기');
  await command(page, 'block.insert.if').click({ modifiers: ['Shift'] });
  await settle(page);
  const above = await drawingPng(page, await editorBoxes(page));
  await stepStrip(
    page,
    'interaction-edit-icon-insert.png',
    [
      {
        ...bar.shot,
        caption: '「센서 읽기」를 선택하고 If 아이콘을 클릭',
        pointer: { ...bar.at, tag: '클릭' },
      },
      { ...below, caption: '아래에 삽입되고 조건의 인라인 에디터가 열림' },
      { ...above, caption: '1에서 Shift+클릭: 위에 삽입' },
    ],
    [{ label: '클릭' }, null],
  );
});

test('icons: Ctrl+click wraps the selection', async ({ page }) => {
  await openModel(page, one([proc('센서 읽기'), proc('값 기록'), proc('로그 기록')]));
  await deselect(page);
  await select(page, '센서 읽기');
  await page.keyboard.press('v');
  await page.keyboard.press('j');
  await settle(page);
  const before = await drawingPng(page);
  const bar = await withToolbar(page, before, 'block.insert.while');
  await command(page, 'block.insert.while').click({ modifiers: ['Control'] });
  await settle(page);
  const after = await drawingPng(page, await editorBoxes(page));
  await stepStrip(
    page,
    'interaction-edit-icon-wrap.png',
    [
      {
        ...bar.shot,
        caption: '블록 둘을 선택하고 While 아이콘을 Ctrl+클릭',
        pointer: { ...bar.at, tag: 'Ctrl+클릭' },
      },
      { ...after, caption: 'While이 감싸고 조건의 인라인 에디터가 열림' },
    ],
    [{ label: 'Ctrl+클릭' }],
  );
});

// ---------------------------------------------------------------------------------------------
// 컨텍스트 메뉴

test('context menu: the menu depends on the target', async ({ page }) => {
  const m = one([proc('센서 읽기'), ifBlock('온도 > 30', [proc('팬 켜기')], [proc('팬 끄기')])], {
    kind: 'method',
    text: '제어',
  });
  await openModel(page, m);
  await deselect(page);
  const at = await click(page, '센서 읽기');
  await page.mouse.click(at.x, at.y, { button: 'right' });
  await settle(page);
  const onBlock = await drawingPng(page, await menuBoxes(page));
  const blockPointer = pointerAt(onBlock, at.x, at.y);
  await page.keyboard.press('Escape');
  await deselect(page);
  const head = await click(page, '제어');
  await page.mouse.click(head.x, head.y, { button: 'right' });
  await settle(page);
  const onHead = await drawingPng(page, await menuBoxes(page));
  await stepStrip(
    page,
    'interaction-edit-context-menu.png',
    [
      { ...onBlock, caption: '블록을 오른쪽 클릭', pointer: blockPointer },
      {
        ...onHead,
        caption: '헤더를 오른쪽 클릭: 헤더의 명령',
        pointer: pointerAt(onHead, head.x, head.y),
      },
    ],
    [null],
  );
});

// ---------------------------------------------------------------------------------------------
// 복사 · 잘라내기 · 붙여넣기

test('paste: below and above', async ({ page }) => {
  const m = (): Model => one([proc('센서 읽기'), proc('값 기록'), proc('로그 기록')]);
  for (const [key, name, where] of [
    ['p', 'interaction-edit-paste-below.png', '아래'],
    ['Shift+p', 'interaction-edit-paste-above.png', '위'],
  ] as const) {
    await openModel(page, m());
    await deselect(page);
    await select(page, '센서 읽기');
    await page.keyboard.press('y');
    await page.keyboard.press('y');
    await settle(page);
    const note = await statusText(page);
    expect(note).toContain('블록 1개를 복사했습니다.');
    const copied = await drawingPng(page);
    await select(page, '값 기록');
    await page.keyboard.press(key);
    await settle(page);
    expect(await drawnCount(page, '센서 읽기')).toBe(2);
    const pasted = await drawingPng(page);
    await stepStrip(
      page,
      name,
      [
        { ...copied, caption: '「센서 읽기」를 복사', note },
        { ...pasted, caption: `「값 기록」 바로 ${where}에 붙고, 붙인 블록이 선택됨` },
      ],
      [
        {
          keys: [key === 'p' ? 'p' : 'Shift+P'],
          label: `「값 기록」을 선택하고 ${where}에 붙여넣기`,
        },
      ],
    );
  }
});

test('paste: an empty block is replaced', async ({ page }) => {
  await openModel(page, one([proc('센서 읽기'), proc('')]));
  await deselect(page);
  await select(page, '센서 읽기');
  await page.keyboard.press('y');
  await page.keyboard.press('y');
  await page.keyboard.press('j');
  await settle(page);
  const before = await drawingPng(page);
  await page.keyboard.press('p');
  await settle(page);
  expect(await drawnCount(page, '센서 읽기')).toBe(2);
  const after = await drawingPng(page);
  await stepStrip(
    page,
    'interaction-edit-paste-empty.png',
    [
      { ...before, caption: '복사한 뒤 빈 블록을 선택' },
      { ...after, caption: '빈 블록 자리에 붙는다' },
    ],
    [{ keys: ['p'], label: '붙여넣기' }],
  );
});

test('paste: a copied diagram becomes a new diagram', async ({ page }) => {
  await openModel(page, one([proc('비교한다'), proc('바꾼다')], { kind: 'method', text: 'sort' }));
  await deselect(page);
  await select(page, 'sort');
  await page.keyboard.press('y');
  await page.keyboard.press('y');
  await settle(page);
  const note = await statusText(page);
  expect(note).toContain('다이어그램을 복사했습니다.');
  const copied = await drawingPng(page);
  await page.keyboard.press('p');
  await settle(page);
  expect(await drawnText(page, 'sort 2').count()).toBe(1);
  const pasted = await drawingPng(page);
  await stepStrip(
    page,
    'interaction-edit-paste-diagram.png',
    [
      { ...copied, caption: '헤더를 선택하고 복사: 다이어그램 전체', note },
      { ...pasted, caption: '새 다이어그램: 이름 뒤에 번호가 붙고 헤더가 선택됨' },
    ],
    [{ keys: ['p'], label: '붙여넣기' }],
  );
});

test('paste: a document is asked about', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await openModel(page, one([proc('센서 읽기')]));
  await deselect(page);
  await select(page, '센서 읽기');
  const json = JSON.stringify(one([proc('모터 켜기'), proc('모터 끄기')]));
  await page.evaluate((text) => navigator.clipboard.writeText(text), json);
  await page.keyboard.press('Control+v');
  const dialog = page.getByRole('dialog').first();
  await expect(dialog).toBeVisible();
  await settle(page);
  const box = await dialog.boundingBox();
  if (box === null) throw new Error('no dialog');
  const clip = {
    x: Math.floor(box.x - 8),
    y: Math.floor(box.y - 8),
    width: Math.ceil(box.width + 16),
    height: Math.ceil(box.height + 16),
  };
  const png = await page.screenshot({ clip });
  await stepStrip(
    page,
    'interaction-edit-paste-document.png',
    [
      {
        png,
        width: clip.width,
        height: clip.height,
        caption: '모델 JSON을 붙여넣으면: 새 문서로 열지 확인',
      },
    ],
    [],
  );
});

// ---------------------------------------------------------------------------------------------
// 삭제

test('delete: the selection moves on, the last block leaves an empty one', async ({ page }) => {
  await openModel(page, one([proc('읽기'), proc('계산'), proc('쓰기')]));
  await deselect(page);
  await select(page, '계산');
  const before = await drawingPng(page);
  await page.keyboard.press('Delete');
  await settle(page);
  const after = await drawingPng(page);
  await stepStrip(
    page,
    'interaction-edit-delete.png',
    [
      { ...before, caption: '「계산」을 선택' },
      { ...after, caption: '삭제한 뒤 다음 블록 「쓰기」가 선택됨' },
    ],
    [{ keys: ['Delete'], label: '삭제' }],
  );

  await openModel(page, one([model_loop('대기', [proc('센서 읽기')])]));
  await deselect(page);
  await select(page, '센서 읽기');
  const full = await drawingPng(page);
  await page.keyboard.press('Delete');
  await settle(page);
  const empty = await drawingPng(page);
  await page.keyboard.press('j');
  await settle(page);
  expect(await selectionText(page)).toContain('빈 블록');
  const picked = await drawingPng(page);
  await page.keyboard.press('Delete');
  await settle(page);
  const note = await notice(page);
  expect(note).toContain('이미 빈 블록입니다.');
  const again = await drawingPng(page);
  await stepStrip(
    page,
    'interaction-edit-delete-last.png',
    [
      { ...full, caption: '본문의 하나뿐인 블록을 선택' },
      { ...empty, caption: '빈 블록 하나가 남고, 선택은 부모 While로' },
      { ...picked, caption: '남은 빈 블록을 선택' },
      { ...again, caption: '빈 블록의 삭제는 아무 일도 없이 알림만', note: note ?? '' },
    ],
    [
      { keys: ['Delete'], label: '삭제' },
      { keys: ['j'], label: '아래로 이동' },
      { keys: ['Delete'], label: '삭제' },
    ],
  );
});

function model_loop(text: string, body: Json[]): Json {
  return loop('while', text, body);
}

// ---------------------------------------------------------------------------------------------
// 이동

test('move: out of a control block, and over the next one', async ({ page }) => {
  await openModel(
    page,
    one([proc('초기화'), loop('while', '데이터 있음', [proc('읽기'), proc('처리')]), proc('종료')]),
  );
  await deselect(page);
  await select(page, '처리');
  const before = await drawingPng(page);
  await page.keyboard.press('Alt+j');
  await settle(page);
  const out = await drawingPng(page);
  await page.keyboard.press('Alt+j');
  await settle(page);
  const swapped = await drawingPng(page);
  await stepStrip(
    page,
    'interaction-edit-move-out.png',
    [
      { ...before, caption: '반복 본문의 끝 블록을 선택' },
      { ...out, caption: '반복 밖으로 나와 그 아래에 놓임' },
      { ...swapped, caption: '다시 아래로: 아래 블록과 교환' },
    ],
    [
      { keys: ['Alt+j'], label: '아래로 이동' },
      { keys: ['Alt+j'], label: '아래로 이동' },
    ],
  );

  await openModel(page, one([proc('준비'), loop('while', '반복', [proc('처리')])]));
  await deselect(page);
  await select(page, '준비');
  const first = await drawingPng(page);
  await page.keyboard.press('Alt+j');
  await settle(page);
  const over = await drawingPng(page);
  await stepStrip(
    page,
    'interaction-edit-move-over.png',
    [
      { ...first, caption: '「준비」를 선택' },
      { ...over, caption: '옆 반복 블록 안으로 들어가지 않고 통째로 건너뜀' },
    ],
    [{ keys: ['Alt+j'], label: '아래로 이동' }],
  );
});

test('move: branches of a Case and of an If', async ({ page }) => {
  await openModel(
    page,
    one([
      caseBlock('명령', [
        ['시작', [proc('켜기')]],
        ['정지', [proc('끄기')]],
        ['default', [proc('기록')]],
      ]),
    ]),
  );
  await deselect(page);
  const at = await click(page, '시작');
  await page.mouse.click(at.x, at.y);
  await settle(page);
  const before = await drawingPng(page);
  await page.keyboard.press('Alt+l');
  await settle(page);
  const moved = await drawingPng(page);
  await page.keyboard.press('Alt+l');
  await settle(page);
  const note = await notice(page);
  expect(note).toContain('default 분기는 늘 맨 오른쪽에 있습니다.');
  const stuck = await drawingPng(page);
  await stepStrip(
    page,
    'interaction-edit-move-branch.png',
    [
      { ...before, caption: '분기 라벨 「시작」을 선택' },
      { ...moved, caption: '분기가 안의 블록과 함께 옆 분기와 교환됨' },
      { ...stuck, caption: 'default 분기는 맨 오른쪽에 있어 더 가지 못함', note: note ?? '' },
    ],
    [
      { keys: ['Alt+l'], label: '오른쪽으로 이동' },
      { keys: ['Alt+l'], label: '오른쪽으로 이동' },
    ],
  );

  await openModel(page, one([ifBlock('온도 > 30', [proc('팬 켜기')], [proc('팬 끄기')])]));
  await deselect(page);
  await select(page, '팬 켜기');
  const ifBefore = await drawingPng(page);
  await page.keyboard.press('Alt+l');
  await settle(page);
  const ifNote = await notice(page);
  expect(ifNote).toContain('조건을 수정하세요.');
  const ifAfter = await drawingPng(page);
  await stepStrip(
    page,
    'interaction-edit-move-if.png',
    [
      { ...ifBefore, caption: '참 분기의 블록을 선택' },
      {
        ...ifAfter,
        caption: '두 분기의 블록을 교환. 조건과 라벨은 그대로라 뜻이 바뀜',
        note: ifNote ?? '',
      },
    ],
    [{ keys: ['Alt+l'], label: '오른쪽으로 이동' }],
  );
});

// ---------------------------------------------------------------------------------------------
// 감싸기 · 풀기

test('wrap: a range goes into the true branch of an If', async ({ page }) => {
  await openModel(page, one([proc('읽기'), proc('계산'), proc('쓰기')]));
  await deselect(page);
  await select(page, '읽기');
  await page.keyboard.press('v');
  await page.keyboard.press('j');
  await settle(page);
  const range = await drawingPng(page);
  await page.keyboard.press('s');
  await page.keyboard.press('i');
  await settle(page);
  const editing = await drawingPng(page, await editorBoxes(page));
  await page.keyboard.type('값 > 0');
  await page.keyboard.press('Enter');
  await deselect(page);
  const done = await drawingPng(page);
  await stepStrip(
    page,
    'interaction-edit-wrap-if.png',
    [
      { ...range, caption: '블록 둘을 선택' },
      { ...editing, caption: '같은 자리에 If, 선택한 블록은 참 분기로. 조건 입력 중' },
      { ...done, caption: '거짓 분기는 빈 블록' },
    ],
    [
      { keys: ['s', 'i'], label: 'If로 감싸기' },
      { keys: [{ type: '값 > 0' }, 'Enter'], label: '조건 입력' },
    ],
  );
});

test('unwrap: an If, the nearest parent, and a call', async ({ page }) => {
  await openModel(
    page,
    one([ifBlock('온도 > 30', [proc('팬 켜기'), proc('경고등 켜기')], [proc('팬 끄기')])]),
  );
  await deselect(page);
  const at = await click(page, '온도 > 30');
  await page.mouse.click(at.x, at.y);
  await settle(page);
  const before = await drawingPng(page);
  await page.keyboard.press('d');
  await page.keyboard.press('s');
  await settle(page);
  const after = await drawingPng(page);
  await stepStrip(
    page,
    'interaction-edit-unwrap-if.png',
    [
      { ...before, caption: 'If를 선택' },
      { ...after, caption: '내용이 있는 분기들이 순서대로 이어 붙음' },
    ],
    [{ keys: ['d', 's'], label: '풀기' }],
  );

  await openModel(
    page,
    one([proc('준비'), loop('while', '데이터 있음', [proc('읽기'), proc('처리')])]),
  );
  await deselect(page);
  await select(page, '읽기');
  const inner = await drawingPng(page);
  await page.keyboard.press('d');
  await page.keyboard.press('s');
  await settle(page);
  const note = await statusText(page);
  const outer = await drawingPng(page);
  await stepStrip(
    page,
    'interaction-edit-unwrap-parent.png',
    [
      { ...inner, caption: '반복 안의 블록을 선택' },
      { ...outer, caption: '가장 가까운 상위 제어 블록이 풀리고 선택은 그대로', note },
    ],
    [{ keys: ['d', 's'], label: '풀기' }],
  );

  resetBlockIds();
  await openModel(
    page,
    model([
      { id: 'd1', body: [proc('준비'), callBlock('d2', 'a, lo', 'p')] },
      {
        id: 'd2',
        head: { kind: 'method', text: 'partition(a, lo)' },
        body: [proc('피벗을 정한다'), proc('둘로 나눈다')],
      },
    ]),
  );
  await deselect(page);
  await select(page, 'p ← partition(a, lo)');
  const call = await drawingPng(page);
  await page.keyboard.press('d');
  await page.keyboard.press('s');
  await settle(page);
  const callNote = await statusText(page);
  const inlined = await drawingPng(page);
  await stepStrip(
    page,
    'interaction-edit-unwrap-call.png',
    [
      { ...call, caption: '호출 블록을 선택' },
      {
        ...inlined,
        caption: 'Method의 블록들로 바뀜. Method는 그대로이고 인자와 결과는 사라짐',
        note: callNote,
      },
    ],
    [{ keys: ['d', 's'], label: '풀기' }],
  );
});

test('inline a Method everywhere and remove it', async ({ page }) => {
  resetBlockIds();
  await openModel(
    page,
    model([
      { id: 'd1', body: [proc('시작'), callBlock('d2', 'x'), callBlock('d2', 'y')] },
      {
        id: 'd2',
        head: { kind: 'method', text: 'log(msg)' },
        body: [proc('시각을 붙인다'), proc('기록한다')],
      },
    ]),
  );
  await deselect(page);
  await select(page, 'log(msg)');
  const before = await drawingPng(page);
  await page.keyboard.press('Control+Shift+p');
  await page.keyboard.type('풀어 넣');
  await settle(page);
  await page.keyboard.press('Enter');
  await settle(page);
  const note = await statusText(page);
  expect(note).toContain('풀어 넣고');
  const after = await drawingPng(page);
  await stepStrip(
    page,
    'interaction-edit-inline-method.png',
    [
      { ...before, caption: 'Method를 호출하는 호출 블록이 둘' },
      { ...after, caption: '모든 호출 블록이 풀리고 Method는 지워짐', note },
    ],
    [{ keys: ['Ctrl+Shift+P', { type: '풀어 넣' }, 'Enter'], label: 'Method 풀어 넣고 지우기' }],
  );
});

// ---------------------------------------------------------------------------------------------
// 새 Method로 빼기

test('extract a Method', async ({ page }) => {
  await openModel(
    page,
    one([proc('검증한다'), proc('재고를 줄인다'), proc('영수증을 낸다'), proc('배송을 요청한다')], {
      kind: 'method',
      text: '주문 처리',
    }),
  );
  await deselect(page);
  await select(page, '재고를 줄인다');
  await page.keyboard.press('v');
  await page.keyboard.press('j');
  await settle(page);
  const range = await drawingPng(page);
  await page.keyboard.press('m');
  await settle(page);
  const naming = await drawingPng(page, await editorBoxes(page));
  const note1 = await statusText(page);
  expect(note1).toContain('새 Method로 뺐습니다. 이름을 입력하세요.');
  await page.keyboard.type('재고 반영');
  await page.keyboard.press('Enter');
  await settle(page);
  const note2 = await statusText(page);
  const done = await drawingPng(page);
  await stepStrip(
    page,
    'interaction-edit-extract.png',
    [
      { ...range, caption: '연속한 블록 둘을 선택' },
      { ...naming, caption: 'm: 새 Method가 생기고 이름 필드가 열림', note: note1 },
      { ...done, caption: '이름을 입력하고 Enter: 호출 블록이 선택됨', note: note2 },
    ],
    [
      { keys: ['m'], label: '새 Method로 빼기' },
      { keys: [{ type: '재고 반영' }, 'Enter'], label: '이름 입력' },
    ],
  );
});

test('extract: a diagram without a head asks', async ({ page }) => {
  await openModel(page, one([proc('검증한다'), proc('재고를 줄인다')]));
  await deselect(page);
  await select(page, '재고를 줄인다');
  const before = await drawingPng(page);
  await page.keyboard.press('m');
  await settle(page);
  const hint = page.getByText('Method 헤더 달기').first();
  await expect(hint).toBeVisible();
  const list = await hint.evaluate((el) => {
    const box = (
      el.closest('[role], .ans-keyhint, .ans-pick, ul, div') ?? el
    ).getBoundingClientRect();
    return { x: box.x, y: box.y, width: box.width, height: box.height };
  });
  const asking = await drawingPng(page, [list]);
  await stepStrip(
    page,
    'interaction-edit-extract-choice.png',
    [
      { ...before, caption: '헤더 없는 다이어그램의 블록을 선택' },
      { ...asking, caption: '고르는 목록: 1 빼기 · 2 헤더 달기' },
    ],
    [{ keys: ['m'], label: '새 Method로 빼기' }],
  );
});

// ---------------------------------------------------------------------------------------------
// 열기 · 저장 창, 다른 문서를 열 때, 내보내기, 공유 링크

async function modalShot(
  page: Page,
  selector: string,
  caption: string,
): Promise<Shot & { caption: string }> {
  await settle(page);
  const box = await boxOf(page, selector);
  const clip = {
    x: Math.floor(box.x - 8),
    y: Math.floor(box.y - 8),
    width: Math.ceil(box.width + 16),
    height: Math.ceil(box.height + 16),
  };
  const png = await page.screenshot({ clip });
  return { png, width: clip.width, height: clip.height, x: clip.x, y: clip.y, caption };
}

test('places modal: this computer and this browser', async ({ page }) => {
  await openModel(page, one([proc('센서 읽기')]), '점검.ns.svg');
  await page.getByRole('button', { name: '파일' }).click();
  await page.getByRole('menuitem', { name: '열기…', exact: true }).click();
  const modal = page
    .locator(
      '.ans-backdrop[data-kind="places"] [role="dialog"], .ans-backdrop[data-kind="places"] > *',
    )
    .first();
  await expect(modal).toBeVisible();
  const browserTab = page.locator('#ans-places-tab-browser');
  await browserTab.click();
  const browser = await modalShot(
    page,
    '.ans-backdrop[data-kind="places"] > *',
    '이 브라우저: 브라우저 문서의 목록',
  );
  await page.locator('#ans-places-tab-computer').click();
  const computer = await modalShot(
    page,
    '.ans-backdrop[data-kind="places"] > *',
    '이 컴퓨터의 파일: 버튼 하나',
  );
  await stepStrip(page, 'interaction-edit-places.png', [computer, browser], [null], 'column');
});

test('open another document: the unsaved new document is asked about', async ({ page }) => {
  await openModel(page, one([proc('센서 읽기')]), '점검.ns.svg');
  await deselect(page);
  await select(page, '센서 읽기');
  await page.keyboard.press('Enter');
  await page.keyboard.type('온도 읽기');
  await page.keyboard.press('Enter');
  await page.getByRole('button', { name: '파일' }).click();
  await page.getByRole('menuitem', { name: '새로', exact: true }).click();
  const dialog = page.getByRole('dialog').first();
  await expect(dialog).toBeVisible();
  const shot = await modalShot(
    page,
    '[role="dialog"]',
    '저장하지 않은 새 문서가 있으면 다른 문서를 열기 전에 확인',
  );
  await stepStrip(page, 'interaction-edit-unsaved.png', [shot], []);
});

test('file menu: export and share link', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await openModel(page, one([proc('센서 읽기'), proc('값 기록')]), '점검.ns.svg');
  await page.getByRole('button', { name: '파일' }).click();
  await page.getByRole('menuitem', { name: '내보내기' }).hover();
  await settle(page);
  // As tall as the open menu, so an item added to it later is not cut off.
  const open = await boxOf(page, '[role="menu"]');
  const clip = { x: 0, y: 0, width: 600, height: Math.ceil(open.y + open.height + 12) };
  const menu = {
    png: await page.screenshot({ clip }),
    width: clip.width,
    height: clip.height,
    x: 0,
    y: 0,
  };
  await page.getByRole('menuitem', { name: '공유 링크 복사' }).click();
  await settle(page);
  const note = await statusText(page);
  expect(note).toContain('공유 링크');
  const after = await drawingPng(page);
  await stepStrip(
    page,
    'interaction-edit-file-menu.png',
    [
      {
        ...menu,
        caption: '파일 › 내보내기 ▸ PNG · SVG · PDF · Structorizer(.nsd), 그 아래 공유 링크 복사',
      },
      { ...after, caption: '문서 전체를 담은 링크가 클립보드에 복사됨', note },
    ],
    [{ label: '공유 링크 복사' }],
  );
});
