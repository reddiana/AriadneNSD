// Pictures of moving the selection and of inserting from the keyboard (04-navigation-and-selection,
// "이동과 선택"), taken in the real app: the way the selection went, drawn over the diagram.
// Output: docs/02-ux-design/assets/interaction-move-*.png
//   pnpm --filter @ariadne-nsd/web exec playwright test -c playwright.doc-shots.config.ts interaction-move
import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';

import {
  caseBlock,
  deselect,
  drawingPng,
  ifBlock,
  loop,
  model,
  openModel,
  parallel,
  pathFigure,
  proc,
  resetBlockIds,
  editorBoxes,
  select,
  selectedBox,
  selectionText,
  settle,
  statusText,
  stepStrip,
} from './support';
import type { Box, Json, Model, PathPanel, PathSide, PathStop, Shot } from './support';

test.use({ viewport: { width: 1366, height: 1000 } });

function scene(body: Json[], folds: Json[] = [], folded: string[] = []): Model {
  return model([{ id: 'd1', body, folds }], {}, { folded });
}

async function open(page: Page, m: Model): Promise<void> {
  await openModel(page, m);
  await deselect(page);
}

type Travel = { stops: PathStop[]; texts: string[]; stay?: string };

/** The drawn texts inside a box (page coordinates), top to bottom: what the selected thing says. */
async function textIn(page: Page, box: Box): Promise<string> {
  const found = await page.locator('.ans-document text').evaluateAll(
    (nodes, area) =>
      nodes
        .map((node) => ({ rect: node.getBoundingClientRect(), text: node.textContent }))
        .filter(
          ({ rect }) =>
            rect.x + rect.width / 2 > area.x &&
            rect.x + rect.width / 2 < area.x + area.width &&
            rect.y + rect.height / 2 > area.y &&
            rect.y + rect.height / 2 < area.y + area.height,
        )
        .sort((a, b) => a.rect.y - b.rect.y || a.rect.x - b.rect.x)
        .map(({ text }) => text.trim()),
    box,
  );
  return found.join(' ');
}

/**
 * Selects what `from` says, presses `keys` one by one and notes where the selection stood each
 * time. A key that moves nothing is not a stop: it is told as `stay`.
 */
async function travel(
  page: Page,
  from: string | (() => Promise<void>),
  keys: ReadonlyArray<string>,
  side?: PathSide,
): Promise<Travel> {
  if (typeof from === 'string') await select(page, from);
  else await from();
  await settle(page);
  const sideOf = side === undefined ? {} : { side };
  const stops: PathStop[] = [{ box: await selectedBox(page), ...sideOf }];
  const texts = [
    `${await selectionText(page)}: ${await textIn(page, stops[0]?.box ?? ({} as Box))}`,
  ];
  let stay: string | undefined;
  for (const key of keys) {
    await page.keyboard.press(key);
    await page.waitForTimeout(80);
    const box = await selectedBox(page);
    const previous = stops[stops.length - 1]?.box ?? box;
    const same =
      Math.abs(box.x - previous.x) < 1 &&
      Math.abs(box.y - previous.y) < 1 &&
      Math.abs(box.width - previous.width) < 1 &&
      Math.abs(box.height - previous.height) < 1;
    if (same) {
      stay = label[key] ?? key;
      texts.push('(no move)');
      continue;
    }
    stops.push({ box, ...sideOf });
    texts.push(`${await selectionText(page)}: ${await textIn(page, box)}`);
  }
  // eslint-disable-next-line no-console -- the doc-shot run tells where the selection went
  console.log(`PATH ${texts.join(' | ')}`);
  return { stops, texts, ...(stay === undefined ? {} : { stay }) };
}

const label: Record<string, string> = {
  ArrowUp: '↑',
  ArrowDown: '↓',
  ArrowLeft: '←',
  ArrowRight: '→',
  'Control+ArrowUp': 'Ctrl+↑',
  'Control+ArrowDown': 'Ctrl+↓',
  'Control+ArrowLeft': 'Ctrl+←',
  'Control+ArrowRight': 'Ctrl+→',
  'Control+Shift+ArrowLeft': 'Ctrl+Shift+←',
  'Control+Shift+ArrowRight': 'Ctrl+Shift+→',
};
function keyLabels(keys: ReadonlyArray<string>): string[] {
  return keys.map((key) => label[key] ?? key);
}

