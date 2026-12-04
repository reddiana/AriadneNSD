---
title: "회의실: 빈 곳에 끌어 놓아 새 Method로 빼기(M105, XM4)"
tags:
  - plan
updated: 2026-12-05
---

# 회의실: 빈 곳에 끌어 놓아 새 Method로 빼기(M105, XM4)

2026-12-05 회의실 `drag-extract`(Opus · high, worktree `mockup-u3-u6-1d8628`, 브랜치 `claude/priceless-dubinsky-da46bc`). 상황실이 맡김: 메인테이너가 시안 M103(drag-video 회의실의 마우스판 동영상 장면 계획)의 Q5에서 2번 "블록을 다이어그램 밖 빈 곳에 끌어 놓으면 새 Method로 빼기"를 고름(2026-12-05). 동영상을 메뉴 없이 찍으려는 것이 시작이다(M103 Q3, 메인테이너: "새 메소드로 빼기 단축키를 만듭시다").

## 한 일

- 조사: 지금의 "새 Method로 빼기"(`m`, core `extractMethod`, editor `method-commands.ts`), 드롭 판정(`input/drop.ts`의 `zoneAt` · `findDrop`, 빈 곳은 `null` = 금지), overlay의 드롭 표시, 여러 다이어그램의 자동 배치(Event 왼쪽 · Method 오른쪽, 02-layout 1.7). 자동 배치라 놓은 점이 새 Method의 자리가 될 수 없다는 것이 물음의 출발점.
- 시안 M105(`diary/assets/2026-12-05-drag-extract-study.html`, 만드는 스크립트 `…-build.py`, https://claude.ai/artifact/VnG73cU2zip2PWBQr9XhqS). M103 · M104는 drag-video · for-while의 브랜치에 있어 M105. 그림은 M93의 렌더러를 복사해 실제 간격(종이 여백 24 · 사이 44 · 무리 사이 88)으로 그림. 물음 다섯을 AskUserQuestion으로 하나씩:
	- Q1 빈 곳의 범위: 1번 둘레 24px를 뺀 빈 곳(추천) · 2번 다이어그램 밖 어디든 · 3번 Method 쪽만 → 1번
	- Q2 미리보기: 1번 커서 곁 글 + 새 Method 모양의 점선 상자(추천) · 2번 글만 · 3번 Method 무리의 테두리 → 1번
	- Q3 새 Method의 자리: 1번 `m`과 같게 뺀 Method 바로 뒤(추천) · 2번 놓은 곳에 가까운 순서 · 3번 맨 뒤 → 1번
	- Q4 놓은 뒤: 1번 이름 필드를 바로 엶(추천) · 2번 헤더 선택 · 3번 호출 블록 선택 → 1번
	- Q5 툴바의 블록 아이콘: 1번 놓을 수 없음(추천) · 2번 그 블록이 든 새 Method → 2번
	- 확인만 C1 ~ C5(끄는 것마다 명령과 같은 결과, Event · 헤더 없는 다이어그램에서도, 취소 · 실행 취소 그대로, 끌 수 없는 것 그대로): 메인테이너가 그대로 둠.
- 구현(`131e193`): `drop.ts`에 `isEmptySpace`(모든 다이어그램 상자에서 `emptySpaceGap` 24px보다 먼 점), `DropAction`의 `extract` · `newMethod`, `DropMark`의 `ghost`. overlay의 `dropGhost`(점선 상자 + 헤더 아래 점선), `canvas-drag.ts`의 `dropLabelKey`(커서 곁 글 `drag.extract` "새 Method로 빼기" · `drag.newMethod` "새 Method에 넣기", ko · en · de). `method-commands.ts`의 빼기를 `extractInto`로 꺼내 드롭과 키가 같이 씀. 아이콘은 `newDiagram`(Method, 맨 뒤) + `insertBlock`을 한 실행 취소 단계로, 이름 필드를 닫으면 그 블록을 선택(`Extracted.count` 0이면 알림 없음).
- 테스트 T-2600 ~ T-2612(`drop-empty-space.test.ts`), `test-ids.json`의 `next` 2613. T-1504 · T-2482의 "다이어그램 아래 띠 바로 밖은 놓을 수 없음"은 이번 결정으로 새 Method가 되어 기대값을 고침.
- 정리(같은 커밋): [[ux-decisions#XM4. 빈 곳에 끌어 놓아 새 Method로 빼기|XM4]], [[07-drag-and-drop]]의 구역 표 · 미리보기 · 선택, [[05-editing-commands#새 Method로 빼기와 새 다이어그램]], [[03-editor#3.2 드래그 앤 드롭]], 테스트 목록과 한국어 번역. 정리 남음 없음.
- 메인테이너가 로컬 앱(5175)에서 확인: "써 봤어요, 잘 됩니다".
- 검사: editor 단위 테스트 · 타입 검사 · lint · deps 통과. 전체 `pnpm check`와 `pnpm e2e --workers=1`(E2E 전 PC 측정이 불충분, 메인테이너가 워커 1을 고름)은 아래 "검사 결과".

## 결정

- [[ux-decisions#XM4. 빈 곳에 끌어 놓아 새 Method로 빼기|XM4]](메인테이너, M105 Q1 ~ Q4 1번 · Q5 2번).
- Claude가 정한 것(확인받지 않음, XM4에 적음): 아이콘으로 만든 새 Method는 선택과 관계없이 Method의 맨 뒤(키 `M`은 NP1대로 선택한 다이어그램 뒤라 다름), 점선 상자의 자리(포인터에서 16, 4)와 크기 한도(200 × 120px, 아이콘이면 120 × 32px), 헤더 띠에 글자 없음.

## 발견한 위험 · 배운 것

- 다이어그램 아래의 "본문의 맨 끝" 띠(24px)와 빈 곳의 경계(24px)가 맞닿아, 띠 바로 아래 1px부터 새 Method가 된다. 다른 세 변은 24px가 놓을 수 없는 여백으로 남는다. 메인테이너가 써 보고 문제 삼지 않음.
- `ux-decisions.md` 끝(## 24)과 `messages.*.ts`의 `drag.*` 줄, `test-ids.json`은 for-while 회의실과 겹칠 수 있다. 그쪽이 뒤에 main을 받으며 푼다(상황실이 순서를 정함).
- E2E 전 측정(`e2e-preflight.mjs`)이 불충분이면 메인테이너께 워커 수를 묻는다. 앞에 띄운 로컬 서버(5175)는 상황실에 끄라고 알림.

## 검사 결과

- `SKIP_TIMING=1 pnpm check` 통과(main `18e6905`를 받은 뒤): fonts 31 · core 578(1 skip) · editor 1697 · web 299 · gallery 13 · skill 19, 테스트 목록 · schema 문서 · co-change 최신. T-1126(시간 예산)은 skip, 판정은 push 뒤 CI.
- `SKIP_TIMING=1 pnpm e2e --workers=1` 87개 통과(1.9분).
