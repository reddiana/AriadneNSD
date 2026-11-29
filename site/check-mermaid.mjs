// 문서의 Mermaid 그림을 사이트와 같은 Mermaid 판으로 Chromium에서 실제로 그려 본다.
// Obsidian의 Mermaid는 옛 판이라 너그러워서, Obsidian에서 그려지는 그림도 사이트에서는 깨질 수 있다.
// 문법 파싱(mermaid.parse)만으로는 모자란다: 빈 본문의 class처럼 파싱은 통과하고 그릴 때 깨지는 그림이 있다(2026-11-29).
//
// 쓰는 법: node site/check-mermaid.mjs <mermaid를 설치한 폴더> <검사할 폴더> [<폴더> …]  (src/의 Playwright를 쓴다)
//   예: npm install mermaid@11.4.0 한 폴더를 첫 인자로 준다 (Quartz v4.5.2가 쓰는 Mermaid는 11.4.0)
//   깨진 그림이 있으면 파일과 줄, 오류를 찍고 1로 끝난다.
// Quartz가 원문을 바꿔 생기는 오류(%% 지우기 등)는 못 잡는다 → tools/check-page-mermaid.cjs
import fs from "node:fs"
import path from "node:path"
import { createRequire } from "node:module"

const [modsArg, ...dirs] = process.argv.slice(2)
if (!modsArg || dirs.length === 0) {
  console.error("쓰는 법: node site/check-mermaid.mjs <mermaid를 설치한 폴더> <검사할 폴더> …")
  process.exit(2)
}
const require = createRequire(path.join(path.resolve(modsArg), "package.json"))
const version = require("mermaid/package.json").version
const script = path.join(path.dirname(require.resolve("mermaid/package.json")), "dist/mermaid.min.js")

const webRequire = createRequire(new URL("../src/apps/web/package.json", import.meta.url))
const { chromium } = webRequire("@playwright/test")

const files = []
const walk = (d) => {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name)
    if (e.isDirectory()) walk(p)
    else if (e.name.endsWith(".md")) files.push(p)
  }
}
dirs.forEach(walk)

const browser = await chromium.launch()
const page = await browser.newPage()
await page.setContent("<!doctype html><meta charset=utf-8><body></body>")
await page.addScriptTag({ path: script })
await page.evaluate(() => window.mermaid.initialize({ startOnLoad: false }))

let total = 0, bad = 0
for (const f of files) {
  const lines = fs.readFileSync(f, "utf8").split("\n")
  for (let i = 0; i < lines.length; i++) {
    if (!/^\s*```mermaid\s*$/.test(lines[i])) continue
    const start = i + 1
    const body = []
    for (i++; i < lines.length && !/^\s*```\s*$/.test(lines[i]); i++) body.push(lines[i])
    total++
    const error = await page.evaluate(
      // 사이트(Quartz)와 같은 길: 원문을 textContent로 넣고 mermaid.run으로 그린다.
      // mermaid.render를 바로 부르면 사이트에서 깨지는 그림도 통과한다.
      async (text) => {
        const node = document.createElement("pre")
        node.textContent = text
        document.body.replaceChildren(node)
        try {
          await window.mermaid.run({ nodes: [node] })
          return null
        } catch (e) {
          return String(e.message ?? e.str ?? e)
        }
      },
      body.join("\n"),
    )
    if (error !== null) {
      bad++
      console.log(`${f}:${start}  ${error.split("\n")[0]}`)
    }
  }
}
await browser.close()
console.log(`Mermaid ${version}: 그림 ${total}개, 깨진 그림 ${bad}개`)
process.exit(bad ? 1 : 0)
