---
title: Quartz v5 이전 스파이크
tags:
  - atelier
  - spike
status: 스파이크 끝. v4.5.2에 머묾(2026-12-10, 메인테이너). DR-0028은 제안됨
updated: 2026-12-10
---

# Quartz v5 이전 스파이크

(← [[atelier/04-spikes/README|스파이크]])

문서 사이트는 Quartz v4.5.2에 고정해 빌드한다(`site/build.sh`와 `.github/workflows/pages.yml`의 `QUARTZ_TAG`, → [[dr-0013-publish-docs-github-pages|DR-0013]]). v4에는 2025-09-21 뒤로 새 버전이 없다. 최신은 v5.5.0(2026-12-05)이고 Quartz 저장소의 기본 브랜치도 v5다. 이 글은 v5로 옮기는 비용과, 문서를 옮겨도 사이트 주소가 바뀌지 않게 하는 방법을 확인한 결과다(2026-12-10).

## 1. 한 것

- Quartz v5.5.0 태그를 받아 `npm ci`를 실행하고, 이 저장소의 문서를 `site/prepare-content.mjs`로 옮겨 빌드했다. 설정은 v5의 기본 `quartz.config.default.yaml`에서 지금 사이트에 맞춘 값(사이트 이름, `ko-KR`, `baseUrl`, 글꼴, `parseTags`, 날짜 우선순위)만 바꿨다. `site/patch-quartz.mjs`는 넣지 않았다.
- 결과(`public/`)를 같은 날 v4.5.2로 빌드한 결과와 비교했다: 페이지 경로, 제목 앵커(`id`), 본문의 `<br>`, 링크, 외부 서버로 가는 요청.
- 두 버전 모두에서 머리말 `permalink`를 단 시험 문서를 빌드해 주소가 어떻게 나오는지 봤다(→ 4절).
- 이전 안내는 Quartz 저장소(v5.5.0 태그)의 `docs/getting-started/migrating.md` · `upgrading.md`, 플러그인별 문서는 `docs/plugins/`.

빌드는 경고 없이 끝났다(369개 문서, 35초). 날짜가 `YYYY-MM-DD`인 템플릿 두 개에서 날짜 경고만 나왔다.

## 2. v5에서 바뀐 것

| 항목 | v4.5.2 | v5.5.0 | 우리 사이트에 미치는 영향 |
| --- | --- | --- | --- |
| 설정 | `quartz.config.ts` · `quartz.layout.ts` | `quartz.config.yaml` 하나. 레이아웃은 플러그인마다의 `layout` 속성 | 두 파일을 YAML로 다시 쓴다. 정렬 함수(왼쪽 목록 `sortFn`, 폴더 페이지 `sort`)는 YAML로 쓸 수 없어 `quartz.ts`의 TS override로 |
| 플러그인 · 컴포넌트 | Quartz 소스 안(`quartz/components/`) | 대부분 npm 패키지(`@quartz-community/*`). Quartz는 빌드된 `dist/`를 실행 | 컴포넌트 소스를 고치는 패치는 들어갈 곳이 없다(→ 3절) |
| 주소의 대소문자 | 파일 이름 그대로 | 모두 소문자 | 문서 파일은 이미 모두 소문자라 그대로. 태그(`/tags/P0` → `/tags/p0`)와 대문자가 든 `aliases`(`/AriadneNSD` → `/ariadnensd`)만 바뀐다. GitHub Pages(Linux)에서는 AliasRedirects가 옛 주소에 넘겨 주는 페이지를 만든다 |
| 폴더와 이름이 같은 문서(`a/a.md`) | `/a/a` | 폴더 첫 페이지 `/a/`(Obsidian의 folder note) | **주소 3개가 바뀌고 옛 주소는 404:** `docs/01-requirements/01-requirements`, `docs/06-glossary/06-glossary`, `docs/07-coding-guide/07-coding-guide`. 옮기면 `permalink`로 옛 주소를 지키거나 `prepare-content.mjs`가 다룬다 |
| 제목 앵커 | github-slugger(SmartyPants의 `--`는 빠짐) | GitHub 방식(`--`도 남김) | 5425개 가운데 1개만 다름(제목 안에 위키링크가 든 DR-0016의 한 제목). 제목에 `--`를 쓴 문서는 없다. `prepare-content.mjs`의 표 안 앵커 만들기와 맞다 |
| 줄바꿈 하나 | 빈칸 | `<br>`(Obsidian의 기본 읽기 화면과 같음) | 본문의 `<br>`이 59개에서 160개로 늘었다. 거의 [[promotion]]. 지금 모양을 지키려면 ObsidianFlavoredMarkdown의 `strictLineBreaks: true` |
| 링크 풀기(5.4.1부터) | `./docs/`는 사이트 맨 위 기준 | Obsidian처럼 문서의 폴더 기준. `/`로 시작하면 맨 위 기준 | 소개 페이지(`about/ko`)의 `./docs/` 링크가 `/about/docs/`가 된다(빌드가 19개를 알림). `prepare-content.mjs`의 `buildAbout`가 `/docs/`로 쓰면 된다 |
| 글꼴 | Google에서 링크. 우리는 `self-host-assets.mjs`로 받아 둠 | 내장 `configuration.fonts.fontOrigin: selfHosted`가 빌드 때 받아 사이트에 둔다 | 글꼴 받기 스크립트는 필요 없다 |
| Mermaid | cdnjs에서 받음, 원문을 `innerHTML`로 다시 넣어 `<<interface>>`가 깨짐 | 새 렌더러(pele)를 사이트(`static/plugins/…`)에서 받는다. 원문은 `textContent`로. 실패할 때만 jsDelivr | 패치 둘(`innerHTML`, cdnjs 주소)과 Mermaid 받기가 필요 없다(그림은 브라우저로 확인하지 않음) |
| 그래프 | d3 · pixi.js를 번들에 포함 | d3 · pixi.js를 **jsDelivr에서** 받음 | 방문자의 IP가 jsDelivr로 간다(→ `06-web` 5.3의 방침에 어긋남). 받아 두는 패치를 새로 써야 한다 |
| 본문 태그 링크 | 두 겹 아래 폴더에서 사이트 밖으로 나감 | `../../tags/p0`로 맞음 | 패치가 필요 없다 |
| CI | `npm ci` → `npx quartz build` | `npm ci` → `npx quartz plugin install` → `npx quartz build`, Node 22.22 이상 | `pages.yml` · `build.sh`의 단계와 Node 버전 |

