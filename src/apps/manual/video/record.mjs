// Records the user manual's videos: the web editor building the gallery's heap sort from an empty
// document, once by keys only and once by mouse only, in English, Korean or German. In the key version a
// pill shows each key combination with a short label (plain typing shows none); in the mouse
// version an overlay cursor follows the mouse, a ripple marks each click, and the pill names what
// was clicked. Not a test: no test runs it (lint and format checks do read it).
//
//   node apps/manual/video/record.mjs --mode keys|mouse --lang en|ko|de   (from src/, ffmpeg with
//   libx264 on PATH or $FFMPEG; --crf N changes the quality, default 23)
//
// It serves the app on port 5191 (unless something already answers there), captures PNG frames
// with the Chrome DevTools screencast, and encodes them to apps/manual/video/<lang>/
// heap-sort-<mode>.mp4 (H.264, 30 fps, 1080x1080) with a poster of the last frame next to it.
// The steps follow apps/web/promo/record.mjs (the LinkedIn video), which stays as it is.
/* global window, document -- the overlay and the box searches run in the page */
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

import { chromium } from '@playwright/test';

const { values: options } = parseArgs({
  options: {
    mode: { type: 'string', default: 'keys' },
    lang: { type: 'string', default: 'en' },
    crf: { type: 'string', default: '23' },
  },
});
const mode = options.mode;
const lang = options.lang;
if (mode !== 'keys' && mode !== 'mouse') throw new Error('--mode is keys or mouse');
/** The video's languages, in the order of core's `locales` (the drawing language setting). */
const langs = ['en', 'ko', 'de'];
if (!langs.includes(lang)) throw new Error('--lang is en, ko or de');

const port = 5191;
const url = `http://localhost:${String(port)}/`;
const webDir = fileURLToPath(new URL('../../web/', import.meta.url));
const outDir = fileURLToPath(new URL(`./${lang}/`, import.meta.url));
const name = `heap-sort-${mode}`;
const fps = 30;
// 960 CSS pixels at 1.125 keep the menu bar (it folds below 861) and the toolbar in one row in
// every language (with the call icon it wraps below 960 in German, 920 in English, 900 in Korean),
// and give 1080 video pixels.
const size = 960;
const scale = 1.125;
/** The mouse version's click and move, for the final steps; `byMouse` fills it. */
const mouseState = {};

/** The gallery's words for each language (packages/editor/src/gallery/heap-sort.ts). */
const words = {
  en: { largestToBack: 'largest to the back', heapOrderHolds: 'heap order holds' },
  ko: { largestToBack: '가장 큰 것을 맨 뒤로', heapOrderHolds: '힙 조건을 지킴' },
  de: { largestToBack: 'das größte nach hinten', heapOrderHolds: 'Heap-Eigenschaft gilt' },
}[lang];