function panel(
  shot: Shot,
  moved: Travel,
  keys: ReadonlyArray<string>,
  caption: string,
  extra: Partial<PathPanel> = {},
): PathPanel {
  const moving = keyLabels(keys).slice(0, moved.stops.length - 1);
  return {
    shot,
    stops: moved.stops,
    keys: moving,
    caption,
    ...(moved.stay === undefined ? {} : { stay: moved.stay }),
    ...extra,
  };
}

// ---------------------------------------------------------------------------------------------
// ↑ ↓

function branchScene(): Model {
  resetBlockIds();
  return scene([
    proc('시작'),
    ifBlock(
      '온도 > 30',
      [proc('팬 켜기'), proc('경고 표시')],
      [proc('팬 끄기'), proc('상태 기록')],
    ),
    proc('종료'),
  ]);
}

test('down and up around an If', async ({ page }) => {
  await open(page, branchScene());
  const shot = await drawingPng(page);
  const down = ['ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowDown'];
  const moved = await travel(page, '시작', down, 'left');
  const up = ['ArrowUp', 'ArrowUp'];
  const back = await travel(page, '팬 켜기', up, 'left');
  await pathFigure(page, 'interaction-move-vertical.png', [
    panel(shot, moved, down, '↓: 옆 분기로 넘어가지 않고 If의 다음 블록으로', { side: 'left' }),
    panel(shot, back, up, '↑: 분기의 첫 블록에서 분기 라벨, 한 번 더 누르면 If', { side: 'left' }),
  ]);
});

test('down at the bottom, and where nothing moves', async ({ page }) => {
  resetBlockIds();
  await open(
    page,
    scene([
      proc('준비'),
      loop('while', '재고가 남음', [proc('집는다'), proc('옮긴다'), proc('센다')]),
    ]),
  );
  const shot = await drawingPng(page);
  const down = ['ArrowDown', 'ArrowDown', 'ArrowDown'];
  const moved = await travel(page, '센다', down);
  resetBlockIds();
  await open(page, scene([proc('준비'), proc('읽기'), proc('종료')]));
  const flat = await drawingPng(page);
  const last = await travel(page, '종료', ['ArrowDown']);
  await pathFigure(page, 'interaction-move-bottom.png', [
    panel(shot, moved, down, '본문의 맨 아래에서 ↓: 부모 블록, 다시 ↓: 안의 첫 블록'),
    panel(flat, last, ['ArrowDown'], '맨 바깥 시퀀스의 마지막 블록에서 ↓'),
  ]);
});

test('up from below an If goes into its leftmost branch', async ({ page }) => {
  resetBlockIds();
  await open(
    page,
    scene([
      proc('시작'),
      ifBlock(
        '온도 > 30',
        [proc('팬 켜기'), ifBlock('습도 > 80', [proc('제습'), proc('배기')], [proc('대기')])],
        [proc('팬 끄기')],
      ),
      proc('종료'),
    ]),
  );
  const shot = await drawingPng(page);
  const moved = await travel(page, '종료', ['ArrowUp'], 'left');
  await pathFigure(page, 'interaction-move-up-into.png', [
    panel(
      shot,
      moved,
      ['ArrowUp'],
      'If 바로 아래에서 ↑: 가장 왼쪽 분기의 맨 아래 블록으로, 중첩이면 더 안으로',
      {
        side: 'left',
      },
    ),
  ]);
});

// ---------------------------------------------------------------------------------------------
// ← →

function oneIf(): Model {
  resetBlockIds();
  return scene([ifBlock('온도 > 30', [proc('팬 켜기')], [proc('팬 끄기')]), proc('기록')]);
}

test('left and right between the branches of an If', async ({ page }) => {
  await open(page, scene([ifBlock('온도 > 30', [proc('팬 켜기')], [proc('팬 끄기')])]));
  const bare = await drawingPng(page);
  const across = await travel(page, '팬 켜기', ['ArrowRight'], 'bottom');
  const out = await travel(page, '팬 켜기', ['ArrowLeft'], 'left');
  await open(page, oneIf());
  const shot = await drawingPng(page);
  const next = await travel(page, '팬 끄기', ['ArrowRight'], 'right');
  await pathFigure(page, 'interaction-move-branches.png', [
    panel(bare, across, ['ArrowRight'], '→: 옆 분기의 첫 블록'),
    panel(bare, out, ['ArrowLeft'], '맨 왼쪽 분기에서 ←: If'),
    panel(shot, next, ['ArrowRight'], '맨 오른쪽 분기에서 →: If의 다음 블록'),
  ]);
});

