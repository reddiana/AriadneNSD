---
title: "회의실: BUG-24 빈 블록 뒤 맨 끝에 놓기 · BUG-25 빈 블록 위의 겹 · E2E"
tags:
  - plan
updated: 2026-12-03
---

# 회의실: BUG-24 빈 블록 뒤 맨 끝에 놓기 · BUG-25 빈 블록 위의 겹 · E2E

2026-12-03 회의실(Opus · high, worktree `spike-container-tree-ca300b`, 브랜치 `claude/bug-24-drop-after-empty-7b310c`). 상황실 "마우스 드래그 동영상 재제작"이 맡김. 메인테이너: "bug-23, 24를 새로운 회의실에서 처리해주세요." 앞 회의실의 기록 [[2026-12-03-03-bug-23-drop-ends]]를 이어 받음.

## 한 일

- [[defects#BUG-24|BUG-24]]: 앞 회의실이 적은 원인(① `placeAtEnd`가 마지막 빈 블록을 바꿈 ② 다이어그램 아래 띠 12px가 흰 카드의 아래 여백 24px보다 좁음)을 코드로 확인. 시안 M99(`diary/assets/2026-12-03-drop-after-empty-end-study.html`, 장면 다섯, Q1 · Q2 각 세 안, M98의 렌더러를 고쳐 씀)를 만들어 물음(`5e6dcc6`).
- 메인테이너가 Q1 1번(∅를 남기고 그 뒤, 본문이 ∅ 하나뿐이면 바꿈, 선택 없는 삽입 · 붙여넣기도 같게) · Q2 1번(카드 여백 전체 24px, 다이어그램 사이는 간격의 위 반)을 고름 → [[ux-decisions#DE3. 마지막 블록이 빈 블록일 때의 맨 끝|DE3]].
- 고침(`af9aac1`): `tree-place.ts`의 `placeAtEnd`(마지막이 빈 블록이고 본문에 블록이 둘 이상이면 `besideEmpty`), `drop.ts`의 `bodyEndBand` = `space.paper`, `endBandOf`(아래에 가로로 겹치는 다이어그램이 있으면 간격의 위 반). 테스트 T-2479 ~ T-2483, T-1508 손봄. [[07-drag-and-drop]] · [[02-interaction-rules#삽입 위치]] · [[03-editor#3.2 드래그 앤 드롭]] · 용어집 · 결함 · 스케치북 반영.
- 검사(Sonnet 에이전트): editor 패키지 단위 테스트 1632개 통과, 타입 오류 하나(`let band`의 리터럴 타입)와 lint 하나(테스트의 늘 참인 비교)를 고침.
- BUG-23 · 24를 묶은 전체 검사(Sonnet 에이전트, preflight "불충분"이라 메인테이너가 고른 워커 1): E2E 87개 통과. `pnpm check`는 T-1704(삽입 위치 표의 "선택 없음" 칸 글을 문서와 대조) 하나가 DE3에 맞춰 바꾼 문서 칸 때문에 실패 → 테스트의 칸 글을 맞춤.
- [[defects#BUG-25|BUG-25]](상황실이 넘김, drag-video 회의실이 녹화 스크립트에서 찾음): DE2로 32px `∅`에 "뒤" 칸이 셋까지 들어가 `∅` 글자를 겨누어도 제어 블록 뒤로 들어감. 시안 M100(`diary/assets/2026-12-03-drop-on-empty-ends-study.html`, `8c0952a`)으로 물어 메인테이너가 1번(아래 8px 하나, 가장 안쪽 제어 블록의 뒤)을 고름 → [[ux-decisions#DE4. 빈 블록 위의 겹은 아래 8px 하나|DE4]]. `endStackOf` 고침, T-2484(`63ade0e`).
- 고친 뒤 전체 검사(Sonnet 에이전트, `SKIP_TIMING=1`, 워커 1): `pnpm check` 통과(editor 1633 · core 578 · web 299 등), E2E 87개 통과. T-1126(시간 예산)은 push 뒤 CI가 판정.

## 결정

- DE4(메인테이너, M100 1번).
- DE3(메인테이너, M99 Q1 1번 · Q2 1번). 아래 다이어그램은 본문 폭과 가로로 겹치는 것만 셈, 한 열의 마지막 다이어그램 아래는 종이 끝이 더 멀어도 24px, 폭은 본문 폭 그대로는 Claude가 정함(확인받지 않음).

## 발견한 위험 · 배운 것

- 키 · 툴바 아이콘으로 아무것도 고르지 않고 제어 블록을 넣거나 붙여넣을 때도 마지막 빈 블록이 남는다(원칙 4로 드롭과 맞춤). 처리 블록은 전부터 KP2로 그 뒤에 들어갔다.
- 다이어그램 아래 띠가 24px로 넓어져 drag-video의 녹화 장면과 drag-ux-review의 히트 영역 검토에 영향이 있을 수 있음(공유 노트 `bug-24-de3.md`).
- DE2를 만들며 Claude가 정한 세부(겹은 위 8px를 남기고 들어가는 만큼)가 `∅`에서는 가운데를 덮었다. 확인받지 않은 세부는 블록 종류마다(특히 "가운데가 바꾸기"인 `∅`) 겨누는 자리를 대 보고 정한다.
- 테스트 ID는 `src/scripts/test-ids.json`의 `next`를 올려야 `pnpm test-list`가 받는다(`--assign-ids`를 쓰지 않고 손으로 번호를 붙였을 때).

## 다음 할 일

- 테스트 목록의 한국어 번역(`pnpm test-list:strict`, 13개 기다림)은 상황실의 마무리 때.