/** The overlay's labels, and the app's own names the mouse version looks for on the screen. */
const text = {
  en: {
    method: 'Method…',
    addHeader: 'Add Method header',
    down: 'Down',
    edit: 'Edit block',
    insertWhile: 'Insert While',
    insertEndless: 'Insert Endless Loop',
    wheel: 'Wheel',
    scroll: 'Scroll',
    insertExit: 'Insert Exit',
    upToEndless: 'Up to the Endless Loop',
    callBlock: 'Call block',
    editArgs: 'Edit the arguments',
    insertIf: 'Insert If',
    insertCall: 'Insert call',
    intoBody: 'Into the loop body',
    intoTrue: 'Into the true branch',
    newAfter: 'New block after',
    upToIf: 'Up to the If',
    up: 'Up',
    upToWhile: 'Up to the While',
    extract: 'Extract to new Method',
    callSift: 'Call sift_down',
    zoomOut: 'Zoom out',
    zoomLevel: 'Zoom level',
    click: 'Click',
    doubleClick: 'Double-click',
    tripleClick: 'Triple-click',
    selectArgs: 'Select the arguments',
    rightClick: 'Right-click',
    drag: 'Drag',
    toolbar: 'Toolbar',
    whileBlock: 'While',
    // The app's names (en-US screen).
    app: {
      diagramMenu: 'Diagram',
      addMethodHeader: 'Add Method Header',
      insert: 'Insert Below',
      whileBelow: 'Insert While Below',
      insertProcess: 'Insert Process Below',
      insertIf: 'Insert If Below',
      call: 'Insert Call Below…',
      extract: 'Extract into New Method',
      process: 'Process',
      while: 'While',
      endless: 'Endless Loop',
      exit: 'Exit',
      if: 'If',
      copy: 'Copy',
      paste: 'Paste Below',
      callIcon: 'Call',
      callTarget: 'Method to call',
    },
  },
  ko: {
    method: 'Method…',
    addHeader: 'Method 헤더 달기',
    down: '아래로',
    edit: '블록 편집',
    insertWhile: 'While 삽입',
    insertEndless: '무한 반복 삽입',
    wheel: '휠',
    scroll: '스크롤',
    insertExit: '탈출 삽입',
    upToEndless: '무한 반복으로 올라가기',
    callBlock: '호출 블록',
    editArgs: '인자 편집',
    insertIf: 'If 삽입',
    insertCall: '호출 삽입',
    intoBody: '반복 본문으로',
    intoTrue: '참 분기로',
    newAfter: '뒤에 새 블록',
    upToIf: 'If로 올라가기',
    up: '위로',
    upToWhile: 'While로 올라가기',
    extract: '새 Method로 빼기',
    callSift: 'sift_down 호출',
    zoomOut: '축소',
    zoomLevel: '배율',
    click: '클릭',
    doubleClick: '더블클릭',
    tripleClick: '세 번 클릭',
    selectArgs: '인자를 모두 선택',
    rightClick: '우클릭',
    drag: '드래그',
    toolbar: '툴바',
    whileBlock: 'While',
    app: {
      diagramMenu: '다이어그램',
      addMethodHeader: 'Method 헤더 달기',
      insert: '아래에 삽입',
      whileBelow: '아래에 While 삽입',
      insertProcess: '아래에 처리 삽입',
      insertIf: '아래에 If 삽입',
      call: '아래에 호출 삽입…',
      extract: '새 Method로 빼기',
      process: '처리',
      while: 'While',
      endless: '무한 반복',
      exit: '탈출',
      if: 'If',
      copy: '복사',
      paste: '아래에 붙여넣기',
      callIcon: '호출',
      callTarget: '호출할 Method',
    },
  },
  de: {
    method: 'Methode…',
    addHeader: 'Methodenkopf hinzufügen',
    down: 'Nach unten',
    edit: 'Block bearbeiten',
    insertWhile: 'While-Schleife einfügen',
    insertEndless: 'Endlosschleife einfügen',
    wheel: 'Mausrad',
    scroll: 'Scrollen',
    insertExit: 'Aussprung einfügen',
    upToEndless: 'Hoch zur Endlosschleife',
    callBlock: 'Aufruf',
    editArgs: 'Argumente bearbeiten',
    insertIf: 'Verzweigung einfügen',
    insertCall: 'Aufruf einfügen',
    intoBody: 'In den Schleifenrumpf',
    intoTrue: 'In den ja-Zweig',
    newAfter: 'Neuer Block danach',
    upToIf: 'Hoch zur Verzweigung',
    up: 'Nach oben',
    upToWhile: 'Hoch zur While-Schleife',
    extract: 'In neue Methode extrahieren',
    callSift: 'sift_down aufrufen',
    zoomOut: 'Verkleinern',
    zoomLevel: 'Zoomstufe',
    click: 'Klick',
    doubleClick: 'Doppelklick',
    tripleClick: 'Dreifachklick',
    selectArgs: 'Argumente auswählen',
    rightClick: 'Rechtsklick',
    drag: 'Ziehen',
    toolbar: 'Symbolleiste',
    whileBlock: 'While-Schleife',
    // The app's names (de-DE screen).
    app: {
      diagramMenu: 'Diagramm',
      addMethodHeader: 'Methodenkopf hinzufügen',
      insert: 'Block darunter einfügen',
      whileBelow: 'While-Schleife darunter einfügen',
      insertProcess: 'Anweisung darunter einfügen',
      insertIf: 'Verzweigung darunter einfügen',
      call: 'Aufruf darunter einfügen…',
      extract: 'In neue Methode extrahieren',
      process: 'Anweisung',
      while: 'While-Schleife',
      endless: 'Endlosschleife',
      exit: 'Aussprung',
      if: 'Verzweigung',
      copy: 'Kopieren',
      paste: 'Darunter einfügen',
      callIcon: 'Aufruf',
      callTarget: 'Aufzurufende Methode',
    },
  },
}[lang];

function findFfmpeg() {
  const candidates = [
    process.env.FFMPEG,
    'ffmpeg',
    join(
      process.env.LOCALAPPDATA ?? '',
      'Microsoft/WinGet/Packages/Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe/ffmpeg-9.1-full_build/bin/ffmpeg.exe',
    ),
  ];
  for (const candidate of candidates) {
    if (candidate === undefined || candidate === '') continue;
    const probe = spawnSync(candidate, ['-hide_banner', '-encoders'], { encoding: 'utf8' });
    if (probe.status === 0 && probe.stdout.includes('libx264')) return candidate;
  }
  throw new Error('ffmpeg with libx264 not found: put it on PATH or set FFMPEG');
}

async function isUp() {
  try {
    return (await fetch(url)).ok;
  } catch {
    return false;
  }
}

