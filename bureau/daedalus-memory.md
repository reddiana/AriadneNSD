---
title: Daedalus Memory
permalink: bureau/project-memory
tags:
  - plan
updated: 2026-11-29
---

# Daedalus Memory

> [!abstract] 이 문서는
> Claude가 세션 사이에 맥락을 이어 가려고 적는 메모리입니다(첫째 목적). **지금 어디에 있는지**를 한 화면으로 보여 줍니다. 남은 일 전체는 [[backlog]], 답을 기다리는 것은 [[outbox]], 프로토타입은 [[prototype]], 지나온 일은 [[chronicles/sessions/README|세션 기록]]에 있습니다.

## 바로 가기

프로토타입과 답을 기다리는 페이지만 둡니다(전체는 [[atelier/03-sketchbook/README|스케치북]]). claude.ai의 시안 페이지는 "링크가 있는 누구나"로 공개되어 있습니다.

| ID | 무엇 | 주소 | 저장소의 사본 |
| --- | --- | --- | --- |
| M01 | **프로토타입** | https://claude.ai/artifact/RuUjpc7YmCcbJXAdCeQiRG | `diary/assets/2026-10-10-ns-prototype.html` |
| M12 | 글자 폭 스파이크 (답을 기다림: Firefox에서 열기) | https://claude.ai/artifact/FNoS6pjV1zjieBgMwN8HxT | `diary/assets/2026-10-13-text-width-spike.html` |
| M54 | 새 Method로 빼기 (답을 기다림: Claude가 정해 둔 것의 표) | https://claude.ai/artifact/J11wWw9DVKUZkUP2ubT94n | `diary/assets/2026-11-03-extract-method-study.html` |
| M55 | 브라우저 안의 문서 (답을 기다림: Claude가 정해 둔 것의 표) | https://claude.ai/artifact/CLz2Y1yXLYJfdn6q27Y1PV | `diary/assets/2026-11-03-browser-storage-study.html` |
| M77 | 리팩토링 범위 (정함: Q1 ②, Q2 ~ Q4 ①) | https://claude.ai/artifact/SzSbNuXyzC1xd9zib347Xf | `diary/assets/2026-11-27-refactoring-scope-study.html` |
| M79 | 무한 반복 블록의 모양 (정함: E1 1번) | https://claude.ai/artifact/G3TYprDPbqavA6oEHERrK8 | `diary/assets/2026-11-28-endless-loop-study.html` |
| M80 | 탈출 블록 (정함: X1 ~ X3 모두 1번) | https://claude.ai/artifact/JEnc5ppTHaJhjz9iPNUVDB | `diary/assets/2026-11-28-exit-block-study.html` |
| M81 | 병렬 처리 블록 (정함: P1 1번, P2 2번, P3 1번) | https://claude.ai/artifact/2WLTn2zLbwddkqphpK1dZU | `diary/assets/2026-11-28-parallel-block-study.html` |
| M83 | 삽입 · 붙여넣기의 앞 · 뒤 (정함: W1 1번) | https://claude.ai/artifact/A4crRvr8crouTNLy84rMfU | `diary/assets/2026-11-28-before-after-naming-study.html` |
| M84 | 블록 셋 구현 때 정할 것 (정함: B1 1번, B2 1번, D1 ~ D5 그대로) | https://claude.ai/artifact/U9S8t8Sz8DVPKAee5G52X8 | `diary/assets/2026-11-28-block-impl-study.html` |
| M85 | 선택한 블록 곁의 드롭 위치 (정함: 2번 + 4번의 드롭 표시) | https://claude.ai/artifact/Psd323PXgcsTTKFWmpZFZ9 | `diary/assets/2026-11-28-drop-indicator-study.html` |
| M86 | 접기 영역 곁의 드롭 규칙 (정함: N1 · N2 · N3 2번) | https://claude.ai/artifact/TBNJi5Dqn7WhGDEgchHYAb | `diary/assets/2026-11-28-drop-near-fold-study.html` |
| M87 | 조작 규칙의 원칙 점검 (정함: Q1 1번, F2 ~ F8) | https://claude.ai/artifact/KGGZjKgapKTnDW6aXruM5J | `diary/assets/2026-11-28-ux-principles-audit.html` |
| M89 | 조작의 대원칙 검토 (정함: Q1 · Q2 1번, G2 ~ G8) | https://claude.ai/artifact/Uy72R6mSrrEaRuaGJyfYCX | `diary/assets/2026-11-28-grand-principles-study.html` |
| M90 | 공통 규칙 검토 (정함: Q1 · H1 · H2 1번) | https://claude.ai/artifact/QpcEoCXDbGLm2XsJLbgM3L | `diary/assets/2026-11-28-common-rules-study.html` |

## 지금 단계