## 3. `site/patch-quartz.mjs`의 패치 11개

| 패치 | v5에서 |
| --- | --- |
| Mermaid 원문을 `textContent`로 | 필요 없음(v5가 고침) |
| 본문 태그 링크 | 필요 없음(v5가 고침) |
| Mermaid를 cdnjs 대신 사이트에서 | 필요 없음(v5가 사이트에서 받음) |
| `Head.tsx`의 글꼴 CSS · cdnjs preconnect | 필요 없음(`fontOrigin: selfHosted`) |
| SPA가 앱 · 사용법 · 갤러리 · 개인정보 주소를 가로챔(`spa.inline.ts`) | 같은 줄이 Quartz 코어에 남아 있어 그대로 들어간다 |
| 모든 페이지 끝의 Cloudflare 신호기(`renderPage.tsx`) | `</body>`가 Quartz 코어에 남아 있어 그대로 들어간다. analytics 제공자 목록에 Cloudflare는 여전히 없다 |
| 사이트 이름 → `/about` · `/about/ko`(`PageTitle`) | 패키지 `page-title`의 `dist/`. 그런 옵션이 없다 |
| breadcrumb의 Home → `/about/ko`(`Breadcrumbs`) | 패키지 `breadcrumbs`의 `dist/`. 옵션은 이름(`rootName`)뿐 |
| `about` 폴더 페이지를 만들지 않음(`folderPage`) | 패키지 `folder-page`. `layout.byPageType`이나 `unlisted-pages`로 바꿀 수 있을지 더 봐야 함 |
| 왼쪽 목록 맨 위의 "앱 열기" 등 세 줄(`explorer.inline.ts`) | 패키지 `explorer`의 `dist/` 안에 압축된 문자열로 든 인라인 스크립트 |
| README가 있는 폴더의 자동 목록 숨김(`FolderContent`) | 패키지 `folder-page`의 `dist/`. 옵션 `showFolderCount`는 개수만 숨긴다 |

Quartz v5의 안내(`docs/customizing components.md`)는 컴포넌트를 바꾸려면 옵션 → 레이아웃 → CSS → 플러그인 fork 차례로 하라고 한다. `dist/`를 고치는 것은 "잘못된 방법"이라고 적었다. 그래서 아래 다섯 개는 둘 가운데 하나다.

- **`dist/`의 JS를 문자열로 고친다:** 지금의 패치 방식 그대로지만, 압축된 인라인 스크립트(explorer)는 패키지가 버전을 올릴 때마다 문자열이 달라져 깨지기 쉽다. 패키지 버전은 `package-lock.json`으로 고정되므로 Quartz를 올릴 때만 다시 본다.
- **플러그인을 fork한다:** `reddiana/…`에 저장소 4개(page-title, breadcrumbs, explorer, folder-page)를 두고 `github:` 소스로 넣는다. 소스로 고치니 안전하지만 저장소와 빌드가 늘고, 원본의 업데이트를 따라가야 한다.

