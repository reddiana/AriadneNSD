// how-we-work 그림의 글자가 상자를 넘치거나 서로 겹치는지 브라우저(Chromium)에서 재고, PNG로 찍는다.
//   node journal/assets/2026-11-29-how-we-work-diagrams-check.mjs [PNG를 둘 폴더]
// src/에 pnpm install이 되어 있어야 한다(playwright를 거기서 빌려 씀).
import { createRequire } from "node:module"
import { readdirSync, mkdirSync } from "node:fs"
import { join, resolve } from "node:path"
import { pathToFileURL } from "node:url"

const root = resolve(import.meta.dirname, "..", "..")
const require = createRequire(join(root, "src", "package.json"))
const pnpm = join(root, "src", "node_modules", ".pnpm")
const pw = readdirSync(pnpm).find((d) => d.startsWith("playwright@"))
const { chromium } = require(join(pnpm, pw, "node_modules", "playwright"))

const outDir = process.argv[2] ? resolve(process.argv[2]) : null
if (outDir) mkdirSync(outDir, { recursive: true })
const dir = join(root, "atelier", "06-chronicles", "99-assets")
const files = readdirSync(dir).filter((f) => /^how-we-work-.*\.svg$/.test(f))

const browser = await chromium.launch()
let problems = 0
for (const f of files) {
  const page = await browser.newPage({ deviceScaleFactor: 1.5 })
  await page.goto(pathToFileURL(join(dir, f)).href)
  const found = await page.evaluate(() => {
    const out = []
    const r = (el) => el.getBBox()
    const texts = [...document.querySelectorAll("text")]
    const frames = [...document.querySelectorAll("g.box .frame")]
    const svg = document.querySelector("svg")
    const W = svg.width.baseVal.value
    const H = svg.height.baseVal.value
    const inside = (a, b, m) => a.x >= b.x + m && a.y >= b.y + m - 2 && a.x + a.width <= b.x + b.width - m && a.y + a.height <= b.y + b.height - m + 2
    const hit = (a, b) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height
    for (const t of texts) {
      const bb = r(t)
      if (bb.x < 0 || bb.y < 0 || bb.x + bb.width > W || bb.y + bb.height > H) out.push(`그림 밖: "${t.textContent}"`)
      const box = t.closest("g.box")
      if (box) {
        const fr = box.querySelector(".frame")
        const m = fr.tagName === "polygon" ? 10 : 6
        if (!inside(bb, r(fr), m)) out.push(`상자를 넘침: "${t.textContent}" in "${box.dataset.name}"`)
      } else {
        for (const fr of frames) if (hit(bb, r(fr))) out.push(`레이블이 상자에 겹침: "${t.textContent}" × "${fr.parentNode.dataset.name}"`)
      }
    }
    for (let i = 0; i < texts.length; i++)
      for (let j = i + 1; j < texts.length; j++) {
        const a = r(texts[i])
        const b = r(texts[j])
        // 딱지 안의 숫자는 원 위에 있으므로 원과 겹치는 것은 정상
        if (hit(a, b)) out.push(`글자끼리 겹침: "${texts[i].textContent}" × "${texts[j].textContent}"`)
      }
    for (let i = 0; i < frames.length; i++)
      for (let j = i + 1; j < frames.length; j++)
        if (hit(r(frames[i]), r(frames[j]))) out.push(`상자끼리 겹침: "${frames[i].parentNode.dataset.name}" × "${frames[j].parentNode.dataset.name}"`)
    return out
  })
  for (const p of found) console.log(`${f}: ${p}`)
  problems += found.length
  if (outDir) {
    const size = await page.evaluate(() => {
      const s = document.querySelector("svg")
      return { width: s.width.baseVal.value, height: s.height.baseVal.value }
    })
    await page.setViewportSize({ width: Math.ceil(size.width), height: Math.ceil(size.height) })
    await page.screenshot({ path: join(outDir, f.replace(/\.svg$/, ".png")) })
  }
  await page.close()
}
await browser.close()
console.log(problems ? `문제 ${problems}건` : `문제 없음 (${files.length}장)`)
process.exit(problems ? 1 : 0)
