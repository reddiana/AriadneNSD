// Records a YouTube Short (1080x1920): an ASCII flowchart of the old "Does the Darn Thing work?"
// joke on top, and below it the web editor turning the same logic into a Nassi–Shneiderman diagram
// by keys. Each box of the flowchart lights up while its block is drawn and stays marked once done.
// The flowchart is our own drawing of the joke's logic (the original's author is unknown), the same
// logic as the diagram posted on X and Bluesky on 2026-12-08. Not a test: `pnpm e2e` and
// `pnpm check` skip it.
//
//   node apps/web/promo/darn-thing.mjs [--shots DIR]   (from src/, ffmpeg with libx264 on PATH or
//   $FFMPEG; --shots saves a screenshot after each step instead of recording)
//
// It serves the app on port 5193 (unless something already answers there), puts the app in an
// iframe of a page served on the same origin, captures PNG frames with the Chrome DevTools
// screencast, and encodes them to diary/assets/<name>.mp4 (H.264, 30 fps, no sound) with a poster
// frame of the end next to it.
/* global window, document -- the stage's scripts run in the page */
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

import { chromium } from '@playwright/test';

const { values: options } = parseArgs({ options: { shots: { type: 'string' } } });
const port = 5193;
const url = `http://localhost:${String(port)}/`;
const stageUrl = `${url}__darn-thing.html`;
const webDir = fileURLToPath(new URL('..', import.meta.url));
const assets = fileURLToPath(new URL('../../../../diary/assets/', import.meta.url));
const name = '2026-12-10-youtube-darn-thing';
const fps = 30;
// 864x1536 CSS pixels at 1.25 give 1080x1920; the app's iframe is 864 wide (the menu bar folds
// below 861).
const width = 864;
const height = 1536;
const scale = 1.25;
const top = 640;

/** The flowchart, drawn by a script: boxes are named after the diagram's block ids. */
const ascii = String.raw`               +---------------------------+
               | Does the Darn Thing work? |
               +---------------------------+
                  |                     |
                  | YES                 | NO
                  v                     v
        +----------------+   +-----------------------+
        | Don't mess     |   | Did you mess with it? |
        | with it!       |   +-----------------------+
        +----------------+      |                 |
                 |              | YES             | NO
                 |              v                 v
                 |       +-----------+  +----------------------+
                 |       | YOU MORON |  | Will they catch you? |
                 |       +-----------+  +----------------------+
                 |             |            |               |
                 |             v            v NO            | YES
                 |  +-------------------+ +-----------+     |
                 |  | Does anyone know? | | DESTROY   |     |
                 |  +-------------------+ | THE       |     |
                 |     |            |     | EVIDENCE  |     |
                 |     | NO         | YES +-----------+     |
                 |     v            v                |      |
                 | +---------+ +-------------------+ |      |
                 | | HIDE IT | | YOU POOR BASTARD! |<|------+
                 | +---------+ +-------------------+ |
                 |     |                |         ^  |
                 |     |                |         |  |
                 |     |                v         |  |
                 |     |      +---------------+   |  |
                 |     |      | Can you blame |NO |  |
                 |     |      | someone else? |---+  |
                 |     |      +---------------+      |
                 |     |                |            |
                 |     |                | YES        |
                 v     v                v            v
        +------------------------------------------------+
        |                   NO PROBLEM                   |
        +------------------------------------------------+`;
/** Each box as [top row, left column, bottom row, right column]; `loop` is the arrow back up. */
const boxes = {
  b1: [0, 15, 2, 43],
  b2: [6, 8, 9, 25],
  b3: [6, 29, 8, 53],
  b4: [12, 25, 14, 37],
  b8: [12, 40, 14, 63],
  b5: [17, 20, 19, 40],
  b11: [17, 42, 21, 54],
  b6: [23, 19, 25, 29],
  b10: [23, 31, 25, 51],
  b9: [29, 30, 32, 46],
  loop: [26, 47, 31, 50],
  b12: [36, 8, 38, 57],
};

