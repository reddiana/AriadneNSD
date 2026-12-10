// Quartz v5 이전 스파이크(2026-12-10 → atelier/04-spikes/quartz-v5-spike.md)에서 쓴 v5 설정 만들기.
// v5 태그를 받아 npm ci 한 폴더에서 기본 quartz.config.default.yaml을 읽어 이 사이트에 맞춘 값만 바꿔 quartz.config.yaml로 쓴다.
// 쓰는 법: node diary/assets/2026-12-10-quartz-v5-config.mjs <Quartz v5 폴더>   (STRICT=1이면 strictLineBreaks: true)
// 패치(site/patch-quartz.mjs)와 정렬 함수(quartz.layout.ts)는 넣지 않은 설정이다
import { createRequire } from "node:module"
import fs from "node:fs"
const [q] = process.argv.slice(2)
const require = createRequire(q + "/package.json")
const YAML = require("yaml")
const doc = YAML.parse(fs.readFileSync(q + "/quartz.config.default.yaml", "utf8"))
const c = doc.configuration
Object.assign(c, { pageTitle: "AriadneNSD", locale: "ko-KR", baseUrl: "ariadnensd.com", analytics: null, ignorePatterns: [".obsidian"] })
c.theme.typography = { header: "Noto Sans KR", body: "Noto Sans KR", code: "IBM Plex Mono" }
const off = ["latex", "og-image", "short-permalinks", "cname", "encrypted-pages", "bases-page", "canvas-page", "note-properties", "unlisted-pages", "article-title"]
for (const p of doc.plugins) {
  const name = p.source.replace("@quartz-community/", "")
  if (off.includes(name)) p.enabled = false
  if (name === "tag-list") p.enabled = true
  if (name === "obsidian-flavored-markdown") p.options = { enableInHtmlEmbed: false, parseTags: true, strictLineBreaks: process.env.STRICT === "1" }
  if (name === "created-modified-date") p.options = { defaultDateType: "modified", priority: ["frontmatter", "filesystem"] }
}
fs.writeFileSync(q + "/quartz.config.yaml", YAML.stringify(doc))
console.log("ok")
