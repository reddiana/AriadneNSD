// Records a YouTube Short (1080x1920) for LeetCode 1. Two Sum: the flowchart of the one-pass
// hash map solution on top, and below it the web editor drawing the same logic as a
// Nassi–Shneiderman diagram by keys. Each shape of the flowchart lights up while its block is drawn
// and stays marked once done. The flowchart and the diagram are the ones in the LeetCode solution
// post of 2026-12-20 (diary/assets/2026-12-15-leetcode-two-sum/). Not a test: `pnpm e2e` and
// `pnpm check` skip it. Built on darn-thing.mjs.
//
//   node apps/web/promo/two-sum.mjs [--shots DIR]   (from src/, ffmpeg with libx264 on PATH or
//   $FFMPEG; --shots saves a screenshot after each step instead of recording)
//
// It serves the app on port 5193 (unless something already answers there), puts the app in an
// iframe of a page served on the same origin, captures PNG frames with the Chrome DevTools
// screencast, and encodes them to diary/assets/<name>.mp4 (H.264, 30 fps, no sound) with a poster
// frame of the end next to it.
/* global window, document -- the stage's scripts run in the page */
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

import { chromium } from '@playwright/test';

const { values: options } = parseArgs({ options: { shots: { type: 'string' } } });
const port = 5193;
const url = `http://localhost:${String(port)}/`;
const stageUrl = `${url}__two-sum.html`;
const webDir = fileURLToPath(new URL('..', import.meta.url));
/** The rounded logo of the site's header, beside the address at the end. */
const logo = readFileSync(join(webDir, 'privacy/logo-large.svg'), 'utf8');
const assets = fileURLToPath(new URL('../../../../diary/assets/', import.meta.url));
const name = '2026-12-20-youtube-two-sum';
const fps = 30;
// 864x1536 CSS pixels at 1.25 give 1080x1920; the app's iframe is 864 wide (the menu bar folds
// below 861).
const width = 864;
const height = 1536;
const scale = 1.25;
const top = 640;

/** The flowchart, drawn by hand like the LeetCode post's picture; `n-<id>` marks what lights up. */
const flowchart = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="560" viewBox="0 0 640 560">
<defs>
<marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#2a3142"/></marker>
<marker id="ahl" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#c2410c"/></marker>
</defs>
<g stroke="#2a3142" stroke-width="1.4" fill="none">
  <line x1="260" y1="56" x2="260" y2="78" marker-end="url(#ah)"/>
  <line x1="260" y1="116" x2="260" y2="158" marker-end="url(#ah)"/>
  <line x1="260" y1="222" x2="260" y2="248" marker-end="url(#ah)"/>
  <line x1="260" y1="286" x2="260" y2="308" marker-end="url(#ah)"/>
  <line x1="340" y1="338" x2="378" y2="338" marker-end="url(#ah)"/>
  <line x1="260" y1="366" x2="260" y2="394" marker-end="url(#ah)"/>
  <polyline points="420,190 620,190 620,480 260,480 260,498" marker-end="url(#ah)"/>
</g>
<polyline class="n n-back arrow" points="260,432 260,452 60,452 60,140 258,140" fill="none" stroke="#c2410c" stroke-width="1.8" marker-end="url(#ahl)"/>
<circle cx="260" cy="140" r="3" fill="#c2410c"/>
<g stroke="#2a3142" stroke-width="1.4">
  <rect class="n n-start" x="164" y="20" width="192" height="36" rx="18" fill="#e9f6ee"/>
  <rect class="n n-seen" x="185" y="80" width="150" height="36" fill="#ffffff"/>
  <polygon class="n n-loop" points="260,160 420,190 260,220 100,190" fill="#fff6e0"/>
  <rect class="n n-need" x="160" y="250" width="200" height="36" fill="#ffffff"/>
  <polygon class="n n-test" points="260,310 340,338 260,366 180,338" fill="#fff6e0"/>
  <rect class="n n-found" x="380" y="320" width="208" height="36" rx="18" fill="#e9f6ee"/>
  <rect class="n n-store" x="180" y="396" width="160" height="36" fill="#ffffff"/>
  <rect class="n n-none" x="200" y="500" width="120" height="36" rx="18" fill="#e9f6ee"/>
</g>
<g text-anchor="middle" dominant-baseline="central" font-family="D2Coding, Consolas, monospace" font-size="13" fill="#1d2330">
  <text x="260" y="38">twoSum(nums, target)</text>
  <text x="260" y="98">seen = empty map</text>
  <text x="260" y="190">for i = 0 to nums.length - 1</text>
  <text x="260" y="268">need = target - nums[i]</text>
  <text x="260" y="338">need in seen</text>
  <text x="484" y="338">return [seen[need], i]</text>
  <text x="260" y="414">seen[nums[i]] = i</text>
  <text x="260" y="518">return []</text>
</g>
<g dominant-baseline="central" font-family="system-ui, sans-serif" font-size="12" font-weight="600">
  <text x="268" y="235" fill="#15803d">True</text>
  <text x="440" y="180" fill="#b91c1c">False</text>
  <text x="346" y="326" fill="#15803d">True</text>
  <text x="268" y="380" fill="#b91c1c">False</text>