async function startServer() {
  if (await isUp()) return null;
  const server = spawn('pnpm', ['exec', 'vite', '--port', String(port), '--strictPort'], {
    cwd: webDir,
    shell: true,
    stdio: 'ignore',
  });
  for (let i = 0; i < 120; i += 1) {
    if (await isUp()) return server;
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error('the dev server did not start');
}

function stopServer(server) {
  if (server === null || server.pid === undefined) return;
  if (process.platform === 'win32') {
    spawnSync('taskkill', ['/pid', String(server.pid), '/t', '/f'], { stdio: 'ignore' });
  } else {
    server.kill();
  }
}

/**
 * The overlays, put in the page from outside the app: the pill in the lower right corner, and
 * (when `withCursor`) an arrow cursor that follows the mouse with a ripple on each press.
 */
function overlayScript(withCursor) {
  const install = () => {
    const style = document.createElement('style');
    style.textContent = `
      #promo-keys { position: fixed; right: 20px; bottom: 44px; z-index: 2147483646;
        display: flex; align-items: center; gap: 10px; padding: 10px 16px; border-radius: 12px;
        background: rgba(24, 28, 38, 0.9); color: #fff; pointer-events: none;
        font: 600 22px/1.2 system-ui, 'Segoe UI', 'Malgun Gothic', sans-serif;
        box-shadow: 0 6px 24px rgba(0,0,0,.25);
        opacity: 0; transform: translateY(6px); transition: opacity .15s, transform .15s; }
      #promo-keys.on { opacity: 1; transform: none; }
      #promo-keys kbd { font: 700 21px/1 ui-monospace, Consolas, 'Malgun Gothic', monospace;
        color: #1b1f2a; background: #f3f5f9; border-radius: 6px; padding: 5px 9px;
        box-shadow: inset 0 -2px 0 #c4cad6; }
      #promo-keys .plus { opacity: .7; font-weight: 400; }
      #promo-keys .label { margin-left: 4px; font-weight: 500; }
      #promo-cursor { position: fixed; left: 0; top: 0; z-index: 2147483647; pointer-events: none;
        width: 26px; height: 26px; display: none; will-change: transform; }
      .promo-ripple { position: fixed; z-index: 2147483645; pointer-events: none; width: 44px;
        height: 44px; margin: -22px 0 0 -22px; border-radius: 50%; border: 3px solid #e8590c;
        background: rgba(232, 89, 12, .18); animation: promo-ripple .5s ease-out forwards; }
      .promo-ripple.right { border-color: #1971c2; background: rgba(25, 113, 194, .18); }
      @keyframes promo-ripple { from { transform: scale(.3); opacity: 1; }
        to { transform: scale(1.1); opacity: 0; } }`;
    if (withCursor) {
      // The mouse version: a smaller pill over the status bar, off the drawing.
      style.textContent += `
        #promo-keys { bottom: 2px; right: 10px; padding: 4px 12px; gap: 8px; font-size: 17px; }
        #promo-keys kbd { font-size: 16px; padding: 3px 7px; }`;
    }
    document.head.append(style);
    const box = document.createElement('div');
    box.id = 'promo-keys';
    document.body.append(box);
    let timer = 0;
    window.promoKeys = (keys, label, hold = 1600) => {
      box.replaceChildren();
      keys.forEach((key, index) => {
        if (index > 0) box.append(' ');
        for (const [partIndex, part] of key.split('+').entries()) {
          if (partIndex > 0) {
            const plus = document.createElement('span');
            plus.className = 'plus';
            plus.textContent = '+';
            box.append(plus);
          }
          const kbd = document.createElement('kbd');
          kbd.textContent = part;
          box.append(kbd);
        }
      });
      const words = document.createElement('span');
      words.className = 'label';
      words.textContent = label;
      box.append(words);
      box.classList.add('on');
      clearTimeout(timer);
      timer = setTimeout(() => box.classList.remove('on'), hold);
    };
    window.promoKeysHide = () => box.classList.remove('on');
    if (!withCursor) return;
    const cursor = document.createElement('div');
    cursor.id = 'promo-cursor';
    cursor.innerHTML =
      '<svg width="26" height="26" viewBox="0 0 26 26"><path d="M3 2 L3 21 L8 16.5 L11.5 24 L15 22.5 L11.6 15.2 L18 15.2 Z" fill="#111" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>';
    document.body.append(cursor);
    const place = (event) => {
      cursor.style.display = 'block';
      cursor.style.transform = `translate(${String(event.clientX - 3)}px, ${String(event.clientY - 2)}px)`;
    };
    window.addEventListener('pointermove', place, true);
    window.addEventListener(
      'pointerdown',
      (event) => {
        place(event);
        const ripple = document.createElement('div');
        ripple.className = event.button === 2 ? 'promo-ripple right' : 'promo-ripple';
        ripple.style.left = `${String(event.clientX)}px`;
        ripple.style.top = `${String(event.clientY)}px`;
        document.body.append(ripple);
        setTimeout(() => ripple.remove(), 600);
      },
      true,
    );
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', install);
  else install();
}

const ffmpeg = findFfmpeg();
const server = await startServer();
const frames = mkdtempSync(join(tmpdir(), 'ans-manual-video-'));
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: size, height: size },
    deviceScaleFactor: scale,
    locale: { en: 'en-US', ko: 'ko-KR', de: 'de-DE' }[lang],
    colorScheme: 'light',
  });
  await page.addInitScript(() => {
    localStorage.setItem('ariadne-nsd.setting.examples.welcomed', 'true');
  });
  // The toolbar's Copy writes the system clipboard (a headless page has no permission otherwise,
  // and the status bar says so).
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write'], { origin: url });
  await page.addInitScript(overlayScript, mode === 'mouse');
  await page.goto(url);
  await page.waitForSelector('html[data-ready="true"]');

  // Before recording: the drawing's labels in the video's language (ADR-0041), headers shaped
  // like a title, and a large zoom (170%).
  await page.locator('.ans-menu-button').filter({ hasText: text.app.diagramMenu }).click();
  await page
    .getByRole('menuitem', { name: /Document Settings|문서 설정|Dokumenteinstellungen/ })
    .click();
  await page
    .locator('select[id="ans-setting-document.locale"]')
    .selectOption(String(langs.indexOf(lang)));
  await page.locator('select[id="ans-setting-document.headStyle"]').selectOption('0');
  await page.keyboard.press('Escape');
  const canvas = page.locator('.ans-canvas[tabindex]');
  await canvas.focus();
  for (let i = 0; i < 7; i += 1) await page.keyboard.press('NumpadAdd');
  await page.mouse.move(size - 40, size / 2);
  await page.waitForTimeout(800);

  // Recording: the screencast sends a PNG frame whenever the screen changes.
  const cdp = await page.context().newCDPSession(page);
  const shots = [];
  cdp.on('Page.screencastFrame', (frame) => {
    const file = join(frames, `f${String(shots.length).padStart(5, '0')}.png`);
    writeFileSync(file, Buffer.from(frame.data, 'base64'));
    shots.push({ file, time: frame.metadata.timestamp ?? Date.now() / 1000 });
    cdp.send('Page.screencastFrameAck', { sessionId: frame.sessionId }).catch(() => undefined);
  });
  await cdp.send('Page.startScreencast', {
    format: 'png',
    maxWidth: size * scale,
    maxHeight: size * scale,
    everyNthFrame: 1,
  });
  const started = Date.now() / 1000;
  const wait = (ms) => page.waitForTimeout(ms);

  try {
    if (mode === 'keys') await byKeys(page, wait);
    else await byMouse(page, wait);
  } catch (error) {
    await page.screenshot({ path: join(frames, '..', `ans-manual-video-failed.png`) });
    throw error;
  }

  // The whole drawing, then a clear selection: a click on the empty canvas below the drawing (no
  // status message, unlike Esc Esc); any notice left in the status bar is hidden for the hold.
  await page.evaluate(() => window.promoKeysHide());
  if (mode === 'keys') {
    await page.mouse.click(size / 2, size - 60);
    await page.mouse.move(size - 2, size / 2);
  } else {
    await mouseState.click({ x: size / 2, y: size - 70 }, null);
    await mouseState.glide(size - 60, size - 160, 500);
  }
  await wait(300);
  if ((await page.locator('.ans-statusbar .ans-notice').count()) > 0) {
    process.stdout.write('a status notice was showing: hidden for the final hold\n');
    await page.addStyleTag({
      content: '.ans-statusbar .ans-notice, .ans-toasts { visibility: hidden; }',
    });
  }
  // A short hold on the finished drawing: the video is not looped and shows it before it plays
  // (the maintainer: the still end ran too long, 2026-12-05).
  const drawing = await page.locator('.ans-document').boundingBox();
  process.stdout.write(`final drawing box (CSS px): ${JSON.stringify(drawing)}\n`);
  await wait(1200);
  const ended = Date.now() / 1000;
  await cdp.send('Page.stopScreencast');
  mkdirSync(outDir, { recursive: true });
  // The poster without the overlay cursor.
  await page.addStyleTag({ content: '#promo-cursor { display: none !important; }' });
  await page.screenshot({ path: join(outDir, `${name}.png`) });

  // Constant 30 fps: each output frame shows the last screencast frame at or before its time.
  if (shots.length === 0) throw new Error('no frames');
  const timeline = shots.map((shot) => ({ ...shot, time: Math.max(shot.time, started) }));
  const lines = [];
  for (let index = 0; index < timeline.length; index += 1) {
    const next = index + 1 < timeline.length ? timeline[index + 1].time : ended;
    const duration = Math.max(0, next - timeline[index].time);
    lines.push(
      `file '${timeline[index].file.replaceAll('\\', '/')}'`,
      `duration ${duration.toFixed(4)}`,
    );
  }
  lines.push(`file '${timeline.at(-1).file.replaceAll('\\', '/')}'`);
  const list = join(frames, 'list.txt');
  writeFileSync(list, `${lines.join('\n')}\n`);
  const output = join(outDir, `${name}.mp4`);
  if (existsSync(output)) rmSync(output);
  const encode = spawnSync(
    ffmpeg,
    [
      '-hide_banner',
      '-loglevel',
      'error',
      '-f',
      'concat',
      '-safe',
      '0',
      '-i',
      list,
      '-vf',
      `fps=${String(fps)},scale=1080:1080:flags=lanczos,format=yuv420p`,
      '-c:v',
      'libx264',
      '-preset',
      'slow',
      '-crf',
      options.crf,
      '-tune',
      'stillimage',
      '-movflags',
      '+faststart',
      '-an',
      output,
    ],
    { stdio: 'inherit' },
  );
  if (encode.status !== 0) throw new Error('ffmpeg failed');
  process.stdout.write(
    `${output}: ${(ended - started).toFixed(1)} s, ${String(shots.length)} screencast frames\n`,
  );
} finally {
  await browser.close();
  stopServer(server);
  rmSync(frames, { recursive: true, force: true });
}