function stageHtml() {
  const grid = ascii.split('\n').map((line) => [...line.padEnd(66)]);
  const owner = grid.map((row) => row.map(() => ''));
  for (const [id, [r1, c1, r2, c2]] of Object.entries(boxes)) {
    for (let r = r1; r <= r2; r += 1) {
      for (let c = c1; c <= c2; c += 1) if (id !== 'loop' || grid[r][c] !== ' ') owner[r][c] = id;
    }
  }
  const escape = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  const rows = grid.map((row, r) => {
    let out = '';
    let run = '';
    let current = '';
    const flush = () => {
      if (run === '') return;
      out += current === '' ? escape(run) : `<span class="n n-${current}">${escape(run)}</span>`;
      run = '';
    };
    row.forEach((ch, c) => {
      if (owner[r][c] !== current) {
        flush();
        current = owner[r][c];
      }
      run += ch;
    });
    flush();
    return out;
  });
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Does the Darn Thing work?</title>
<style>
  html, body { margin: 0; width: ${String(width)}px; height: ${String(height)}px; overflow: hidden;
    background: #fbfaf6; font-family: system-ui, 'Segoe UI', sans-serif; }
  #flow { position: absolute; left: 0; top: 0; width: ${String(width)}px; height: ${String(height)}px;
    background: #fbfaf6; z-index: 2; transition: height 1.1s cubic-bezier(.6,0,.2,1);
    border-bottom: 2px solid #d9d4c7; overflow: hidden; pointer-events: none; }
  #flow.small { height: ${String(top)}px; }
  #title { position: absolute; left: 0; right: 0; top: 150px; text-align: center; color: #2b2b2b;
    transition: opacity .5s; }
  #title .kicker { font: 600 30px/1.3 system-ui, sans-serif; color: #8a7f68; letter-spacing: .02em; }
  #title .big { font: 800 50px/1.15 system-ui, sans-serif; margin-top: 10px; }
  #flow.small #title { opacity: 0; }
  pre { position: absolute; left: 50%; top: 360px; margin: 0; transform-origin: top center;
    transform: translateX(-50%) scale(1); font: 600 19px/1.17 ui-monospace, Consolas, monospace;
    color: #4a4a4a; transition: transform 1.1s cubic-bezier(.6,0,.2,1), top 1.1s cubic-bezier(.6,0,.2,1); }
  #flow.small pre { top: 22px; transform: translateX(-50%) scale(.66); }
  #flow.small #caption { opacity: 0; }
  .n { border-radius: 3px; transition: background .25s, color .25s; }
  .n.cur { background: #ffe066; color: #1b1f2a; }
  .n.done { background: #dcefe0; color: #2f7d47; }
  #caption { position: absolute; left: 0; right: 0; bottom: 36px; text-align: center;
    font: 700 30px/1.3 system-ui, sans-serif; color: #2b2b2b; opacity: 0; transition: opacity .3s; }
  #caption.on { opacity: 1; }
  #note { position: absolute; left: 24px; right: 24px; top: ${String(top - 76)}px; z-index: 3;
    text-align: center; pointer-events: none; opacity: 0; transform: translateY(6px);
    transition: opacity .25s, transform .25s; }
  #note span { display: inline-block; padding: 10px 18px; border-radius: 12px; background: #1b1f2a;
    color: #fff; font: 600 25px/1.25 system-ui, sans-serif; box-shadow: 0 6px 24px rgba(0,0,0,.2); }
  #note.on { opacity: 1; transform: none; }
  #app { position: absolute; left: 0; top: ${String(top)}px; width: ${String(width)}px;
    height: ${String(height - top)}px; border: 0; z-index: 1; }
  #keys { position: absolute; right: 20px; bottom: 60px; z-index: 4;
    display: flex; align-items: center; gap: 10px; padding: 10px 16px; border-radius: 12px;
    background: rgba(24, 28, 38, 0.9); color: #fff; pointer-events: none;
    font: 600 22px/1.2 system-ui, 'Segoe UI', sans-serif; box-shadow: 0 6px 24px rgba(0,0,0,.25);
    opacity: 0; transform: translateY(6px); transition: opacity .15s, transform .15s; }
  #keys.on { opacity: 1; transform: none; }
  #keys kbd { font: 700 21px/1 ui-monospace, Consolas, monospace; color: #1b1f2a;
    background: #f3f5f9; border-radius: 6px; padding: 5px 9px; box-shadow: inset 0 -2px 0 #c4cad6; }
  #keys .plus { opacity: .7; font-weight: 400; }
  #keys .label { margin-left: 4px; font-weight: 500; }
  #end { position: absolute; inset: 0; z-index: 5; display: flex; flex-direction: column;
    align-items: center; justify-content: center; height: ${String(top)}px;
    background: rgba(251, 250, 246, .94); opacity: 0; transition: opacity .6s; text-align: center;
    pointer-events: none; }
  #end.on { opacity: 1; }
  #end .big { font: 800 56px/1.15 system-ui, sans-serif; color: #1b1f2a; }
  #end .small { font: 600 30px/1.4 system-ui, sans-serif; color: #5b5548; margin-top: 22px; }
  #end .url { font: 800 44px/1.2 system-ui, sans-serif; color: #b3261e; margin-top: 30px; }
