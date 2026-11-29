// 문서 사이트(Quartz)가 다른 회사의 서버에서 받던 파일을 빌드 때 받아 사이트에 함께 둔다.
// 방문자의 브라우저가 Google · jsDelivr · cdnjs에 요청하지 않게 하려는 것이다(Datenschutz → 06-web 5.3).
// 쓰는 법: node site/self-host-assets.mjs <Quartz 폴더>   (patch-quartz.mjs 다음에)
//
// - 글꼴: Google Fonts의 CSS를 브라우저처럼(woff2) 받아 글꼴 파일을 quartz/static/fonts/에 두고,
//   CSS의 주소를 /static/fonts/…로 바꿔 quartz/static/fonts/fonts.css로 쓴다. 페이지는 patch-quartz.mjs가
//   Head.tsx에 넣은 <link>로 이 CSS를 읽는다. quartz.config.ts의 fontOrigin은 "local"(Quartz가 Google에 링크하지 않음)
// - Mermaid: Quartz v4.5.2가 cdnjs에서 받던 판(11.4.0)을 npm에서 받아 quartz/static/mermaid/에 둔다.
//   patch-quartz.mjs가 mermaid.inline.ts의 주소를 /static/mermaid/mermaid.esm.min.mjs로 바꾼다
//
// 이미 받은 것이 있으면(로컬 빌드를 다시 할 때) 받지 않는다.
import { execFileSync, execSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"

const quartz = process.argv[2]
if (!quartz) {
  console.error("쓰는 법: node site/self-host-assets.mjs <Quartz 폴더>")
  process.exit(1)
}
const staticDir = path.join(quartz, "quartz", "static")

// quartz.config.ts의 typography(header · body: Noto Sans KR, code: IBM Plex Mono)와 같은 글꼴 · 굵기.
// 바꾸면 둘 다 바꾼다. 굵기는 Quartz가 cdnCaching으로 링크하던 주소와 같다
const fontCss =
  "https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;600;700&family=IBM+Plex+Mono:wght@400;600&display=swap"
// woff2와 unicode-range로 나눈 파일을 받으려면 요즘 브라우저의 User-Agent가 필요하다(없으면 통째의 TTF)
const browser =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36"
const mermaidVersion = "11.4.0"

async function fonts() {
  const dir = path.join(staticDir, "fonts")
  const out = path.join(dir, "fonts.css")
  if (fs.existsSync(out)) return
  const response = await fetch(fontCss, { headers: { "User-Agent": browser } })
  if (!response.ok) throw new Error(`글꼴 CSS를 받지 못함: HTTP ${response.status}`)
  const css = await response.text()
  const urls = [...new Set(css.match(/https:\/\/fonts\.gstatic\.com\/[^)\s'"]+/g) ?? [])]
  if (urls.length === 0) throw new Error("글꼴 CSS에 파일 주소가 없음")
  fs.mkdirSync(dir, { recursive: true })
  let local = css
  for (const url of urls) {
    // s/<글꼴>/<판>/<이름>.woff2 → <글꼴>-<이름>.woff2 (이름은 파일마다 다름)
    const parts = new URL(url).pathname.split("/")
    const name = `${parts[2]}-${parts.at(-1)}`
    const file = await fetch(url)
    if (!file.ok) throw new Error(`글꼴을 받지 못함: ${url} HTTP ${file.status}`)
    fs.writeFileSync(path.join(dir, name), Buffer.from(await file.arrayBuffer()))
    local = local.replaceAll(url, `/static/fonts/${name}`)
  }
  fs.writeFileSync(out, local)
  console.log(`글꼴: ${urls.length}개 파일 → quartz/static/fonts/`)
}

function mermaid() {
  const dir = path.join(staticDir, "mermaid")
  if (fs.existsSync(path.join(dir, "mermaid.esm.min.mjs"))) return
  const work = fs.mkdtempSync(path.join(quartz, ".mermaid-"))
  try {
    // A command line, because npm is npm.cmd on Windows
    execSync(`npm pack mermaid@${mermaidVersion} --silent`, {
      cwd: work,
      stdio: ["ignore", "ignore", "inherit"],
    })
    execFileSync("tar", ["-xzf", `mermaid-${mermaidVersion}.tgz`], { cwd: work })
    const dist = path.join(work, "package", "dist")
    fs.mkdirSync(dir, { recursive: true })
    // ESM 판과 그것이 상대 주소로 부르는 조각들만
    fs.copyFileSync(path.join(dist, "mermaid.esm.min.mjs"), path.join(dir, "mermaid.esm.min.mjs"))
    fs.cpSync(
      path.join(dist, "chunks", "mermaid.esm.min"),
      path.join(dir, "chunks", "mermaid.esm.min"),
      { recursive: true },
    )
    console.log(`Mermaid ${mermaidVersion} → quartz/static/mermaid/`)
  } finally {
    fs.rmSync(work, { recursive: true, force: true })
  }
}

await fonts()
mermaid()