/** The key version: the same steps as the LinkedIn video (apps/web/promo/record.mjs). */
async function byKeys(page, wait) {
  const names = { Control: 'Ctrl', ArrowUp: '↑', ArrowDown: '↓', Escape: 'Esc', '-': '−' };
  const pretty = (press) =>
    press
      .split('+')
      .map((part) => names[part] ?? part)
      .join('+');
  /** A key or a key sequence ('y y') with its overlay, then a pause to follow it. */
  const step = async (keys, label, pause = 800) => {
    const presses = keys.split(' ');
    const shown = presses.map(pretty);
    await page.evaluate(([k, l]) => window.promoKeys(k, l), [shown, label]);
    for (const press of presses) await page.keyboard.press(press);
    await wait(pause);
  };
  const move = (keys, label) => step(keys, label, 380);
  /** Typing: fast, no overlay; Enter ends the field. */
  const type = async (typed, end = 'Enter') => {
    await page.keyboard.type(typed, { delay: 22 });
    await wait(120);
    if (end !== null) await page.keyboard.press(end);
    await wait(250);
  };

  await wait(1500);
  // heap_sort: a Method header, then the first line.
  await step('m', text.method, 700);
  await step('2', text.addHeader, 500);
  await type('heap_sort(a)');
  await move('j', text.down);
  await step('Enter', text.edit, 250);
  await type('n = len(a)');
  // The first loop: the While first, then its body: the sift-down logic in an endless loop,
  // written right there.
  await step('a w', text.insertWhile, 700);
  await type('for i in range(n // 2 - 1, -1, -1)');
  await move('j', text.intoBody);
  await step('a e', text.insertEndless, 700);
  await move('j', text.intoBody);
  await step('Enter', text.edit, 250);
  await type('largest = i');
  await step('o', text.newAfter, 300);
  await type('l, r = 2 * i + 1, 2 * i + 2');
  await step('a i', text.insertIf, 500);
  await type('l < n and a[l] > a[largest]');
  await wait(400);
  await move('j', text.intoTrue);
  await step('Enter', text.edit, 250);
  await type('largest = l');
  await step('Escape', text.upToIf, 600);
  await step('a i', text.insertIf, 500);
  await type('r < n and a[r] > a[largest]');
  await wait(300);
  await move('j', text.intoTrue);
  await step('Enter', text.edit, 250);
  await type('largest = r');
  await step('Escape', text.upToIf, 600);
  await step('a i', text.insertIf, 500);
  await type('largest == i');
  await wait(300);
  // The exit block takes the empty block's place in the true branch.
  await move('j', text.intoTrue);
  await step('a x', text.insertExit, 500);
  await type(`return    # ${words.heapOrderHolds}`);
  await step('Escape', text.upToIf, 600);
  await step('o', text.newAfter, 300);
  await type('a[i], a[largest] = a[largest], a[i]');
  await step('o', text.newAfter, 300);
  await type('i = largest');
  // Extract the endless loop into a new Method: Esc selects the block that holds the selection
  // (UX ES1).
  await step('Escape', text.upToEndless, 600);
  await wait(400);
  await step('m', text.extract, 700);
  await type('sift_down(a, i, n)');
  await wait(800);
  // The second loop: after the first one, whose call is selected after the extraction (UX XM2).
  await step('Escape', text.upToWhile, 600);
  await step('a w', text.insertWhile, 700);
  await type('for end in range(n - 1, 0, -1)');
  await move('j', text.intoBody);
  await step('Enter', text.edit, 250);
  await type(`a[0], a[end] = a[end], a[0]    # ${words.largestToBack}`);
  // Slow enough to read the list of Methods before one is chosen (the maintainer, 2026-12-05).
  await step('a c', text.insertCall, 1800);
  await step('2', text.callSift, 700);
  await page.keyboard.press('Control+a');
  await type('a, 0, end');
  await wait(600);
  // The whole drawing.
  for (let i = 0; i < 7; i += 1) await step('-', text.zoomOut, 200);
  await wait(600);
}