</style></head><body>
<div id="flow"><div id="title"><div class="kicker">An old flowchart joke, in ASCII</div>
<div class="big">Arrows everywhere.</div></div>
<pre>${rows.join('\n')}</pre>
<div id="caption">Let's untangle it.</div></div>
<div id="note"><span></span></div>
<iframe id="app" src="/"></iframe>
<div id="keys"></div>
<div id="end"><div class="big">Same logic.<br>No arrows needed.</div>
<div class="small">AriadneNSD · free Nassi–Shneiderman editor<br>in your browser</div>
<div class="url">ariadnensd.com</div></div>
<script>
  const box = document.getElementById('keys');
  let timer = 0;
  window.keys = (keys, label) => {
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
    const text = document.createElement('span');
    text.className = 'label';
    text.textContent = label;
    box.append(text);
    box.classList.add('on');
    clearTimeout(timer);
    timer = setTimeout(() => box.classList.remove('on'), 1600);
  };
  window.keysHide = () => box.classList.remove('on');
  window.mark = (...ids) => {
    for (const el of document.querySelectorAll('.n.cur')) {
      el.classList.remove('cur');
      el.classList.add('done');
    }
    for (const id of ids) for (const el of document.querySelectorAll('.n-' + id)) {
      el.classList.remove('done');
      el.classList.add('cur');
    }
  };
  const note = document.getElementById('note');
  window.note = (text) => {
    if (text === '') { note.classList.remove('on'); return; }
    note.firstElementChild.textContent = text;
    note.classList.add('on');
  };
