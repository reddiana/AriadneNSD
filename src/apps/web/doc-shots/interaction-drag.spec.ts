// Pictures of drag and drop (07-drag-and-drop), taken in the real app with
// the real mouse: the screen while the pointer is held down, and after it is let go. Output:
// docs/02-ux-design/assets/interaction-drag-*.png
//   pnpm --filter @ariadne-nsd/web exec playwright test -c playwright.doc-shots.config.ts interaction-drag
import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';

import {
  boxOf,
  caseBlock,
  callBlock,
  deselect,
  drawingPng,
  grow,
  ifBlock,
  loop,
  model,
  openModel,
  paperTrim,
  pointerAt,
  proc,
  resetBlockIds,
  select,
  selectedBox,
  settle,
  stepStrip,
  union,
  assetPath,
  report,
} from './support';
import type { Box, Json, Model, Shot } from './support';

test.use({ viewport: { width: 1366, height: 1000 } });

type At = { x: number; y: number };

function scene(body: Json[], folds: Json[] = [], folded: string[] = []): Model {
  return model([{ id: 'd1', body, folds }], {}, { folded });
}

function idOf(block: Json): string {
  return block.id as string;
}

async function open(page: Page, m: Model): Promise<void> {
  await openModel(page, m);
  await deselect(page);
}

