---
title: "2026-11-29 조작 규칙 문서의 그림"
tags:
  - session
---

# 2026-11-29 조작 규칙 문서의 그림

분신 세션의 기록. 본체는 `local_533778a8-ae18-48ad-b87c-07da5d99bfef`, 브랜치는 `claude/block-figures-e32f0a`. 모델은 Fable 5.2(effort 중간), 그림 스크립트와 실행은 Sonnet 에이전트.

## 흐름

1. 메인테이너의 요청: "블록별 상세 설명하는 부분에 글만 있으니까 사람은 정말 이해하기가 어렵습니다. 가급적 캡처나 다이어그램을 넣어주세요. 분신으로 일합시다."
2. [[02-interaction-rules]]와 기존 그림 스크립트(`doc-shots`)를 보고, Case 블록 그림 3장을 시안으로 먼저 만듦: 실제 앱을 찍은 캡처를 "조작 전 → 키 → 조작 후"로 이은 띠 그림.
3. 메인테이너가 정함: 그림 방식은 "이 방식으로 진행", 범위는 "1. 블록 먼저, 나머지는 그 뒤". 1절을 보인 뒤 "3 · 4 · 7절로 이어 가기".
4. 묶음 넷을 차례로 만듦: 1절(호출 블록 제외) → 호출 블록 → 3. 편집 명령 → 4. 접기와 펴기 · 7. 드래그 앤 드롭.
5. 메인테이너: "> [!example] 같은 강조 박스를 문서 중간에 넣으니 정신이 사납네요." → "여러 블록 선택"의 example 콜아웃을 본문 문단으로 바꿈. 새 그림은 콜아웃 없이 그림과 설명 한 줄만.
6. 메인테이너: "병렬처리의 경우 레이블을 넣어서 설명하고자 하는 부분이 있는 것이라면 가급적 레이블을 입력하지 않은 캡쳐를 써주세요." → 병렬 처리 그림 4장을 위 띠 텍스트 없이 다시 찍음(위 띠의 텍스트를 설명하는 그림이 아니면 비워 둠).

## 결과

- 그림 86장(`docs/02-ux-design/assets/interaction-*.png`, 앞서 있던 3장 제외)을 [[02-interaction-rules]]의 1 · 3 · 4 · 7절에 넣음. 문서의 문장은 고치지 않고 그림과 이탤릭 설명 한 줄, 번호 딱지 · 색 띠를 쓴 그림에는 "범례" 줄.
- 스크립트(`src/apps/web/doc-shots/`): 공용 헬퍼를 `support.ts`로 분리(`stepStrip` · `drawingPng` · `annotate` · 모델 빌더). 장면은 `interaction-blocks.spec.ts` · `interaction-call.spec.ts` · `interaction-edit.spec.ts` · `interaction-fold.spec.ts` · `interaction-drag.spec.ts`. 다시 찍기: `pnpm --filter @ariadne-nsd/web exec playwright test -c playwright.doc-shots.config.ts interaction-blocks`(스펙 이름을 바꿔 가며). `ux-design.spec.ts`는 헬퍼의 import만 바뀌었고 다시 돌리지 않음.
- 검사: web 패키지의 타입 검사 · doc-shots의 lint · 문서 검사 통과. 앱 코드는 바뀌지 않아 E2E는 하지 않음. 사이트 빌드는 하지 않음.

## 그림을 찍다 찾은 것

- [[defects#BUG-20|BUG-20]]: 이름이 중복된 헤더가 든 파일을 열어도 표시가 없다(문서는 표시를 붙인다고 함). 메인테이너가 "결함으로 기록, 문서는 그대로"를 고름. 고치면 `interaction-head-duplicate-file.png`를 `interaction-blocks.spec.ts`에 더해 찍는다.
- 헤더 이름의 인라인 에디터가 그 위의 종류 글자("Method")를 반쯤 가린다(`interaction-head-duplicate.png`, `interaction-edit-extract.png`에 그대로 찍힘).
- 재귀 펴 보기의 알림 문구의 조사가 어색하다: "재귀을(를) 3번째 폈습니다. …"(Method 이름 뒤의 조사).
- 드래그로 복사하는 일은 문서에도 앱에도 없다. `interaction-drag-move.png`의 설명 줄에 "드래그로 복사하는 일은 없다(복사는 복사 · 붙여넣기)"를 더했다(문서에 새로 더한 문장은 이것 하나).
- 드롭할 수 없는 곳의 금지 커서는 스크린숏에 찍히지 않아 "놓을 수 없음" 꼬리표로 대신했다.

## 넣지 않은 것

- 1절: 이름이 중복된 헤더의 표시(BUG-20).
- 3절: 복사 · 잘라내기만의 그림(붙여넣기 그림의 첫 패널에 있음), OS 파일 창, 공유 링크를 연 보기 모드, PDF · 인쇄의 페이지 나누기.
- 4절: 모두 접기 · 모두 펴기(앱에 아직 없음).
- 7절: 맨 앞 · 맨 끝 드롭, 헤더 아래 8px, 다이어그램 아래 12px, 빈 블록 위 드롭, 바로 앞뒤 드롭.
- 2 · 5 · 6 · 8절은 이번 범위가 아님.

## 다음 할 일

- 2. 이동과 선택 · 5. 여러 다이어그램의 배치 · 6. 실행 취소에도 같은 방식의 그림을 넣을지.
- 사이트 빌드에서 그림이 든 조작 규칙 페이지를 확인(그림 86장이 더해져 페이지가 길어짐).
