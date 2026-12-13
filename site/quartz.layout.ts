// AriadneNSD 설계 문서 사이트의 화면 구성 (Quartz v4.5.2의 기본에서 바꾼 곳):
// - 바닥글 링크(GitHub 저장소, Privacy /privacy/ · 개인정보 처리방침 /privacy/ko/ · Datenschutz /privacy/de/ → 06-web 5.3)
// - 문서 위의 제목(ArticleTitle)을 뺌. 본문이 `# 제목`으로 시작해서 두 번 나왔다.
//   본문에 제목이 없는 문서는 prepare-content.mjs가 넣는다. 첫 페이지(README)가 없는 폴더에서만 보인다.
// - 왼쪽 목록은 이름이 아니라 파일 이름(읽는 순서의 번호)순으로 둔다. 아뜰리에 안은 차례를 직접 정한다
// - 왼쪽 목록에서 소개(about, about/ko. 왼쪽 위 사이트 이름이 가는 곳)를 뺌. 맨 위의 "앱 열기"는 patch-quartz.mjs가 넣는다
// - 그래프에서 태그를 뺌
import { PageLayout, SharedLayout } from "./quartz/cfg"
import * as Component from "./quartz/components"

// 폴더 먼저, 그다음 파일. 둘 다 파일 이름(번호)순
const explorer = () =>
  Component.Explorer({
    filterFn: (node) => node.slugSegment !== "tags" && node.slugSegment !== "about",
    sortFn: (a, b) => {
      // bureau 안은 직접 정한 차례(2026-11-29, 메인테이너가 끌어서 정함). 문서를 더하면 여기에도 더한다.
      // 직렬화되어 브라우저에서 돌므로 배열은 함수 안에 둔다
      const bbs = ["backlog", "defects", "test-coverage", "inbox", "outbox", "daedalus-memory", "promotion"]
      if (a.slug.startsWith("bureau/") && b.slug.startsWith("bureau/")) {
        const ia = bbs.indexOf(a.slugSegment)
        const ib = bbs.indexOf(b.slugSegment)
        if (ia >= 0 && ib >= 0 && ia !== ib) return ia - ib
      }
      // chronicles 안은 세션 기록 → 화석 → 그림 차례(알파벳 순서를 덮어씀)
      if (a.slug.startsWith("chronicles/") && b.slug.startsWith("chronicles/")) {
        const cr = ["sessions", "fossils", "assets"]
        const ca = cr.indexOf(a.slugSegment)
        const cb = cr.indexOf(b.slugSegment)
        if (ca >= 0 && cb >= 0 && ca !== cb) return ca - cb
        if (ca >= 0 && cb < 0 && a.isFolder) return -1
        if (cb >= 0 && ca < 0 && b.isFolder) return 1
      }
      if (a.isFolder !== b.isFolder) return a.isFolder ? -1 : 1
      // 맨 위에서는 문서(docs), 아뜰리에(atelier), 사무실(bureau), 지나온 기록(chronicles), 배운 것(til) 차례
      const first = ["docs", "atelier", "bureau", "chronicles", "til"]
      const ra = first.indexOf(a.slugSegment)
      const rb = first.indexOf(b.slugSegment)
      if (ra !== rb && ra >= 0 && rb >= 0) return ra - rb
      return a.slugSegment.localeCompare(b.slugSegment, undefined, { numeric: true, sensitivity: "base" })
    },
  })

const graph = () =>
  Component.Graph({
    localGraph: { showTags: false },
    globalGraph: { showTags: false },
  })

// components shared across all pages
export const sharedPageComponents: SharedLayout = {
  head: Component.Head(),
  header: [],
  afterBody: [],
  footer: Component.Footer({
    links: {
      "GitHub 저장소": "https://github.com/reddiana/AriadneNSD",
      Privacy: "/privacy/",
      "개인정보 처리방침": "/privacy/ko/",
      Datenschutz: "/privacy/de/",
    },
  }),
}

// components for pages that display a single page (e.g. a single note)
export const defaultContentPageLayout: PageLayout = {
  beforeBody: [
    Component.ConditionalRender({
      component: Component.Breadcrumbs(),
      // 소개(about, about/ko)는 문서 사이트의 첫 화면이라 breadcrumb을 두지 않는다. about/ko에서는 없는 폴더 페이지(/about/)로 간다
      condition: (page) => !["index", "about", "about/ko"].includes(page.fileData.slug ?? ""),
    }),
    Component.ContentMeta(),
    Component.TagList(),
  ],
  left: [
    Component.PageTitle(),
    Component.MobileOnly(Component.Spacer()),
    Component.Flex({
      components: [
        {
          Component: Component.Search(),
          grow: true,
        },
        { Component: Component.Darkmode() },
        { Component: Component.ReaderMode() },
      ],
    }),
    explorer(),
  ],
  right: [
    graph(),
    Component.DesktopOnly(Component.TableOfContents()),
    Component.Backlinks(),
  ],
}

// components for pages that display lists of pages  (e.g. tags or folders)
export const defaultListPageLayout: PageLayout = {
  beforeBody: [
    Component.Breadcrumbs(),
    Component.ConditionalRender({
      component: Component.ArticleTitle(),
      condition: (page) => !page.fileData.filePath,
    }),
    Component.ContentMeta(),
  ],
  left: [
    Component.PageTitle(),
    Component.MobileOnly(Component.Spacer()),
    Component.Flex({
      components: [
        {
          Component: Component.Search(),
          grow: true,
        },
        { Component: Component.Darkmode() },
      ],
    }),
    explorer(),
  ],
  right: [],
}
