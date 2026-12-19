---
title: 뮤즈 메일 검토와 0.11.0 릴리즈
tags:
  - workflow
  - release
updated: 2026-12-19
---

# 뮤즈 메일 검토와 0.11.0 릴리즈

2026-12-16 ~ 19 상황실(Opus 5.5). 뮤즈의 메일로 시작해 회의실 여섯을 열고 닫았고, 끝에 블록 글 회의실의 결과로 웹 0.11.0 · skill 0.10.0을 냈다.

## 흐름

- 뮤즈 메일(12-16 · 17): 경쟁 제품 Eren Struktogrammer는 Sonnet 에이전트가 [[competitors]]에 더함. LibHunt · OSSDrop 등록 후속은 회의실 [[2026-12-17-01-verified-rejection-and-uneed]], Search Console 중복 페이지 알림은 [[2026-12-17-02-search-console-duplicate]], LibHunt 로고는 [[2026-12-17-03-libhunt-logo]](로고는 GitHub 아바타라 그대로 둠).
- push 뒤 main CI 실패 두 번: privacy 페이지의 글이 바뀌어 웹 판을 요구함 → 메인테이너가 "범위에서 privacy 빼기"를 골라 `versions.json`의 웹 범위에서 뺌. 이어서 T-2464가 canonical 링크를 바깥 요청으로 잘못 봄 → 테스트를 고침.
- 메인테이너: "ci 확인을 왜 못하나요?" → push 뒤 CI를 끝까지 지켜보고 보고하는 습관, `src/`가 바뀐 브랜치는 merge 전에 `pnpm versions`와 테스트를 돌리는 습관을 [[how-we-work#11. 함께 일하는 습관]]에 더함.
- 메인테이너가 Gemini에게 물은 답을 가져와 agy를 Claude가 직접 돌리는 회의실을 열었고, 결과는 [[2026-12-19-01-agy-headless]].
- 대화에서 영어로 두 번 답했고(메인테이너: "제가 한국어사용자라는 것을 아시지요?"), 상황실 보고가 길었다("상황실은 최대한 조용하게"). 둘 다 이미 있는 규칙이었다.

## 블록 글 회의실과 0.11.0

- 메인테이너: "입력 내용이 길어지면은 다이어그램도 그것에 맞춰서 확장시킬 수 있을까요?" → 회의실(Opus · medium, PC worktree).
- 회의실이 확인한 것: 입력을 마친 블록은 이미 글에 맞춰 넓어지고([[ux-decisions]]의 BH1), 잘리는 것은 입력하는 동안의 편집 칸뿐.
- 정한 것은 [[ux-decisions#28. 2026-12-19의 결정]]의 LT2(입력하는 동안 다이어그램이 글을 따라 넓어짐)와 LT3(다이어그램의 오른쪽 가장자리를 끌어 폭을 정하고 자동 줄바꿈, [[0065-diagram-width-and-wrap|ADR-0065]] 제안됨, 파일 형식 버전 4). 시안 M116.
- 판: 메인테이너가 0.11.0을 정함. 판 올림 커밋 뒤에 "이번 판의 새 기능" 글을 고친 커밋이 있어 `versions --strict`가 editor를 다시 요구했다 → push 전이라 두 커밋을 하나로 합쳐 merge했다.
- outbox의 "/de/ · /ko/ 첫 화면과 갤러리를 0.11.0으로 할지"(2026-12-12)는 이번 0.11.0으로 답이 되어 지움.
- skill: core를 묶어 쓰므로 함께 올려야 했다. 새 웹이 모든 파일을 버전 4로 저장하는데 옛 skill의 core는 새 버전 파일을 `newerVersion`으로 거부한다. 메인테이너가 Directory 이의 신청(CASE-00418125)이 닫히는 것을 알고 "함께 릴리즈해요"를 골라 skill 0.10.0으로 다시 빌드했다(예제 JSON도 버전 4로).
- E2E는 draft PR #16의 CI에서 통과, main push 뒤 Pages 배포 성공. main CI 실행은 같은 커밋의 PR CI와 겹쳐 취소됐다. Release `v0.11.0`(Latest) · `skill-v0.10.0`(zip은 워크플로가 붙임).

## inbox

원문:

> GitHub 저장소 언어 막대가 HTML(약 1,118만 바이트)이 주 언어이고 TypeScript는 약 400만 바이트라 LibHunt에도 HTML로 나온다. 어느 HTML(시안 · 문서 · 빌드 산출물)이 큰지 확인하고 `.gitattributes`의 `linguist-generated` · `linguist-vendored`로 집계에서 빼 TypeScript가 주 언어로 나오게 할지 검토한다. LibHunt의 언어 칸은 홍월님이 직접 TypeScript로 제안한다(2026-12-17).

추적하는 HTML 약 1,120만 바이트 가운데 1,084만이 `diary/assets/`(시안 · 스파이크 사본)였다. 메인테이너: "더하고 push해요" → `.gitattributes`에 `diary/assets/** linguist-documentation`. 이어서 메인테이너: "다 빼고 소스만 포함되게 해주세요" → `* linguist-documentation`, `src/** -linguist-documentation`.

## 다음 할 일

- 메인테이너: ADR-0065 승인, LT3를 만들며 정한 것 확인([[outbox]]).
- Directory: 새 판이 잡히면 심사 결과를 보고, 거절되면 새 판에 이의 신청.
- 회의실 leetcode-promo는 Discuss 글 초안 검토를 기다림.