test('Ctrl and left or right leave the nearest If', async ({ page }) => {
  resetBlockIds();
  await open(
    page,
    scene([
      ifBlock(
        '네트워크 연결',
        [ifBlock('암호화', [proc('TLS 전송')], [proc('평문 전송')])],
        [proc('오프라인 큐')],
      ),
    ]),
  );
  const shot = await drawingPng(page);
  const keys = ['ArrowRight', 'Control+ArrowRight'];
  const moved = await travel(page, 'TLS 전송', keys, 'bottom');
  await pathFigure(page, 'interaction-move-ctrl-lr.png', [
    panel(shot, moved, keys, '안쪽 If에 옆 분기가 없으면 Ctrl+→는 한 단계 바깥 If의 옆 분기로'),
  ]);
});

test('left and right where the parent is not a branch', async ({ page }) => {
  resetBlockIds();
  await open(page, scene([loop('while', '재고가 남음', [proc('집는다'), proc('옮긴다')])]));
  const shot = await drawingPng(page);
  const out = await travel(page, '집는다', ['ArrowLeft'], 'left');
  const into = await travel(page, '재고가 남음', ['ArrowRight'], 'left');
  await pathFigure(page, 'interaction-move-loop-lr.png', [
    panel(shot, out, ['ArrowLeft'], '반복 블록의 본문에서 ←: 반복 블록'),
    panel(shot, into, ['ArrowRight'], '반복 블록에서 →: 첫 안쪽 블록'),
  ]);
});

test('left and right between the branches of a parallel block', async ({ page }) => {
  resetBlockIds();
  await open(
    page,
    scene([
      parallel('', [[proc('센서 읽기')], [proc('모터 구동')], [proc('로그 기록')]]),
      proc('종료'),
    ]),
  );
  const shot = await drawingPng(page);
  const keys = ['ArrowRight', 'ArrowRight', 'ArrowRight'];
  const moved = await travel(
    page,
    async () => {
      await select(page, '센서 읽기');
      await page.keyboard.press('ArrowUp');
    },
    keys,
    'top',
  );
  // Not drawn: what the arrow keys do at the ends of a parallel block, from a block inside.
  await travel(page, '로그 기록', ['ArrowRight']);
  await travel(page, '센서 읽기', ['ArrowLeft']);
  await pathFigure(page, 'interaction-move-parallel.png', [
    panel(shot, moved, keys, '분기 칸 전체를 선택하며 →로 옆 분기를 지남'),
  ]);
});

// ---------------------------------------------------------------------------------------------
// Ctrl + ↑ ↓

test('Ctrl and up or down jump over a control block', async ({ page }) => {
  await open(page, branchScene());
  const shot = await drawingPng(page);
  const down = ['Control+ArrowDown', 'Control+ArrowDown'];
  const chain = await travel(page, '시작', down, 'left');
  const up = await travel(page, '팬 켜기', ['Control+ArrowUp'], 'left');
  await pathFigure(page, 'interaction-move-ctrl-ud.png', [
    panel(shot, chain, down, 'Ctrl+↓: If 전체를 한 단위로 건너뜀'),
    panel(shot, up, ['Control+ArrowUp'], '분기의 첫 블록에서 Ctrl+↑: If 전체'),
  ]);
});

// ---------------------------------------------------------------------------------------------
// Folded things and name bands

function region(first: Json, last: Json, name: string, at: string): Json {
  return { id: at, first: first.id, last: last.id, name };
}

