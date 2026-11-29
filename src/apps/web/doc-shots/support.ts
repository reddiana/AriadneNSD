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
export function loop(kind: 'while' | 'doWhile' | 'for', text: string, body: Json[]): Json {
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
    version: 1,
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

/** Lets go of the selection (Esc twice). */
export async function deselect(page: Page): Promise<void> {
  await page.locator('.ans-canvas[tabindex]').focus();
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  await page.locator('.ans-canvas[tabindex]').evaluate((element) => {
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
 * The paper (`.ans-document`) has a 24px margin around the drawing (04-visual-design 5). Diagram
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
