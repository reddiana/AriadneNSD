---
title: "2026-11-29 스키마 문서의 클래스 다이어그램 · Mermaid 검사 · breadcrumb Home"
tags:
  - session
---

# 2026-11-29 스키마 문서의 클래스 다이어그램 · Mermaid 검사 · breadcrumb Home

분신 세션(Opus 5.5)의 기록. 고치는 일은 본체에서 했고(커밋 `a92fae1` · `54915de`), 이 분신은 그것을 이어받아 검토했다.

## 흐름

1. 증상: [[02-model-schema]] 1장의 classDiagram이 공개 사이트에서 "Syntax error in text"(Mermaid 11.4.0). 원인은 필드 없는 `class EndlessBlock {` · `}`의 빈 본문. Obsidian의 옛 Mermaid는 그린다.
2. `a92fae1`: 생성 스크립트 `src/scripts/model-schema-doc.mjs`가 필드 없는 class는 중괄호 없이(`class EndlessBlock`) 적고, 문서를 다시 생성.
3. 메인테이너가 `check-mermaid.mjs`도 이런 렌더링 오류를 잡게 해 달라고 함. `mermaid.parse`(jsdom)와 `mermaid.render` 직접 호출은 둘 다 깨진 문서를 통과시켰다. `54915de`: `src/apps/web`의 Playwright Chromium에서 원문을 `textContent`로 넣고 `mermaid.run`으로 그린다(Quartz와 같은 길). 수정 전 문서는 깨진 그림 1개로 exit 1, `docs atelier til journal`의 그림 69개는 0개. `til/github-pages-site.md` · `til/mermaid-layout.md`의 설명도 고침.
4. 이 분신의 검토: 두 커밋이 worktree에 있음. 고칠 곳 없음.
	- 생성 스크립트의 분기는 맞고, 다른 class의 출력은 그대로.
	- `check-mermaid.mjs`는 빌드 · CI에 묶이지 않은 손으로 돌리는 도구라 Playwright 의존(먼저 `src/`에서 `pnpm install`)이 문제 되지 않음.
	- 콜아웃 안(`> ```mermaid`)의 그림은 이 스크립트가 보지 않지만, 지금 문서에는 하나도 없음.
	- 사이트 빌드(`site/build.sh`)는 하지 않음: 고친 것은 그림의 원문 한 줄이고 사이트와 같은 길로 그려 확인했다. push 뒤 공개 페이지에서 `node site/tools/check-page-mermaid.cjs <페이지 주소>`로 보면 충분.

5. 메인테이너: "문서 path의 Home을 클릭하면 사이트 홈으로 가지 않고 앱으로 갑니다." 사이트 맨 위(`/`)가 앱이라 Quartz breadcrumb의 Home이 앱으로 갔다. 왼쪽 위 사이트 이름과 같은 방식으로 `site/patch-quartz.mjs`에 패치를 더해 한국어 소개(`/about/ko`)로 가게 함(`fd93230`). 소개 페이지에는 breadcrumb이 없어 영어 소개는 따로 둘 것이 없다. 사이트 빌드로는 아직 확인하지 않음.

## 다음 할 일

- 사이트 빌드(`SKIP_APP=1 bash site/build.sh`)로 패치가 붙는지와 문서 페이지의 Home 링크를 확인.
- push 뒤 공개 사이트의 [[02-model-schema]] 페이지에서 그림이 그려지는지 확인(`check-page-mermaid.cjs`).
