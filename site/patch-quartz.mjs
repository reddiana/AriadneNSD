// 받은 Quartz의 소스를 빌드 전에 고친다.
// 쓰는 법: node site/patch-quartz.mjs <Quartz 폴더>
//
// 고치는 것:
// - Mermaid 그림을 다시 그릴 때 원문을 innerHTML로 넣는 곳(Quartz v4.5.2 mermaid.inline.ts).
//   원문이 HTML로 읽혀 `<<interface>>` 같은 스테레오타입이 태그가 되고,
//   그림이 "Syntax error in text"로 깨진다. textContent로 넣으면 글자 그대로 들어간다.
// - 본문 태그(#P0)의 링크 주소(Quartz v4.5.2 ofm.ts). 태그 링크를 지금 문서 기준(`../../tags/P0`)으로
//   만들지만, 뒤의 CrawlLinks("shortest")는 주소를 사이트 맨 위 기준으로 보고 `../..`를 또 붙인다.
//   두 겹 아래 폴더(docs/01-requirements/)에서는 `../.././../tags/P0`가 되어 사이트 밖으로 나간다.
//   위키링크처럼 맨 위 기준(`tags/P0`)으로 만들면 CrawlLinks가 맞게 바꾼다.
// - 페이지를 옮기는 SPA(Quartz v4.5.2 spa.inline.ts)가 Quartz가 만들지 않은 페이지로 가는 링크까지
//   가로채는 곳. 첫 화면(`/`, 앱)과 사용법(`/manual/`), 갤러리(`/gallery/`), 개인정보 처리방침(`/privacy/`), 옛 앱 주소(`/app/`)를 받아 본문만 갈아 끼우면
//   앱의 스크립트가 돌지 않아 "불러오는 중"에서 멈추고 왼쪽 목록이 겹친다(2026-11-02, 메인테이너).
//   갤러리도 같아서 그림이 바뀌지 않았다(2026-11-22, 메인테이너).
//   그런 주소는 브라우저가 페이지를 새로 불러오게 둔다 → DR-0021
// - 왼쪽 위 사이트 이름(Quartz v4.5.2 PageTitle.tsx)이 사이트의 맨 위(`/`, 앱)로 가는 곳.
//   문서 사이트의 첫 화면인 소개로 가게 한다(2026-11-03, 메인테이너: "Home으로 가게 해주세요").
//   영어 소개(`/about`)에서는 `/about`, 그 밖(한국어 문서, 한국어 소개)에서는 한국어 소개(`/about/ko`)로(2026-11-27)
// - 문서 위 breadcrumb의 Home(Quartz v4.5.2 Breadcrumbs.tsx)도 같은 까닭으로 앱(`/`)으로 갔다.
//   한국어 소개(`/about/ko`)로 가게 한다. 소개 페이지에는 breadcrumb이 없다(2026-11-29, 메인테이너)
// - 폴더 페이지(Quartz v4.5.2 folderPage.tsx)를 `about` 폴더에는 만들지 않는다. 한국어 소개(about/ko.md) 때문에
//   생긴 폴더라서, 만들면 `/about/`에 "폴더: about" 목록이 생긴다(2026-11-27)
// - 왼쪽 목록(Quartz v4.5.2 explorer.inline.ts)의 맨 위에 앱(`/`)으로 가는 "앱 열기"와
//   사용법(`/manual/ko/`)으로 가는 "사용자 도움말", 갤러리(`/gallery/ko/`)로 가는 "알고리즘 갤러리"를
//   넣는다. 셋은 Quartz의 페이지가 아니라서 목록에 저절로 생기지 않는다(2026-11-03 · 2026-11-22, 메인테이너)
// - 모든 페이지 끝(Quartz v4.5.2 renderPage.tsx)에 Cloudflare Web Analytics의 신호기를 넣는다.
//   Quartz의 analytics 설정에는 Cloudflare가 없다(2026-11-23). 실제 사이트(ariadnensd.com)에서만 불러온다.
//   주소에 `?nocount`가 있으면 그 브라우저는 세지 않고(localStorage), `?count`로 되돌린다. 브라우저가 GPC · DNT를 보내면 세지 않는다(2026-11-30, 메인테이너)
// - 폴더 페이지(Quartz v4.5.2 FolderContent.tsx)의 자동 목록. 폴더에 README 본문이 있고 하위 항목이
//   있으면 개수와 상관없이 "N items" 문구와 목록(PageList)을 그리지 않는다. 그런 폴더는 README가 목록을 가진다.
//   README가 없는 폴더는 그대로(2026-11-29, 메인테이너)
// - 다른 회사의 서버에서 받던 파일(Quartz v4.5.2 Head.tsx · mermaid.inline.ts). 글꼴 CSS는 사이트의
//   /static/fonts/fonts.css로, Mermaid는 /static/mermaid/로(받는 것은 self-host-assets.mjs). cdnjs로의
//   preconnect도 뺀다. 방문자의 IP가 Google · cdnjs로 가지 않게(Datenschutz, 2026-11-30, 메인테이너 → 06-web 5.3)
// - 모든 문서 페이지의 <link rel="canonical">(Quartz v4.5.2 Head.tsx, 없다). sitemap.xml의 주소 형식(https://ariadnensd.com/<slug>,
//   폴더 첫 페이지는 끝 / 없이, 맨 위는 /)과 같게 자기 주소를 단다. Search Console의 "사용자가 선택한 표준이 없는 중복 페이지" 대응
// - 작업 기록 페이지(site/noindex.mjs의 목록)의 <meta name="robots" content="noindex">(Head.tsx). 사이트에서는 읽히고 검색에만
//   안 나온다. 목록은 sitemap(make-sitemap.mjs)과 같은 파일이라 Quartz의 util로 복사해 부른다(2027-01-02, 메인테이너)
// - 옛 주소(permalink · alias)의 리디렉트 페이지(Quartz v4.5.2 aliases.ts)의 canonical을 상대 주소 대신 대상 페이지의 절대 주소로
//
// 고칠 글이 없으면(Quartz를 올려 소스가 달라졌으면) 멈춘다. 그때 이 패치가 아직 필요한지 다시 본다.
import fs from "node:fs"
import path from "node:path"

