// Pictures of the layout of several diagrams and of undo (02-interaction-rules, "5. 여러 다이어그램의
// 배치" and "6. 실행 취소"), taken in the real app. Output: docs/02-ux-design/assets/
// interaction-diagrams-*.png and interaction-undo-*.png
//   pnpm --filter @ariadne-nsd/web exec playwright test -c playwright.doc-shots.config.ts interaction-layout-undo
import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';

import {
  annotate,
  callBlock,
  deselect,
  drawingPng,
  editorBoxes,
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
import type { Box, Json, Model } from './support';

test.use({ viewport: { width: 1366, height: 1000 } });

const ink = '#2b3240';
const blue = '#1971c2';

async function open(page: Page, m: Model): Promise<void> {
  await openModel(page, m);
  await deselect(page);
}

type Head = 'event' | 'method' | undefined;

function diagram(id: string, head: Head, name: string, body: Json[]): Model['diagrams'][number] {
  return {
    id,
    ...(head === undefined ? {} : { head: { kind: head, text: name } }),
    body,
  };
}

/** The box of a diagram's first thing (its header, or its first block if it has none). */
async function firstBox(page: Page, text: string, hasHead: boolean): Promise<Box> {
  await deselect(page);
  await select(page, text);
  if (hasHead) await page.keyboard.press('ArrowUp');
  await settle(page);
  const box = await selectedBox(page);
  await deselect(page);
  return box;
}

// ---------------------------------------------------------------------------------------------
// 5. 여러 다이어그램의 배치

type Place = { text: string; head: Head };

/** Where the diagrams of a document are, from the numbers in the document's order. */
async function numbered(
  page: Page,
  places: ReadonlyArray<Place>,
  name: string,
  margin = 56,
): Promise<void> {
  const shot = await drawingPng(page);
  const callouts = [];
  for (const [index, place] of places.entries()) {
    const box = await firstBox(page, place.text, place.head !== undefined);
    callouts.push({
      n: index + 1,
      side: place.head === 'method' ? ('right' as const) : ('left' as const),
      color: place.head === 'method' ? blue : ink,
      boxes: [{ x: box.x - shot.x, y: box.y - shot.y, width: box.width, height: box.height }],
    });
  }
  await annotate(page, shot, callouts, margin, name);
}

test('Events on the left, Methods on the right, in the order of the document', async ({ page }) => {
  resetBlockIds();
  const places: Place[] = [
    { text: '합 ← 0', head: 'method' },
    { text: 'tick++', head: 'event' },
    { text: '로그를 남긴다', head: undefined },
    { text: 'LED 켜기', head: 'event' },
    { text: '출력한다', head: 'method' },
    { text: '초기화한다', head: 'event' },
    { text: '정렬한다', head: 'method' },
  ];
  await open(
    page,
    model([
      diagram('d1', 'method', '평균(a)', [proc('합 ← 0')]),
      diagram('d2', 'event', '타이머', [proc('tick++')]),
      diagram('d3', undefined, '', [proc('로그를 남긴다')]),
      diagram('d4', 'event', '버튼 눌림', [proc('LED 켜기')]),
      diagram('d5', 'method', '출력(x)', [proc('출력한다')]),
      diagram('d6', 'event', '부팅', [proc('초기화한다')]),
      diagram('d7', 'method', '정렬(a)', [proc('정렬한다')]),
    ]),
  );
  await numbered(page, places, 'interaction-diagrams-layout.png');
});

const events = (): Model => {
  resetBlockIds();
  return model([
    diagram('d1', 'event', '타이머', [proc('tick++')]),
    diagram('d2', 'event', '버튼', [proc('LED')]),
    diagram('d3', 'event', '부팅', [proc('초기화')]),
  ]);
};

/** The notice of the status bar, empty if there is none. */
async function notice(page: Page): Promise<string> {
  const field = page.locator('.ans-statusbar .ans-notice');
  return (await field.count()) === 0 ? '' : await statusText(page);
}

/** Selects the header of the diagram that holds `block`. */
async function selectHead(page: Page, block: string): Promise<void> {
  await select(page, block);
  await page.keyboard.press('ArrowUp');
  await settle(page);
  expect(await selectionText(page)).toContain('헤더');
}

test('a new diagram goes right after the current one', async ({ page }) => {
  await open(page, events());
  await select(page, 'LED');
  const before = await drawingPng(page);
  await page.keyboard.press('Shift+E');
  await settle(page);
  expect(await selectionText(page)).toContain('Event 헤더');
  const after = await drawingPng(page, await editorBoxes(page));
  await stepStrip(
    page,
    'interaction-diagrams-new-event.png',
    [
      { ...before, caption: '두 번째 Event 안의 블록을 선택' },
      { ...after, caption: '새 Event가 그 바로 뒤에 놓임. 헤더 이름을 바로 입력' },
    ],
    [{ keys: ['Shift+E'], label: '새 Event' }],
  );
});

test('a new Method of another kind goes to the end of its kind', async ({ page }) => {
  const scene = (): Model => {
    resetBlockIds();
    return model([
      diagram('d1', 'event', '타이머', [proc('tick++')]),
      diagram('d2', 'method', '평균(a)', [proc('합 ← 0')]),
      diagram('d3', 'method', '출력(x)', [proc('출력')]),
    ]);
  };
  await open(page, scene());
  await select(page, 'tick++');
  const before = await drawingPng(page);
  await page.keyboard.press('Shift+M');
  await settle(page);
  expect(await selectionText(page)).toContain('Method 헤더');
  const after = await drawingPng(page, await editorBoxes(page));
  await stepStrip(
    page,
    'interaction-diagrams-new-method.png',
    [
      { ...before, caption: 'Event 안의 블록을 선택' },
      { ...after, caption: '새 Method는 Method의 맨 뒤에 놓임' },
    ],
    [{ keys: ['Shift+M'], label: '새 Method' }],
  );
});

test('reorder the diagrams from the header', async ({ page }) => {
  await open(page, events());
  await selectHead(page, 'LED');
  const first = await drawingPng(page);
  await page.keyboard.press('Alt+ArrowDown');
  await settle(page);
  const moved = await drawingPng(page);
  await page.keyboard.press('Alt+ArrowDown');
  await settle(page);
  const note = await notice(page);
  expect(note).toContain('맨 아래');
  const stopped = await drawingPng(page);
  await stepStrip(
    page,
    'interaction-diagrams-move.png',
    [
      { ...first, caption: '두 번째 Event의 헤더를 선택' },
      { ...moved, caption: '뒤로 옮김. 위치는 순서에 따라 자동으로' },
      { ...stopped, caption: '맨 뒤에서는 더 옮겨지지 않음', note },
    ],
    [
      { keys: ['Alt+↓'], label: '뒤로 이동' },
      { keys: ['Alt+↓'], label: '뒤로 이동' },
    ],
  );
});

test('delete a diagram without asking', async ({ page }) => {
  await open(page, events());
  await selectHead(page, 'LED');
  const before = await drawingPng(page);
  await page.keyboard.press('Shift+Delete');
  await settle(page);
  const note = await notice(page);
  expect(note).toBe('다이어그램을 삭제했습니다. 실행 취소로 되돌릴 수 있습니다.');
  const after = await drawingPng(page);
  await stepStrip(
    page,
    'interaction-diagrams-delete.png',
    [
      { ...before, caption: '다이어그램의 헤더를 선택' },
      { ...after, caption: '확인 없이 삭제. 다음 다이어그램의 헤더가 선택됨', note },
    ],
    [{ keys: ['Shift+Delete'], label: '다이어그램 삭제' }],
  );
});

// ---------------------------------------------------------------------------------------------
// 6. 실행 취소

function flat(): Model {
  resetBlockIds();
  return model([{ id: 'd1', body: [proc('읽기'), proc('보정')] }]);
}

test('insert and the typed text are one undo step, and redo', async ({ page }) => {
  await open(page, flat());
  await select(page, '읽기');
  await page.keyboard.press('o');
  await expect(page.locator('.ans-inline-editor')).toBeFocused();
  await page.keyboard.type('점검');
  await page.keyboard.press('Enter');
  await settle(page);
  const typed = await drawingPng(page);
  await page.keyboard.press('Control+z');
  await settle(page);
  const undone = await drawingPng(page);
  await page.keyboard.press('Control+y');
  await settle(page);
  const redone = await drawingPng(page);
  await stepStrip(
    page,
    'interaction-undo-typed.png',
    [
      { ...typed, caption: '블록을 선택하고 o로 삽입한 뒤 「점검」을 입력' },
      { ...undone, caption: '실행 취소 한 번: 텍스트와 블록이 함께 사라지고 선택은 없음' },
      { ...redone, caption: '다시 하기: 블록이 돌아옴' },
    ],
    [
      { keys: ['Ctrl+Z'], label: '실행 취소' },
      { keys: ['Ctrl+Y'], label: '다시 하기' },
    ],
  );
});

test('folding is undone one step at a time', async ({ page }) => {
  resetBlockIds();
  await open(
    page,
    model([
      {
        id: 'd1',
        body: [proc('준비'), loop('while', '재고가 남음', [proc('집는다'), proc('옮긴다')])],
      },
    ]),
  );
  await select(page, '재고가 남음');
  const before = await drawingPng(page);
  await page.keyboard.press('f');
  await settle(page);
  const folded = await drawingPng(page);
  await page.keyboard.press('Control+z');
  await settle(page);
  const undone = await drawingPng(page);
  const unsaved = await page.locator('.ans-statusbar').innerText();
  // eslint-disable-next-line no-console -- the doc-shot run tells the status bar
  console.log(`STATUS ${unsaved.replace(/\n/g, ' / ')}`);
  await stepStrip(
    page,
    'interaction-undo-fold.png',
    [
      { ...before, caption: 'While 블록을 선택' },
      { ...folded, caption: '접으면 접기도 한 단계' },
      { ...undone, caption: '실행 취소: 펴지고 선택은 그대로' },
    ],
    [
      { keys: ['f'], label: '접기 · 펴기' },
      { keys: ['Ctrl+Z'], label: '실행 취소' },
    ],
  );
});

test('document settings are undone too', async ({ page }) => {
  resetBlockIds();
  await open(
    page,
    model([
      {
        id: 'd1',
        head: { kind: 'method', text: '평균(a)' },
        body: [callBlock({ name: '합계' }, 'a', 's')],
      },
    ]),
  );
  const change = async (setting: string, label: string): Promise<void> => {
    await page.getByRole('button', { name: '다이어그램', exact: true }).click();
    await page.getByRole('menuitem', { name: /문서 설정/ }).click();
    await page
      .getByRole('dialog')
      .locator(`select[aria-label="${setting}"], select[id="${setting}"]`)
      .selectOption({ label });
    await page.keyboard.press('Escape');
    await page.locator('.ans-canvas[tabindex]').focus();
    await settle(page);
  };
  const base = await drawingPng(page);
  await change('ans-setting-document.headStyle', '모자 · 아치');
  await change('ans-setting-document.resultSymbol', '=');
  const changed = await drawingPng(page);
  await page.keyboard.press('Control+z');
  await settle(page);
  const undone = await drawingPng(page);
  await stepStrip(
    page,
    'interaction-undo-settings.png',
    [
      { ...base, caption: '처음 모습' },
      { ...changed, caption: '문서 설정에서 헤더 모양과 결과 기호를 바꿈' },
      { ...undone, caption: '실행 취소 한 번: 결과 기호만 돌아옴' },
    ],
    [{ label: '문서 설정: 하나씩 바꿈' }, { keys: ['Ctrl+Z'], label: '실행 취소' }],
  );
});