**웹 베타 0.3.0을 냈습니다(2026-11-21).** 베타 동안 웹의 `P1`을 다듬고 Obsidian 베타(BRAT)를 시작합니다. 그다음 웹 1.0 → [[backlog#웹 1.0의 문턱]], [[dr-0018-release-stages|DR-0018]]

- 앱 https://ariadnensd.com/ (사용법 `/manual/`, 소개 `/about`), 판 [v0.10.7](https://github.com/reddiana/AriadneNSD/releases/tag/v0.10.7)(웹 베타, skill은 [skill-v0.9.2](https://github.com/reddiana/AriadneNSD/releases/tag/skill-v0.9.2)). 1.0 전 형식의 파일은 열 때만 불러오는 변환기로 연다(구현 전, backlog)
- 코드 `src/` → `src/README.md`, 규칙 [[07-coding-guide]], 문서 지도 [[docs/README#문서 지도|문서 색인]]
- 테스트: 단위 · 통합 1,685개, E2E 83개(2026-11-19), 커버리지 → [[test-coverage]], 결함 → [[defects]]

## 정한 것이 어디까지 갔나

결정하거나 에이전트가 커밋할 때마다 고치고, 사이트에서 메인테이너가 확인한 줄은 마무리 때 지웁니다. 로컬 앱 http://localhost:5173 (`pnpm dev`), 사이트 https://ariadnensd.com/

| 결정 | 정한 곳 | 지금 | 커밋 |
| --- | --- | --- | --- |
| 블록 셋(탈출 · 병렬 · 무한 반복)을 `P1`로(1.0 전), 주석 블록 R-BLK-14는 철회(블록마다의 주석은 backlog), 무한 반복 R-BLK-15의 모양은 DIN 그대로(위 · 왼쪽 · 아래 빈 띠) | 메인테이너 (2026-11-28), M79 E1 1번, [[01-requirements#^r-blk\|R-BLK-15]] | 결정 | |
| 탈출 R-BLK-12: DIN 왼쪽 쐐기, 자유 글자 하나(위치 검사 없음, `continue`도), 넣는 키 `a` + `x`(무한 반복은 `e`, `s` + `e`로 감싸기) | 메인테이너 (2026-11-28), M80 X1 ~ X3 1번 | 결정(정리함 `e967b81`) | |
| 병렬 처리 R-BLK-13: 위 · 아래 띠의 양 끝 빗금, 위 띠에 글자를 적을 수 있음(비우면 띠가 얇음), 갈래 조작은 Case를 따름(최소 둘), 넣는 키 `a` + `t` · 감싸기 `s` + `t` | 메인테이너 (2026-11-28), M81 P1 1번 · P2 2번 · P3 1번 | 결정(정리함 `e967b81`) | |
| 조작 원칙을 큰 원칙 열 개로 다시 묶기, 어긋난 곳 F2 ~ F8: 접기 영역 통째로 끌기, 펴 보인 호출 블록도 띠 = 앞 · 아래 8px = 뒤, 헤더에서 아래에 삽입 · 붙여넣기는 본문 맨 앞, 결과 기호도 실행 취소 대상, If → Case는 묻지 않고 바꾸고 알림 · Case 분기 하나여도 묻지 않고 "If로 바꾸기" 명령, 분기 라벨에서 복사 · 감싸기는 분기 블록 전체 · 잘라내기는 복사 + 분기 삭제, 말 "히트 영역" · "분기 선택" (F1은 `844f3ce`로 풀림) | 메인테이너 (2026-11-28), M87 Q1 1번 · F2 ~ F8(회의실 "UX 규칙 일관성 점검과 원칙 정리") | 사이트에 있음(정리함 `fd4d58b` `24508f1`, [[dr-0024-ten-interaction-principles\|DR-0024]] · UX 결정 UP1 · DF2 · DF3 · HD1 · AR2 · MD4 · BL1 · TW1. F2 메인테이너가 로컬에서 확인, 나머지는 확인 기다림) | `ab54a76` `9ace26d` `2a54816` `80e22eb` `77edf36` `72a5899` `4983b28` |
| DF4 · FM1 · PH1 · PS1 · WH1 · UN2 · HC1 · BL2(M89 G2 ~ G8, M90 H1 · H2) → UX 결정, backlog의 MVP 개발 첫 줄 | 메인테이너 (2026-11-28), M89 · M90 | 사이트에 있음(0.6.3), 정리 남음 없음 → [[2026-11-28-16-interaction-changes]] | `6260678` `3014e4a` |
| 조작 규칙 · 설계의 추상화 검토: 범위 0 → 1 → 2 → 3(0단계 조작 규칙의 공통 규칙을 표로 다시 세움, 1 ~ 3단계 구현은 단계마다 따로) | 메인테이너 (2026-11-28), M91 Q 1번(회의실 "조작 규칙에 비춘 아키텍처 · 설계 검토") | 0단계 ~ 2단계와 3-1 · 3-2는 사이트에 있음(0.6.6), 3-3 구현 중(ADR-0054 ~ 0056 승인) → 아래 할 일, [[2026-11-28-17-interaction-abstraction-review]] | 브랜치 `claude/arch-review-interaction-rules-1284d9` `20c85d9` |
| CR2 공통 규칙에 컨테이너 · 블록 종류 · 텍스트 필드 · 받는 대상 · 삽입 위치의 표, 용어 "분기 블록" | 메인테이너 (2026-11-28), M92 | 사이트에 있음 | `20c85d9` `aabdbde` |
| 문서에서 쓰는 말: 대응표 54줄 → 원칙 다섯 + 정한 말 13개, 대화와 모든 문서에 적용(지난 세션 기록은 그대로, 다른 문서는 고칠 때 맞춤) | 메인테이너 (2026-11-28, 회의실 "문서에서 쓰는 말 검토") | 결정(how-we-work · CLAUDE.md에 반영함) | `7511ad9` |
| BUG-21 · BUG-22 삭제 뒤의 선택(접힌 접기 영역 곁, 다이어그램이 사라질 때) | 메인테이너 (2026-11-29), [[ux-decisions\|DS1]] | 사이트에 있음(0.6.7, 앱 화면에서 확인은 안 함) | `06e06dc` |
| 개인정보 처리방침 `/privacy/` 세 판(이름 · `report@`, 주소 없음, EU 대리인 없음, 통계는 동의 없이 · GPC/DNT면 안 셈), 사이트 글꼴 · Mermaid를 자기 서버에 | 메인테이너 (2026-11-30), [[ux-decisions\|PV1]] → [[2026-11-30-01-datenschutz-page]] | 사이트에 있음([v0.7.0](https://github.com/reddiana/AriadneNSD/releases/tag/v0.7.0), `/privacy/de/` 200 확인). 메인테이너: 문서 사이트의 글꼴 · Mermaid를 눈으로 확인 | `e8b16c5` `7955687` |
| 상위 블록으로 가는 키: Esc 한 번마다 한 단계 위→ 본문 전부(맨 바깥 블록 모두) → 헤더(있으면, 헤더 + 다이어그램) → 알림 → 해제(M102 Q2 · Q3). 편집을 Esc로 마친 바로 다음은 알림만, 명령 `select.parent` | 메인테이너 (2026-12-04), M102 1번 | 사이트에 있음(0.8.0)(main `3bb4071`, [[ux-decisions\|ES1]], 정리 끝. 매뉴얼 키 표도 반영함 `df1eaed`) | `c50a9af` `0978900` `e02106b` |
| 툴바에 호출 블록 아이콘(블록 아이콘 맨 오른쪽, 클릭 = 아래 · Shift+클릭 = 위, 끌어 놓기) | 메인테이너 (2026-12-05, 회의실 drag-video) | 사이트에 있음(0.8.0)(main `f4e7376`, UX 결정 TB4. 문서 · 사용법 · 캡처 반영함 PR #2 `df1eaed`, 사이트에 있음 → [[2026-12-05-10-docs-sync-ux]]) | `c916893` `7ec400e` |
| 툴바 캡처: doc-shots · manual-shots를 다시 돌려 호출 아이콘 · 선택 해제를 반영한 61장 갱신(diary는 그대로) | 메인테이너 (2026-12-05, 회의실 toolbar-shots) | 사이트에 있음(0.8.2) → [[2026-12-05-11-toolbar-shots]] | `557376f` |
| 사용법 찾아보기: 블록 · 감싸기 · 분기 삽입 절을 초보자용 예제로(M107 추천안, 병렬 처리는 표 끝으로) | 메인테이너 (2026-12-05, 회의실 manual-examples) | 사이트에 있음(0.8.2) → [[2026-12-05-12-manual-examples]] | `17340e3` |
| 사용법 동영상: "호출할 Method" 목록에서 두 판 모두 멈춘 뒤 고르고 끝의 멈춤을 줄여 세 언어 다시 찍음 | 메인테이너 (2026-12-05, 회의실 manual-video) | 사이트에 있음(0.8.2) → [[2026-12-05-13-manual-video-pace]] | `6b2456f` |
| 일하는 곳: 정한 일 · 긴 일은 클라우드 회의실, 판단은 PC. 메모리의 규칙은 저장소로(how-we-work 11절) | 메인테이너 (2026-12-05), M106, [[dr-0026-cloud-for-settled-work\|DR-0026]] | 준비 ①②③ main에 있음(`d3935f6`), 메모리 정리함(58 → 5, 백업 `memory-backup-2026-12-05`), ④ 첫 시험(BUG-26, PR #1) 끝남, 0.8.1로 냄. 남은 것: 결과 비교 정리. 커넥터는 Gmail만 남기고 Google Docs · Drive · Sheets · Slides · Calendar를 저장소 `.claude/settings.json`의 `permissions.deny`로 막음(이름은 데스크톱의 UUID와 짐작한 `claude_ai_…` 둘 다. push 뒤 다음 클라우드 회의실의 `/context`로 빠졌는지 확인) | `1deaa73` `d3935f6` `24a6386` |
| Structorizer `.nsd` 가져오기(새 문서) · 내보내기(다이어그램 하나)와 Try 블록(catch 여럿, finally 선택, 형식 버전 3) | 메인테이너 (2026-12-05), [[01-requirements#^r-exp\|R-EXP-05]] `P1` · [[01-requirements#^r-blk\|R-BLK-16]], ADR-0058 · 0059, M108 · M109 | 사이트에 있음(0.9.0) → [[2026-12-05-17-nsd-import-export]] | `c39f628` |
| ADR-0060 블록 종류의 구조를 독립된 사실로(본문 · 분기 · 배치), 파일 형식 불변, 동작은 접기 하나만 수정(try 본문 전체가 접기 영역 하나이면 Try를 접을 때 While처럼 그 접기 영역을 접음, 메인테이너 2026-12-06) | 메인테이너 (2026-12-05, 회의실 arch-review, 방향 A) | 사이트에 있음(0.9.0) → [[2026-12-05-18-block-kind-arch-review]] · [[backlog#조작 규칙과 설계의 추상화]] | `de92cb7` |
| ADR-0061 첫 내려받기에는 첫 화면이 쓰는 코드만(갤러리 걷어 내기, 서브세터 · .nsd는 쓸 때 받기, 249.6 → 231.3 KB, 한도 250 그대로) | 메인테이너 (2026-12-06, 회의실 bundle-budget) | 사이트에 있음(0.9.0) → [[0061-first-download-only-what-first-screen-needs\|ADR-0061]] · [[2026-12-06-01-bundle-budget]] | `5448451` |
| NB1 텍스트 없는 블록을 넣으면 본문의 빈 블록 선택, Try로 감싸면 새 Try만 선택, Try의 상자를 본문보다 먼저 칠함 | 메인테이너 (2026-12-06, 5174에서 써 봄) | 사이트에 있음(0.9.0) → [[ux-decisions#NB1. 텍스트가 없는 블록을 넣은 직후\|NB1]] | `5448451` |
| 테스트 정리(A~D): 중복 · 항진 테스트 29개 지움, 거짓 통과 · 이름과 단언 불일치 · 흔들림을 고침, test-list가 `it.skipIf` 테스트(T-1126 · T-0487)를 놓치던 것 고침. E(`it.each` 합치기) · pngFileName 죽은 코드 · 퍼징의 try 누락은 하지 않음 | 메인테이너 (2026-12-06, 회의실 test-review) | push함(2026-12-06, 앱 동작은 그대로라 판은 내지 않음) → [[2026-12-06-03-test-review]] | `e74e790` |
| Obsidian 플러그인 첫 판 0.1.0(`src/apps/obsidian`, ADR-0062, UX OB1 ~ OB5) | 메인테이너 (2026-12-09, 회의실 Obsidian 플러그인), 직접 써 보고 좋다고 함 | push함, Release 0.1.0 펴냄(2026-12-10, "latest" 끔, main.js · manifest.json · styles.css 붙음)("latest" 끔) → BRAT 판 고정으로 첫 베타. 커뮤니티 목록에 올릴 때 메인테이너께 상기(backlog) → [[2026-12-09-01-obsidian-plugin-first-version]] | `bd8561b` |
| 키 힌트를 j/k · 화살표로 고르기, Case 글자 k→s, 모든 메뉴에 j k h l, 원칙 ④ "방향 키는 어디서나 같다" | 메인테이너 (2026-12-09, 회의실 키 힌트), UX K5 ~ K7, 써 보고 좋다고 함 | 사이트에 있음(0.10.0, push함 2026-12-10, 메인테이너가 확인하면 지움) → [[2026-12-09-02-key-hint-arrows]] | `51554b3` |
| 셸마다 버전 · core 버전 하나(ADR-0063, `pnpm versions`), About에 셸 · core 버전, core · 웹 0.10.0 · skill 0.9.1 · Obsidian 첫 베타 0.1.0 | 메인테이너 (2026-12-09, 회의실 versioning), 로컬 앱에서 써 보고 좋다고 함 | push함, Release v0.10.0 · skill-v0.9.1(zip 붙음) · 0.1.0 펴냄, 새 Release 워크플로 정상(2026-12-10) → [[2026-12-09-04-versions-per-shell]] | `2a92f58` |
| README · docs/ · 사용법을 지금의 앱에 맞춤(Obsidian 베타 설치법 · Try · .nsd · 키 힌트 j/k · 셸마다 버전, 그림 interaction-edit-file-menu 다시 찍음, model.schema.ko.json은 버전 범위 밖) | 메인테이너 (2026-12-10, 회의실 docs-sync) | 사이트에 있음(push함 2026-12-10), 남은 것은 backlog "2026-12-10 문서 현행화에서 남은 것" → [[2026-12-10-01-docs-sync]] | `f89d9c9` |
| 가격 정책: 유료는 Confluence 앱 하나, 나머지는 1.0 뒤에도 무료(README 가격 절). "1.0 전 파일은 뒤의 버전에서 열리지 않을 수 있음" 알림을 앱 · 문서에서 뺌, 옛 형식은 lazy loading 변환기로(R-FMT-13 `P1`). README 로드맵의 "저장한 파일" 열 뺌. 말: 영어 NS diagram, 한국어 "차트" 단독은 "다이어그램"(용어집) | 메인테이너 (2026-12-10), [[dr-0027-pricing-policy\|DR-0027]] · [[dr-0018-release-stages\|DR-0018]] → [[2026-12-10-03-pricing-and-terms]] | 사이트에 있음(0.10.1 · skill 0.9.2, push함 2026-12-10, 앱 화면은 확인 안 함). 변환기 구현은 backlog, 요구사항 5.1 표의 같은 열은 남김(메인테이너) | `980ba70` `e35bfc6` `ec8d1ca` `873c4f2` |
| 아키텍처 4장: 폴더 그림을 `src/`부터, 배포 단위와 패키지의 Euler 그림(시안 M110). 이 그림을 버전업의 기준으로 봄 → 버전 기준 회의실(core 버전 = `packages/core` 자체, skill은 editor 변경으로 오르지 않게) | 메인테이너 (2026-12-10, 회의실 arch-diagrams), 사이트(로컬)에서 보고 좋다고 함 | 사이트에 있음(push함 2026-12-10, 메인테이너가 확인하면 지움) → [[2026-12-10-04-deploy-units-figure]] | `99205fe` |
| core · editor · fonts 저마다 버전, 셸은 번들하는 패키지를 따라 오름(skill은 editor로 오르지 않음), About에 셸 · core · editor | 메인테이너 (2026-12-10, 회의실 editor-skill), [[0064-version-per-package\|ADR-0064]] | 사이트에 있음([v0.10.2](https://github.com/reddiana/AriadneNSD/releases/tag/v0.10.2): editor · 웹 0.10.2, core 0.10.1 · skill 0.9.2 그대로. core 주석은 되돌려 backlog에) → [[2026-12-10-05-version-per-package]] | `9a3c04e` `2a289af` |
| `CLAUDE.md` 줄이기(35.9KB → 8.3KB): 규칙은 `.claude/rules` · `.claude/skills`(session-start · wrap-up · open-room) · how-we-work로, 시작 절차는 상황실만, 회의실 보고는 첫 세 줄 | 메인테이너 (2026-12-05), [[2026-12-05-08-claude-md-diet]] | push함(2026-12-05) | `ec9b060` `484665b` |
| til 목차를 열 묶음으로 다시 나눔(파일은 `til/` 바로 아래 그대로, 주소 그대로) | 메인테이너 (2026-12-10, 회의실 "til 분류 재검토") | 사이트에 있음(push함 2026-12-10) → [[2026-12-10-07-til-classify]] | `fd1c036` |
| Quartz v5 스파이크 끝, v4.5.2에 머묾. 문서를 옮기면 `permalink`로 옛 사이트 주소를 지키는 규칙 | 메인테이너 (2026-12-10, 회의실 "Quartz v5 이전과 URL 유지"), [[dr-0028-keep-site-url-with-permalink\|DR-0028]] 제안됨 | 사이트에 있음(push함 2026-12-10), DR-0028 승인 기다림 → [[2026-12-10-08-quartz-v5-and-site-urls]] | `79363f4` `fafe5f6` |
| 공유 링크가 편집기로 보이게: 막대 "편집할 수 있는 다이어그램" · 열 때 안내 카드 · 거절 대신 편집하기 말풍선 | 메인테이너 (2026-12-10, 회의실 share-edit-hint), M111 Q1 C · Q2 1 · Q3 2, [[ux-decisions#SH7. 공유 링크가 편집기로 보이게\|SH7]], 5174에서 써 보고 좋다고 함 | 사이트에 있음(0.10.3, push함 2026-12-10, 메인테이너가 확인하면 지움) → [[2026-12-10-16-share-edit-hint]] | `c23c901` |
| 편집 안내 카드를 막대 바로 밑 가운데로(SH7 이후 변경) | 메인테이너 (2026-12-10, 회의실 share-hint-position), M112 D, 5175에서 써 보고 좋다고 함 | 사이트에 있음(0.10.4, push함 2026-12-10, 메인테이너가 확인하면 지움) → [[2026-12-10-18-share-hint-position]] | `83f3e76` |

## 긴 작업 대기열

push · E2E · 전체 검사 · 커버리지 · 사이트 빌드는 상황실이 허락한 세션이 돌립니다. 상태는 기다림 → 허락 → 도는 중 → 끝, 끝난 줄은 세션 기록으로 옮기고 지웁니다.

| 세션 | 할 일 | 대상 커밋 | 상태 | 순서 · 조건 |
| --- | --- | --- | --- | --- |

## 이번과 다음 세션에 할 것

- [ ] 사이트 머리(갤러리 · 튜토리얼 · 사용법 · 개인정보 처리방침)를 큰 판 36px + 문자 로고로 맞춤, 작은 판은 탭 아이콘만(DR-0006 이후 변경, 시안 M114), 사용법 목차가 스크롤 때 12px 움직이던 것 고침: merge함(`f02e361`), push 전. 남은 것: 사용법에 탭 아이콘 없음 → [[2026-12-12-07-site-header-logo]]
- [ ] 상황실: 이미 merge한 회의실 다섯 곳(Obsidian · 키 힌트 · Directory 케이스 · til-classify · quartz-v5)의 worktree · 로컬 브랜치 뒷정리. Obsidian 첫 베타(BRAT)를 메인테이너가 설치해 보기
- [ ] UX 문서 반영(PR #2)의 뒤: 촬영 스크립트의 선택 테두리를 고친 브랜치 `claude/wizardly-newton-3ikl2s`(PR 아직 없음, 그림 `interaction-drag-call-icon.png` 다시 찍음)를 지켜보고 merge. 메인테이너: PC에서 `pnpm --filter @ariadne-nsd/web doc-shots`를 돌려 클라우드에서 찍은 두 그림의 글꼴을 맞출지 → [[2026-12-05-10-docs-sync-ux]]
- [ ] 새 `CLAUDE.md` · skill로 여는 첫 상황실: `session-start` skill이 불리는지, 시작 때 실리는 양을 `/context`로 확인 → [[2026-12-05-09-control-room-bureau-trim]]

- [ ] 사용법 동영상 여섯 판(ko · en · de × 마우스 · 키보드)을 다시 찍음: 사이트에 있음(0.8.0)(main `f4e7376`, 마우스판의 메뉴는 헤더 달기 우클릭 한 번). 사이트에서 확인 → [[2026-12-05-03-drag-video-remake]]
- [ ] 메인테이너: 사이트에서 새 UX 설계 문서(그림 112장)와 새 아뜰리에 배치, 앱 0.6.7의 삭제 뒤 선택(BUG-21 · 22)을 확인
- [ ] 그림 · 캡처에서 나온 결함 후보(헤더 에디터가 종류 글자를 가림, 병렬 처리 맨 오른쪽 분기의 `→`)와 BUG-20 → [[backlog#조작 규칙과 설계의 추상화]]
- [ ] ★ 조작 규칙과 설계의 추상화(0 ~ 3단계, 진행은 상황실에 위임됨): 모두 merge함(3단계 끝 `3edad30`, 사이트에 있음(0.6.6)) → [[2026-11-29-01-stage1-bundles-1-3]] · [[2026-11-29-03-stage1-bundles-1-4-5|03]] · [[2026-11-29-04-stage1-bundles-1-6-7|04]], [[2026-11-29-05-stage2-impl-2-1-2|05]] · [[2026-11-29-10-stage2-5-review|10]], [[2026-11-29-08-stage3-1-session-text-flow|08]] · [[2026-11-29-09-stage3-2-insert-commands|09]] · [[2026-11-29-13-stage3-3-rest-commands|13]] · [[2026-11-29-14-architecture-doc-refresh|14]] · [[2026-11-29-15-stage3-4-tests-finish|15]]. 남은 것:
	1. 0.6.6 push함(번역 89개 · check · e2e 87 통과, 워커 1). 메인테이너: 사이트에서 UN4 · UW1 써 보기. push 뒤 CI에서 T-0022가 간헐 실패하는지 보기
	2. 남은 낱말 "임시 보관"/"임시 저장"은 backlog. 3-3 검토의 새 차이는 메인테이너 "지금 동작 유지" → T-2420. 다음 테스트 ID T-2439
	- 치울 것: worktree 폴더 `agy-stage2-3-4` · 브랜치 `agy/stage2-2-3-4`(권한 검사로 막혀 메인테이너가 지움), 폴더 `.claude/worktrees/agy-stage3-4-tests`(git 등록은 뺐으나 긴 경로로 폴더가 남음), [[outbox#확인해 주세요]]의 2026-11-28 저녁 남은 셋
- [ ] 메인테이너: M87(조작 원칙 열 개 · F3 ~ F8)을 사이트 https://ariadnensd.com/ 에서 확인(F2는 확인함, Pages 배포 뒤) → [[outbox#확인해 주세요]]의 세션 08 항목. 회의실은 마침(기록 [[2026-11-28-08-ux-principles]])
- [ ] 메인테이너: 사이트 https://ariadnensd.com/ 에서 블록 셋 · 독일어(브라우저 언어 또는 설정) · 드롭 표시를 써 보고 [[outbox#확인해 주세요]]의 2026-11-28 항목 확인
- [ ] 독일어권 홍보: Bluesky @ariadnensd.com에 첫 글(#blueLZ, 동영상, 고정, 2026-12-06). 둘째 글 "NO PROBLEM"(12-08, 글 언어가 ko로 잡힘), 셋째 글 학습지 빈칸 채우기(12-10, de, 그림의 문제를 여는 공유 링크 · #Struktogramm) → [[2026-12-10-13-promo-check-and-worksheet-post]]. 지워진 Schlegel 답글을 다시 올리고 NO PROBLEM 글을 de로 다시 올림(계정의 글 넷 모두 de, 12-10) → [[2026-12-10-15-bluesky-repost]]. 글 언어의 기본값은 Primäre Sprache를 따라 Deutsch로 바꿈(12-10). X 남은 세 계정도 팔로우(열셋). muse의 Show HN 재제안은 하지 않기로 → [[2026-12-10-20-promo-bluesky-lang-and-x-follows]]. 다음: 학습지 글의 반응에 답하기, Mastodon 승인 뒤 첫 글. Mastodon은 bildung.social이 계정이 없어 거절된 것으로 보고 mastodon.social `@ariadnensd`로 다시 가입(2026-12-06, 12-10에도 스태프 검사 대기, 대기 중에는 프로필도 못 고침), 승인 메일이 오면 프로필 · `#FediLZ` 첫 글, 그 뒤 메일. 계정 · 가입 메일은 git 제외 `bureau/private/accounts.md`. Codeforces는 뺌 → [[promotion-teachers#Bluesky (`#blueLZ`)]] · [[2026-12-06-05-bluesky-bluelz]] X · Bluesky에 아스키아트 순서도와 NS 차트를 나란히 붙인 "NO PROBLEM either way" 글(2026-12-06 → [[2026-12-06-09-darn-thing-post]]).
- [ ] 홍보: awesome 목록 PR(jneug #6) 열림 · AlternativeTo 등록(검토 대기) · YouTube 채널 @AriadneNSD와 Shorts 3개(힙 정렬 둘, 순서도→NS 차트) · 같은 동영상을 X · Bluesky에 공유 링크와 함께 올림. 남은 것: AlternativeTo 승인 뒤 동영상 더하기 → [[2026-12-10-21-promo-lists-and-youtube]]
- [ ] 홍보(12-12): YouTube 휴대폰 인증 · 채널 링크(사이트 · GitHub) 끝, Shorts 설명 링크는 2023-08부터 인증과 상관없이 안 눌림(기록 바로잡음). AlternativeTo 검토 대기 · awesome PR #6 반응 없음(1월 초 다시) · mastodon.social 스태프 검사 대기(12-20까지 기다림) · 페이스북 두 곳 20일째 대기 · Bluesky 학습지 글 반응 0 → [[2026-12-12-01-promo-steps]]
- [ ] 홍보 전략(12-12): 무게를 글 올리기에서 찾아오게 만들기(검색 · 교사용 목록)로. 순서는 [[promotion#올릴 곳과 순서]] ★다음 1~3. 방문 통계(지난 7일 91회, 사람을 데려온 곳은 페이스북 · Bluesky · Google, X · LinkedIn · YouTube는 0), Google Search Console 등록 · sitemap 제출, inf-schule 양식 초안(초안 8). 새 회의실 대기: 검색 노출 · 수업용 예제 페이지(★1 · ★2, 카드 올림). 메인테이너: inf-schule 보내기, 페북 대기 그룹 확인, ?nocount → [[2026-12-12-02-promo-strategy]]
- [ ] 검색 노출(앱 /de/ · /ko/, 제목 · 설명, sitemap · robots)과 갤러리 수업용 12개 · 알고리즘별 105페이지(SR1 · GL3 · GL4, M113): 사이트에 있음(0.10.5, push함 2026-12-12). → [[2026-12-12-03-search-and-school-examples]]. 검색 쪽 확인할 것(Search Console · Bing)은 [[promotion#확인할 것]]
- [ ] 검색 노출 둘째 판: 첫 화면 소개 글(환영 창 W1 · 로딩 화면), 세 언어 제목 · 설명, 탭 제목은 시작 문서가 처음 바뀔 때까지 페이지 제목, JSON-LD(첫 화면 · 튜토리얼 · 갤러리), 갤러리 그림 src, `/structorizer-alternative/`(en · de) → UX SR2 · SR3, 시안 M115. 사이트에 있음(0.10.7, push함 2026-12-12). 판 낼 때 메인테이너: Search Console에서 리치 결과 · 색인 확인 → [[2026-12-12-08-search-front-intro]]
- [ ] Search Console 404 · 중복 페이지: 링크 `d587e2b` · 문서 사이트 canonical `662facc`, 사이트에 있음(push함 2026-12-14), "수정 결과 확인" 시작. 결과는 [[promotion#확인할 것]] → [[2026-12-14-05-search-console-404]]
- [x] CI의 gate: main push에서 PR의 CI가 통과한 것과 같은 코드면 check · coverage · co-change를 건너뜀(버전 검사(엄격)만 돎) → [[02-test-architecture]] 5장. 판은 merge 전에 회의실 브랜치에서 올림(`380de8f`). main push(`8536720`)에서 gate가 세 job을 건너뜀을 확인함(2026-12-12) → [[2026-12-12-10-ci-skip-tested]]
- [x] 튜토리얼(구조도 그리는 법) `/tutorial/` · `/tutorial/de/` · `/tutorial/ko/`: 사이트에 있음(0.10.6, push함 2026-12-12). → [[ux-decisions#TU1. 튜토리얼 페이지|TU1]] · [[06-web#5.5 튜토리얼]] · [[2026-12-12-05-struktogramm-tutorial]]
- [x] GitHub 저장소 About을 muse가 고친 것을 검토해 설명을 고치고 topic struktogramm을 더함(2026-12-11, 지금 값은 [[promotion-listings#GitHub 저장소 About]]) → [[2026-12-11-01-github-about-review]]
- [ ] X @AriadneNSD(2026-12-06 가입, 소개 글 고정). Retrojournal_de의 1986년 Struktogramm 글에 단 링크 답글이 "스팸일 수 있음"으로 내려감 12-08 J_no_7 링크 답글도 조회 1로 걸러진 듯 → 링크 답글은 당분간 하지 않음. 팔로우 열(Retrojournal_de · Computeum · CompSciFact · ICPCNews · LeetCode · cphof_org · freeCodeCamp · geeksforgeeks · andreasklinger · mikebarkmin) · neetcode1 · atcoder · TLE_Eliminators(12-10) → [[promotion-teachers#X]]
- [ ] 새 회의실 후보: 사용법 세 언어(`src/apps/manual/pages/ref-*.html`)에 "수업에서 쓰기" 꼭지(Referenz의 Claude-Skill 뒤, [[promotion-teachers#교사]]의 안 그대로)
- [ ] 메인테이너: Edge(와 쓰는 다른 브라우저 · 폰)에서 `https://ariadnensd.com/?nocount`를 한 번 열기 → [[06-web#5.2 방문 수]]
- [ ] 메인테이너: report@로 시험 메일 → 개인 Gmail(라벨 AriadneNSD) 도착과 예약 작업(https://claude.ai/code/routines/trig_01J1zeLEEXPSFnWbga9aaxei) 실행 기록 확인. 커넥터는 개인 Gmail 하나, ariadnensd Gmail은 개인 Gmail로 자동 전달(켜 둠) → [[2026-12-06-06-gmail-connector]]
- [ ] GeekNews 댓글 없음. Show HN은 뺌(HN은 AI가 쓰거나 다듬은 글 금지, 2026-12-05 → [[2026-12-05-15-show-hn]]). Reddit 홍보는 새 글 없이 NS 차트를 묻는 글에 댓글 넷(r/pythontips · r/csharp · r/javahelp · r/informatik)으로 멈춤(NS 차트 언급이 거의 없음). r/informatik 댓글의 .nsd는 사이트에서 열리는 것을 확인함(12-10). r/informatik 답글은 Claude의 브라우저에서 Reddit이 막혀 메인테이너가 봄. 남이 만든 YouTube 해설 영상 하나(GeekNews 글이 출처) → [[promotion-log#올린 기록]] · [[2026-12-06-02-reddit-promo]]. 12-13: r/csharp 댓글을 고쳐 .nsd 열기 · 내보내기 한 줄을 더함(새 댓글 대신 Edit), GitHub topic `nassi-shneiderman-diagrams` 더함 → [[2026-12-13-03-reddit-csharp-edit]]
- [x] Medium 글 "Same Logic, Half the Page"(@reddiana, 영어, https://medium.com/@reddiana/same-logic-half-the-page-d1394c9e1ee0) 공개, X · Bluesky · LinkedIn(영어 먼저) · 페이스북 그룹 셋에 알림, 홍보 문서를 `chronicles/promotion/` 여섯 문서로 나눔. 홍보 태그 규칙은 [[promotion#방향]]. Reddit 계정은 전체에서 정지(shadowban) 확인, 2026-12-13 이의 신청, 답 기다림(풀리기 전에는 Reddit에 올리지 않음) → [[2026-12-13-04-medium-article]]
- [x] Medium 답글(Oliver Fries의 NS 차트 기사, 개인 계정 @reddiana, 병렬 · Event 헤더 · Try로 "한계"에 답함, 갤러리 링크 하나) 공개 → [[promotion-log#올린 기록]] · [[2026-12-10-10-medium-reply]]
- [x] 문서 검사 훅이 파일 경로 인자를 받음(stdin 대기 결함 해결), 회의실은 보관 전에 남은 백그라운드 명령을 확인 → [[2026-12-10-11-doc-check-args]]
- [ ] 메인테이너: 영어 페이스북 그룹 세 곳에 올린 글(2026-11-22, [[promotion-log#올린 기록]])의 승인 · 반응을 보고 더 올릴지 정함. 12-10: 두 곳 승인 대기, DSA+LeetCode 반응 1. 한국어 그룹 · 브랜드 페이지는 하지 않음(2026-12-02)
- [ ] LinkedIn 글(https://www.linkedin.com/feed/update/urn:li:activity:7530170940547289088/, 2026-11-22 다시 올림, 12-10 반응 3 · 남의 댓글 없음)의 댓글: 지금은 메인테이너가 앱 알림으로 보고, 부탁하면 Claude가 Chrome으로 한 번 읽고 답글 초안. Gmail 알림 메일로 정기 확인할지는 미룸(알림은 개인 Gmail에 모임 → [[2026-12-06-06-gmail-connector]])
- [ ] Directory 가벼운 판 `ariadne-nsd-lite`: 0.9.3 ~ 0.9.6 정책 낱말 검사(SKILL.md의 링크 시작, `references/model.md`)로 거절, 0.9.6(`11bdc7f`)에 이의 신청 CASE-00418125 대기. **답이 올 때까지 `main`의 skill 단위(`src/skills/ariadne-nsd/**`)를 바꾸지 않음**(새 판이 잡히면 이의 신청이 닫힘). 답이 오면 먼저 NOTICE(맨 위와 skill 사본)의 D2Coding 문장을 고침 → [[2026-12-14-03-readme-license]] "다음 할 일". 답은 claude.ai/directory/manage/help. Verified 요청 CASE-44465F27도 열린 채 → [[backlog]], [[2026-12-13-01-skill-directory-lite]]
- [ ] 결함 후보: Claude 스킬이 locale "de"로 저장한 .ns.svg 그림의 머리 글자를 "Method"로 그림(사이트에서는 "Methode") → [[2026-12-10-13-promo-check-and-worksheet-post]]
- [ ] 시간 테스트: T-0171은 시간 제한을 늘리고, T-1126은 로컬에서 `SKIP_TIMING=1`이면 skip(판정은 CI). 구현함 `1b7b814` → [[backlog#MVP 개발]]. 2026-12-10 main CI에서 T-0171이 `convert: expected 48 to be greater than 50`(무작위 생성의 명령 수 하한)으로 한 번 실패, 다시 돌려 통과 → 하한을 고정 시드나 더 낮은 값으로
- [x] 특허 검색(2026-12-13): EasyCODE 특허 없음, NS 차트의 접기 특허는 만료, 효력 있는 Microsoft US9317257B2(2032년까지)는 독립항마다 "펼친 코드 사이 같은 기호 강조"를 요구해 지금의 펴 보기와 다름. 펴 보기에 이름 · 변수 강조를 넣기 전에 다시 볼 것 → [[patent-search]] · [[2026-12-13-06-patent-search]]
- [x] atelier/04-spikes에는 스파이크와, 스파이크를 낳거나 다시 본 검토의 글만 둔다(2026-12-13, 메인테이너). 옮긴 문서 없음 → [[2026-12-13-07-spikes-folder-rule]]
- [x] 블로그(reddiana.github.io v5)에 Medium 글 한국어판 "NS 차트는 플로우차트의 절반이면 된다"와 소개 글의 링크 바꿈 push(2026-12-13, `f9c4da5c`). 블로그 회의실의 기록 노트 `2026-12-13-blog-korean-translation.md`는 자리를 못 찾음 → [[2026-12-13-08-patent-spikes-blog-rooms]]
- [x] Medium 글의 그림 글자 깨짐: Medium은 폭 1400px까지만 보내 넓은 쌍 그림이 읽히지 않음. 자판기는 같은 축척 두 장으로 나누고 Raft 캡션에 원본 링크, 메인테이너가 2026-12-14 다시 공개, 공개 페이지에서 확인 → [[2026-12-14-01-medium-image-blur]]
- [x] `bureau/project-memory.md`를 `daedalus-memory.md`로(제목 Daedalus Memory, permalink `bureau/project-memory`). 옛 주소가 새 주소로 넘어감을 사이트에서 확인(2026-12-14) → [[2026-12-14-02-rename-daedalus-memory]]
- [x] Oliver Fries의 "from the seventies" 기사에 Medium 답글(개인 계정, 2026-12-14): 8,000줄 배치 사례와 "진짜 문제는 도구 → AriadneNSD", Medium 글 링크 하나. 같은 답글란에서 경쟁 도구 RigVe를 찾음 → [[promotion-log#올린 기록]] · [[2026-12-14-06-medium-reply-seventies]]
- [x] 경쟁 도구 목록 [[competitors]](NS 차트 도구 15개 + 주변 3개, 링크는 promotion에만, 요구사항에는 걸지 않기로 메인테이너가 정함) → [[2026-12-14-07-competitors-list]]
- [x] 경쟁 도구의 평판 조사(2026-12-15): [[competitor-voices]], 도입 후보 C1 코드 생성 · C3 의사코드 → 다이어그램 · C4 임베드 · C5 Abitur 표기법 비교 · C6 iPad Safari를 backlog에 → [[2026-12-15-01-competitor-voices]]
- [x] 대문 README 라이선스 절이 저장소 전체(모든 문서 · 그림 · 동영상, 글꼴 OFL, 서드파티 출처)를 덮도록 고침. NOTICE는 Directory 이의 신청의 답이 온 뒤(backlog) → [[2026-12-14-03-readme-license]]
- [ ] 다음 클라우드 회의실 때: 앱의 PR 감시(`bind_pr` · `set_monitor`)가 CI 통과에도 상황실을 깨우는지, 클라우드가 연 PR에 걸리는지 시험해 [[how-we-work#8. 커밋과 push]]에 적음 → [[2026-12-15-02-competitor-room-placement-duplicate-hub]]
- [x] 회의실의 장소(PC · 클라우드)를 상황실이 DR-0026 기준으로 정함, 클라우드 PR 감시는 셋(`1f8c7fb`). 상황실이 시작할 때 다른 상황실을 찾아 알림(`134aaf4`), 옛 상황실 보관 → [[2026-12-15-02-competitor-room-placement-duplicate-hub]]
- [ ] 메인테이너: 써 보며 [[outbox#확인해 주세요]]를 확인(바꿀 것만)
- [ ] 설계 대조의 중 206건 · 하 71건 → [[backlog#설계]]
- [ ] 메인테이너: C&C 그림(`docs/03-architecture/assets/*.drawio.svg`)을 draw.io로 고침 → 그 뒤 Claude가 [[01-architecture#3. 실행 중의 모습]]의 카탈로그 표와 맞춤
- [ ] AT-05: 기준 기기를 정해 다시 재고, 남은 여섯 명령(브라우저의 글자 재배치)을 어떻게 할지 → [[backlog#리팩토링]]
- [ ] 메인테이너: AT-05를 `https://ariadnensd.com/?perf`로 가진 기기에서 재고 기준 기기 정하기 → [[01-requirements#5.2 MVP의 인수 기준]]
- [ ] 메인테이너: Windows 알림을 다시 켤지(`.claude/settings.local.json`의 `hooks`를 비워 둠)
- [ ] 메인테이너: 앱이 "불러오는 중"에서 멈출 때 주소를 바로 열었는지, 사이트 · README 버튼을 거쳤는지 알려 주기 → [[defects]]
- [ ] Firefox로 M12 열기 → [[outbox#정해 주세요]]

## 열린 질문이 있는 곳

원본은 각 문서의 미결정 절입니다: [[01-requirements#6. 미결정 사항]], [[02-interaction-rules#미결정 사항]](정한 것은 [[ux-decisions]]), [[01-architecture#8. 위험과 검증이 필요한 사항]], [[04-obsidian-plugin#미결정 사항]], 제안됨 ADR → [[atelier/01-architecture-decision-record/README|ADR 목록]]