test('down through folded lines, folded cells and name bands', async ({ page }) => {
  const make = (bands: boolean): Model => {
    resetBlockIds();
    const read = proc('읽기');
    const fix = proc('보정');
    const save = proc('저장');
    const send = proc('전송');
    const spin = loop('while', '재고가 남음', [proc('집는다'), proc('옮긴다')]);
    const m = scene(
      [proc('시작'), read, fix, spin, save, send],
      [region(read, fix, '준비', 'f1'), region(save, send, '마무리', 'f2')],
      [spin.id as string, 'f2'],
    );
    m.view.bands = bands;
    return m;
  };
  const keys = ['ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowDown'];
  await open(page, make(true));
  const withBands = await drawingPng(page);
  const first = await travel(page, '시작', keys);
  await open(page, make(false));
  const withoutBands = await drawingPng(page);
  const second = await travel(page, '시작', keys.slice(0, 5));
  await pathFigure(page, 'interaction-move-fold-stops.png', [
    panel(withBands, first, keys, '이름 띠가 켜짐: 이름 띠도 한 칸, 접힌 줄과 접힌 칸은 블록 하나'),
    panel(withoutBands, second, keys.slice(0, 5), '이름 띠를 끔: 멈추지 않음'),
  ]);
});

// ---------------------------------------------------------------------------------------------
// Other diagrams

test('to the next diagram', async ({ page }) => {
  const two = (): Model => {
    resetBlockIds();
    return model([
      { id: 'd1', head: { kind: 'event', text: '타이머' }, body: [proc('tick++')] },
      { id: 'd2', head: { kind: 'method', text: '평균(a)' }, body: [proc('합 ← 0')] },
    ]);
  };
  await open(page, two());
  const shot = await drawingPng(page);
  const toHead = async (): Promise<void> => {
    await select(page, 'tick++');
    await page.keyboard.press('ArrowUp');
  };
  const moved = await travel(page, toHead, ['ArrowRight'], 'top');
  await pathFigure(page, 'interaction-move-diagrams.png', [
    panel(shot, moved, ['ArrowRight'], '헤더에서 →: 다이어그램의 순서대로 다음 헤더'),
  ]);
});

// ---------------------------------------------------------------------------------------------
// Insert from the keyboard

function methodScene(): Model {
  resetBlockIds();
  return model([
    {
      id: 'd1',
      head: { kind: 'method', text: '평균(a, n)' },
      body: [proc('합 ← 0'), proc('평균 ← 합 / n')],
    },
  ]);
}

test('insert below a header and above it', async ({ page }) => {
  const toHeader = async (): Promise<void> => {
    await open(page, methodScene());
    await select(page, '합 ← 0');
    await page.keyboard.press('ArrowUp');
    await settle(page);
    expect(await selectionText(page)).toContain('Method 헤더');
  };
  await toHeader();
  const before = await drawingPng(page);
  await page.keyboard.press('o');
  await settle(page);
  const inserted = await drawingPng(page, await editorBoxes(page));
  await stepStrip(
    page,
    'interaction-move-head-below.png',
    [
      { ...before, caption: '헤더를 선택' },
      { ...inserted, caption: '본문의 맨 앞에 새 블록. 바로 입력' },
    ],
    [{ keys: ['o'], label: '아래에 삽입' }],
  );

  await toHeader();
  const again = await drawingPng(page);
  await page.keyboard.press('Shift+o');
  await settle(page);
  const note = await statusText(page);
  // eslint-disable-next-line no-console -- the doc-shot run tells the notice
  console.log(`NOTE head-above: ${note}`);
  expect(note).not.toBe('');
  const refused = await drawingPng(page);
  await stepStrip(
    page,
    'interaction-move-head-above.png',
    [
      { ...again, caption: '헤더를 선택' },
      { ...refused, caption: '헤더의 위에는 삽입하지 않고 알림', note },
    ],
    [{ keys: ['Shift+O'], label: '위에 삽입' }],
  );
});

test('insert next to an empty block', async ({ page }) => {
  const toEmpty = async (): Promise<void> => {
    resetBlockIds();
    await open(page, scene([proc('읽기'), proc('')]));
    await select(page, '읽기');
    await page.keyboard.press('ArrowDown');
    await settle(page);
  };
  await toEmpty();
  const empty = await drawingPng(page);
  await page.keyboard.press('a');
  await page.keyboard.press('i');
  await settle(page);
  expect(await selectionText(page)).toContain('If 블록');
  const replaced = await drawingPng(page, await editorBoxes(page));
  await toEmpty();
  await page.keyboard.press('o');
  await settle(page);
  const below = await drawingPng(page, await editorBoxes(page));
  await stepStrip(
    page,
    'interaction-move-empty.png',
    [
      { ...empty, caption: '빈 블록을 선택' },
      { ...replaced, caption: '빈 블록이 If로 바뀜' },
      { ...empty, caption: '같은 빈 블록에서' },
      { ...below, caption: '처리는 아래에 삽입. 빈 블록은 그대로' },
    ],
    [{ keys: ['a', 'i'], label: 'If 삽입' }, null, { keys: ['o'], label: '아래에 삽입' }],
  );
});