## 4. 문서를 옮겨도 주소를 지키기

후보는 머리말의 `permalink`와 `aliases` 둘이다.

| | v4.5.2 | v5.5.0 | Obsidian |
| --- | --- | --- | --- |
| `permalink: <옛 주소>` | 옛 주소에 새 주소로 넘겨 주는 페이지를 만든다(`aliases`와 같은 코드). 문서는 새 주소에 있다 | 문서가 **옛 주소에 그대로** 있고, 새 파일 경로가 옛 주소로 넘겨 준다(Obsidian Publish와 같음) | 쓰지 않는 필드. 속성 창에만 보인다 |
| `aliases: [<옛 주소>]` | 넘겨 주는 페이지 | 넘겨 주는 페이지 | 문서의 **다른 이름**: 빠른 전환 · 링크 자동 완성에 `til/old-place` 같은 이름이 섞인다 |

시험(시험 문서 `til/new-folder/moved-test.md`에 `permalink: til/old-place`):

- **v4.5.2:** 문서는 `/til/new-folder/moved-test`에 있다. `/til/old-place`는 그리로 넘겨 주는 페이지(`<meta http-equiv="refresh">`). 다른 문서의 `[[moved-test]]` 링크는 새 주소로 간다.
- **v5.5.0:** 문서는 `/til/old-place`에 있다. `/til/new-folder/moved-test`가 그리로 넘겨 주는 페이지. `[[moved-test]]` 링크도 `/til/old-place`로 간다.
- 두 버전 모두 옛 주소로 들어오면 그 문서가 열린다.

