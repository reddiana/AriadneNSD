// The user guide's pictures for the reference part (DR-0020), taken in the real app, one run per
// screen language (playwright.manual.config.ts). Output goes to apps/manual/img/<lang>/ref-*.png.
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';

import type { Locale } from '@ariadne-nsd/core';
import { isLocale } from '@ariadne-nsd/core';

import { drawnText, openApp, skipWelcome } from '../e2e/support';

test.use({ viewport: { width: 1100, height: 700 } });

const manualDirectory = new URL('../../manual/', import.meta.url);

function lang(): Locale {
  const name = test.info().project.name;
  return isLocale(name) ? name : 'en';
}

/** What the menu shots type and click, in each screen language. */
const words: Readonly<Record<Locale, { step: string; file: string; wrap: string }>> = {
  en: { step: 'step', file: 'File', wrap: 'wrap' },
  ko: { step: '처리', file: '파일', wrap: '감싸' },
  de: { step: 'Schritt', file: 'Datei', wrap: 'umschl' },
};

/** The words inside the example diagrams, in each screen language (M107). */
const said: Readonly<
  Record<
    Locale,
    {
      edit: string;
      even: string;
      odd: string;
      liftoff: string;
      or: string;
      ask: string;
      quit: string;
      bye: string;
    }
  >
> = {
  en: {
    edit: 'Edit',
    even: 'even',
    odd: 'odd',
    liftoff: 'Liftoff!',
    or: 'or',
    ask: 'a number from 1 to 100',
    quit: 'quit',
    bye: 'Goodbye',
  },
  ko: {
    edit: '편집하기',
    even: '짝수',
    odd: '홀수',
    liftoff: '발사!',
    or: '또는',
    ask: '1에서 100 사이의 수',
    quit: '끝',
    bye: '안녕히 가세요',
  },
  de: {
    edit: 'Bearbeiten',
    even: 'gerade',
    odd: 'ungerade',
    liftoff: 'Start!',
    or: 'oder',
    ask: 'eine Zahl von 1 bis 100',
    quit: 'ende',
    bye: 'Auf Wiedersehen',
  },
};

// ---------------------------------------------------------------------------------------------
// Example diagrams as model JSON, opened through a share link (M107: beginners' examples taken
// from teaching material, every block with something in it).

type Json = Record<string, unknown>;
let lastId = 0;
function nextId(prefix: string): string {
  lastId += 1;
  return `${prefix}${String(lastId)}`;
}
const step = (text: string): Json => ({ id: nextId('b'), kind: 'process', text });
const branch = (body: Json[], label?: string): Json => ({
  id: nextId('r'),
  ...(label === undefined ? {} : { label }),
  body,
});
const ifBlock = (text: string, yes: Json[], no: Json[]): Json => ({
  id: nextId('b'),
  kind: 'if',
  text,
  yes: branch(yes),
  no: branch(no),
});
const caseBlock = (
  text: string,
  arms: ReadonlyArray<readonly [string, Json[]]>,
  otherwise: Json[],
): Json => ({
  id: nextId('b'),
  kind: 'case',
  text,
  arms: arms.map(([label, body]) => branch(body, label)),
  otherwise: branch(otherwise),
});
const loop = (kind: 'while' | 'doWhile', text: string, body: Json[]): Json => ({
  id: nextId('b'),
  kind,
  text,
  body,
});
const endless = (body: Json[]): Json => ({ id: nextId('b'), kind: 'endless', body });
const exit = (text: string): Json => ({ id: nextId('b'), kind: 'exit', text });

/** Opens one diagram of `body` in the editor: a share link opens in view mode, Edit leaves it. */
async function open(page: Page, body: Json[]): Promise<void> {
  const model = {
    format: 'ariadne-nsd',
    version: 2,
    settings: { textKind: 'plain', theme: 'default', headStyle: 'title', locale: lang() },
    diagrams: [{ id: 'd1', body }],
    view: { folded: [], opened: [], bands: true, resultSymbol: '←' },
  };
  lastId = 0;
  await skipWelcome(page);
  const envelope = JSON.stringify({ name: 'example.ns.svg', model });
  await page.goto('about:blank');
  await page.goto(`./#ns1.u.${encodeURIComponent(envelope)}`);
  await expect(page.locator('html')).toHaveAttribute('data-ready', 'true');
  await page.locator('.ans-viewbar').getByRole('button', { name: said[lang()].edit }).click();
  await expect(page.locator('.ans-toolbar')).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
}

/** Clicks a drawn text: selects its block. */
async function pick(page: Page, text: string): Promise<void> {
  await drawnText(page, text).click();
  // Away from the block, so the picture shows no hover outline.
  await page.mouse.move(page.viewportSize()?.width ?? 0, 300);
}

/** Lets go of the selection (Esc goes one level outward until nothing is selected). */
async function deselect(page: Page): Promise<void> {
  const canvas = page.locator('.ans-canvas[tabindex]');
  await canvas.focus();
  for (let i = 0; i < 8; i++) {
    if (!(await canvas.evaluate((element) => element.classList.contains('ans-has-selection')))) {
      break;
    }
    await page.keyboard.press('Escape');
  }
  await canvas.evaluate((element) => {
    (element as HTMLElement).blur();
  });
  await page.mouse.move(page.viewportSize()?.width ?? 0, 300);
}

