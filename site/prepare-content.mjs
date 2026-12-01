// 펴낼 문서를 Quartz의 content 폴더로 옮긴다.
// 쓰는 법: node site/prepare-content.mjs <저장소 폴더> <Quartz의 content 폴더>
//
// - docs/, atelier/, til/을 그대로 복사한다 (→ DR-0013. til/은 2026-10-25에 더함, 그때 이름은 tech-notes/).
// - journal/에서는 PUBLISHED_FILES의 문서만, 그 문서가 싣는 그림(![[…]])과 함께 복사한다(2026-10-25).
// - 펴내지 않는 곳(journal/, 저장소 맨 위의 파일)으로 가는 위키링크는
//   GitHub의 파일 주소로 바꾼다. 그대로 두면 사이트에서 끊긴 링크가 된다.
// - 폴더의 README.md는 그 폴더의 첫 페이지(index.md)로 옮긴다. 그래야 사이트의 목록에서
//   다른 문서 사이에 섞이지 않고 폴더 자리에 선다. 그리로 가는 위키링크도 함께 바꾼다.
// - 별칭에 인라인 코드나 `#`가 든 위키링크는 마크다운 링크로 바꾼다. Quartz v4.5.2는 이런 위키링크를 링크로 만들지 못한다.
// - 첫 칸이 ID(R-WEB-02 등)인 표의 줄에 그 ID의 앵커를 달고, 요구사항 표로 가는 링크를 그 줄로 돌린다(2026-10-25 → DR-0016).
// - 본문이 `# 제목`으로 시작하지 않는 문서에는 제목을 넣는다. 사이트는 본문의 제목만 보여 준다(quartz.layout.ts).
// - 소개 페이지는 저장소 맨 위의 README로 만든다: 영어 README.md는 about.md(주소 /about), 한국어 README.ko.md는
//   about/ko.md(주소 /about/ko). 2026-11-27에 영어를 기본으로 바꿈(그 전에는 README.ko.md가 /about). 사이트의 첫 화면(/)은
//   앱이라서 Quartz의 index는 만들지 않는다(2026-11-02 → DR-0021). GitHub에서만 맞는 곳
//   (<!-- site:skip --> … <!-- /site:skip -->)은 빼고, 저장소 경로 링크와 그림 경로를 사이트에 맞게 바꾼다.
//   맨 위 언어 바꾸기 줄의 README.md · README.ko.md 링크는 /about · /about/ko로 바꾼다. 속성 lang으로 <html lang>을 맞춘다.
import fs from "node:fs"
import path from "node:path"

const [repoArg, contentArg] = process.argv.slice(2)
if (!repoArg || !contentArg) {
  console.error("쓰는 법: node site/prepare-content.mjs <저장소 폴더> <content 폴더>")
  process.exit(1)
}
const repo = path.resolve(repoArg)
const content = path.resolve(contentArg)
const PUBLISHED = ["docs", "atelier", "til"]
// 폴더째 펴내지 않는 곳에서 펴내는 문서
// journal의 README도 싣는다: 목록에 폴더 이름 대신 "여정 기록"이 보이게(2026-11-29, 메인테이너)
// name-story · logo-source는 2026-12-02에 atelier/06-chronicles/로 옮겨 폴더째 펴낸다
const PUBLISHED_FILES = ["journal/README.md"]
const GITHUB = "https://github.com/reddiana/AriadneNSD/blob/main/"
// 사이트에서는 앞의 번호를 뺀 이름으로 싣는 폴더: 저장소의 폴더 → 사이트의 폴더.
// 경로로 건 위키링크도 함께 바꾼다(2026-11-29, 메인테이너: "publishing하면서 앞에 숫자를 빼주세요")
const SITE_DIRS = { "atelier/05-bbs": "atelier/bbs", "atelier/06-chronicles": "atelier/chronicles" }
const sitePath = (rel) => {
  for (const [from, to] of Object.entries(SITE_DIRS)) {
    if (rel === from || rel.startsWith(from + "/")) return to + rel.slice(from.length)
  }
  return rel
}