**정한 방법:** `permalink`를 단다. 두 버전 모두에서 옛 주소가 살아 있고, Obsidian의 검색과 자동 완성을 더럽히지 않으며, v5로 옮기면 넘겨 주기 없이 그 주소가 문서의 주소가 된다 → [[dr-0028-keep-site-url-with-permalink|DR-0028]]. 규칙은 `.claude/rules/docs-writing.md`와 [[how-we-work#3. 문서]].

주의할 것:

- 값은 사이트의 주소 그대로(앞의 `/`와 `.md` 없이, 소문자): `til/old-place`. v4.5.2는 `permalink`를 다듬지 않고 그대로 쓰므로 `/til/old-place`처럼 쓰면 넘겨 주는 페이지의 상대 주소가 틀릴 수 있다.
- 폴더의 README는 사이트에서 그 폴더의 첫 페이지(`…/index`)다. README를 옮기면 옛 폴더 주소를 `permalink: <옛 폴더>/index`로.
- 이미 `permalink`가 있는 문서를 또 옮기면 그대로 둔다. 처음 주소가 계속 지켜진다. v4.5.2에서는 첫 번째 옮긴 뒤의 주소(중간 주소)가 404가 되지만, v5에서는 그 주소가 처음부터 문서의 주소가 아니었다.
- 문서 안의 `[[위키링크]]`는 파일 이름으로 걸어서 옮겨도 그대로다(→ `docs-writing.md`의 위키링크 규칙).

## 5. 옮길지와 비용

| | 지금(v4.5.2) 그대로 | v5.5.0으로 |
| --- | --- | --- |
| 일 | 없음 | 설정 YAML · `quartz.ts`로 다시 쓰기, 패치 5개를 `dist/` 고치기나 fork로, 그래프의 d3 · pixi 받아 두기, 주소 바뀌는 3개 문서와 소개 링크, CI 단계. 쓰고 사이트 전체를 눈으로 확인하기까지 회의실 하루쯤 |
| 버리는 것 | | `self-host-assets.mjs`, 패치 4개 |
| 위험 | 더 고쳐지지 않는 버전. 새 버그는 우리 패치로 | 새 버전이 잦다(5.0 → 5.5가 몇 달). 패키지 `dist/` 패치는 Quartz를 올릴 때마다 다시 확인 |
| 얻는 것 | | 주소가 진짜로 그대로인 `permalink`, 앞으로의 고침과 기능, 패치 몇 개가 줄어듦 |

**Claude의 추천:** 지금은 v4.5.2에 머문다. 문서를 옮겨도 주소를 지키는 일은 v4.5.2의 `permalink`로 된다(옛 주소가 넘겨 준다). v5는 v4에서 고칠 수 없는 문제가 생기거나, 사이트를 다시 손볼 일(모양을 바꾸기 등)이 생길 때 함께 옮긴다. 그때 이 글의 2 · 3절이 할 일의 목록이다.

## 6. 정한 것

2026-12-10 메인테이너가 정했다.

- **v4.5.2에 머문다.** 메인테이너는 v4에서 패치 · 스크립트를 많이 만들어 v5로 옮기는 데 문제가 없을지 물었고(위 3절의 답), 마지막에 "아무것도 하지 않겠습니다"로 v5 이전과 아래 `redirect-from` 둘 다 하지 않기로 했다.
- **문서를 옮기면 `permalink`로 옛 주소를 지킨다**(규칙은 `docs-writing.md`와 [[how-we-work#3. 문서]]). DR-0028은 승인을 받지 않아 "제안됨"이다.
- **알고 둔 한계:** 여러 번 옮긴 문서는 처음 주소(`permalink`)와 지금 주소만 남고, 그 사이의 주소는 404가 된다(v4 · v5 모두). 메인테이너가 짚었다: "문서를 여러번 옮기면 permalink: til/old-place 방식은 마지막 주소만 유지되겠네요". 남는 것은 마지막이 아니라 처음 주소다.

## 7. 다시 논의할 때

**다시 열 만한 때:**

- v4.5.2에서 고칠 수 없는 버그나, v4에 없는 기능이 필요할 때
- 사이트의 모양이나 짜임을 다시 손볼 때(어차피 패치를 다시 보게 되므로)
- 문서를 여러 번 옮겨 중간 주소가 끊기는 일이 실제로 생길 때(아래 `redirect-from`)
- Quartz v5가 3절의 다섯 가지(사이트 이름 링크, breadcrumb Home, 폴더 페이지 빼기, 왼쪽 목록에 링크 넣기, 폴더 목록 숨기기)를 옵션으로 주게 될 때. 그러면 비용이 크게 준다

**시작할 때 먼저 볼 것:** 이 글은 v5.5.0 기준이다. 그 뒤의 버전에서는 Quartz 저장소의 `docs/getting-started/upgrading.md`(버전별 바뀐 것)와 3절의 다섯 패키지(`page-title` · `breadcrumbs` · `explorer` · `folder-page`, 그래프의 `graph`)에 새 옵션이 생겼는지부터 본다.

**다시 해 보는 법:** 이 스파이크의 실험은 저장소 밖(scratchpad)에서 했고, 쓴 스크립트는 저장소에 두었다.

1. `git clone --depth 1 --branch <v5 태그> https://github.com/jackyzha0/quartz.git` 한 뒤 그 폴더에서 `npm ci --no-audit --no-fund --ignore-scripts`(30초)
2. `node diary/assets/2026-12-10-quartz-v5-config.mjs <그 폴더>`로 `quartz.config.yaml`을 만든다
3. `node site/prepare-content.mjs . <그 폴더>/content` 뒤 그 폴더에서 `npx quartz build`(35초)
4. 같은 문서를 v4.5.2로 빌드한 `public/`과 `python -I diary/assets/2026-12-10-quartz-v5-compare.py <v4 public> <v5 public>`으로 앵커 · `<br>`을 비교하고, 페이지 경로는 두 `public/`의 `*.html` 목록을 비교한다
5. `permalink`는 `content/til/new-folder/moved-test.md`에 `permalink: til/old-place`를 단 시험 문서와, 그리로 `[[moved-test]]`를 거는 문서를 넣어 빌드해 본다(4절)

**확인하지 못한 것:**

- v5에서 Mermaid 그림(특히 `<<interface>>`가 든 클래스 그림)이 브라우저에서 제대로 그려지는지. 빌드 결과의 코드만 봤다
- v5의 `layout.byPageType` · `unlisted-pages`로 `about` 폴더 페이지를 빼거나, README가 있는 폴더의 목록을 숨길 수 있는지
- 대문자 옛 주소(`/tags/P0` 등)에 넘겨 주는 페이지가 GitHub Pages에서 실제로 생기는지. Windows에서는 v5가 이 기능을 건너뛰어 확인하지 못했다
- 사이트 전체를 눈으로 본 비교(왼쪽 목록 순서, breadcrumb, 폴더 페이지, 그래프)

**나왔지만 하지 않은 생각:**

- `redirect-from:` 목록: 문서를 또 옮길 때마다 그 전 주소를 더하고, `site/prepare-content.mjs`가 빌드 때 복사본의 `aliases`에 넣는다. Obsidian에서는 속성 하나로만 보이고(다른 이름이 되지 않음), v4 · v5 모두에서 모든 옛 주소가 넘겨 준다. 중간 주소의 404를 없애는 방법이다. 몇 줄이면 되지만 메인테이너가 지금은 하지 않기로 했다
- 옮긴 문서의 표를 `site/`에 두는 방법은 문서와 표가 따로 놀아 고르지 않았다(→ [[dr-0028-keep-site-url-with-permalink|DR-0028]])