</g>
</svg>`;

function stageHtml() {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>LeetCode 1. Two Sum</title>
<style>
  html, body { margin: 0; width: ${String(width)}px; height: ${String(height)}px; overflow: hidden;
    background: #fbfaf6; font-family: system-ui, 'Segoe UI', sans-serif; }
  #flow { position: absolute; left: 0; top: 0; width: ${String(width)}px; height: ${String(height)}px;
    background: #fbfaf6; z-index: 2; transition: height .8s cubic-bezier(.6,0,.2,1);
    border-bottom: 2px solid #d9d4c7; overflow: hidden; pointer-events: none; }
  #flow.small { height: ${String(top)}px; }
  #title { position: absolute; left: 0; right: 0; top: 150px; text-align: center; color: #2b2b2b;
    transition: opacity .5s; }
  #title .kicker { font: 600 30px/1.3 system-ui, sans-serif; color: #8a7f68; letter-spacing: .02em; }
  #title .big { font: 800 50px/1.15 system-ui, sans-serif; margin-top: 10px; }
  #flow.small #title { opacity: 0; }
  #chart { position: absolute; left: 50%; top: 380px; margin: 0; transform-origin: top center;
    transform: translateX(-50%) scale(1.3);
    transition: transform .8s cubic-bezier(.6,0,.2,1), top .8s cubic-bezier(.6,0,.2,1); }
  #chart svg { display: block; }
  #flow.small #chart { top: 30px; transform: translateX(-50%) scale(1.02); }
  #flow.small #caption { opacity: 0; }
  .n { transition: fill .25s, stroke .25s, stroke-width .25s; }
  .n.cur:not(.arrow) { fill: #ffe066; stroke-width: 3; }
  .n.done:not(.arrow) { fill: #c9ebd2; }
  .n.arrow.cur { stroke: #e0a800; stroke-width: 4; }
  #caption { position: absolute; left: 0; right: 0; bottom: 36px; text-align: center;
    font: 700 30px/1.3 system-ui, sans-serif; color: #2b2b2b; opacity: 0; transition: opacity .3s; }
  #caption.on { opacity: 1; }
  #note { position: absolute; left: 24px; right: 24px; bottom: 150px; z-index: 3;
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
  #end { position: absolute; left: 0; right: 0; top: 1270px; bottom: 44px; z-index: 5;
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    opacity: 0; transition: opacity .6s; text-align: center; pointer-events: none; }
  #end.on { opacity: 1; }
  #end .big { font: 800 46px/1.15 system-ui, sans-serif; color: #1b1f2a; }
  #end .small { font: 600 25px/1.4 system-ui, sans-serif; color: #5b5548; margin-top: 16px; }
  #end .url { font: 800 40px/1.2 system-ui, sans-serif; color: #b3261e; margin-top: 12px;
    display: flex; align-items: center; gap: 14px; }
  #end .url svg { width: 48px; height: 48px; flex: none; }
  #end .url span { position: relative; top: -5px; }
</style></head><body>
<div id="flow"><div id="title"><div class="kicker">LeetCode 1. Two Sum, as a flowchart</div>
<div class="big">Arrows everywhere.</div></div>
<div id="chart">${flowchart}</div>
<div id="caption">Same logic, as one diagram.</div></div>
<div id="note"><span></span></div>
<iframe id="app" src="/"></iframe>
<div id="keys"></div>
<div id="end"><div class="big">Same logic.<br>No arrows needed.</div>
<div class="small">AriadneNSD · free Nassi–Shneiderman editor in your browser</div>
<div class="url">${logo}<span>ariadnensd.com</span></div></div>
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
const frames = mkdtempSync(join(tmpdir(), 'ans-two-sum-'));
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
  for (let i = 0; i < 3; i += 1) await page.keyboard.press('NumpadAdd');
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
  await wait(900);
  await page.evaluate(() => document.getElementById('caption').classList.add('on'));
  await wait(1200);
  await page.evaluate(() => document.getElementById('flow').classList.add('small'));
  await wait(800);

  // The Method and its first statement.
  await mark('start');
  await step('m', 'Method…', 700);
  await step('2', 'Add Method header', 500);
  await type('twoSum(nums, target)');
  await move('j', 'Down');
  await mark('seen');
  await step('Enter', 'Edit block', 250);
  await type('seen = empty map');
  // The loop: draw its first statement, then wrap it.
  await mark('need');
  await step('o', 'New block after', 300);
  await type('need = target - nums[i]');
  await mark('loop', 'back');
  await note('The arrow back up → a loop');
  await step('s w', 'Wrap in loop', 500);
  await type('for i = 0 to nums.length - 1');
  await wait(600);
  await note('');
  await move('j', 'Into the loop body');
  // The test and its two branches.
  await mark('test');
  await step('a i', 'Insert If', 500);
  await type('need in seen');
  await move('j', 'Into the True branch');
  await mark('found');
  await step('Enter', 'Edit block', 250);
  await type('return [seen[need], i]');
  await move('l', 'To the False branch');
  await mark('store');
  await step('Enter', 'Edit block', 250);
  await type('seen[nums[i]] = i');
  // After the loop.
  await step('Escape', 'Up to the If', 400);
  await step('Escape', 'Up to the loop', 400);
  await mark('none');
  await step('o', 'New block after', 300);
  await type('return []');
  await wait(1200);
  await mark();
  await page.evaluate(() => window.keysHide());
  await app.locator('.ans-canvas[tabindex]').click({ position: { x: 5, y: 5 } }).catch(() => undefined);
  await wait(800);
  await shot('whole');
  // The end: the flowchart above, the diagram below, the words under the diagram.
  await page.evaluate(() => {
    for (const el of document.querySelectorAll('.n')) el.classList.remove('cur', 'done');
    document.getElementById('end').classList.add('on');
  });
  await wait(5000);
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
