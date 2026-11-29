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
7. 메인테이너: "\"키보드로 이동하고 삽입하기\" 부분은 캡처가 별로 이해에 도움이 안 될 것 같나요?" → "2절 진행해주세요. 5 · 6절도 함께 합시다." 방향키의 이동은 띠 그림이 아니라 캡처 한 장 위에 경로 화살표 · 번호 · 누른 키를 그린 그림(`pathFigure`)으로 만듦. 경로는 앱에서 실제로 키를 눌러 선택이 옮겨 간 자리.
8. 메인테이너: "문서가 굉장히 커졌는데 적절히 나눌 수 있나요?" · "필요하면 기존 문서의 번호를 바꿔도 됩니다." → 조작 규칙 문서를 여섯으로 나누고 UX 설계의 번호를 읽는 순서대로 다시 매김(아래 "문서 나누기").

## 결과

- 그림 112장(`docs/02-ux-design/assets/interaction-*.png`, 앞서 있던 3장 제외)을 조작 규칙의 1 ~ 7절(지금의 [[03-block-rules]] · [[04-navigation-and-selection]] · [[05-editing-commands]] · [[06-folding]] · [[07-drag-and-drop]])에 넣음: 블록 31, 이동과 선택 18, 편집 명령 27, 접기와 펴기 16, 여러 다이어그램의 배치 5, 실행 취소 3, 드래그 앤 드롭 12. 문서의 문장은 고치지 않고 그림과 이탤릭 설명 한 줄, 번호 딱지 · 색 띠를 쓴 그림에는 "범례" 줄.
- 스크립트(`src/apps/web/doc-shots/`): 공용 헬퍼를 `support.ts`로 분리(`stepStrip` · `drawingPng` · `annotate` · 모델 빌더). 장면은 `interaction-blocks.spec.ts` · `interaction-call.spec.ts` · `interaction-edit.spec.ts` · `interaction-fold.spec.ts` · `interaction-drag.spec.ts` · `interaction-move.spec.ts` · `interaction-layout-undo.spec.ts`. 다시 찍기: `pnpm --filter @ariadne-nsd/web exec playwright test -c playwright.doc-shots.config.ts interaction-blocks`(스펙 이름을 바꿔 가며). `ux-design.spec.ts`는 헬퍼의 import만 바뀌었고 다시 돌리지 않음.
- 검사: web 패키지의 타입 검사 · doc-shots의 lint · 문서 검사 통과. 앱의 동작은 바뀌지 않아 E2E는 하지 않음. 본체의 허락 뒤 전체 `pnpm check`(`SKIP_TIMING=1`)와 사이트 빌드(`SKIP_APP=1 bash site/build.sh`)를 통과함: 새 문서 다섯과 이름이 바뀐 셋의 페이지가 있고 옛 주소의 페이지는 없으며, 깨진 링크 경고 없음.
- merge는 메인테이너가 승인함("merge 해주세요").

## 문서 나누기

- `02-interaction-rules`(1,355줄)를 나눔: [[02-interaction-rules]](디자인 원칙 · 공통 규칙 · 문제 알리기 보고서 · 미결정 사항 · 상세 문서의 목차), [[03-block-rules]], [[04-navigation-and-selection]], [[05-editing-commands]](편집 명령 · 여러 다이어그램의 배치 · 실행 취소), [[06-folding]], [[07-drag-and-drop]].
- 번호를 다시 매김: `03-keymap` → [[08-keymap]], `04-visual-design` → [[09-visual-design]], `05-screen-layout` → [[10-screen-layout]].
- 저장소 전체의 링크를 새 이름으로 바꿈(144개 파일: 위키링크, 경로 문자열, 코드 주석 · 테스트 이름, `test-list-ko.json`, `co-change.json`, CLAUDE.md의 UX 설계 문서 목록 한 문장, `docs/README.md`, `01-ux-overview`의 문서 지도). 세션 기록 · 타임라인의 글로 적힌 옛 파일 이름은 그대로 두고 위키링크만 바꿈.
- 본문은 옮기기만 함. 달라진 것은 제목의 번호 · 단계, 링크 주소, 새 문서의 머리말, `02-interaction-rules`의 "상세 문서" 절과 "읽는 순서"의 한 문장.
- 사이트의 주소가 바뀜: `08-keymap` · `09-visual-design` · `10-screen-layout`(옛 주소는 없어짐), 새 문서 다섯.

## 그림을 찍다 찾은 것

- [[defects#BUG-20|BUG-20]]: 이름이 중복된 헤더가 든 파일을 열어도 표시가 없다(문서는 표시를 붙인다고 함). 메인테이너가 "결함으로 기록, 문서는 그대로"를 고름. 고치면 `interaction-head-duplicate-file.png`를 `interaction-blocks.spec.ts`에 더해 찍는다.
- 헤더 이름의 인라인 에디터가 그 위의 종류 글자("Method")를 반쯤 가린다(`interaction-head-duplicate.png`, `interaction-edit-extract.png`에 그대로 찍힘).
- 재귀 펴 보기의 알림 문구의 조사가 어색하다: "재귀을(를) 3번째 폈습니다. …"(Method 이름 뒤의 조사).
- 드래그로 복사하는 일은 문서에도 앱에도 없다. `interaction-drag-move.png`의 설명 줄에 "드래그로 복사하는 일은 없다(복사는 복사 · 붙여넣기)"를 더했다(문서에 새로 더한 문장은 이것 하나).
- 병렬 처리의 맨 오른쪽 분기 칸을 선택한 상태에서 `→`가 움직이지 않는다(문서는 If · Case의 분기처럼 그 블록의 다음 블록으로 간다고 함). 그림 `interaction-move-parallel.png`는 실제대로. 메인테이너가 결함 후보로 넘기라고 해 본체가 backlog에 적음.
- 범위 선택 모드(`v`)를 `v`로 끝내면 범위가 아니라 움직인 쪽 끝 블록 하나만 선택된다(문서에 적히지 않은 동작).
- 드롭할 수 없는 곳의 금지 커서는 스크린숏에 찍히지 않아 "놓을 수 없음" 꼬리표로 대신했다.

## 넣지 않은 것

- 1절: 이름이 중복된 헤더의 표시(BUG-20).
- 3절: 복사 · 잘라내기만의 그림(붙여넣기 그림의 첫 패널에 있음), OS 파일 창, 공유 링크를 연 보기 모드, PDF · 인쇄의 페이지 나누기.
- 4절: 모두 접기 · 모두 펴기(앱에 아직 없음).
- 7절: 맨 앞 · 맨 끝 드롭, 헤더 아래 8px, 다이어그램 아래 12px, 빈 블록 위 드롭, 바로 앞뒤 드롭.
- 2절: 마우스 휠, `Ctrl`+`Shift`+`←` `→`(헤더에서의 `→` 한 장으로 갈음). 5절: Event끼리 · Method끼리만 바꾸는 규칙, 하나뿐인 다이어그램의 삭제 거절. 6절: 보기 모드의 실행 취소.
- 문제 알리기 보고서는 이번 범위가 아님.

## 다음 할 일

- 나뉜 문서에 남은 어색한 가리킴("이 절의 If · Case의 분기"처럼 문서 경계를 건너게 된 말)은 다음 문서 정리 때 손봄.