/** The middle of a drawn text (the whole text, or the first that holds it). */
async function textAt(page: Page, text: string | RegExp): Promise<At> {
  const whole =
    typeof text === 'string'
      ? new RegExp(`^${text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`)
      : text;
  const box = await page
    .locator('.ans-document text')
    .filter({ hasText: whole })
    .first()
    .boundingBox();
  if (box === null) throw new Error(`no text ${String(text)}`);
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

/** The box of a block, taken from its selection outline (the selection is let go after). */
async function blockBox(page: Page, text: string): Promise<Box> {
  await deselect(page);
  await select(page, text);
  const box = await selectedBox(page);
  await deselect(page);
  return box;
}

/** Presses the mouse at `from` and moves a few pixels: the drag has begun. */
async function pick(page: Page, from: At): Promise<void> {
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(from.x + 3, from.y + 3, { steps: 3 });
  await page.mouse.move(from.x + 8, from.y + 8, { steps: 3 });
}

/** Moves to `to` with the button held, and waits for the frame that draws the drop place. */
async function carry(page: Page, to: At): Promise<void> {
  await page.mouse.move(to.x, to.y, { steps: 10 });
  await page.waitForTimeout(250);
}

/** The picture while dragging: the paper and the label by the pointer, the mouse stays where it is. */
async function duringPng(page: Page): Promise<Shot> {
  const paper = grow(await boxOf(page, '.ans-document'), -paperTrim);
  const label = page.locator('.ans-drag-label');
  const labelBox = (await label.isVisible())
    ? [await boxOf(page, '.ans-drag-label')]
    : ([] as Box[]);
  const out = union(paper, ...labelBox);
  const clip = {
    x: Math.floor(Math.min(paper.x, out.x - 4)),
    y: paper.y,
    width: 0,
    height: 0,
  };
  const right = Math.ceil(Math.max(paper.x + paper.width, out.x + out.width + 4));
  const bottom = Math.ceil(Math.max(paper.y + paper.height, out.y + out.height + 4));
  clip.width = right - clip.x;
  clip.height = bottom - clip.y;
  const png = await page.screenshot({ clip });
  return { png, width: clip.width, height: clip.height, x: clip.x, y: clip.y };
}

async function drop(page: Page): Promise<void> {
  await page.mouse.up();
  await settle(page);
}

// ---------------------------------------------------------------------------------------------
// 드롭 구역

test('the three zones of a block while dragging', async ({ page }) => {
  resetBlockIds();
  const m = (): Model => scene([proc('센서 읽기'), proc('값 보정'), proc('기록'), proc('전송')]);
  await open(page, m());
  const target = await blockBox(page, '값 보정');
  const source = await textAt(page, '전송');
  const shots: Shot[] = [];
  const spots: At[] = [];
  for (const dy of [4, target.height / 2, target.height - 4]) {
    await open(page, m());
    await pick(page, source);
    const at = { x: target.x + 60, y: target.y + dy };
    await carry(page, at);
    shots.push(await duringPng(page));
    spots.push(at);
    await page.mouse.up();
  }
  const [top, middle, bottom] = shots;
  if (top === undefined || middle === undefined || bottom === undefined) throw new Error('no shot');
  await stepStrip(
    page,
    'interaction-drag-zones.png',
    [
      {
        ...top,
        caption: '위쪽 8px: 그 블록의 앞',
        pointer: pointerAt(top, spots[0]?.x ?? 0, spots[0]?.y ?? 0),
      },
      {
        ...middle,
        caption: '가운데: 가까운 사이',
        pointer: pointerAt(middle, spots[1]?.x ?? 0, spots[1]?.y ?? 0),
      },
      {
        ...bottom,
        caption: '아래쪽 8px: 그 블록의 뒤',
        pointer: pointerAt(bottom, spots[2]?.x ?? 0, spots[2]?.y ?? 0),
      },
    ],
    [null, null],
  );
});

/** The zones of a block drawn as colour bands over a picture (the legend is in the document). */
async function zoneMap(
  page: Page,
  shot: Shot,
  bands: ReadonlyArray<{ box: Box; color: string }>,
  name: string,
): Promise<void> {
  const rects = bands
    .map(
      ({ box, color }) =>
        `<div style="position:absolute;left:${String(box.x - shot.x + 16)}px;top:${String(box.y - shot.y + 16)}px;width:${String(box.width)}px;height:${String(box.height)}px;background:${color};opacity:.55"></div>`,
    )
    .join('');
  const width = Math.max(shot.width + 32, 300);
  const height = shot.height + 32 + 56;
  await page.setViewportSize({ width: Math.ceil(width), height: Math.ceil(height) });
  await page.setContent(
    `<style>html,body{margin:0;background:#fff}</style>
     <div style="position:relative;width:${String(width)}px;height:${String(height)}px">
       <img src="data:image/png;base64,${shot.png.toString('base64')}" style="position:absolute;left:16px;top:16px;width:${String(shot.width)}px;height:${String(shot.height)}px;box-shadow:0 0 0 1px #d5dae2">
       ${rects}
       <div style="position:absolute;left:16px;top:${String(shot.height + 32)}px;font:600 13px/1.5 sans-serif;color:#1f2430">
         <div><span style="display:inline-block;width:14px;height:14px;margin-right:6px;vertical-align:-2px;background:#2f6fe0;opacity:.55"></span>파랑: 사이(그 요소의 앞 · 뒤)</div>
         <div><span style="display:inline-block;width:14px;height:14px;margin-right:6px;vertical-align:-2px;background:#f0a030;opacity:.55"></span>주황: 블록 위</div>
       </div>
     </div>`,
  );
  await page.waitForTimeout(200);
  await page.screenshot({ path: assetPath(name) });
  report(name, { width, height });
}

test('the zones of a block and of a fold region as colour bands', async ({ page }) => {
  resetBlockIds();
  const a = proc('센서 읽기');
  const b = proc('값 보정');
  await open(
    page,
    scene(
      [proc('시작'), a, b, proc('기록')],
      [{ id: 'f1', first: a.id, last: b.id, name: '점검' }],
    ),
  );
  const start = await blockBox(page, '시작');
  const region = await (async (): Promise<Box> => {
    await select(page, '점검');
    const box = await selectedBox(page);
    await deselect(page);
    return box;
  })();
  const last = await blockBox(page, '기록');
  const shot = await drawingPng(page);
  const blue = '#2f6fe0';
  const amber = '#f0a030';
  const stripe = (box: Box, top: number, height: number): Box => ({
    x: box.x + 1.5,
    y: box.y + top,
    width: box.width - 3,
    height,
  });
  await zoneMap(
    page,
    shot,
    [
      { box: stripe(start, 1.5, 8), color: blue },
      { box: stripe(start, 9.5, start.height - 3 - 16), color: amber },
      { box: stripe(start, start.height - 9.5, 8), color: blue },
      { box: stripe(region, 1.5, 18), color: blue },
      { box: stripe(region, region.height - 9.5, 8), color: blue },
      { box: stripe(last, 1.5, 8), color: blue },
      { box: stripe(last, 9.5, last.height - 3 - 16), color: amber },
      { box: stripe(last, last.height - 9.5, 8), color: blue },
    ],
    'interaction-drag-zones-map.png',
  );
});

// ---------------------------------------------------------------------------------------------
// 이동

test('move a block by dragging it', async ({ page }) => {
  resetBlockIds();
  const m = (): Model => scene([proc('센서 읽기'), proc('값 보정'), proc('기록'), proc('전송')]);
  await open(page, m());
  const from = await textAt(page, '센서 읽기');
  const gap = await blockBox(page, '전송');
  const before = await drawingPng(page);
  await pick(page, from);
  const to = { x: gap.x + 60, y: gap.y + 4 };
  await carry(page, to);
  const during = await duringPng(page);
  await drop(page);
  const after = await drawingPng(page);
  await stepStrip(
    page,
    'interaction-drag-move.png',
    [
      {
        ...before,
        caption: '「센서 읽기」를 누름',
        pointer: pointerAt(before, from.x, from.y, '누름'),
      },
      {
        ...during,
        caption: '끄는 동안: 줄이 놓일 자리, 원래 자리는 흐림',
        pointer: pointerAt(during, to.x, to.y),
      },
      { ...after, caption: '놓으면 그 자리로 이동하고 선택됨' },
    ],
    [{ label: '끌기' }, { label: '놓기' }],
  );
});

test('Esc cancels a drag', async ({ page }) => {
  resetBlockIds();
  await open(page, scene([proc('센서 읽기'), proc('값 보정'), proc('기록')]));
  const from = await textAt(page, '센서 읽기');
  const gap = await blockBox(page, '기록');
  await pick(page, from);
  const to = { x: gap.x + 20, y: gap.y + 4 };
  await carry(page, to);
  const during = await duringPng(page);
  await page.keyboard.press('Escape');
  await page.mouse.up();
  await settle(page);
  const after = await drawingPng(page);
  await stepStrip(
    page,
    'interaction-drag-cancel.png',
    [
      { ...during, caption: '끄는 중', pointer: pointerAt(during, to.x, to.y) },
      { ...after, caption: 'Esc: 아무것도 바뀌지 않음' },
    ],
    [{ keys: ['Esc'], label: '드래그 취소' }],
  );
});

// ---------------------------------------------------------------------------------------------
// 툴바의 블록 아이콘

async function iconAt(page: Page, id: string): Promise<At> {
  const box = await boxOf(page, `[data-command="${id}"]`);
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

test('drag a block icon between blocks, and onto a block to wrap it', async ({ page }) => {
  resetBlockIds();
  const m = (): Model =>
    scene([
      proc('센서 읽기'),
      ifBlock('온도 > 30', [proc('팬 켜기')], [proc('팬 끄기')]),
      proc('기록'),
    ]);
  await open(page, m());
  const gap = await blockBox(page, '기록');
  const icon = await iconAt(page, 'block.insert.while');
  await pick(page, icon);
  const to = { x: gap.x + 20, y: gap.y + 4 };
  await carry(page, to);
  const during = await duringPng(page);
  await drop(page);
  const after = await drawingPng(page);
  await stepStrip(
    page,
    'interaction-drag-icon-insert.png',
    [
      {
        ...during,
        caption: '툴바의 While 아이콘을 끌어 블록 사이로',
        pointer: pointerAt(during, to.x, to.y),
      },
      { ...after, caption: '놓으면 그 자리에 삽입하고 조건을 입력하게 함' },
    ],
    [{ label: '놓기' }],
  );

  await open(page, m());
  const target = await blockBox(page, '온도 > 30');
  await pick(page, await iconAt(page, 'block.insert.while'));
  const over = { x: target.x + 40, y: target.y + 18 };
  await carry(page, over);
  const wrapping = await duringPng(page);
  await drop(page);
  const wrapped = await drawingPng(page);
  await stepStrip(
    page,
    'interaction-drag-icon-wrap.png',
    [
      {
        ...wrapping,
        caption: '제어 블록 위(가운데)에 놓으려는 중: 테두리와 "While로 감싸기"',
        pointer: pointerAt(wrapping, over.x, over.y),
      },
      { ...wrapped, caption: '놓으면 그 블록을 While이 감쌈' },
    ],
    [{ label: '놓기' }],
  );
});

// ---------------------------------------------------------------------------------------------
// 분기 라벨 위

test('drop a block on a branch label: it becomes a new branch', async ({ page }) => {
  resetBlockIds();
  const m = (): Model =>
    scene([
      caseBlock('모드', [
        ['자동', [proc('제어 시작')]],
        ['수동', [proc('입력 대기')]],
        ['default', [proc('오류 기록')]],
      ]),
      proc('기록'),
    ]);
  await open(page, m());
  const from = await textAt(page, '기록');
  const label = await textAt(page, '수동');
  await pick(page, from);
  await carry(page, label);
  const during = await duringPng(page);
  await drop(page);
  const after = await drawingPng(page);
  await stepStrip(
    page,
    'interaction-drag-label.png',
    [
      {
        ...during,
        caption: '「기록」을 "수동" 라벨 위로: 테두리가 그 분기에',
        pointer: pointerAt(during, label.x, label.y),
      },
      { ...after, caption: '놓으면 오른쪽에 새 분기가 생겨 그 안에 들어감' },
    ],
    [{ label: '놓기' }],
  );
});

// ---------------------------------------------------------------------------------------------
// 접기 영역과 접힌 줄

test('drag a fold region by its name band', async ({ page }) => {
  resetBlockIds();
  const a = proc('센서 읽기');
  const b = proc('값 보정');
  const m = (): Model =>
    scene(
      [a, b, proc('기록'), proc('전송')],
      [{ id: 'f1', first: a.id, last: b.id, name: '점검' }],
    );
  await open(page, m());
  const band = await textAt(page, /점검/);
  const gap = await blockBox(page, '전송');
  const before = await drawingPng(page);
  await pick(page, band);
  const to = { x: gap.x + 60, y: gap.y + 4 };
  await carry(page, to);
  const during = await duringPng(page);
  await drop(page);
  const after = await drawingPng(page);
  await stepStrip(
    page,
    'interaction-drag-fold.png',
    [
      { ...before, caption: '이름 띠를 누름', pointer: pointerAt(before, band.x, band.y, '누름') },
      {
        ...during,
        caption: '영역 전체가 끌림. 곁은 영역 밖의 사이',
        pointer: pointerAt(during, to.x, to.y),
      },
      { ...after, caption: '영역이 안의 블록과 함께 이동' },
    ],
    [{ label: '끌기' }, { label: '놓기' }],
  );
});

test('beside a fold region: outside after it, or at its end inside', async ({ page }) => {
  resetBlockIds();
  const a = proc('센서 읽기');
  const b = proc('값 보정');
  const m = (): Model =>
    scene([a, b, proc('기록')], [{ id: 'f1', first: a.id, last: b.id, name: '점검' }]);
  await open(page, m());
  await select(page, '점검');
  const region = await selectedBox(page);
  await deselect(page);
  const source = await textAt(page, '기록');
  const shots: Shot[] = [];
  const spots: At[] = [];
  for (const up of [4, 13]) {
    await open(page, m());
    await pick(page, source);
    const at = { x: region.x + 60, y: region.y + region.height - up };
    await carry(page, at);
    shots.push(await duringPng(page));
    spots.push(at);
    await page.mouse.up();
  }
  const [outside, inside] = shots;
  if (outside === undefined || inside === undefined) throw new Error('no shot');
  await stepStrip(
    page,
    'interaction-drag-fold-edge.png',
    [
      {
        ...outside,
        caption: '안쪽 아래 8px: 영역의 뒤, 줄이 테두리 바깥',
        pointer: pointerAt(outside, spots[0]?.x ?? 0, spots[0]?.y ?? 0),
      },
      {
        ...inside,
        caption: '아래 끝에서 8 ~ 16px: 영역 안의 끝, 줄이 테두리 안쪽',
        pointer: pointerAt(inside, spots[1]?.x ?? 0, spots[1]?.y ?? 0),
      },
    ],
    [null],
  );
});

test('drag a folded row', async ({ page }) => {
  resetBlockIds();
  const w = loop('while', '재고가 남음', [proc('집는다'), proc('옮긴다'), proc('센다')]);
  const m = (): Model => scene([proc('준비'), w, proc('기록'), proc('전송')], [], [idOf(w)]);
  await open(page, m());
  const row = await textAt(page, /블록 3개/);
  const gap = await blockBox(page, '전송');
  const before = await drawingPng(page);
  await pick(page, row);
  const to = { x: gap.x + 60, y: gap.y + 4 };
  await carry(page, to);
  const during = await duringPng(page);
  await drop(page);
  const after = await drawingPng(page);
  await stepStrip(
    page,
    'interaction-drag-row.png',
    [
      { ...before, caption: '접힌 줄을 누름', pointer: pointerAt(before, row.x, row.y, '누름') },
      {
        ...during,
        caption: '본문의 블록 셋이 하나로 끌림',
        pointer: pointerAt(during, to.x, to.y),
      },
      { ...after, caption: '블록 셋이 함께 이동. While의 본문에는 빈 블록 하나가 남음' },
    ],
    [{ label: '끌기' }, { label: '놓기' }],
  );
});

// ---------------------------------------------------------------------------------------------
// 놓을 수 없는 곳, 펴 보인 호출 블록 곁

function peekScene(): { m: Model; call: string } {
  resetBlockIds();
  const call = callBlock('d2', 'order');
  const m = model(
    [
      {
        id: 'd1',
        body: [
          proc('주문 접수'),
          call,
          proc('완료 처리'),
          loop('while', '재고가 남음', [proc('집는다'), proc('옮긴다')]),
        ],
        folds: [],
      },
      {
        id: 'd2',
        head: { kind: 'method', text: '결제(order)' },
        body: [proc('카드를 검증한다'), proc('승인을 요청한다')],
        folds: [],
      },
    ],
    {},
    { opened: [[idOf(call)]] },
  );
  return { m, call: idOf(call) };
}

test('where a block cannot be dropped', async ({ page }) => {
  await open(page, peekScene().m);
  // A block of the loop dragged onto the loop's own body.
  const whileAt = await textAt(page, '재고가 남음');
  const inner = await textAt(page, '집는다');
  await pick(page, whileAt);
  await carry(page, inner);
  const itself = await duringPng(page);
  await page.mouse.up();
  await settle(page);
  await deselect(page);
  const source = await textAt(page, '주문 접수');
  const peeked = await textAt(page, '승인을 요청한다');
  await pick(page, source);
  await carry(page, peeked);
  const peek = await duringPng(page);
  await page.mouse.up();
  await settle(page);
  await stepStrip(
    page,
    'interaction-drag-refused.png',
    [
      {
        ...itself,
        caption: 'While을 자기 안쪽의 블록 위로',
        pointer: pointerAt(itself, inner.x, inner.y, '놓을 수 없음'),
      },
      {
        ...peek,
        caption: '펴 보인 블록(호출 블록 안) 위로',
        pointer: pointerAt(peek, peeked.x, peeked.y, '놓을 수 없음'),
      },
    ],
    [null],
  );
});

test('beside a peeked call block', async ({ page }) => {
  await open(page, peekScene().m);
  const source = await textAt(page, '재고가 남음');
  const band = await textAt(page, /결제/);
  await pick(page, source);
  const onBand = { x: band.x + 40, y: band.y };
  await carry(page, onBand);
  const front = await duringPng(page);
  await page.mouse.up();
  await open(page, peekScene().m);
  const tail = await textAt(page, '승인을 요청한다');
  await pick(page, await textAt(page, '재고가 남음'));
  const onEnd = { x: tail.x + 40, y: tail.y + 24 };
  await carry(page, onEnd);
  const back = await duringPng(page);
  await page.mouse.up();
  await stepStrip(
    page,
    'interaction-drag-peek.png',
    [
      {
        ...front,
        caption: '띠 위: 호출 블록의 앞',
        pointer: pointerAt(front, onBand.x, onBand.y),
      },
      {
        ...back,
        caption: '안쪽 아래 8px: 호출 블록의 뒤. 줄은 보라 테두리 바깥',
        pointer: pointerAt(back, onEnd.x, onEnd.y),
      },
    ],
    [null],
  );
});

// ---------------------------------------------------------------------------------------------
// 빈 곳에 끌어 놓아 새 Method로 빼기 (XM4)

/** The picture while dragging over empty space: the whole canvas part that holds the paper, the dashed box and the label. */
async function emptySpacePng(page: Page): Promise<Shot> {
  const paper = grow(await boxOf(page, '.ans-document'), -paperTrim);
  const canvas = await boxOf(page, '.ans-canvas');
  const clip = {
    x: Math.floor(paper.x),
    y: Math.floor(paper.y),
    width: Math.floor(Math.min(canvas.x + canvas.width, paper.x + 640) - paper.x),
    height: Math.floor(paper.height),
  };
  const png = await page.screenshot({ clip });
  return { png, width: clip.width, height: clip.height, x: clip.x, y: clip.y };
}

test('drop blocks on empty space: they become a new Method', async ({ page }) => {
  resetBlockIds();
  const m = (): Model =>
    model([
      {
        id: 'd1',
        head: { kind: 'event', text: 'main' },
        body: [proc('센서 읽기'), proc('값 보정'), proc('기록'), proc('전송')],
      },
    ]);
  await open(page, m());
  const first = await textAt(page, '값 보정');
  await select(page, '값 보정');
  await page.keyboard.press('v');
  await page.keyboard.press('j');
  await settle(page);
  const range = await drawingPng(page);
  const paperBox = await boxOf(page, '.ans-document');
  await pick(page, first);
  const to = { x: paperBox.x + paperBox.width + 160, y: paperBox.y + 90 };
  await carry(page, to);
  const during = await emptySpacePng(page);
  await drop(page);
  await page.keyboard.type('보정 기록');
  await page.keyboard.press('Enter');
  await settle(page);
  const after = await drawingPng(page);
  await stepStrip(
    page,
    'interaction-drag-extract.png',
    [
      { ...range, caption: '연속한 블록 둘을 선택' },
      {
        ...during,
        caption: '다이어그램 밖 빈 곳으로 끌면 커서 곁에 새 Method의 점선 상자',
        pointer: pointerAt(during, to.x, to.y),
      },
      { ...after, caption: '놓고 이름을 입력하면 새 Method로 빠지고 호출 블록이 남음' },
    ],
    [{ label: '끌기' }, { keys: [{ type: '보정 기록' }, 'Enter'], label: '놓고 이름 입력' }],
  );
});

// ---------------------------------------------------------------------------------------------
// 툴바의 호출 아이콘 (TB4)

test('drag the call icon: the list of Methods opens where it is dropped', async ({ page }) => {
  resetBlockIds();
  const m = (): Model =>
    model([
      { id: 'd1', body: [proc('센서 읽기'), proc('값 보정'), proc('기록')] },
      {
        id: 'd2',
        head: { kind: 'method', text: 'smooth(a, n)' },
        body: [proc('이동 평균을 낸다')],
      },
    ]);
  await open(page, m());
  const gap = await blockBox(page, '기록');
  const icon = await iconAt(page, 'block.insert.call');
  await pick(page, icon);
  const to = { x: gap.x + 20, y: gap.y + 4 };
  await carry(page, to);
  const during = await duringPng(page);
  await page.mouse.up();
  const menu = page.getByRole('menu', { name: '호출할 Method' });
  await expect(menu).toBeVisible();
  const menuBox = await menu.boundingBox();
  const list = await drawingPng(page, menuBox === null ? [] : [menuBox]);
  await page.keyboard.press('Enter');
  await settle(page);
  await page.keyboard.press('Escape');
  await settle(page);
  const after = await drawingPng(page);
  await stepStrip(
    page,
    'interaction-drag-call-icon.png',
    [
      {
        ...during,
        caption: '툴바의 호출 아이콘을 끌어 블록 사이로',
        pointer: pointerAt(during, to.x, to.y),
      },
      { ...list, caption: '놓은 자리에서 "호출할 Method" 목록이 열림' },
      { ...after, caption: '고른 Method를 호출하는 호출 블록이 들어감' },
    ],
    [{ label: '놓기' }, { keys: ['Enter'], label: 'smooth 선택' }],
  );
});