/**
 * The mouse version: the same drawing in the key version's order, by drag and drop and the
 * toolbar (the maintainer, 2026-12-03: menus only where there is no other way). Each block,
 * the second call too, is dragged from its toolbar icon to the line under the block before it, or
 * onto an empty block, which it replaces; an empty block opens by a double-click. The endless
 * loop goes into a new Method by dragging it out of the diagram onto the empty canvas (UX XM4).
 * The one menu is the Method header (right-click › Add Method Header): no toolbar button or drop
 * adds one. A field is accepted by the next click or drag (it accepts its text when it loses
 * focus). Only the text is typed; the canvas scrolls by the wheel (shown in the pill) and zooms
 * by the toolbar. Each use of a menu or a list is logged and counted at the end.
 */
async function byMouse(page, wait) {
  let at = { x: size - 40, y: size / 2 };
  /**
   * Moves the mouse in visible steps: ease in and out, or with `brake` fast at first and slowing
   * down to a stop (ease out), like a car before a red light (the maintainer, for drops).
   */
  const glide = async (x, y, ms = 320, brake = false) => {
    const from = at;
    const count = Math.max(8, Math.round(ms / 20));
    for (let i = 1; i <= count; i += 1) {
      const t = i / count;
      const eased = brake ? 1 - (1 - t) ** 3 : t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
      await page.mouse.move(from.x + (x - from.x) * eased, from.y + (y - from.y) * eased);
      await wait(ms / count);
    }
    at = { x, y };
  };
  // The part of the screen where the drawing is clicked and dropped on: inside the canvas, off the
  // band at its edges where a drag scrolls it (32 px, `autoScrollEdge`). The canvas is the rows
  // between the toolbar (66) and the status bar (26 px from the bottom).
  const view = { top: 120, bottom: size - 90, left: 60, right: size - 70 };
  /** True while a drag is held: nothing scrolls by the wheel then. */
  let dragging = false;
  /**
   * A point over the empty canvas to turn the wheel at: over a diagram with a selection the wheel
   * moves the selection (UX WH1); over the empty canvas it scrolls.
   */
  const emptySpot = () =>
    page.evaluate((side) => {
      const boxes = [...document.querySelectorAll('.ans-document rect, .ans-document text')]
        .map((r) => r.getBoundingClientRect())
        .filter((r) => r.width > 0 && r.height > 0);
      const candidates = [];
      for (const x of [side - 40, side - 120, side / 2, 80]) {
        for (const y of [side / 2, side * 0.3, side * 0.75]) candidates.push({ x, y });
      }
      const clear = candidates.find(
        (c) =>
          !boxes.some(
            (b) =>
              c.x > b.left - 30 && c.x < b.right + 30 && c.y > b.top - 30 && c.y < b.bottom + 30,
          ),
      );
      return clear ?? { x: side - 40, y: side / 2 };
    }, size);
  /**
   * Scrolls the canvas by the wheel until the rows `top`..`bottom` (and the columns
   * `left`..`right`, when given) show, keeping the top and the left in view when they do not
   * fit; `false` when they already do.
   */
  const reveal = async (top, bottom, left = null, right = null) => {
    if (dragging) return false;
    let dy = 0;
    if (bottom > view.bottom) dy = Math.min(bottom - view.bottom + 40, top - view.top);
    else if (top < view.top) dy = top - view.top - 40;
    let dx = 0;
    if (left !== null && right !== null) {
      if (right > view.right) dx = Math.min(right - view.right + 40, left - view.left);
      else if (left < view.left) dx = left - view.left - 40;
    }
    if (Math.abs(dy) < 4 && Math.abs(dx) < 4) return false;
    const spot = await emptySpot();
    await glide(spot.x, spot.y, 300);
    await pill(text.wheel, text.scroll, 1400);
    const steps = Math.max(2, Math.round(Math.max(Math.abs(dx), Math.abs(dy)) / 80));
    for (let i = 0; i < steps; i += 1) {
      if (Math.abs(dy) >= 4) await page.mouse.wheel(0, dy / steps);
      if (Math.abs(dx) >= 4) await page.mouse.wheel(dx / steps, 0);
      await wait(40);
    }
    await wait(350);
    return true;
  };
  /**
   * The middle of a locator or a point, waiting until the element is drawn and still; an element
   * of the canvas out of view is scrolled into it first.
   */
  const pointOf = async (target, again = true) => {
    if (!('boundingBox' in target)) return target;
    await target.waitFor({ state: 'visible' });
    let last = null;
    for (let tries = 0; tries < 30; tries += 1) {
      const box = await target.boundingBox();
      if (box !== null && last !== null && box.x === last.x && box.y === last.y) {
        const point = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
        const inCanvas = await target.evaluate((el) => el.closest('.ans-canvas') !== null);
        if (
          again &&
          inCanvas &&
          (await reveal(point.y - 20, point.y + 20, point.x - 20, point.x + 20))
        ) {
          return pointOf(target, false);
        }
        return point;
      }
      last = box;
      await wait(40);
    }
    throw new Error('the element did not settle');
  };
  /** Moves to the target and clicks it; the pill shows the action and `label` (null: none). */
  const click = async (
    target,
    label,
    { button = 'left', double = false, count = 1, pause = 500 } = {},
  ) => {
    const point = await pointOf(target);
    await glide(point.x, point.y);
    await wait(120);
    if (label !== null) {
      const action = double
        ? text.doubleClick
        : count === 3
          ? text.tripleClick
          : button === 'right'
            ? text.rightClick
            : text.click;
      await page.evaluate(([k, l]) => window.promoKeys(k, l, 1900), [[action], label]);
    }
    if (double) await page.mouse.dblclick(point.x, point.y);
    else await page.mouse.click(point.x, point.y, { button, clickCount: count });
    await wait(pause);
  };
  mouseState.click = click;
  mouseState.glide = glide;

  /** Typing: fast, no overlay; the next click accepts the field. */
  const type = async (typed) => {
    await page.keyboard.type(typed, { delay: 22 });
    await wait(300);
  };
  const drawn = (start) =>
    page
      .locator('.ans-document text')
      .filter({ hasText: new RegExp(`^${start.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`) })
      .first();
  /** A drawn text, or the open field when its block has the field open (it draws no text then). */
  const textOrField = async (start) =>
    (await drawn(start).count()) === 0 && (await field.isVisible()) ? field : drawn(start);
  const field = page.locator('.ans-inline-editor');
  const tool = (id) => page.locator(`[data-command="${id}"]`).first();
  const menuItem = (start) =>
    page
      .locator('[role=menuitem]')
      .filter({ hasText: new RegExp(`^${start.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`) })
      .first();
  const app = text.app;
  const viaToolbar = (block) => `${text.toolbar} › ${block}`;
  const pill = (action, label, hold) =>
    page.evaluate(([k, l, h]) => window.promoKeys(k, l, h), [[action], label, hold]);
  /** The rects of the drawing that hold a point, smallest first (a block, then its containers). */
  const rectsAround = (point) =>
    page.evaluate(
      ({ x, y }) =>
        [...document.querySelectorAll('.ans-document rect')]
          .map((r) => r.getBoundingClientRect())
          .filter((r) => r.height > 10 && x > r.left && x < r.right && y > r.top && y < r.bottom)
          .sort((a, b) => a.width * a.height - b.width * b.height)
          .map((r) => ({ x: r.left, y: r.top, width: r.width, height: r.height })),
      point,
    );
  /** The middle of a drawn text's box. */
  const middleOfText = async (start) => {
    const anchor = await textOrField(start);
    await pointOf(anchor, false);
    const box = await anchor.boundingBox();
    return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  };
  /**
   * The rect `level` steps out from the block of a drawn text (0: the block itself, 1: the block
   * that holds it …), scrolled into view.
   */
  const around = async (start, level) => {
    const rects = await rectsAround(await middleOfText(start));
    const rect = rects[level];
    if (rect === undefined) throw new Error(`no rect ${String(level)} around ${start}`);
    const middle = rect.x + rect.width / 2;
    if (
      await reveal(rect.y, Math.min(rect.y + rect.height, rect.y + 200), middle - 40, middle + 40)
    ) {
      return (await rectsAround(await middleOfText(start)))[level];
    }
    return rect;
  };
  /**
   * The empty block nearest under a drawn text that overlaps it sideways; `null`: any. Its middle, a little above the centre: in a control block
   * the lowest 8 px are after it (UX DE4).
   */
  const emptyBelow = async (start, again = true) => {
    let box = { x: 0, y: 0, width: size * 4, height: 0 };
    if (start !== null) {
      const anchor = typeof start === 'string' ? await textOrField(start) : start;
      await pointOf(anchor);
      box = await anchor.boundingBox();
    }
    const point = await page.evaluate((anchor) => {
      const rects = [...document.querySelectorAll('.ans-document rect')]
        .map((r) => r.getBoundingClientRect())
        .filter((r) => r.height > 10);
      const texts = [...document.querySelectorAll('.ans-document text')].map((t) => {
        const r = t.getBoundingClientRect();
        return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
      });
      const inside = (r, x, y) => x > r.left && x < r.right && y > r.top && y < r.bottom;
      // An empty block: a block with no text and no block inside (an empty block in a branch or a
      // loop body draws a small ∅; the only block of an empty diagram draws nothing).
      const empty = rects
        .filter((r) => !texts.some((t) => inside(r, t.x, t.y)))
        .filter(
          (r) =>
            !rects.some(
              (o) =>
                o !== r &&
                o.left >= r.left - 0.5 &&
                o.right <= r.right + 0.5 &&
                o.top >= r.top - 0.5 &&
                o.bottom <= r.bottom + 0.5 &&
                o.width * o.height < r.width * r.height,
            ),
        )
        .filter((r) => r.top >= anchor.y + anchor.height - 2)
        .filter((r) => r.left < anchor.x + anchor.width && r.right > anchor.x)
        .sort((a, b) => a.top - b.top || a.left - b.left);
      const best = empty[0];
      return best === undefined
        ? null
        : { x: best.left + best.width / 2, y: best.top + best.height * 0.4 };
    }, box);
    if (point === null) throw new Error(`no empty block below ${String(start)}`);
    if (again && (await reveal(point.y - 20, point.y + 20, point.x - 20, point.x + 20))) {
      return emptyBelow(start, false);
    }
    return point;
  };
  /** Opens the empty block right below a text by a double-click. */
  const fillBelow = async (start, label = text.edit) =>
    click(await emptyBelow(start), label, { double: true, pause: 300 });
  /**
   * A point in the lowest 8 px band of the block of a drawn text: after it, or after the control
   * blocks whose bottom edge it shares (UX DE2; `layer` counts the bands from the bottom). Blocks
   * are 32 drawing px high, so the block's screen height gives the zoom.
   */
  const afterOf = async (start, layer = 1) => {
    const box = await around(start, 0);
    const px = box.height / 32;
    return { x: box.x + box.width / 2, y: box.y + box.height - (8 * (layer - 1) + 4) * px };
  };
  /** The zoom: screen px per drawing px, from a one-line block's height (32). */
  const zoomOf = async (start) => (await around(start, 0)).height / 32;

  /** The uses of a menu (context menu or menu bar), counted for the report at the end. */
  const menuUses = [];
  /** The lists that are not menus of commands (the call's list of Methods), for the report. */
  const lists = [];
  /** Right-click `target`, then the context menu's `item`. */
  const contextMenu = async (target, item, why) => {
    menuUses.push(`${text.rightClick} › ${item} (${why})`);
    // Slow enough to read: the cursor goes on to the item at once, rests on it while it is
    // highlighted, then clicks (the maintainer: it was too quick to see, 2026-12-05).
    await click(target, item, { button: 'right', pause: 150 });
    await pill(text.rightClick, item, 3600);
    const choice = await pointOf(menuItem(item));
    await glide(choice.x, choice.y, 700);
    await wait(500);
    await page.mouse.click(choice.x, choice.y);
    await wait(700);
  };

  /**
   * Drags from `from()` (a toolbar icon or a drawn block) to `placeOf()` with real pointer events:
   * a rest where it is picked up, press, a small move that starts the drag (and lets an open text
   * field accept its text), a quick move to the drop place, a rest there with the drop mark
   * showing, then release. The maintainer: where it is picked up and put down may be slow, the
   * move between need not be.
   */
  const dragTo = async (from, label, placeOf) => {
    await placeOf(); // scrolls the drop place into view before the press
    const start = await from();
    await glide(start.x, start.y);
    await pill(text.drag, label, 2400);
    await wait(250);
    await page.mouse.down();
    dragging = true;
    await wait(80);
    await glide(start.x + 6, start.y + 14, 80);
    await wait(100);
    let to = await placeOf();
    // Over the canvas's top edge in one move: the band there scrolls the canvas while the pointer
    // is in it.
    const here = at;
    if (to.y > view.top && here.y < view.top) {
      const t = (view.top - here.y) / (to.y - here.y);
      at = { x: here.x + (to.x - here.x) * t, y: view.top };
      await page.mouse.move(at.x, at.y);
    }
    await glide(to.x, to.y, 440, true);
    // Measured again on arrival, in case the canvas moved after all.
    const again = await placeOf();
    if (Math.abs(again.x - to.x) > 1 || Math.abs(again.y - to.y) > 1) {
      to = again;
      await glide(to.x, to.y, 120, true);
    }
    await wait(100);
    await page.mouse.up();
    dragging = false;
    await wait(300);
  };
  /** Drags a toolbar block icon. */
  const drag = (id, block, placeOf) => dragTo(() => pointOf(tool(id)), viaToolbar(block), placeOf);

  await wait(1200);
  // heap_sort: the Method header by the right-click menu, then the first line in the empty block.
  await contextMenu(
    await emptyBelow(null),
    app.addMethodHeader,
    'no toolbar button or drop adds a Method header',
  );
  await type('heap_sort(a)');
  await fillBelow('heap_sort(a)');
  await type('n = len(a)');
  // The first loop: the While under the line (the field's text is accepted by the drag), the
  // endless loop dropped on its empty body, which it replaces.
  await drag('block.insert.while', app.while, () => afterOf('n = len(a)'));
  await type('for i in range(n // 2 - 1, -1, -1)');
  await drag('block.insert.endless', app.endless, () => emptyBelow('for i in range'));
  await fillBelow('for i in range', text.intoBody);
  await type('largest = i');
  // Each next block on the line under the one before. The endless loop has a bottom band, so the
  // lowest band under an If's branch is after the If (UX DE2), the next one in the branch.
  await drag('block.insert.process', app.process, () => afterOf('largest = i'));
  await type('l, r = 2 * i + 1, 2 * i + 2');
  await drag('block.insert.if', app.if, () => afterOf('l, r = '));
  await type('l < n and a[l] > a[largest]');
  await fillBelow('l < n and', text.intoTrue);
  await type('largest = l');
  await drag('block.insert.if', app.if, () => afterOf('largest = l'));
  await type('r < n and a[r] > a[largest]');
  await fillBelow('r < n and', text.intoTrue);
  await type('largest = r');
  await drag('block.insert.if', app.if, () => afterOf('largest = r'));
  await type('largest == i');
  // The exit block dropped on the true branch's empty block takes its place.
  await drag('block.insert.exit', app.exit, () => emptyBelow('largest == i'));
  await type(`return    # ${words.heapOrderHolds}`);
  await drag('block.insert.process', app.process, () => afterOf('return'));
  await type('a[i], a[largest] = a[largest], a[i]');
  await drag('block.insert.process', app.process, () => afterOf('a[i], a[largest]'));
  await type('i = largest');
  // Extract the endless loop into a new Method: picked up by its top band, dropped on the empty
  // canvas right of the drawing (UX XM4); the new Method's name field opens.
  const endlessBand = async () => {
    const loop = await around('largest = i', 1);
    const px = await zoomOf('largest = i');
    return { x: loop.x + loop.width / 2, y: loop.y + 11 * px };
  };
  const emptyCanvas = async () => {
    const band = await endlessBand();
    const paper = await page.locator('.ans-document svg').first().boundingBox();
    const right = paper.x + paper.width;
    const x = right + 90 < view.right ? right + 90 : view.right - 10;
    return { x, y: band.y };
  };
  await dragTo(endlessBand, app.extract, emptyCanvas);
  await type('sift_down(a, i, n)');
  await wait(500);
  // The second loop: a While dropped on the band under the diagram (the end of its body, UX DE1),
  // its first line in its empty body.
  const underDiagram = async () => {
    const loop = await around('for i in range', 0);
    const px = await zoomOf('n = len(a)');
    return { x: loop.x + loop.width / 2, y: loop.y + loop.height + 6 * px };
  };
  await drag('block.insert.while', app.while, underDiagram);
  await type('for end in range(n - 1, 0, -1)');
  await fillBelow('for end in range', text.intoBody);
  await type(`a[0], a[end] = a[end], a[0]    # ${words.largestToBack}`);
  // The call: its toolbar icon dropped under the swap; the list of Methods opens there, and the
  // arguments field opens with the Method's own ("a, i, n"), all of them replaced by a
  // triple-click and the new ones.
  await drag('block.insert.call', app.callIcon, () => afterOf('a[0], a[end]'));
  lists.push(`${app.callTarget} › sift_down`);
  // Slow enough to read, like the context menu: a look at the open list, then the cursor goes to
  // the item, rests on it while it is highlighted and clicks (the maintainer: it went by too
  // quickly, 2026-12-05).
  await wait(700);
  await pill(text.click, text.callSift, 3600);
  const callee = await pointOf(menuItem('sift_down'));
  await glide(callee.x, callee.y, 700);
  await wait(800);
  await page.mouse.click(callee.x, callee.y);
  await wait(600);
  await click(field, text.selectArgs, { count: 3, pause: 300 });
  await type('a, 0, end');
  await wait(600);
  // The whole drawing: accept the field with a click on the empty canvas, then zoom out by the
  // wheel over the toolbar's zoom level, one step per notch (the maintainer, 2026-12-05).
  await click({ x: size / 2, y: size - 90 }, null, { pause: 400 });
  const level = await pointOf(page.locator('.ans-zoom-level').first());
  await glide(level.x, level.y, 500);
  await wait(200);
  await pill(text.wheel, `${viaToolbar(text.zoomLevel)} › ${text.zoomOut}`, 2600);
  for (let i = 0; i < 7; i += 1) {
    await page.mouse.wheel(0, 100);
    await wait(260);
  }
  await wait(600);
  process.stdout.write(
    `menus used: ${String(menuUses.length)}${menuUses.map((use) => `\n  - ${use}`).join('')}\n` +
      `lists used: ${String(lists.length)}${lists.map((use) => `\n  - ${use}`).join('')}\n`,
  );
}