// 저장소의 모든 파일: 이름(확장자 .md는 뺀 것과 붙은 것 모두) → 저장소 안의 경로
function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith(".")) continue
    if (e.name === "node_modules" || e.name === "site") continue
    const p = path.join(dir, e.name)
    if (e.isDirectory()) walk(p, out)
    else out.push(path.relative(repo, p).split(path.sep).join("/"))
  }
  return out
}
const allFiles = walk(repo)
const byName = new Map()
for (const rel of allFiles) {
  const base = rel.split("/").at(-1)
  const keys = [base, base.replace(/\.md$/, ""), rel, rel.replace(/\.md$/, "")]
  for (const k of keys) {
    if (!byName.has(k)) byName.set(k, [])
    if (!byName.get(k).includes(rel)) byName.get(k).push(rel)
  }
}
// 이름이 겹치면 Obsidian처럼 저장소 맨 위에 가까운 파일을 고른다 (예: [[README]] → README.md)
const resolve = (target) => {
  const hits = byName.get(target)
  return hits && [...hits].sort((x, y) => x.split("/").length - y.split("/").length)[0]
}
// PUBLISHED_FILES와, 펴내는 모든 문서가 싣는 그림 가운데 펴내지 않는 곳(journal/assets/ 등)에 있는 것.
// 그림을 함께 복사해야 크기(|160)가 살고 SVG가 사이트 주소로 뜬다(2026-12-02: logo-source · name-story를 atelier로 옮기며 일반화)
const inPublishedDir = (rel) => PUBLISHED.some((d) => rel.startsWith(d + "/"))
const publishedFiles = new Set(PUBLISHED_FILES)
for (const rel of [...PUBLISHED_FILES, ...allFiles.filter((f) => inPublishedDir(f) && f.endsWith(".md"))]) {
  for (const m of fs.readFileSync(path.join(repo, rel), "utf8").matchAll(/!\[\[([^\]|#\\]+)/g)) {
    const hit = resolve(m[1].trim())
    if (hit && !inPublishedDir(hit)) publishedFiles.add(hit)
  }
}
const isPublished = (rel) => inPublishedDir(rel) || publishedFiles.has(rel)

let rewritten = 0
// 별칭에 인라인 코드나 `#`가 든 위키링크([[문서|`P3` …]])를 마크다운 링크([`P3` …](문서))로 바꾼다.
// Quartz v4.5.2는 별칭에 #가 있으면 위키링크로 읽지 않고(wikilinkRegex), 인라인 코드가 있으면 글이 코드 앞뒤로
// 쪼개져 위키링크를 찾지 못한다. 그림(![[…]])과 제목으로 가는 링크(#제목)는 지금 쓰는 곳이 없어 다루지 않는다
function rewriteAliasLinks(line) {
  return line.replace(/(^|[^!])\[\[([^\]#|\\\n]+)\\?\|([^\]\n]*[`#][^\]\n]*)\]\]/g, (whole, pre, target, alias) => {
    const rel = resolve(target.trim())
    if (!rel || !isPublished(rel)) return whole
    return `${pre}[${alias}](${target.trim()})`
  })
}

// 한 줄 안에서 인라인 코드(`…`)는 건드리지 않고 위키링크만 바꾼다
function rewriteLine(line) {
  return rewriteAliasLinks(line)
    .split(/(`+[^`]*`+)/)
    .map((part, i) => {
      if (i % 2 === 1) return part
      return part.replace(/(!?)\[\[([^\]\n]+?)\]\]/g, (whole, bang, inner) => {
        // 표 안에서는 별칭 구분자가 \| 이다
        const m = inner.match(/^([^#|\\]*)(#[^|\\]*)?(?:\\?\|(.*))?$/)
        if (!m) return whole
        const target = m[1].trim()
        if (!target) return whole
        const rel = resolve(target)
        if (!rel) return whole
        // 폴더째 펴내지 않는 곳의 그림은 경로를 다 적는다. 이름만 두면 Quartz가 크기(|160)가 붙은 그림의 주소를 틀리게 만든다
        if (bang && publishedFiles.has(rel)) {
          return `![[${rel}${m[2] ?? ""}${m[3] !== undefined ? (inner.includes("\\|") ? "\\|" : "|") + m[3] : ""}]]`
        }
        if (isPublished(rel)) {
          const rest = `${m[2] ?? ""}${m[3] !== undefined ? (inner.includes("\\|") ? "\\|" : "|") + m[3] : ""}`
          // 폴더의 README는 사이트에서 그 폴더의 첫 페이지(index)다
          if (rel.endsWith("/README.md")) return `${bang}[[${sitePath(rel.replace(/\/README\.md$/, ""))}/index${rest}]]`
          // 경로로 건 링크는 사이트의 폴더 이름으로 바꾼다(이름만 건 링크는 Quartz가 찾음)
          if (target.includes("/") && sitePath(target) !== target) return `${bang}[[${sitePath(target)}${rest}]]`
          return whole
        }
        const label = (m[3] ?? target).trim()
        rewritten++
        const url = GITHUB + rel.split("/").map(encodeURIComponent).join("/")
        return bang ? `![${label}](${url}?raw=true)` : `[${label}](${url})`
      })
      // [[이름]](설명)처럼 바로 뒤에 괄호가 오면 마크다운이 [이름]을 링크 글자, (설명)을 주소로 읽는다.
      // 괄호를 글자 참조로 바꿔 막는다
      .replace(/\]\]\(/g, "]]&#40;")
    })
    .join("")
}

function rewrite(text) {
  let fence = null
  return text
    .split("\n")
    .map((line) => {
      const f = line.match(/^\s*(```+|~~~+)/)
      if (f) {
        if (!fence) fence = f[1]
        else if (line.trim().startsWith(fence)) fence = null
        return line
      }
      return fence ? line : addRowAnchor(rewriteLine(line))
    })
    .join("\n")
}

// 첫 칸이 ID(R-WEB-02, QA-12 …)인 표의 줄에 그 ID의 앵커(#r-web-02)를 단다.
// 그리고 요구사항 표를 가리키는 링크([[01-requirements#^r-web|R-WEB-02]])를 그 줄의 앵커로 돌린다.
// Obsidian은 표의 한 줄을 가리키지 못해 원본의 링크는 표로 가지만, 사이트에서는 그 줄로 간다(→ DR-0016).
// Quartz는 앵커를 소문자로 바꿔 찾는다
function addRowAnchor(line) {
  line = line
    .replace(/^\| ([A-Z]+(?:-[A-Z]+)*-\d+)( +)\|/, (_, id, sp) => `| <span id="${id.toLowerCase()}"></span>${id}${sp}|`)
    .replace(/\[\[([^\]#|\\]*)#\^r-[a-z0-9-]+(\\?\|)(R-[A-Z]+-\d+)\]\]/g, (_, file, sep, id) => `[[${file}#${id.toLowerCase()}${sep}${id}]]`)
    // 테스트 목록의 표로 가는 테스트 ID 링크([[99-test-list#^t-…|T-0278]])도 그 줄로 돌린다(2026-11-03 → DR-0022)
    .replace(/\[\[([^\]#|\\]*)#\^t-[a-z0-9-]+(\\?\|)(T-\d{4})\]\]/g, (_, file, sep, id) => `[[${file}#${id.toLowerCase()}${sep}${id}]]`)
    // 요구사항 5.2의 인수 기준 표로 가는 링크([[01-requirements#^at|AT-04]])도 그 줄로 돌린다
    .replace(/\[\[([^\]#|\\]*)#\^at(\\?\|)(AT-\d+)\]\]/g, (_, file, sep, id) => `[[${file}#${id.toLowerCase()}${sep}${id}]]`)
  // 표 안에서 같은 문서의 제목으로 가는 위키링크([[#감싸기 · 풀기]])를 Quartz v4.5.2는 글자 없이, 앵커를 바꾸지 않은 채로 만든다.
  // 마크다운 링크로 바꾸고 앵커는 Quartz가 제목에 다는 모양(github-slugger: 소문자, 문장 부호 빼기, 빈칸은 -)으로 만든다
  if (line.startsWith("|")) {
    line = line.replace(/\[\[#(?!\^)([^\]|\\]+)(?:\\?\|([^\]]*))?\]\]/g, (_, heading, alias) => {
      const slug = heading.trim().toLowerCase().replace(/[^\p{L}\p{M}\p{N}\p{Pc} -]/gu, "").replace(/ /g, "-")
      return `[${alias ?? heading}](#${slug})`
    })
  }
  return line
}

function copyFile(s, d, name) {
  if (name.endsWith(".md")) fs.writeFileSync(d, addHeading(rewrite(fs.readFileSync(s, "utf8")), name))
  else fs.copyFileSync(s, d)
}

function copyDir(src, dst) {
  fs.mkdirSync(dst, { recursive: true })
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, e.name)
    const d = path.join(dst, e.name)
    if (e.isDirectory()) copyDir(s, d)
    else if (e.name === "README.md") fs.writeFileSync(path.join(dst, "index.md"), addHeading(rewrite(fs.readFileSync(s, "utf8")), e.name))
    else copyFile(s, d, e.name)
  }
}

// 본문의 첫 줄(속성, 빈 줄, 주석 다음)이 `# 제목`이 아니면 속성의 title이나 파일 이름으로 제목을 넣는다
function addHeading(text, fileName) {
  const fm = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/)
  const head = fm ? fm[0] : ""
  const body = text.slice(head.length)
  const first = body.split("\n").find((l) => l.trim() && !/^\s*(%%|<!--)/.test(l))
  if (first && /^# /.test(first)) return text
  const t = fm?.[1].match(/^title:\s*"?(.*?)"?\s*$/m)?.[1] || fileName.replace(/\.md$/, "")
  return `${head}\n# ${t}\n${body}`
}

fs.rmSync(content, { recursive: true, force: true })
fs.mkdirSync(content, { recursive: true })
for (const d of PUBLISHED) copyDir(path.join(repo, d), path.join(content, d))
for (const [from, to] of Object.entries(SITE_DIRS)) {
  if (fs.existsSync(path.join(content, from))) fs.renameSync(path.join(content, from), path.join(content, to))
}
for (const rel of publishedFiles) {
  // 폴더의 README는 그 폴더의 첫 페이지(index)로(사이트 목록에 폴더 이름 대신 README의 title이 보임)
  const d = path.join(content, rel.replace(/(^|\/)README\.md$/, "$1index.md"))
  fs.mkdirSync(path.dirname(d), { recursive: true })
  copyFile(path.join(repo, rel), d, rel.split("/").at(-1))
}
// 소개 페이지: 저장소의 README → 사이트의 페이지 (언어 바꾸기 줄의 링크도 이 표로 바꾼다)
const ABOUT = [
  { readme: "README.md", page: "about", lang: "en" },
  { readme: "README.ko.md", page: "about/ko", lang: "ko" },
]
for (const a of ABOUT) buildAbout(a)

// README → 소개 페이지(about.md, about/ko.md)
function buildAbout({ readme, page, lang }) {
  let md = fs.readFileSync(path.join(repo, readme), "utf8")
  md = md.replace(/<!-- site:skip -->[\s\S]*?<!-- \/site:skip -->\n?/g, "")
  // 그림: journal/assets/의 파일을 content/brand/로 옮기고 그 자리를 가리킨다
  fs.mkdirSync(path.join(content, "brand"), { recursive: true })
  md = md.replace(/src="(journal\/assets\/[^"]+)"/g, (_, rel) => {
    const name = rel.split("/").at(-1)
    fs.copyFileSync(path.join(repo, rel), path.join(content, "brand", name))
    return `src="./brand/${name}"`
  })
  // 링크: README끼리는 소개 페이지로, 펴내는 문서는 사이트 주소로, 나머지 저장소 파일은 GitHub 주소로.
  // 사이트 주소는 맨 위 기준(./…)으로 둔다. Quartz(CrawlLinks "shortest")가 페이지의 깊이에 맞게 바꾼다
  md = md.replace(/\]\(([^)\s]+)\)/g, (whole, href) => {
    if (/^(https?:|mailto:|#)/.test(href)) return whole
    const [p, hash = ""] = href.split("#")
    const clean = p.replace(/^\.\//, "")
    const about = ABOUT.find((a) => a.readme === clean)
    if (about) return `](./${about.page}${hash ? "#" + hash : ""})`
    if (isPublished(clean) && clean.endsWith(".md")) {
      // 사이트에서 번호를 뺀 폴더(06-chronicles → chronicles)로
      const page = sitePath(clean.replace(/\/README\.md$/, "/").replace(/\.md$/, ""))
      return `](./${page}${hash ? "#" + hash : ""})`
    }
    const kind = clean.endsWith("/") ? "tree" : "blob"
    return `](${GITHUB.replace("/blob/", `/${kind}/`)}${clean}${hash ? "#" + hash : ""})`
  })
  const out = path.join(content, `${page}.md`)
  fs.mkdirSync(path.dirname(out), { recursive: true })
  // 링크 미리보기의 설명: 첫 글 단락(그대로 두면 Quartz가 맨 위 언어 바꾸기 줄부터 설명으로 쓴다)
  const lead = md
    .split("\n")
    .find((l) => /^[\p{L}\p{N}]/u.test(l) && !l.includes(" | "))
    ?.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[*`]/g, "")
  const description = lead ? `description: ${JSON.stringify(lead)}\n` : ""
  fs.writeFileSync(out, `---\ntitle: AriadneNSD\n${description}lang: ${lang}\n---\n\n${md}`)
}

console.log(`content 준비: ${PUBLISHED.join(", ")} 복사, 그 밖의 파일 ${publishedFiles.size}개, 펴내지 않는 곳으로 가는 링크 ${rewritten}개를 GitHub 주소로 바꿈`)