test('insert at the end of a fold region', async ({ page }) => {
  const make = (): Model => {
    resetBlockIds();
    const read = proc('읽기');
    const fix = proc('보정');
    return scene([proc('시작'), read, fix, proc('종료')], [region(read, fix, '준비', 'f1')]);
  };
  await open(page, make());
  await select(page, '보정');
  const last = await drawingPng(page);
  await page.keyboard.press('o');
  await settle(page);
  const inside = await drawingPng(page, await editorBoxes(page));
  await open(page, make());
  await select(page, '준비');
  const band = await drawingPng(page);
  await page.keyboard.press('o');
  await settle(page);
  const outside = await drawingPng(page, await editorBoxes(page));
  await stepStrip(
    page,
    'interaction-move-fold-end.png',
    [
      { ...last, caption: '영역의 끝 블록을 선택' },
      { ...inside, caption: '새 블록이 영역 안에' },
      { ...band, caption: '영역 전체(이름 띠)를 선택' },
      { ...outside, caption: '새 블록이 영역 밖에' },
    ],
    [{ keys: ['o'], label: '아래에 삽입' }, null, { keys: ['o'], label: '아래에 삽입' }],
  );
});

// ---------------------------------------------------------------------------------------------
// Letting go of the selection

test('Esc goes out one level at a time, then lets go of the selection', async ({ page }) => {
  resetBlockIds();
  await open(page, scene([proc('읽기'), loop('while', '남은 줄', [proc('보정')]), proc('기록')]));
  await select(page, '보정');
  const shots: Shot[] = [await drawingPng(page)];
  let note = '';
  for (let press = 0; press < 4; press += 1) {
    await page.keyboard.press('Escape');
    await settle(page);
    if (press === 2) {
      note = await statusText(page);
      // eslint-disable-next-line no-console -- the doc-shot run tells the notice
      console.log(`NOTE esc: ${note}`);
    }
    shots.push(await drawingPng(page));
  }
  const [picked, loopShot, body, again, cleared] = shots;
  if (
    picked === undefined ||
    loopShot === undefined ||
    body === undefined ||
    again === undefined ||
    cleared === undefined
  ) {
    throw new Error('no shots');
  }
  await stepStrip(
    page,
    'interaction-move-esc.png',
    [
      { ...picked, caption: '블록을 선택' },
      { ...loopShot, caption: '상위 블록' },
      { ...body, caption: '본문 전부' },
      { ...again, caption: '더 위가 없음: 알림', note },
      { ...cleared, caption: '선택이 풀림' },
    ],
    [
      { keys: ['Esc'], label: '첫 번째' },
      { keys: ['Esc'], label: '두 번째' },
      { keys: ['Esc'], label: '세 번째' },
      { keys: ['Esc'], label: '네 번째' },
    ],
  );
});

// ---------------------------------------------------------------------------------------------
// Branch labels and ranges

test('left and right between branch labels', async ({ page }) => {
  resetBlockIds();
  await open(
    page,
    scene([
      caseBlock('명령', [
        ['START', [proc('시작한다')]],
        ['STOP', [proc('멈춘다')]],
        ['PAUSE', [proc('쉰다')]],
      ]),
    ]),
  );
  const labels = ['START', 'STOP', 'PAUSE'];
  const shots: Shot[] = [];
  for (const [index, name] of labels.entries()) {
    if (index === 0) await select(page, name);
    else await page.keyboard.press('ArrowRight');
    await settle(page);
    expect(await selectionText(page)).toContain(name);
    shots.push(await drawingPng(page));
  }
  const [a, b, c] = shots;
  if (a === undefined || b === undefined || c === undefined) throw new Error('no shots');
  await stepStrip(
    page,
    'interaction-move-labels.png',
    [
      { ...a, caption: '분기 라벨을 선택' },
      { ...b, caption: '옆 분기의 라벨' },
      { ...c, caption: '그 옆 분기의 라벨' },
    ],
    [
      { keys: ['→'], label: '오른쪽' },
      { keys: ['→'], label: '오른쪽' },
    ],
  );
});

