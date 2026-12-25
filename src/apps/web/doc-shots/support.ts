// Shared helpers of the doc-shot scripts: models, the app, boxes, screenshots, strips.
import { inflateRawSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';

import type { Browser, Page } from '@playwright/test';
import { expect } from '@playwright/test';

import { drawnText, openApp, skipWelcome } from '../e2e/support';

const assets = new URL('../../../../docs/02-ux-design/assets/', import.meta.url);

export function assetPath(name: string): string {
  return fileURLToPath(new URL(name, assets));
}

// ---------------------------------------------------------------------------------------------
// Models

export type Json = Record<string, unknown>;
export type Model = {
  settings: Json;
  diagrams: { id: string; head?: Json; body: Json[]; folds?: Json[] }[];
  view: { folded: string[]; opened: string[][]; bands: boolean; resultSymbol: string };
} & Json;

let blockId = 0;
export function resetBlockIds(): void {
  blockId = 0;
}
export function id(prefix: string): string {
  blockId += 1;
  return `${prefix}${String(blockId)}`;
}
export function proc(text: string): Json {
  return { id: id('b'), kind: 'process', text };
}
export function loop(kind: 'while' | 'doWhile', text: string, body: Json[]): Json {
  return { id: id('b'), kind, text, body };
}
export function ifBlock(
  text: string,
  yes: Json[],
  no: Json[],
  labels: { yes?: string; no?: string } = {},
): Json {
  return {
    id: id('b'),
    kind: 'if',
    text,
    yes: { id: id('r'), ...(labels.yes === undefined ? {} : { label: labels.yes }), body: yes },
    no: { id: id('r'), ...(labels.no === undefined ? {} : { label: labels.no }), body: no },
  };
}
export function caseBlock(text: string, arms: ReadonlyArray<readonly [string, Json[]]>): Json {
  const branches = arms.filter(([label]) => label !== 'default');
  const fallback = arms.find(([label]) => label === 'default');
  return {
    id: id('b'),
    kind: 'case',
    text,
    arms: branches.map(([label, body]) => ({ id: id('r'), label, body })),
    ...(fallback === undefined ? {} : { otherwise: { id: id('r'), body: fallback[1] } }),
  };
}

export function endless(body: Json[]): Json {
  return { id: id('b'), kind: 'endless', body };
}
export function exitBlock(text: string): Json {
  return { id: id('b'), kind: 'exit', text };
}
export function parallel(text: string, branches: Json[][]): Json {
  return {
    id: id('b'),
    kind: 'parallel',
    text,
    branches: branches.map((body) => ({ id: id('r'), body })),
  };
}
/** A call of the Method of diagram `diagram` (`d2`), or of a name (`{ name: 'printf' }`). */
export function callBlock(target: string | { name: string }, args = '', result = ''): Json {
  return {
    id: id('b'),
    kind: 'call',
    target:
      typeof target === 'string'
        ? { kind: 'local', diagram: target }
        : { kind: 'named', ...target },
    args,
    result,
  };
}

export function model(
  diagrams: Model['diagrams'],
  settings: Json = {},
  view: Partial<Model['view']> = {},
): Model {
  return {
    format: 'ariadne-nsd',
    version: 2,
    settings: {
      textKind: 'plain',
      theme: 'default',
      headStyle: 'title',
      locale: 'ko',
      ...settings,
    },
    diagrams,
    view: { folded: [], opened: [], bands: true, resultSymbol: '←', ...view },
  };
}

/** A copy of an example as the app builds it (Korean, header as the user chose: "title"). */
export async function exampleModel(browser: Browser, exampleId: string): Promise<Model> {
  const context = await browser.newContext({ locale: 'ko-KR' });
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  const page = await context.newPage();
  await openApp(page);
  await page.locator('.ans-toolbar [data-command="help.examples"]').click();
  await page.locator(`[data-example="${exampleId}"]`).click();
  await page.waitForTimeout(300);
  await page.getByRole('button', { name: '파일' }).click();
  await page.getByRole('menuitem', { name: '공유 링크 복사' }).click();
  await expect(page.locator('.ans-statusbar')).toContainText('공유 링크');
  const link = await page.evaluate(() => navigator.clipboard.readText());
  await context.close();
  const packed = link.split('#ns1.d.')[1] ?? '';
  const envelope = JSON.parse(
    inflateRawSync(Buffer.from(packed, 'base64url')).toString('utf8'),
  ) as {
    model: Model;
  };
  return envelope.model;
}

/** Every block, branch and fold region of a model, depth first. */
export function walk(value: unknown, visit: (node: Json) => void): void {
  if (Array.isArray(value)) {
    for (const item of value) walk(item, visit);
    return;
  }
  if (value !== null && typeof value === 'object') {
    visit(value as Json);
    for (const child of Object.values(value)) walk(child, visit);
  }
}

export function find(m: Model, test: (node: Json) => boolean): Json {
  let found: Json | undefined;
  walk(m.diagrams, (node) => {
    if (found === undefined && test(node)) found = node;
  });
  if (found === undefined) throw new Error('no such node in the model');
  return found;
}

// ---------------------------------------------------------------------------------------------
// The app

/** Opens `m` in the editor (a share link opens in view mode; "편집하기" leaves it). */
export async function openModel(page: Page, m: Model, name = '예제.ns.svg'): Promise<void> {
  await skipWelcome(page);
  const envelope = JSON.stringify({ name, model: m });
  // A fresh load each time: on an open page a new fragment is a hash change, not a new start.
  await page.goto('about:blank');
  await page.goto(`./#ns1.u.${encodeURIComponent(envelope)}`);
  await expect(page.locator('html')).toHaveAttribute('data-ready', 'true');
  // In a window as narrow as a phone's, the card about view mode lies over the bar's button.
  const intro = page.getByTestId('view-intro');
  if (await intro.isVisible()) {
    await intro.locator('.ans-view-intro-close').click();
    await expect(intro).toBeHidden();
  }
  await page.locator('.ans-viewbar').getByRole('button', { name: '편집하기' }).click();
  await expect(page.locator('.ans-toolbar')).toBeVisible();
  await settle(page);
}

/** Waits for the fonts and a redraw, and parks the mouse where it shows no hover. */
export async function settle(page: Page): Promise<void> {
  await page.mouse.move(page.viewportSize()?.width ?? 0, 300);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(350);
}

/**
 * Lets go of the selection. Esc goes one level outward (block, then its body, then nothing), so
 * it is pressed until the canvas says nothing is selected.
 */
export async function deselect(page: Page): Promise<void> {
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
}

export async function select(page: Page, text: string): Promise<void> {
  await drawnText(page, text).click();
}

export type Box = { x: number; y: number; width: number; height: number };

export async function boxOf(page: Page, selector: string): Promise<Box> {
  const box = await page.locator(selector).first().boundingBox();
  if (box === null) throw new Error(`${selector} is not on the screen`);
  return box;
}

export function union(...boxes: ReadonlyArray<Box>): Box {
  const x = Math.min(...boxes.map((b) => b.x));
  const y = Math.min(...boxes.map((b) => b.y));
  const right = Math.max(...boxes.map((b) => b.x + b.width));
  const bottom = Math.max(...boxes.map((b) => b.y + b.height));
  return { x, y, width: right - x, height: bottom - y };
}

export function grow(box: Box, pad: number): Box {
  return {
    x: Math.floor(box.x - pad),
    y: Math.floor(box.y - pad),
    width: Math.ceil(box.width + 2 * pad),
    height: Math.ceil(box.height + 2 * pad),
  };
}

/**
 * The paper (`.ans-document`) has a 24px margin around the drawing (09-visual-design 5). Diagram
 * pictures keep 12px of it: white all round, the same in every picture.
 */
export const paperTrim = 12;

/** Saves the drawing on its paper, with the common white margin. */
export async function drawingShot(page: Page, name: string): Promise<Box> {
  await settle(page);
  const clip = grow(await boxOf(page, '.ans-document'), -paperTrim);
  await page.screenshot({ path: assetPath(name), clip });
  return clip;
}

/** The margin of a picture that shows the paper on the canvas (with a hint or a pointer). */
export const canvasPad = 16;

/** Saves the paper and what floats over it on the canvas, with the common margin. */
export async function canvasShot(
  page: Page,
  name: string,
  extra: ReadonlyArray<Box> = [],
): Promise<Box> {
  await settle(page);
  const clip = grow(union(await boxOf(page, '.ans-document'), ...extra), canvasPad);
  await page.screenshot({ path: assetPath(name), clip });
  return clip;
}

/** Takes the paper like `drawingShot`, but returns the picture (and its CSS size) instead of a file. */
export async function drawingPng(page: Page, extra: ReadonlyArray<Box> = []): Promise<Shot> {
  await settle(page);
  const paper = grow(await boxOf(page, '.ans-document'), -paperTrim);
  // Something that floats out of the paper (an inline editor) widens the picture to hold it.
  const out = union(paper, ...extra);
  const left = out.x < paper.x ? Math.floor(out.x - 4) : paper.x;
  const top = out.y < paper.y ? Math.floor(out.y - 4) : paper.y;
  const right =
    out.x + out.width > paper.x + paper.width
      ? Math.ceil(out.x + out.width + 4)
      : paper.x + paper.width;
  const bottom =
    out.y + out.height > paper.y + paper.height
      ? Math.ceil(out.y + out.height + 4)
      : paper.y + paper.height;
  const clip =
    extra.length === 0 ? paper : { x: left, y: top, width: right - left, height: bottom - top };
  const png = await page.screenshot({ clip });
  return { png, width: clip.width, height: clip.height, x: clip.x, y: clip.y };
}

/** What `drawingPng` takes: the picture, its CSS size and where it came from on the page. */
export type Shot = { png: Buffer; width: number; height: number; x: number; y: number };

/** A pointer for a panel of a `Shot`, at a place of the page (page coordinates). */
export function pointerAt(shot: Shot, x: number, y: number, tag?: string): Pointer {
  return { x: x - shot.x, y: y - shot.y, ...(tag === undefined ? {} : { tag }) };
}

/** The box of the selection outline, in page coordinates (the overlay draws it 1.5px inside). */
export async function selectedBox(page: Page): Promise<Box> {
  const rect = page.locator('.ans-overlay rect').first();
  const [x, y, width, height] = await Promise.all(
    ['x', 'y', 'width', 'height'].map(async (name) => Number(await rect.getAttribute(name))),
  );
  const paper = await boxOf(page, '.ans-document');
  return {
    x: paper.x + (x ?? 0) - 1.5,
    y: paper.y + (y ?? 0) - 1.5,
    width: (width ?? 0) + 3,
    height: (height ?? 0) + 3,
  };
}

/** The status bar's notice. */
export async function statusText(page: Page): Promise<string> {
  return ((await page.locator('.ans-statusbar .ans-notice').textContent()) ?? '').trim();
}

/** What the status bar says is selected. */
export async function selectionText(page: Page): Promise<string> {
  return ((await page.getByTestId('selection').textContent()) ?? '').trim();
}

/** The inline editor, if it sticks out of the paper. */
export async function editorBoxes(page: Page): Promise<Box[]> {
  const editor = page.locator('.ans-inline-editor, .ans-editor').first();
  return (await editor.count()) > 0 ? [await boxOf(page, '.ans-inline-editor, .ans-editor')] : [];
}

export type Pointer = { x: number; y: number; tag?: string };
export type StripPanel = {
  png: Buffer;
  width: number;
  height: number;
  caption: string;
  note?: string;
  /** A mouse pointer (and a tag) drawn over the picture, at CSS coordinates inside the picture. */
  pointer?: Pointer;
};
/** A key cap (`'Enter'`), or text that is typed (`{ type: '점검' }`, drawn as a quoted chip). */
export type Key = string | { type: string };
/** `null`: no arrow, only a gap (pictures set side by side). Without keys the label is the command. */
export type StripArrow = { keys?: ReadonlyArray<Key>; label: string } | null;

function escapeHtml(text: string): string {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

/** Room under the picture for a pointer whose glyph sticks out of it. */
function capMargin(panel: { height: number; pointer?: Pointer }): number {
  if (panel.pointer === undefined) return 10;
  return Math.max(10, Math.ceil(panel.pointer.y + 26 - panel.height + 8));
}

function keyHtml(key: Key): string {
  return typeof key === 'string'
    ? `<kbd>${escapeHtml(key)}</kbd>`
    : `<span class="typed">${escapeHtml(key.type)}</span>`;
}

const pointerSvg =
  '<svg width="18" height="26" viewBox="0 0 18 26"><path d="M1 1 L1 20 L6 15.5 L9.5 24 L13 22.5 L9.6 14.2 L16 14 Z" fill="#111" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg>';

/**
 * Panels with an arrow (keys and a label) between each pair: "before → after". `null` arrows set
 * the panels side by side with a gap (no step numbers then). `direction: 'column'` stacks them.
 */
export async function stepStrip(
  page: Page,
  name: string,
  panels: ReadonlyArray<StripPanel>,
  arrows: ReadonlyArray<StripArrow>,
  direction: 'row' | 'column' = 'row',
): Promise<{ width: number; height: number }> {
  const numbered = arrows.some((arrow) => arrow !== null);
  const parts: string[] = [];
  panels.forEach((panel, index) => {
    const note =
      panel.note === undefined
        ? ''
        : `<div class="note"><span class="tag">알림</span>${escapeHtml(panel.note)}</div>`;
    const pointer =
      panel.pointer === undefined
        ? ''
        : `<div class="pointer" style="left:${String(panel.pointer.x)}px;top:${String(panel.pointer.y)}px">${pointerSvg}${
            panel.pointer.tag === undefined
              ? ''
              : `<span class="ptag">${escapeHtml(panel.pointer.tag)}</span>`
          }</div>`;
    const badge = numbered ? `<span class="badge">${String(index + 1)}</span>` : '';
    parts.push(
      `<div class="panel" style="width:${String(panel.width)}px">
         <div class="shot" style="height:${String(panel.height)}px"><img src="data:image/png;base64,${panel.png.toString('base64')}" style="width:${String(panel.width)}px;height:${String(panel.height)}px">${pointer}</div>
         <div class="cap" style="margin-top:${String(capMargin(panel))}px">${badge}<span class="text${numbered ? ' pad' : ''}">${escapeHtml(panel.caption)}</span></div>${note}
       </div>`,
    );
    const next = panels[index + 1];
    if (next === undefined || direction === 'column') return;
    const arrow = arrows[index] ?? null;
    if (arrow === null) {
      parts.push('<div class="gap"></div>');
      return;
    }
    const height = Math.max(panel.height, next.height);
    const keys = (arrow.keys ?? []).map(keyHtml).join('');
    const label = `<div class="lab${keys === '' ? ' cmd' : ''}">${escapeHtml(arrow.label)}</div>`;
    parts.push(
      `<div class="arrow" style="height:${String(height)}px">
         <div class="above">${keys === '' ? label : `<div class="keys">${keys}</div>`}</div>
         <div class="line"></div>
         <div class="below">${keys === '' ? '' : label}</div>
       </div>`,
    );
  });
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.setContent(
    `<style>
      html,body{margin:0;background:#fff;font-family:"Malgun Gothic","Segoe UI",system-ui,sans-serif;word-break:keep-all}
      #strip{display:inline-flex;flex-direction:${direction};align-items:flex-start;gap:${direction === 'column' ? '20px' : '0'};padding:16px;background:#fff}
      .panel{flex:none}
      .shot{position:relative}
      .shot img{display:block;box-sizing:border-box;border:1px solid #d5dae2;border-radius:6px}
      .pointer{position:absolute;display:flex;align-items:flex-start;gap:4px}
      .ptag{margin-top:14px;padding:3px 8px;border-radius:6px;background:#2b3240;color:#fff;font:600 13px/1.3 system-ui,"Malgun Gothic",sans-serif;white-space:nowrap}
      .cap{display:flex;align-items:flex-start;gap:8px;margin-top:10px;font-size:15px;font-weight:600;color:#1f2430;line-height:1.35}
      .badge{flex:none;width:30px;height:30px;border-radius:50%;background:#2b3240;color:#fff;font-weight:700;font-size:17px;display:flex;align-items:center;justify-content:center}
      .cap .text.pad{padding-top:4px}
      .note{margin-top:8px;padding:6px 8px;background:#f3f5f8;border:1px solid #d5dae2;border-radius:4px;font-size:13px;color:#1f2430;line-height:1.4}
      .tag{display:inline-block;margin-right:6px;padding:0 5px;border-radius:3px;background:#2b3240;color:#fff;font-size:11px;font-weight:600}
      .gap{flex:none;width:24px}
      .arrow{flex:none;min-width:72px;box-sizing:border-box;padding:0 10px;display:grid;grid-template-rows:1fr auto 1fr}
      .above{align-self:end;display:flex;justify-content:center;padding-bottom:8px}
      .below{align-self:start;display:flex;justify-content:center;padding-top:8px}
      .keys{display:flex;gap:4px;white-space:nowrap}
      .line{position:relative;height:14px}
      .line::before{content:"";position:absolute;left:0;right:6px;top:50%;height:2.5px;margin-top:-1.25px;background:#2b3240}
      .line::after{content:"";position:absolute;right:0;top:0;border-left:11px solid #2b3240;border-top:7px solid transparent;border-bottom:7px solid transparent}
      kbd{background:#fff;border:1px solid #aab2c0;border-bottom-width:2px;border-radius:5px;padding:1px 6px;font:700 13px/1.4 Consolas,"Courier New",monospace;color:#1f2430;white-space:nowrap}
      .typed{background:#eef1f6;border:1px solid #c9cfda;border-radius:5px;padding:1px 7px;font:600 13px/1.4 "Malgun Gothic","Segoe UI",system-ui,sans-serif;color:#1f2430;white-space:nowrap}
      .typed::before{content:"“"} .typed::after{content:"”"}
      .lab{font-size:12px;color:#4a5261;text-align:center;line-height:1.3;white-space:nowrap}
      .lab.cmd{font-size:13px;font-weight:700;color:#1f2430}
    </style><div id="strip">${parts.join('')}</div>`,
  );
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(200);
  const strip = page.locator('#strip');
  await strip.screenshot({ path: assetPath(name) });
  return report(name, await boxOf(page, '#strip'));
}

/** Prints the CSS size of a picture (for the width in the document). */
export function report(
  name: string,
  box: { width: number; height: number },
): {
  width: number;
  height: number;
} {
  // eslint-disable-next-line no-console -- the doc-shot run tells the picture sizes for the document
  console.log(`SIZE ${name} ${String(Math.ceil(box.width))} x ${String(Math.ceil(box.height))}`);
  return { width: box.width, height: box.height };
}

export type Callout = { n: number; boxes: Box[]; side: 'left' | 'right'; color: string };
const badgeRadius = 20;

/** Outlines, leader lines and number badges around a picture, in margins of their own. */
export async function annotate(
  page: Page,
  shot: Shot,
  callouts: ReadonlyArray<Callout>,
  margin: number,
  name: string,
): Promise<void> {
  const width = margin + shot.width + margin;
  const height = shot.height + 2 * 16;
  const top = 16;
  const shapes: string[] = [];
  for (const callout of callouts) {
    const first = callout.boxes[0];
    if (first === undefined) continue;
    const box = { x: margin + first.x, y: top + first.y, width: first.width, height: first.height };
    const cy = box.y + box.height / 2;
    const left = callout.side === 'left';
    const cx = left ? margin / 2 : margin + shot.width + margin / 2;
    const from = { x: left ? cx + badgeRadius : cx - badgeRadius, y: cy };
    const to = { x: left ? box.x : box.x + box.width, y: cy };
    shapes.push(
      `<rect x="${String(box.x)}" y="${String(box.y)}" width="${String(box.width)}" height="${String(box.height)}" rx="3" fill="none" stroke="${callout.color}" stroke-width="2.5"/>`,
      `<line x1="${String(from.x)}" y1="${String(from.y)}" x2="${String(to.x)}" y2="${String(to.y)}" stroke="${callout.color}" stroke-width="2"/>`,
      `<circle cx="${String(to.x)}" cy="${String(to.y)}" r="3.5" fill="${callout.color}"/>`,
      `<circle cx="${String(cx)}" cy="${String(cy)}" r="${String(badgeRadius)}" fill="${callout.color}"/>`,
      `<text x="${String(cx)}" y="${String(cy)}" dy="0.36em" text-anchor="middle" fill="#fff" font-family="Segoe UI, Arial, sans-serif" font-weight="700" font-size="22">${String(callout.n)}</text>`,
    );
  }
  await page.setViewportSize({ width: Math.ceil(width), height: Math.ceil(height) });
  await page.setContent(
    `<style>html,body{margin:0;background:#fff}</style>
     <div style="position:relative;width:${String(width)}px;height:${String(height)}px">
       <img src="data:image/png;base64,${shot.png.toString('base64')}" style="position:absolute;left:${String(margin)}px;top:${String(top)}px;width:${String(shot.width)}px;height:${String(shot.height)}px;box-shadow:0 0 0 1px #d5dae2">
       <svg style="position:absolute;left:0;top:0" width="${String(width)}" height="${String(height)}">${shapes.join('')}</svg>
     </div>`,
  );
  await page.waitForTimeout(200);
  await page.screenshot({ path: assetPath(name) });
  report(name, { width, height });
}

// ---------------------------------------------------------------------------------------------
// Paths: one picture of a diagram with the way the selection went drawn over it

export type PathSide = 'left' | 'right' | 'top' | 'bottom';
/** A place the selection stopped at: the box of its selection outline (page coordinates). */
export type PathStop = { box: Box; side?: PathSide };
export type PathPanel = {
  /** The diagram with nothing selected (`drawingPng`). */
  shot: Shot;
  stops: ReadonlyArray<PathStop>;
  /** `keys[i]` is the key pressed to go from `stops[i]` to `stops[i + 1]`. */
  keys: ReadonlyArray<string>;
  /** The edge the badges sit on and the arrows bow away from, unless a stop says otherwise. */
  side?: PathSide;
  color?: string;
  caption: string;
  note?: string;
  /** A key that moves nothing: its cap is drawn beside the last stop with "움직이지 않음". */
  stay?: string;
};

type Vec = { x: number; y: number };
const pathInk = '#d9480f';
const badgeR = 12;
const headLength = 11;
const stayLabelWidth = 84;

function unit(v: Vec): Vec {
  const length = Math.hypot(v.x, v.y);
  return length === 0 ? { x: 0, y: 0 } : { x: v.x / length, y: v.y / length };
}
function plus(a: Vec, b: Vec, k = 1): Vec {
  return { x: a.x + k * b.x, y: a.y + k * b.y };
}
function dot(a: Vec, b: Vec): number {
  return a.x * b.x + a.y * b.y;
}
function outward(side: PathSide): Vec {
  if (side === 'left') return { x: -1, y: 0 };
  if (side === 'right') return { x: 1, y: 0 };
  return side === 'top' ? { x: 0, y: -1 } : { x: 0, y: 1 };
}
const num = (value: number): string => value.toFixed(1);

type Leg = { start: Vec; c1: Vec; c2: Vec; end: Vec; u: Vec; key: string };
type Chip = { x: number; y: number; key: string; u: Vec; len: number; leg: number; stay?: boolean };
type Prepared = {
  panel: PathPanel;
  pieces: string[];
  chips: Chip[];
  left: number;
  top: number;
  right: number;
  bottom: number;
};

/**
 * The selection's way over a picture of the diagram: a numbered badge at each place it stopped,
 * curved arrows between, and the key that was pressed beside each arrow. Each panel is one
 * picture; several panels sit side by side.
 */
export async function pathFigure(
  page: Page,
  name: string,
  panels: ReadonlyArray<PathPanel>,
): Promise<{ width: number; height: number }> {
  await page.setViewportSize({ width: 1600, height: 900 });
  const kbdCss = `kbd{display:inline-block;background:#fff;border:1px solid #aab2c0;border-bottom-width:2px;border-radius:5px;padding:1px 6px;font:700 13px/1.4 Consolas,"Courier New",monospace;color:#1f2430;white-space:nowrap}
    .stay{font:13px/1.3 "Malgun Gothic","Segoe UI",system-ui,sans-serif;color:#4a5261;white-space:nowrap}`;
  const allKeys = [...new Set(panels.flatMap((panel) => [...panel.keys, panel.stay ?? '']))].filter(
    (key) => key !== '',
  );
  await page.setContent(
    `<style>${kbdCss}</style><div style="position:absolute;left:0;top:0">${allKeys
      .map((key) => `<kbd data-k="${escapeHtml(key)}">${escapeHtml(key)}</kbd>`)
      .join('<br>')}</div>`,
  );
  const sizes = await page.evaluate(() => {
    const out: Record<string, { w: number; h: number }> = {};
    document.querySelectorAll('kbd').forEach((element) => {
      const rect = element.getBoundingClientRect();
      out[element.getAttribute('data-k') ?? ''] = { w: rect.width, h: rect.height };
    });
    return out;
  });
  const chipSize = (key: string): { w: number; h: number } => sizes[key] ?? { w: 30, h: 22 };
  const chipWidth = (chip: Chip): number =>
    chip.stay === true ? chipSize(chip.key).w + 8 + stayLabelWidth : chipSize(chip.key).w;
  const overlaps = (a: Chip, b: Chip): boolean =>
    Math.abs(a.x - b.x) < (chipWidth(a) + chipWidth(b)) / 2 + 3 &&
    Math.abs(a.y - b.y) < (chipSize(a.key).h + chipSize(b.key).h) / 2 + 1;

  const prepared: Prepared[] = panels.map((panel) => {
    const { shot } = panel;
    const color = panel.color ?? pathInk;
    const sideOf = (stop: PathStop): PathSide => stop.side ?? panel.side ?? 'right';
    const anchors: Vec[] = panel.stops.map((stop) => {
      const b = { ...stop.box, x: stop.box.x - shot.x, y: stop.box.y - shot.y };
      const row = Math.min(b.height / 2, 18);
      const side = sideOf(stop);
      if (side === 'right') return { x: b.x + b.width + 16, y: b.y + row };
      if (side === 'left') return { x: b.x - 16, y: b.y + row };
      if (side === 'top') return { x: b.x + b.width * 0.4, y: b.y - 14 };
      return { x: b.x + b.width * 0.4, y: b.y + b.height + 14 };
    });
    // Stops closer than a badge and a half stagger outward in turn, so their arrows have room.
    anchors.forEach((p, index) => {
      const stop = panel.stops[index];
      const before = anchors[index - 1];
      const after = anchors[index + 1];
      if (stop === undefined || index % 2 === 0) return;
      const side = sideOf(stop);
      if (side === 'top' || side === 'bottom') return;
      const near = [before, after].some(
        (other) => other !== undefined && Math.abs(other.y - p.y) < 40,
      );
      if (near) p.x += outward(side).x * 22;
    });
    const legs: Leg[] = [];
    anchors.forEach((p, index) => {
      const q = anchors[index + 1];
      const stop = panel.stops[index];
      if (q === undefined || stop === undefined) return;
      const side = sideOf(stop);
      const u = outward(side);
      const d = Math.hypot(q.x - p.x, q.y - p.y);
      const sideways = side === 'top' || side === 'bottom';
      const bow = (sideways ? Math.min(40, 24 + 0.08 * d) : Math.min(76, 34 + 0.2 * d)) / 0.75;
      const m = Math.max(dot(p, u), dot(q, u));
      const c1 = plus(p, u, m - dot(p, u) + bow);
      const c2 = plus(q, u, m - dot(q, u) + bow);
      const diff = { x: q.x - p.x, y: q.y - p.y };
      const t = unit(plus(diff, u, -dot(diff, u)));
      const start = plus(p, unit(plus(u, t, 0.3)), badgeR);
      const end = plus(q, unit(plus(u, t, -0.3)), badgeR);
      legs.push({ start, c1, c2, end, u, key: panel.keys[index] ?? '' });
    });

    const pieces: string[] = [];
    const xs: number[] = [0, shot.width];
    const ys: number[] = [0, shot.height];
    const include = (x: number, y: number, r = 0): void => {
      xs.push(x - r, x + r);
      ys.push(y - r, y + r);
    };
    const chips: Chip[] = [];
    const arcPoints: { x: number; y: number; leg: number }[] = [];
    for (const [legIndex, leg] of legs.entries()) {
      const tangent = unit({ x: leg.end.x - leg.c2.x, y: leg.end.y - leg.c2.y });
      const wing = { x: -tangent.y, y: tangent.x };
      const base = plus(leg.end, tangent, -headLength);
      const stop = plus(leg.end, tangent, -headLength + 2);
      pieces.push(
        `<path d="M${num(leg.start.x)} ${num(leg.start.y)} C${num(leg.c1.x)} ${num(leg.c1.y)} ${num(leg.c2.x)} ${num(leg.c2.y)} ${num(stop.x)} ${num(stop.y)}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linecap="round"/>`,
        `<polygon points="${num(leg.end.x)},${num(leg.end.y)} ${num(base.x + 6.5 * wing.x)},${num(base.y + 6.5 * wing.y)} ${num(base.x - 6.5 * wing.x)},${num(base.y - 6.5 * wing.y)}" fill="${color}"/>`,
      );
      // A long arrow (one that jumps over other stops) puts its key cap near its start, clear of
      // the caps of the short arrows beside it.
      const k = Math.hypot(leg.end.x - leg.start.x, leg.end.y - leg.start.y) > 70 ? 0.12 : 0.5;
      const at = (a: number, b: number, c: number, d: number): number =>
        (1 - k) ** 3 * a + 3 * (1 - k) ** 2 * k * b + 3 * (1 - k) * k * k * c + k ** 3 * d;
      const mid = {
        x: at(leg.start.x, leg.c1.x, leg.c2.x, leg.end.x),
        y: at(leg.start.y, leg.c1.y, leg.c2.y, leg.end.y),
      };
      const size = chipSize(leg.key);
      const reach =
        (Math.abs(leg.u.x) * size.w + Math.abs(leg.u.y) * size.h) / 2 + (k < 0.5 ? 20 : 7);
      const center = plus(mid, leg.u, reach);
      chips.push({
        x: center.x,
        y: center.y,
        key: leg.key,
        u: leg.u,
        len: Math.hypot(leg.end.x - leg.start.x, leg.end.y - leg.start.y),
        leg: legIndex,
      });
      for (let s = 0; s <= 40; s += 1) {
        const r = s / 40;
        const w0 = (1 - r) ** 3;
        const w1 = 3 * (1 - r) ** 2 * r;
        const w2 = 3 * (1 - r) * r * r;
        const w3 = r ** 3;
        const x = w0 * leg.start.x + w1 * leg.c1.x + w2 * leg.c2.x + w3 * leg.end.x;
        const y = w0 * leg.start.y + w1 * leg.c1.y + w2 * leg.c2.y + w3 * leg.end.y;
        arcPoints.push({ x, y, leg: legIndex });
        include(x, y, 3);
      }
    }
    anchors.forEach((p, index) => {
      include(p.x, p.y, badgeR + 1);
      pieces.push(
        `<circle cx="${num(p.x)}" cy="${num(p.y)}" r="${String(badgeR)}" fill="${color}"/>`,
        `<text x="${num(p.x)}" y="${num(p.y)}" dy="0.36em" text-anchor="middle" fill="#fff" font-family="Segoe UI, Arial, sans-serif" font-weight="700" font-size="15">${String(index + 1)}</text>`,
      );
    });
    const lastAnchor = anchors[anchors.length - 1];
    const lastStop = panel.stops[panel.stops.length - 1];
    if (panel.stay !== undefined && lastAnchor !== undefined && lastStop !== undefined) {
      const u = outward(sideOf(lastStop));
      const total = chipSize(panel.stay).w + 8 + stayLabelWidth;
      const along = Math.abs(u.x) === 1 ? u : { x: 1, y: 0 };
      const center = plus(
        plus(lastAnchor, along, badgeR + 10 + total / 2),
        { x: 0, y: u.y },
        Math.abs(u.y) * (badgeR + 16),
      );
      chips.push({ x: center.x, y: center.y, key: panel.stay, u, len: 0, leg: -1, stay: true });
    }
    // A cap that meets another is pushed outward until it is free; the short arrows' caps stay put.
    const placed: Chip[] = [];
    [...chips]
      .sort((a, b) => a.len - b.len)
      .forEach((chip) => {
        for (let guard = 0; guard < 20; guard += 1) {
          const onArc = arcPoints.some(
            (point) =>
              point.leg !== chip.leg &&
              Math.abs(point.x - chip.x) < chipWidth(chip) / 2 + 3 &&
              Math.abs(point.y - chip.y) < chipSize(chip.key).h / 2 + 3,
          );
          if (!onArc && !placed.some((other) => overlaps(chip, other))) break;
          const step =
            Math.abs(chip.u.x) * chipWidth(chip) + Math.abs(chip.u.y) * chipSize(chip.key).h;
          chip.x += chip.u.x * (step / 2 + 4);
          chip.y += chip.u.y * (step / 2 + 4);
        }
        placed.push(chip);
        xs.push(chip.x - chipWidth(chip) / 2, chip.x + chipWidth(chip) / 2);
        ys.push(chip.y - chipSize(chip.key).h / 2, chip.y + chipSize(chip.key).h / 2);
      });
    return {
      panel,
      pieces,
      chips,
      left: Math.floor(Math.min(...xs)) - 2,
      top: Math.floor(Math.min(...ys)) - 2,
      right: Math.ceil(Math.max(...xs)) + 2,
      bottom: Math.ceil(Math.max(...ys)) + 2,
    };
  });

  // Every panel gets the same vertical extent, so the pictures sit side by side on one line.
  const topOf = Math.min(...prepared.map((p) => p.top));
  const bottomOf = Math.max(...prepared.map((p) => p.bottom));
  const height = bottomOf - topOf;
  const parts = prepared.map(({ panel, pieces, chips, left, right }) => {
    const { shot } = panel;
    const width = right - left;
    const chipHtml = chips
      .map((chip) => {
        const size = chipSize(chip.key);
        if (chip.stay === true) {
          const total = chipWidth(chip);
          return `<div style="position:absolute;left:${num(chip.x - total / 2 - left)}px;top:${num(chip.y - size.h / 2 - topOf)}px;display:flex;align-items:center;gap:8px"><kbd>${escapeHtml(chip.key)}</kbd><span class="stay">움직이지 않음</span></div>`;
        }
        return `<kbd style="position:absolute;left:${num(chip.x - size.w / 2 - left)}px;top:${num(chip.y - size.h / 2 - topOf)}px">${escapeHtml(chip.key)}</kbd>`;
      })
      .join('');
    const note =
      panel.note === undefined
        ? ''
        : `<div class="note"><span class="tag">알림</span>${escapeHtml(panel.note)}</div>`;
    return `<div class="panel" style="width:${String(Math.max(width, 200))}px">
         <div style="position:relative;width:${String(width)}px;height:${String(height)}px">
           <img src="data:image/png;base64,${shot.png.toString('base64')}" style="position:absolute;left:${String(-left)}px;top:${String(-topOf)}px;width:${String(shot.width)}px;height:${String(shot.height)}px;box-sizing:border-box;border:1px solid #d5dae2;border-radius:6px">
           <svg style="position:absolute;left:0;top:0" width="${String(width)}" height="${String(height)}" viewBox="${String(left)} ${String(topOf)} ${String(width)} ${String(height)}">${pieces.join('')}</svg>
           ${chipHtml}
         </div>
         <div class="cap">${escapeHtml(panel.caption)}</div>${note}
       </div>`;
  });
  await page.setContent(
    `<style>
      html,body{margin:0;background:#fff;font-family:"Malgun Gothic","Segoe UI",system-ui,sans-serif;word-break:keep-all}
      #fig{display:inline-flex;align-items:flex-start;gap:20px;padding:16px;background:#fff}
      .panel{flex:none}
      .cap{margin-top:12px;font-size:15px;font-weight:600;color:#1f2430;line-height:1.35}
      .note{margin-top:8px;padding:6px 8px;background:#f3f5f8;border:1px solid #d5dae2;border-radius:4px;font-size:13px;color:#1f2430;line-height:1.4}
      .tag{display:inline-block;margin-right:6px;padding:0 5px;border-radius:3px;background:#2b3240;color:#fff;font-size:11px;font-weight:600}
      ${kbdCss}
    </style><div id="fig">${parts.join('')}</div>`,
  );
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(200);
  await page.locator('#fig').screenshot({ path: assetPath(name) });
  return report(name, await boxOf(page, '#fig'));
}
