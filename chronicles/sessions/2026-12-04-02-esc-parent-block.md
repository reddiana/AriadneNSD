---
title: "회의실: Esc로 한 단계 바깥(M102, ES1)"
tags:
  - plan
updated: 2026-12-04
---

# 회의실: Esc로 한 단계 바깥(M102, ES1)

2026-12-04 회의실 `esc-parent`(Sonnet, worktree `gallery-line-width-c35c3b`, 브랜치 `claude/esc-parent-block-360746`). 상황실이 `bureau/inbox.md` "3. 기능"의 항목을 맡김.

## inbox 원문

> - 선택된 블록의 루프나 if같은 컨테이너 블록같은 상위 블록으로 가는 단축키를 만들고 싶습니다. `ESC` 한번이 좋을까요 연속 두번이 좋을까요?

처리를 마침. inbox에서 지우는 일은 상황실이 함.

## 한 일

- 조사: `Esc` 한 번은 알림만, 연속 두 번은 선택 해제(T-0048)였다. 상위로 가는 키는 자리마다 달랐다: 반복 본문의 `←`, 분기 첫 블록의 `Ctrl`+`↑`, 분기 첫 블록에서 `↑` 두 번. 분기 한가운데의 블록에서 바로 상위로 가는 키는 없었다.
- 시안 M102(`diary/assets/2026-12-04-esc-parent-block-study.html`, https://claude.ai/artifact/SD4JUd5hhGuCtTM7PxJATd). M101은 drag-ux-review가 써서 M102.
	- Q1: 1번 `Esc` 한 번(추천) · 2번 `Esc` 연속 두 번 · 3번 `Ctrl`+`Shift`+`↑`. 메인테이너가 1번을 고름.
	- Q2: 맨 바깥에서 갈 곳. 1번 헤더(추천) · 2번 새 선택 "다이어그램 전체" · 3번 그대로. 메인테이너: "1번이지만 상위 블록이 없을 때 ESC는 다이어그램 선택", 다시 물어 "헤더가 없어도 다이어그램 전체", 이어서 "아니 아니 헤더가 있어도 맨 바깥에서 ESC는 다이어그램 전체를 선택한다구요".
	- Q3: 메인테이너: "헤더 선택은 헤더+다이어그램 전체이고 다이어그램 전체는 헤더 빼고 다이어그램 전체 아닐까요?" 1번 본문 전부 → 헤더(추천) · 2번 본문 전부에서 멈춤. 메인테이너가 1번을 고름.
- 구현(`c50a9af`, `e02106b`): `navigate.ts`의 `parent`, `shown-selection.ts`의 `parentSelection`(맨 바깥은 본문 전부 → 헤더), `key-reader.ts`의 `Esc`(편집을 `Esc`로 마친 바로 다음 `Esc`는 알림만), 명령 `select.parent`, 문구 ko · en · de. 테스트 T-2540 ~ T-2548, T-0048 · T-0612는 `Esc`를 한 번 더 누르게 고침. `test-ids.json`의 `next` 2549.
- 헤더로 가는 판(`53c9e76`)은 Q2를 다시 정해 되돌림(`6c871cc`). 본문 전부는 지금의 영역 선택이라 새 선택의 종류가 필요 없어, drag-ux-review가 고치던 `drop.ts` · `tree-place.ts` · overlay를 건드리지 않고 끝남.
- 메인테이너가 로컬 앱(5174)에서 확인: "로컬에서 써 봤어요, 잘 됩니다".
- 정리(매듭, `d0bd785`): [[ux-decisions#ES1. Esc로 한 단계 바깥|ES1]], [[08-keymap]]의 줄과 설명, [[04-navigation-and-selection#키보드로 이동하고 삽입하기]], 그림 `interaction-move-esc.png`를 doc-shot으로 다시 찍음.
- 검사: editor 단위 테스트 1642개 · 타입 검사 · 바뀐 파일 lint · 문서 검사 통과.

## 결정

- [[ux-decisions#ES1. Esc로 한 단계 바깥|ES1]](메인테이너, M102 Q1 1번 · Q3 1번). Q2(2번 "다이어그램 전체")는 Q3에서 뜻이 바뀜.
- Claude가 정한 것(확인받지 않음): 담은 것은 반복 본문의 `←`가 멈추는 곳과 같음, 분기 라벨 · 빈 default 칸은 그 If · Case로, 본문이 블록 하나면 바로 헤더로, 편집 직후 `Esc`의 보호, 팔레트 명령의 알림.

## 발견한 위험 · 배운 것

- 다시 물을 때 메인테이너의 "1번이지만 …"처럼 선택지와 덧붙인 말이 함께 오면, 선택지의 뜻이 바뀌었을 수 있다. 바로 만들지 말고 장면 그림으로 다시 묻는다(Q2를 두 번 잘못 읽어 헤더 판을 만들고 되돌림).
- `git revert -q`는 없는 옵션이라 실패하고, `&&` 없이 이어 쓴 `--amend`가 앞 커밋을 덮었다. 고쳐 놓음(`53c9e76` · `6c871cc`).
- 문서 검사 훅(`doc-check.py`)을 파일 이름만 주고 부르면 stdin을 기다려 멈춘다. `--all < /dev/null`로 부른다.

## 다음 할 일

- 상황실의 "main 받으세요" 뒤: main을 받아 `test-ids.json` · `test-list-ko.json` · `99-test-list.md`의 충돌을 풀고(테스트 목록 다시 생성) E2E를 한 번.
- 매뉴얼의 키 표(`src/apps/manual/generated/keys-*.html`, `manual-shots/tour.spec.ts`가 만듦)에 "상위 블록 선택 `Esc`"가 아직 없음. 매뉴얼을 다시 찍을 때.
- 테스트 목록의 한국어 번역(`pnpm test-list:strict`)은 상황실의 마무리 때.