test('Shift and up or down widens the range', async ({ page }) => {
  resetBlockIds();
  await open(
    page,
    scene([proc('단계 1'), proc('단계 2'), proc('단계 3'), proc('단계 4'), proc('단계 5')]),
  );
  await select(page, '단계 2');
  const one = await drawingPng(page);
  await page.keyboard.press('Shift+ArrowDown');
  await page.keyboard.press('Shift+ArrowDown');
  await settle(page);
  const three = await drawingPng(page);
  await page.keyboard.press('Shift+ArrowUp');
  await settle(page);
  const back = await drawingPng(page);
  await stepStrip(
    page,
    'interaction-move-range.png',
    [
      { ...one, caption: '블록 하나를 선택' },
      { ...three, caption: '아래로 두 칸 넓힘' },
      { ...back, caption: '반대로 누르면 한 칸 줄어듦' },
    ],
    [
      { keys: ['Shift+↓', 'Shift+↓'], label: '범위 넓히기' },
      { keys: ['Shift+↑'], label: '범위 줄이기' },
    ],
  );
});

test('the range stays inside one parent', async ({ page }) => {
  resetBlockIds();
  await open(
    page,
    scene([
      proc('시작'),
      ifBlock('온도 > 30', [proc('팬 켜기'), proc('경고 표시')], [proc('팬 끄기')]),
      proc('종료'),
    ]),
  );
  await select(page, '팬 켜기');
  const one = await drawingPng(page);
  await page.keyboard.press('Shift+ArrowDown');
  await settle(page);
  const two = await drawingPng(page);
  await page.keyboard.press('Shift+ArrowDown');
  await settle(page);
  const three = await drawingPng(page);
  const note = await statusText(page);
  // eslint-disable-next-line no-console -- the doc-shot run tells what stayed
  console.log(`RANGE ${await selectionText(page)} | ${note}`);
  await stepStrip(
    page,
    'interaction-move-range-parent.png',
    [
      { ...one, caption: '분기 안의 블록을 선택' },
      { ...two, caption: '같은 분기 안에서 넓힘' },
      { ...three, caption: '분기의 끝에서 더 누르면 넓어지지 않음', note },
    ],
    [
      { keys: ['Shift+↓'], label: '범위 넓히기' },
      { keys: ['Shift+↓'], label: '범위 넓히기' },
    ],
  );
});

// ---------------------------------------------------------------------------------------------
// Esc: one level outward (ES1)

test('Esc selects one level outward, up to the header', async ({ page }) => {
  resetBlockIds();
  await open(
    page,
    model([
      {
        id: 'd1',
        head: { kind: 'method', text: '냉각 제어' },
        body: [
          proc('센서 읽기'),
          loop('while', '켜져 있는 동안', [
            ifBlock('온도 > 30', [proc('팬 켜기')], [proc('팬 끄기')]),
          ]),
          proc('기록'),
        ],
      },
    ]),
  );
  await select(page, '팬 켜기');
  const panels: { shot: Shot; caption: string }[] = [];
  const captions = [
    '블록 하나를 선택',
    'Esc: 그것을 담은 If',
    'Esc: 그것을 담은 While',
    'Esc: 맨 바깥 블록이므로 본문 전부',
    'Esc: 본문 전부의 바깥, 헤더',
  ];
  for (const [index, caption] of captions.entries()) {
    if (index > 0) await page.keyboard.press('Escape');
    await settle(page);
    panels.push({ shot: await drawingPng(page), caption });
  }
  await stepStrip(
    page,
    'interaction-move-esc-parent.png',
    panels.map(({ shot, caption }) => ({ ...shot, caption })),
    [
      { keys: ['Esc'], label: '한 단계 바깥' },
      { keys: ['Esc'], label: '한 단계 바깥' },
      { keys: ['Esc'], label: '한 단계 바깥' },
      { keys: ['Esc'], label: '한 단계 바깥' },
    ],
  );
});