const quartz = process.argv[2]
if (!quartz) {
  console.error("쓰는 법: node site/patch-quartz.mjs <Quartz 폴더>")
  process.exit(1)
}

// The Head patch below calls it: the same list make-sitemap.mjs reads
fs.copyFileSync(new URL("./noindex.mjs", import.meta.url), path.join(quartz, "quartz/util/noindex.mjs"))

const patches = [
  {
    file: "quartz/components/scripts/mermaid.inline.ts",
    from: "node.innerHTML = oldText",
    to: "node.textContent = oldText",
  },
  {
    file: "quartz/plugins/transformers/ofm.ts",
    from: "url: base + `/tags/${tag}`,",
    to: "url: `tags/${tag}`,",
  },
  {
    file: "quartz/components/scripts/spa.inline.ts",
    from: "  if (!isLocalUrl(href)) return\n",
    to:
      "  if (!isLocalUrl(href)) return\n" +
      "  // AriadneNSD: the app (/), the user guide, the gallery and the privacy page are not Quartz pages: load them for real\n" +
      "  if (/^\\/(app\\/|manual\\/|gallery\\/|privacy\\/|$)/.test(new URL(href).pathname)) return\n",
  },
  {
    file: "quartz/components/scripts/mermaid.inline.ts",
    from: '"https://cdnjs.cloudflare.com/ajax/libs/mermaid/11.4.0/mermaid.esm.min.mjs"',
    // An expression, so esbuild leaves the import to the browser
    to: 'new URL("/static/mermaid/mermaid.esm.min.mjs", location.origin).href',
  },
  {
    file: "quartz/components/Head.tsx",
    from: '        <link rel="preconnect" href="https://cdnjs.cloudflare.com" crossOrigin="anonymous" />\n',
    to:
      "        {/* AriadneNSD: the fonts are on this site (site/self-host-assets.mjs), not on Google */}\n" +
      '        <link rel="stylesheet" href="/static/fonts/fonts.css" />\n',
  },
  {
    file: "quartz/components/Head.tsx",
    from: '        <link rel="icon" href={iconPath} />\n',
    to:
      "        {/* AriadneNSD: the tab takes the small icon; the 512px one and the apple-touch-icon are for sites and home screens that show it large (sizes keeps the browser from taking the large one for the tab) */}\n" +
      '        <link rel="icon" href={iconPath} type="image/png" sizes="96x96" />\n' +
      '        <link rel="icon" href={iconPath.replace("icon.png", "icon-512.png")} type="image/png" sizes="512x512" />\n' +
      '        <link rel="apple-touch-icon" href={iconPath.replace("icon.png", "apple-touch-icon.png")} sizes="180x180" />\n' +
      "        {/* AriadneNSD: own address as canonical, same form as sitemap.xml */}\n" +
      "        {cfg.baseUrl && fileData.slug !== \"404\" && (\n" +
      "          <link\n" +
      '            rel="canonical"\n' +
      '            href={`https://${cfg.baseUrl}/${simplifySlug(fileData.slug!) === "/" ? "" : encodeURI(simplifySlug(fileData.slug!))}`}\n' +
      "          />\n" +
      "        )}\n" +
      "        {/* AriadneNSD: work records stay out of search (site/noindex.mjs) */}\n" +
      '        {isNoindex(fileData.slug!) && <meta name="robots" content="noindex" />}\n',
  },
  {
    file: "quartz/components/Head.tsx",
    from: "import { FullSlug, getFileExtension, joinSegments, pathToRoot }",
    to:
      'import { isNoindex } from "../util/noindex.mjs"\n' +
      "import { FullSlug, getFileExtension, joinSegments, pathToRoot, simplifySlug }",
  },
  {
    file: "quartz/plugins/emitters/aliases.ts",
    from: '<link rel="canonical" href="${redirUrl}">',
    to: '<link rel="canonical" href="https://${ctx.cfg.configuration.baseUrl}/${ogSlug === "/" ? "" : encodeURI(ogSlug)}">',
  },
  {
    file: "quartz/components/PageTitle.tsx",
    from: "<a href={baseDir}>{title}</a>",
    to: '<a href={baseDir + (fileData.slug === "about" ? "/about" : "/about/ko")}>{title}</a>',
  },
  {
    file: "quartz/components/Breadcrumbs.tsx",
    from: "        crumb.displayName = options.rootName\n",
    to:
      "        crumb.displayName = options.rootName\n" +
      "        // AriadneNSD: the site root (/) is the app, so Home goes to the Korean about page\n" +
      '        crumb.path = resolveRelative(fileData.slug!, "about/ko" as SimpleSlug)\n',
  },
  {
    file: "quartz/plugins/emitters/folderPage.tsx",
    from: '(folderName) => folderName !== "." && folderName !== "tags",',
    to: '(folderName) => folderName !== "." && folderName !== "tags" && folderName !== "about",',
    all: true,
  },
  {
    file: "quartz/components/scripts/explorer.inline.ts",
    from: "    const fragment = document.createDocumentFragment()\n",
    to:
      "    const fragment = document.createDocumentFragment()\n" +
      "    // AriadneNSD: the app (/) and the user guide are not Quartz pages, so add their links by hand\n" +
      '    for (const [href, name] of [["/", "앱 열기"], ["/manual/ko/", "사용자 도움말"], ["/gallery/ko/", "알고리즘 갤러리"]]) {\n' +
      '      const tpl = document.getElementById("template-file") as HTMLTemplateElement\n' +
      '      const li = (tpl.content.cloneNode(true) as DocumentFragment).querySelector("li") as HTMLLIElement\n' +
      '      const a = li.querySelector("a") as HTMLAnchorElement\n' +
      "      a.href = href\n" +
      "      a.textContent = name\n" +
      "      fragment.appendChild(li)\n" +
      "    }\n",
  },
  {
    file: "quartz/components/renderPage.tsx",
    from: "        </div>\n      </body>\n",
    to:
      "        </div>\n" +
      "        {/* AriadneNSD: Cloudflare Web Analytics, page views without cookies, only on the real site */}\n" +
      "        <script\n" +
      "          dangerouslySetInnerHTML={{\n" +
      "            __html: `var off = false; try { var k = 'ariadne-nsd.setting.nocount', q = new URLSearchParams(location.search); if (q.has('nocount')) localStorage.setItem(k, 'true'); else if (q.has('count')) localStorage.removeItem(k); off = localStorage.getItem(k) === 'true' } catch (e) {} if (navigator.globalPrivacyControl === true || navigator.doNotTrack === '1') off = true; if (!off && /(^|[.])ariadnensd[.]com$/.test(location.hostname)) { var s = document.createElement('script'); s.type = 'module'; s.src = 'https://static.cloudflareinsights.com/beacon.min.js'; s.setAttribute('data-cf-beacon', '{\"token\": \"b248de05a82341d081728426e6cc5878\"}'); document.body.appendChild(s) }`,\n" +
      "          }}\n" +
      "        />\n" +
      "      </body>\n",
  },
  {
    file: "quartz/components/pages/FolderContent.tsx",
    from:
      '        <div class="page-listing">\n' +
      "          {options.showFolderCount && (\n" +
      "            <p>\n" +
      "              {i18n(cfg.locale).pages.folderContent.itemsUnderFolder({\n" +
      "                count: allPagesInFolder.length,\n" +
      "              })}\n" +
      "            </p>\n" +
      "          )}\n" +
      "          <div>\n" +
      "            <PageList {...listProps} />\n" +
      "          </div>\n" +
      "        </div>\n",
    to:
      "        {/* AriadneNSD: a folder with a README body lists its items in the README, not here */}\n" +
      "        {!((tree as Root).children.length > 0) && (\n" +
      '        <div class="page-listing">\n' +
      "          {options.showFolderCount && (\n" +
      "            <p>\n" +
      "              {i18n(cfg.locale).pages.folderContent.itemsUnderFolder({\n" +
      "                count: allPagesInFolder.length,\n" +
      "              })}\n" +
      "            </p>\n" +
      "          )}\n" +
      "          <div>\n" +
      "            <PageList {...listProps} />\n" +
      "          </div>\n" +
      "        </div>\n" +
      "        )}\n",
  },
]

for (const p of patches) {
  const f = path.join(quartz, p.file)
  const text = fs.readFileSync(f, "utf8")
  if (text.includes(p.to)) continue // 이미 고침 (로컬 빌드를 다시 할 때)
  if (!text.includes(p.from)) {
    console.error(`패치 실패: ${p.file}에 "${p.from}"이 없습니다. Quartz가 바뀌었는지 보세요.`)
    process.exit(1)
  }
  fs.writeFileSync(f, p.all ? text.replaceAll(p.from, p.to) : text.replace(p.from, p.to))
  console.log(`패치: ${p.file}`)
}