async function pathOf(name: string): Promise<string> {
  const directory = new URL(`img/${lang()}/`, manualDirectory);
  await mkdir(directory, { recursive: true });
  return fileURLToPath(new URL(`ref-${name}.png`, directory));
}

/** Saves the diagrams with a margin, or the whole window. */
async function shot(page: Page, name: string, whole = false): Promise<void> {
  await page.waitForTimeout(300);
  if (whole) {
    await page.screenshot({ path: await pathOf(name) });
    return;
  }
  const box = await page.locator('.ans-document').boundingBox();
  if (box === null) throw new Error('the document is not on the screen');
  const pad = 20;
  await page.screenshot({
    path: await pathOf(name),
    clip: {
      x: box.x - pad,
      y: box.y - pad,
      width: box.width + 2 * pad,
      height: box.height + 2 * pad,
    },
  });
}

async function type(page: Page, text: string): Promise<void> {
  await expect(page.locator('.ans-inline-editor')).toBeFocused();
  await page.keyboard.type(text);
  await page.keyboard.press('Enter');
}

async function press(page: Page, ...keys: ReadonlyArray<string>): Promise<void> {
  for (const key of keys) await page.keyboard.press(key);
}

test('insert hint', async ({ page }) => {
  await openApp(page);
  await page.keyboard.press('Enter');
  await type(page, 'n ← read()');
  // `a` and a pause shows the block kinds.
  await page.keyboard.press('a');
  await page.waitForTimeout(600);
  await shot(page, 'insert-hint', true);
});

test('blocks: one small example each', async ({ page }) => {
  const s = said[lang()];
  await open(page, [
    step('n ← read()'),
    ifBlock('n mod 2 = 0', [step(`print("${s.even}")`)], [step(`print("${s.odd}")`)]),
  ]);
  await deselect(page);
  await shot(page, 'if');
  await open(page, [
    step('score ← read()'),
    caseBlock(
      'score div 10',
      [
        ['10, 9', [step('print("A")')]],
        ['8', [step('print("B")')]],
      ],
      [step('print("F")')],
    ),
  ]);
  await deselect(page);
  await shot(page, 'case');
  await open(page, [
    step('n ← 10'),
    loop('while', 'n > 0', [step('print(n)'), step('n ← n − 1')]),
    step(`print("${s.liftoff}")`),
  ]);
  await deselect(page);
  await shot(page, 'while');
  await open(page, [
    loop('doWhile', `n < 1 ${s.or} n > 100`, [step(`print("${s.ask}")`), step('n ← read()')]),
    step('print(n)'),
  ]);
  await deselect(page);
  await shot(page, 'dowhile');
  await open(page, [
    endless([
      step('cmd ← read()'),
      ifBlock(`cmd = "${s.quit}"`, [exit('break')], [step('run(cmd)')]),
    ]),
    step(`print("${s.bye}")`),
  ]);
  await deselect(page);
  await shot(page, 'loop-exit');
});

test('wrap in an If', async ({ page }) => {
  await open(page, [step('x ← read()'), step('y ← 100 / x'), step('print(y)')]);
  await pick(page, 'print(y)');
  await page.keyboard.press('Shift+ArrowUp');
  await shot(page, 'wrap-before');
  await press(page, 's', 'i');
  await type(page, 'x ≠ 0');
  await deselect(page);
  await shot(page, 'wrap-after');
});

test('insert a branch', async ({ page }) => {
  await open(page, [
    step('score ← read()'),
    caseBlock(
      'score div 10',
      [
        ['10, 9', [step('grade ← "A"')]],
        ['8', [step('grade ← "B"')]],
      ],
      [step('grade ← "F"')],
    ),
  ]);
  // The branch label 8: its first block, then up.
  await pick(page, 'grade ← "B"');
  await page.keyboard.press('k');
  await shot(page, 'branch-label');
  await page.keyboard.press('o');
  await type(page, '7');
  await shot(page, 'branch-added');
});

test('move a block', async ({ page }) => {
  await openApp(page);
  await page.keyboard.press('Enter');
  await type(page, 'a');
  for (const text of ['b', 'c']) {
    await page.keyboard.press('o');
    await type(page, text);
  }
  await shot(page, 'move-before');
  await page.keyboard.press('Alt+k');
  await shot(page, 'move-after');
});

test('an example with an Event, a Method and a call', async ({ page }) => {
  await openApp(page);
  await page.locator('.ans-toolbar [data-command="help.examples"]').click();
  await page.locator('[data-example="binary-search"]').click();
  await page.waitForTimeout(500);
  await shot(page, 'event-method');
});

test('menus: file, context menu, command palette', async ({ page }) => {
  await openApp(page);
  await page.keyboard.press('Enter');
  await type(page, words[lang()].step);
  await page.getByRole('menubar').getByText(words[lang()].file, { exact: true }).click();
  await shot(page, 'file-menu', true);
  await page.keyboard.press('Escape');
  await page.locator('.ans-canvas[tabindex]').focus();
  await page.keyboard.press('Shift+F10');
  await shot(page, 'context-menu', true);
  await page.keyboard.press('Escape');
  await page.keyboard.press('Control+Shift+P');
  await page.keyboard.type(words[lang()].wrap);
  await shot(page, 'palette', true);
});
