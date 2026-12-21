// 사이트의 탭 아이콘(site/icon.png)을 로고의 작은 판에서 만든다.
// 쓰는 법: node site/make-icon.mjs <Quartz 폴더>   (Quartz에 든 sharp를 빌려 쓴다)
//
// - 탭의 아이콘은 16~32px로 보이므로, 머리 · 얼굴 · 눈만 남긴 작은 판을 쓴다(→ DR-0006: 16~24px은 작은 판).
// - 모서리는 큰 판(…-lady-rounded.svg)과 같은 비율(84 / 382)로 둥글린다.
// - 96px로 그린다. 고해상도 화면에서도 흐려지지 않고, Quartz가 이것을 48px로 줄여 favicon.ico도 만든다.
// - 큰 판(그림 로고, 이미 모서리가 둥글다)으로는 site/icon-512.png(512×512)와 site/apple-touch-icon.png(180×180)를 만든다.
//   등록 사이트 · 홈 화면 추가처럼 아이콘을 크게 쓰는 곳용이고, 탭에는 sizes로 가려 작은 것만 쓰이게 한다(→ DR-0006: 32px 이상은 큰 판).
// 빌드 때마다 돌리지 않는다. 로고가 바뀌면 다시 돌려 site/icon.png · icon-512.png · apple-touch-icon.png를 커밋한다.
import fs from "node:fs"
import path from "node:path"
import { createRequire } from "node:module"

const [quartzArg] = process.argv.slice(2)
if (!quartzArg) {
  console.error("쓰는 법: node site/make-icon.mjs <Quartz 폴더>")
  process.exit(1)
}
const require = createRequire(path.join(path.resolve(quartzArg), "package.json"))
const sharp = require("sharp")

const repo = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "..")
const tiny = fs.readFileSync(path.join(repo, "diary/assets/2026-10-10-logo-aegean-lady-tiny.svg"), "utf8")

// 작은 판의 viewBox 안쪽을 둥근 사각형으로 자른다
const vb = tiny.match(/viewBox="([^"]+)"/)[1].split(/\s+/).map(Number)
const [x, y, w, h] = vb
const r = (w * 84) / 382
const rounded = tiny
  .replace(/<svg([^>]*)>/, `<svg$1><clipPath id="round"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/></clipPath><g clip-path="url(#round)">`)
  .replace(/<\/svg>\s*$/, "</g></svg>")

const out = path.join(repo, "site/icon.png")
await sharp(Buffer.from(rounded), { density: 300 }).resize(96, 96).png().toFile(out)
console.log("만듦:", out)

// 큰 판: 바탕이 둥근 모서리 밖으로 투명하다. apple-touch-icon은 iOS가 투명을 검게 채우므로 둥근 모서리 대신 정사각형으로 채워 그린다
const large = fs.readFileSync(path.join(repo, "diary/assets/2026-12-12-logo-aegean-lady-rounded-min.svg"), "utf8")
const out512 = path.join(repo, "site/icon-512.png")
await sharp(Buffer.from(large), { density: 600 }).resize(512, 512).png().toFile(out512)
console.log("만듦:", out512)

const square = large.replace(/<clipPath id="r">.*?<\/clipPath>/, "").replace(/ clip-path="url\(#r\)"/, "")
const outApple = path.join(repo, "site/apple-touch-icon.png")
await sharp(Buffer.from(square), { density: 600 }).resize(180, 180).png().toFile(outApple)
console.log("만듦:", outApple)
