// M127: takes the pictures of the design study from the real editor (the dev server) and puts them
// into the page. The marks are drawn into the editor's overlay here; the editor does not have them.
//   node diary/assets/2026-12-30-duplicate-header-mark-study.mjs http://localhost:5210/
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";

const here = new URL(".", import.meta.url);
const web = new URL("../../src/apps/web/package.json", here);
const { chromium } = createRequire(web)("@playwright/test");
const base = process.argv[2] ?? "http://localhost:5210/";

const process_ = (id, text) => ({ id, kind: "process", text });
const model = (headStyle, theme = "default") => ({
  format: "ariadne-nsd",
  version: 2,
  settings: { textKind: "plain", theme, headStyle, locale: "ko" },
  diagrams: [
    {
      id: "d1",
      head: { kind: "method", text: "정렬(a)" },
      body: [
        process_("b1", "가장 작은 값을 찾는다"),
        process_("b2", "맨 앞과 바꾼다"),
      ],
    },
    {
      id: "d2",
      head: { kind: "method", text: "정렬(a)" },
      body: [process_("b3", "가운데 값을 고른다")],
    },
    {
      id: "d4",
      head: { kind: "method", text: "정렬(a, lo, hi)" },
      body: [process_("b5", "구간을 정렬한다")],
    },
    {
      id: "d3",
      head: { kind: "event", text: "버튼을 누름" },
      body: [process_("b4", "정렬한다")],
    },
  ],
  view: { folded: [], opened: [], bands: true, resultSymbol: "←" },
});

/** In the page: draws mark `kind` on the headers whose name is written twice. */
function mark({ kind, style, dark }) {
  const red = dark ? "#ff8a80" : "#b42318";
  const texts = [...document.querySelectorAll(".ans-document text")];
  const names = texts.filter((t) => t.textContent === "정렬(a)");
  const parts = names.map((name) => {
    const x = Number(name.getAttribute("x"));
    const y = Number(name.getAttribute("y"));
    const width = name.getBBox().width;
    const sign = (sx, sy) =>
      `<path d="M${sx} ${sy} l5.5 -10 l5.5 10 z" fill="none" stroke="${red}" stroke-width="1.3" stroke-linejoin="round"/><path d="M${sx + 5.5} ${sy - 6.6} v3.2 M${sx + 5.5} ${sy - 2} v0.6" stroke="${red}" stroke-width="1.3" stroke-linecap="round"/>`;
    const label = (sx, sy) =>
      `${sign(sx, sy)}<text x="${sx + 14}" y="${sy}" font-size="12" font-family="sans-serif" fill="${red}">이름 중복</text>`;
    if (kind === "label") {
      if (style === "title") return label(x + 46, y - 17);
      // Without room for the words before the header's right edge, the sign alone.
      const start = x + width + 12;
      return start + 66 <= x + 150 ? label(start, y) : sign(start, y);
    }
    if (kind === "wave") {
      const steps = Math.floor(width / 4);
      const wave = Array.from(
        { length: steps },
        (_, i) =>
          `l2 ${i % 2 === 0 ? -2.4 : 2.4} l2 ${i % 2 === 0 ? 2.4 : -2.4}`,
      );
      return `<path d="M${x} ${y + 5} ${wave.join(" ")}" fill="none" stroke="${red}" stroke-width="1.2"/>`;
    }
    const box =
      style === "title" ? [x - 4, y - 29, 168, 36] : [x - 7, y - 18, 154, 26];
    return `<rect x="${box[0]}" y="${box[1]}" width="${box[2]}" height="${box[3]}" fill="none" stroke="${red}" stroke-width="2" stroke-dasharray="4 3"/>`;
  });
  document.querySelector(".ans-overlay").innerHTML = parts.join("");
}

/** In the page: a warning as the editor shows it, with the words of the study. */
function toast(text) {
  const area =
    document.querySelector(".ans-toast-area") ??
    document.querySelector(".ans-app");
  const list = document.createElement("div");
  list.className = "ans-toasts";
  list.innerHTML = `<div class="ans-toast" data-level="warn"><svg class="ans-icon" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><path d="M8 2 L14.5 13.5 H1.5 Z M8 6.5 v3.2 M8 11.6 v.4"/></svg><span class="ans-toast-text"></span><button type="button" class="ans-toast-close">×</button></div>`;
  list.querySelector(".ans-toast-text").textContent = text;
  area.append(list);
}

const browser = await chromium.launch();
const context = await browser.newContext({
  locale: "ko-KR",
  viewport: { width: 860, height: 560 },
  deviceScaleFactor: 2,
});
await context.addInitScript(() =>
  localStorage.setItem("ariadne-nsd.setting.examples.welcomed", "true"),
);

async function open(style, theme) {
  const page = await context.newPage();
  page.setDefaultTimeout(10_000);
  const packed = encodeURIComponent(
    JSON.stringify({ name: "정렬.ns.svg", model: model(style, theme) }),
  );
  await page.goto(`${base}#ns1.u.${packed}`);
  await page.waitForSelector("html[data-ready=true]", { state: "attached" });
  const intro = page.locator(".ans-view-intro-close");
  if (await intro.isVisible()) await intro.click();
  await page
    .locator(".ans-viewbar")
    .getByRole("button", { name: "편집하기" })
    .click();
  await page.waitForSelector(".ans-toolbar");
  await page.waitForTimeout(400);
  return page;
}

const shots = {};
const png = async (page, clip) =>
  `data:image/png;base64,${(await page.screenshot({ clip })).toString("base64")}`;
for (const style of ["title", "shape"]) {
  const page = await open(style);
  const paper = await page.locator(".ans-document").boundingBox();
  const clip = {
    x: paper.x,
    y: paper.y,
    width: paper.width,
    height: paper.height,
  };
  shots[`${style}-now`] = await png(page, clip);
  // The two Methods only: larger on the page.
  const methods = { ...clip, x: clip.x + 252, width: clip.width - 252 };
  for (const kind of ["label", "wave", "border"]) {
    await page.evaluate(mark, { kind, style, dark: false });
    shots[`${style}-${kind}`] = await png(page, methods);
  }
  if (style === "title") {
    await page.evaluate(mark, { kind: "label", style, dark: false });
    await page.evaluate(
      toast,
      "이름이 같은 헤더가 있습니다: “정렬(a)”. 어느 하나의 이름을 바꿔 주세요.",
    );
    shots.toast = await png(page, { x: 0, y: 0, width: 860, height: 500 });
  }
}
await browser.close();

const template = readFileSync(
  new URL("2026-12-30-duplicate-header-mark-study.template.html", here),
  "utf8",
);
const html = template.replace(/\{\{([\w-]+)\}\}/g, (_, name) => {
  if (shots[name] === undefined) throw new Error(`no picture ${name}`);
  return shots[name];
});
writeFileSync(
  new URL("2026-12-30-duplicate-header-mark-study.html", here),
  html,
);