</script></body></html>`;
}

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

const shotsDir = options.shots;
const ffmpeg = shotsDir === undefined ? findFfmpeg() : null;
const server = await startServer();
const frames = mkdtempSync(join(tmpdir(), 'ans-darn-'));
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width, height },
    deviceScaleFactor: scale,
    locale: 'en-US',
    colorScheme: 'light',
  });
  await page.addInitScript(() => {
    localStorage.setItem('ariadne-nsd.setting.examples.welcomed', 'true');
  });
  await page.route(stageUrl, (route) =>
    route.fulfill({ contentType: 'text/html; charset=utf-8', body: stageHtml() }),
  );
  await page.goto(stageUrl);
  const app = page.frameLocator('#app');
  await app.locator('html[data-ready="true"]').waitFor();

  // Before recording: the drawing's labels in English and a large zoom.
  await app.getByRole('button', { name: 'Diagram', exact: true }).click();
  await app.getByRole('menuitem', { name: /Document Settings/ }).click();
  const dialog = app.getByRole('dialog', { name: 'Document Settings' });
  await dialog.getByLabel('Language of drawn labels').selectOption({ label: 'English' });
  await page.keyboard.press('Escape');
  await app.locator('.ans-canvas[tabindex]').focus();
  await page.keyboard.press('NumpadAdd');
  await page.mouse.move(width - 2, height - 300);
  await page.waitForTimeout(800);

  let shotIndex = 0;
  const shot = async (label) => {
    if (shotsDir === undefined) return;
    shotIndex += 1;
    mkdirSync(shotsDir, { recursive: true });
    await page.screenshot({
      path: join(shotsDir, `${String(shotIndex).padStart(2, '0')}-${label}.png`),
    });
  };

  // Recording: the screencast sends a PNG frame whenever the screen changes.
  const cdp = await page.context().newCDPSession(page);
  const shots = [];
  if (shotsDir === undefined) {
    cdp.on('Page.screencastFrame', (frameEvent) => {
      const file = join(frames, `f${String(shots.length).padStart(5, '0')}.png`);
      writeFileSync(file, Buffer.from(frameEvent.data, 'base64'));
      shots.push({ file, time: frameEvent.metadata.timestamp ?? Date.now() / 1000 });
      cdp.send('Page.screencastFrameAck', { sessionId: frameEvent.sessionId }).catch(() => undefined);
    });
    await cdp.send('Page.startScreencast', {
      format: 'png',
      maxWidth: width * scale,
      maxHeight: height * scale,
      everyNthFrame: 1,
    });
  }
  const started = Date.now() / 1000;

  const wait = (ms) => page.waitForTimeout(ms);
  const names = { Control: 'Ctrl', ArrowUp: '↑', ArrowDown: '↓', Escape: 'Esc', '-': '−' };
  const pretty = (press) =>
    press
      .split('+')
      .map((part) => names[part] ?? part)
      .join('+');
  /** A key or a key sequence ('a i') with its overlay, then a pause to follow it. */
  const step = async (keys, label, pause = 800) => {
    const presses = keys.split(' ');
    const shown = presses.map(pretty);
    await page.evaluate(([k, l]) => window.keys(k, l), [shown, label]);
    for (const press of presses) await page.keyboard.press(press);
    await wait(pause);
    await shot(label.replaceAll(/\W+/g, '-'));
  };
  const move = (keys, label) => step(keys, label, 380);
  /** Typing: fast, no overlay; Enter ends the field. */
  const type = async (text) => {
    await page.keyboard.type(text, { delay: 28 });
    await wait(150);
    await page.keyboard.press('Enter');
    await wait(300);
  };
  const mark = (...ids) => page.evaluate((list) => window.mark(...list), ids);
  const note = (text) => page.evaluate((t) => window.note(t), text);

  // The flowchart alone, then it moves up and the editor shows below it.
  await wait(1800);
  await page.evaluate(() => document.getElementById('caption').classList.add('on'));
  await wait(1700);
  await page.evaluate(() => document.getElementById('flow').classList.add('small'));
  await wait(1500);

  // The Method and the end every path meets.
  await mark('b1');
  await step('m', 'Method…', 700);
  await step('2', 'Add Method header', 500);
  await type('Does the Darn Thing work?');
  await move('j', 'Down');
  await mark('b12');
  await note('Every path ends at NO PROBLEM → one block at the bottom');
  await step('Enter', 'Edit block', 250);
  await type('NO PROBLEM');
  await wait(1400);
  await note('');
  // The first question.
  await mark('b1');
  await step('Shift+A i', 'Insert If above', 500);
  await type('Does the Darn Thing work?');
  await move('j', 'Into the YES branch');
  await mark('b2');
  await step('Enter', 'Edit block', 250);
  await type("Don't mess with it!");
  await move('l', 'To the NO branch');
  await mark('b3');
  await step('s i', 'Wrap in If', 500);
  await type('Did you mess with it?');
  await move('j', 'Into the YES branch');
  await mark('b4');
  await step('Enter', 'Edit block', 250);
  await type('YOU MORON');
  await mark('b5');
  await step('a i', 'Insert If', 500);
  await type('Does anyone know?');
  await move('j', 'Into the YES branch');
  // The arrow back up is a loop.
  await mark('b9', 'loop');
  await note('The arrow back up → a loop');
  await step('s d', 'Wrap in Do-While', 500);
  await type("while you can't blame someone else");
  await move('j', 'Into the loop body');
  await mark('b10');
  await step('Enter', 'Edit block', 250);
  await type('YOU POOR BASTARD!');
  await wait(600);
  await note('Two arrows into one box → a Method, called twice');
  await step('Escape', 'Up to the Do-While', 600);
  await mark('b9', 'loop', 'b10');
  await step('m', 'Extract into new Method', 700);
  await type('YOU POOR BASTARD!');
  await wait(1200);
  await note('');
  await move('l', 'To the NO branch');
  await mark('b6');
  await step('Enter', 'Edit block', 250);
  await type('HIDE IT');
  await step('Escape', 'Up to the If', 400);
  await step('Escape', 'Up to the If', 400);
  await move('j', 'Into the YES branch');
  await move('l', 'To the NO branch');
  await mark('b8');
  await step('s i', 'Wrap in If', 500);
  await type('Will they catch you?');
  await move('j', 'Into the YES branch');
  await mark('b10');
  await step('a c', 'Insert call', 1500);
  await step('2', 'Call YOU POOR BASTARD!', 700);
  await page.keyboard.press('Enter');
  await wait(500);
  await shot('after-call');
  await move('l', 'To the NO branch');
  await mark('b11');
  await step('Enter', 'Edit block', 250);
  await type('DESTROY THE EVIDENCE');
  await mark();
  // The whole drawing.
  for (let i = 0; i < 2; i += 1) await step('-', 'Zoom out', 400);
  await page.evaluate(() => window.keysHide());
  await app.locator('.ans-canvas[tabindex]').click({ position: { x: 5, y: 5 } }).catch(() => undefined);
  await wait(800);
  await shot('whole');
  await page.evaluate(() => document.getElementById('end').classList.add('on'));
  await wait(4500);
  await shot('end');
  const ended = Date.now() / 1000;

  if (shotsDir === undefined && ffmpeg !== null) {
    await cdp.send('Page.stopScreencast');
    mkdirSync(assets, { recursive: true });
    await page.screenshot({ path: join(assets, `${name}-final.png`) });
    // Constant 30 fps: each output frame shows the last screencast frame at or before its time.
    if (shots.length === 0) throw new Error('no frames');
    const timeline = shots.map((s) => ({ ...s, time: Math.max(s.time, started) }));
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
    const output = join(assets, `${name}.mp4`);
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
        `fps=${String(fps)},scale=1080:1920:flags=lanczos,format=yuv420p`,
        '-c:v',
        'libx264',
        '-preset',
        'slow',
        '-crf',
        '18',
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
  }
} finally {
  await browser.close();
  stopServer(server);
  rmSync(frames, { recursive: true, force: true });
}
