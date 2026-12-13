---
title: Medium 글 회의실의 merge와 문서 검사 훅
tags:
  - plan
updated: 2026-12-13
---

# Medium 글 회의실의 merge와 문서 검사 훅

2026-12-13 상황실(Opus 5.5). 메인테이너: "미디엄에 글을 하나 올릴 거예요. 회의실 열어주세요."

## 흐름

- 회의실 "Medium 글 올리기"(Opus · high, PC worktree, 브랜치 `claude/medium-post-8ece84`)를 열었다. 주제의 일과 기록은 [[2026-12-13-04-medium-article]].
- 회의실의 "merge 하세요"를 일곱 번 받아 로컬 `main`에 merge하고, 그때마다 `project-memory`의 Medium 줄을 고쳤다. 홍보 문서가 여섯으로 나뉘었을 때는 `project-memory`의 링크 일곱 곳을 새 문서로 고치고 제목이 있는 것을 확인했다.
- 홍보 문서를 `chronicles/promotion/` 폴더로 모은 뒤 회의실이 청한 대로 사이트를 빌드했다(`SKIP_APP=1`). 옛 주소 `/chronicles/promotion`의 리디렉트 `promotion.html`과 폴더 `promotion/`이 함께 생기는데, 사이트의 같은 모양(`about.html` + `about/`)에서 GitHub Pages가 `.html`을 내주므로 옛 주소는 홍보 문서로 넘어간다고 판단했다. push 뒤 실제 주소로 다시 볼 것.

## 정한 것

- 문서 검사 훅(`.claude/hooks/doc-check.py`)이 `chronicles/`의 문서 제목을 색인하지 않아 `[[promotion#…]]`의 깨진 제목이 조용히 통과했다(회의실은 `site/` 사본 탓으로 보았으나 `site/`는 원래 색인 밖). 메인테이너 "네, 고쳐 주세요" → Sonnet 에이전트가 `chronicles/` 맨 위를 더하고(`42d51f3`), 폴더로 옮긴 뒤 상황실이 `sessions/` · `fossils/` · `assets/` 밖의 하위 폴더까지 넓힘(`b1c25dc`).

## 다음 할 일

- push 뒤 `https://ariadnensd.com/chronicles/promotion`이 홍보 문서로 넘어가는지 확인.
