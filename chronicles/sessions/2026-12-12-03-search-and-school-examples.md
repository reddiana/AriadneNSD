---
title: 검색 노출과 수업용 예제
tags:
  - promotion
  - gallery
  - web
updated: 2026-12-12
---

# 검색 노출과 수업용 예제

2026-12-12 회의실(Opus 5.5, high), 브랜치 `claude/vibrant-visvesvaraya-7839fd`, merge `51a17b7`(PR #12). 상황실의 지시: [[promotion#더 할 곳 (2026-12-12)]]의 ★1 검색 기본과 ★2 수업용 예제 · 알고리즘마다의 갤러리 페이지. 앞 회의실의 진단은 [[2026-12-12-02-promo-strategy]].

## 흐름

1. **방향:** Claude가 넷을 추천하고 메인테이너가 "추천대로, 시안 만들기"로 정함. 1 `/de/` · `/ko/`도 같은 앱(소개 페이지를 따로 두지 않음), 2 갤러리 주소는 언어마다 같은 영어 이름, 3 수업 예제는 갤러리에만(예제 모달 아님), 4 수업용 칸은 블록 글을 언어마다 수업 표기로.
2. **시안 M113:** Google 결과의 전후 모습(en · de · ko), `/de/`의 A(앱) · B(소개 페이지), 알고리즘 페이지의 모습, 버블 정렬의 코드 표기 · 수업 표기(실제 `.ns.svg`), 예제 표, sitemap 표, 물음 Q1 ~ Q6. 처음에 M104로 냈다가 이미 있는 번호라 M113으로 고침. 메인테이너: "모두 추천대로".
3. **구현(에이전트 셋):**
	- 앱의 첫 화면: 언어마다 제목 · 설명 · canonical · hreflang, 빌드가 `/de/` · `/ko/` 사본을 만듦(`<base href="../">`), 화면 언어는 고른 언어 → 주소 → 브라우저. `sitemap.xml` · `robots.txt`를 만드는 `site/make-sitemap.mjs`를 사이트 빌드에 넣음. 고치다 `/de/`에서 `llms.txt` 주소가 `/de/llms.txt`로 잘못 만들어지는 버그를 찾아 고침.
	- 수업용 12개(Opus 에이전트): 최댓값부터 성적 등급까지, Python으로 옮겨 참조 구현과 견줌(56개 통과). Claude가 한국어 글의 "갈래"를 용어집대로 "분기"로 고침.
	- 알고리즘 페이지(Sonnet 에이전트): 35 × 3 = 105페이지와 목록 3페이지. 클릭은 `pushState`, 키는 `replaceState`, 옛 `#kmp`는 그 페이지로.
4. **써 보기:** Claude가 web · manual · gallery를 빌드해 사이트처럼 `site/local/dist`(git 무시)에 모으고, 상황실이 5176에 띄움. 메인테이너: "좋아요, merge로".
5. **정리:** `06-web` 5.1과 새 5.4, UX 결정 SR1 · GL3 · GL4, GL1의 이후 변경, 테스트 목록의 한국어 40개. 에이전트가 문서 · 테스트 이름에 "쪽"(페이지)을 써서 Claude가 "페이지"로 고침.
6. **검사:** 이 worktree에서 editor 1846 · web 329 · gallery 25, typecheck · lint · deps · test-list. 첫 내려받기 233.1 KB(한도 250). 상황실이 PR #12의 CI(E2E · check · 커버리지)와 사이트 빌드를 돌려 통과, merge.

## 결정

- [[ux-decisions#SR1. 첫 화면의 언어 주소와 검색|SR1]] · [[ux-decisions#GL3. 수업용 예제|GL3]] · [[ux-decisions#GL4. 알고리즘마다의 페이지|GL4]], 시안 M113. 지금의 규칙 → [[06-web#5.1 알고리즘 갤러리]] · [[06-web#5.4 검색과 언어 주소]]

## 확인받지 못한 것

- 성적 등급은 독일어가 학교 성적 말, 영어 · 한국어는 A ~ F(분기가 여섯이라).
- `/de/`에서 만든 공유 링크는 `/de/#ns1…`이라 받는 사람에게도 독일어로 열림.
- 목록 안에서 다른 알고리즘으로 옮겨도 canonical · 설명은 처음 연 페이지의 것.

## 발견한 위험 · 남은 것

- 커밋 `955336e` · `1715129` · `e79cc1a`의 `Co-change-skip: C3`은 에이전트가 규칙을 짐작해 붙인 것(걸린 규칙은 없었음). 에이전트에게는 훅이 막을 때만 그 메시지의 규칙을 쓰라고 적는다.
- `src/apps/gallery/verify/school-specs.json`(검증 때 만들어지고 git이 무시)은 남아 있으면 `pnpm format:check`가 잡는다. 검증 뒤 지우거나 `.prettierignore`에 넣을 것.
- Search Console에서 새 sitemap(갤러리 108페이지 포함)이 읽히는지, 독일어 결과에 "Struktogramm" 제목이 뜨는지는 배포 뒤 며칠 지나 본다.
