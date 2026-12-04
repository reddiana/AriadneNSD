---
title: Outbox
tags:
  - plan
updated: 2026-12-04
draft: false
---

# Outbox

> [!abstract] 이 문서는
> **메인테이너의 답을 기다리는 것**만 모읍니다([[inbox]]와 짝). 항목은 답할 만큼만 적고 자세한 것은 링크에 있습니다.
> - **정해 주세요:** 메인테이너가 정해야 다음으로 갈 수 있는 것
> - **확인해 주세요:** Claude가 정해 놓고 확인받지 못한 것. "[[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용"에 체크하시거나, 바꿀 것을 그 항목 아래에 적어 주세요
> - **체크박스는 메인테이너의 선택에만** 씁니다(답했는지 표시가 아님). 항목 아래에 선택지를 두고, 고르신 것을 Claude가 읽어 반영한 뒤 항목을 지웁니다. 선택지에 없는 답은 그 항목 아래에 적어 주세요.
> - **알아만 두세요:** 답이 필요 없는 보고 가운데 둘 자리가 없는 것
> - 주제별로 묶습니다(요구사항 · 범위, 모델 · 파일 형식, 조작 · 키, 시각 디자인, 아키텍처 · 기술, 문서 · 저장소 · 일하는 방식, 이름 · 로고 · 라이선스).
> - 미룬 일은 [[backlog]], 프로토타입의 구멍은 [[prototype]], 로고 · 이름의 보고는 [[logo-source#남은 확인]] · [[names-and-registries]]에. 답을 받은 항목은 반영한 곳을 링크하고, 마무리 때 세션 기록으로 옮겨 지웁니다.

## 정해 주세요

### 아키텍처 · 기술

- 글자 폭 스파이크 M12를 Firefox(기기가 있으면 Safari)에서 열어 보기. 저장 파일에는 영향 없고, 그 브라우저의 글자 폭이 셈한 폭에서 얼마나 벗어나는지만 봄 → 시안 M12 https://claude.ai/artifact/FNoS6pjV1zjieBgMwN8HxT · 사본 `diary/assets/2026-10-13-text-width-spike.html` ([[atelier/03-sketchbook/README|스케치북]]의 M12)
	- [ ] 열어 봄: 크게 벗어나지 않음
	- [ ] 열어 봄: 크게 벗어남(본 것을 아래에)
	- [ ] 보지 않기로 함(항목을 지움)

## 확인해 주세요

### 2026-12-05, 클라우드 첫 시험에서 정한 것

- BUG-26에서 클라우드 회의실이 정한 조사 규칙: 숫자는 우리말 읽기(1 일 · 8 팔은 ㄹ 받침), 영문자는 글자 이름의 읽기(L 엘 · M 엠 · N 엔 · R 알만 받침), 끝의 기호는 건너뜀, 영문 이름의 실제 발음(sum → 썸)은 따지지 않음 → [[2026-12-05-05-cloud-josa-test]], 0.8.1

### 2026-11-29, 삭제 결함 · 조작 규칙 그림에서 Claude가 정한 것

- 헤더 없는 다이어그램에 본문이 빈 제어 블록만 있을 때 풀면 옆 다이어그램을 선택(DS1과 같은 규칙을 따로 묻지 않고 적용) → [[2026-11-29-23-delete-selection-defects]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- 조작 규칙의 드래그 그림 설명에 "드래그로 복사하는 일은 없다(복사는 복사 · 붙여넣기)" 한 문장을 새로 더함 → [[2026-11-29-24-interaction-rules-figures]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용

### 2026-11-29, 3단계 구현에서 상황실이 정한 것

- 3-4 테스트에서 표와 코드가 다른 두 칸(새 분기의 라벨, 새로 넣은 이름 입력 호출의 이름 × 새로 만든 직후): 예전부터 전체 선택으로 열려 코드는 그대로 두고 [[02-interaction-rules]]의 표를 "모두 선택한 채"로 맞춤 → [[2026-11-29-15-stage3-4-tests-finish]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용

### 2026-11-29, 3단계 스파이크에서 Claude가 정한 것

- ADR-0055의 미결정 넷(검사는 타입 정보를 쓰는 lint 규칙, 역할 이름은 기술자에, 호출 블록 `c`는 키 · 툴바 표 밖, 표 아래 문단 추가) → [[block-kind-descriptor-spike]] 11장
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- [[ux-decisions#UW1. 풀고 나온 블록이 없으면 다음 블록을 선택한다|UW1]]의 셋째 경우: 물음에는 "없으면 상위 블록"이라 적었으나, 풀기에서는 그 경우 빈 블록이 새로 생겨 그 빈 블록을 선택하는 것으로 기록함 → [[2026-11-29-06-stage3-field-and-commit-spike]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용

### 2026-11-28 저녁, 메인테이너가 결정을 맡긴 뒤 Claude가 정한 것

메인테이너: "달님이 알아서 결정을 내려주세요. 오늘 내가 내린 결정이나 기조를 보면 어떻게 하셔야 할지 아실거에요." 정한 것은 [[ux-decisions]]에 "Claude가 정함(메인테이너 위임, 확인받지 않음)"으로 있다.

- 정리 회의실이 정한 것: sort(a)를 sort()로 고치면 인자가 사라짐, 빈 default 칸에서 접으면 "Case 블록의 안쪽"으로 알림, 병렬 처리 · 무한 반복의 알림 문구와 en · de 문구 → [[2026-11-28-22-cleanup-bl3-table-diffs]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- 1단계 1-1 ~ 1-3 회의실이 정한 것: insertInside 대신 barredFolds 한 경로, core move는 좌우 이동만 남김 등 → [[2026-11-29-01-stage1-bundles-1-3]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용

### 2026-11-28 BL3 · BL4 · UN3 구현에서 Claude가 정한 것

- BL3의 에디터 · 알림, 접힌 분기에 접기 영역 만들기, 호출 대상 바꾸기의 동작 → [[ux-decisions]]의 BL3 · BL4 · UN3("확인받지 않음"), 로컬 앱 http://localhost:5173 (push 뒤 사이트), 정한 시안 M91(U1 · U2 · U5) https://claude.ai/artifact/FpRECNt8rHaVQRF45dve4S · 사본 `diary/assets/2026-11-28-interaction-abstraction-study.html`
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용

### 2026-11-28 세션 08(M87)에 Claude(에이전트)가 정한 것

- 조작 원칙 점검(M87 F3 ~ F8)에서 에이전트가 정한 것: 명령 이름 "Case를 If로 바꾸기" 그대로, 상태 표시줄의 물음 기능은 걷어 냄, Shift+누름은 접기 영역을 끌지 않음, 펴 보인 호출 블록은 띠 · 아래 8px 밖으로는 드롭할 수 없음, 헤더 컨텍스트 메뉴에는 삽입 · 붙여넣기가 없음 → 로컬 앱 http://localhost:5173 , 시안 M87 https://claude.ai/artifact/KGGZjKgapKTnDW6aXruM5J · 사본 `diary/assets/2026-11-28-ux-principles-audit.html`, [[dr-0024-ten-interaction-principles|DR-0024]], [[2026-11-28-08-ux-principles]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- F5(결과 기호도 실행 취소 대상)는 Claude가 추천대로 정함 → 시안 M87의 F5 https://claude.ai/artifact/KGGZjKgapKTnDW6aXruM5J, [[2026-11-28-08-ux-principles]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용

### 2026-11-28 세션 04(곁가지)에 Claude가 정한 것

- 설계 문서의 NS 차트는 흐름만: 레이아웃 그림에서 접기 영역 · 테두리(`insets`) · 펴 보기 처리와 인자 `context` · `at`을 빼고, `measureBlock`의 `return measureX(block)` 다섯 갈래를 default 한 칸으로 모음(뺀 것은 그림 아래에 한 줄). 그림 자리는 번호 목록 · 시퀀스 다이어그램 바로 아래 → [[2026-11-28-04-nsd-in-design-docs]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용

### 2026-11-28 세션 03에 Claude(에이전트)가 정한 것

- 드롭 표시(M85)의 흰 테두리는 어두운 종이에서는 종이 색(흰색은 너무 튐). 고대비 테마(검은 종이)에서는 검정 테두리가 되며 아직 눈으로 보지 않음 → 시안 M85 https://claude.ai/artifact/Psd323PXgcsTTKFWmpZFZ9 · 사본 `diary/assets/2026-11-28-drop-indicator-study.html`, `a920b40`
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- 블록 셋의 남은 일에서 에이전트가 정한 것: 갤러리 · 예제 14곳의 `while True` · `break` · `continue` · 중간 `return`을 무한 반복 · 탈출로(끝의 `return`은 처리 블록 그대로, 탈출 글자에 원래 주석을 그대로), 병렬 처리로 바꿀 곳은 없음(raft의 "피어마다"는 반복), 새 갤러리 항목 생산자-소비자(고전 선반, 22 → 23개), 스킬 안내에 `throw` · 이른 `return`도 탈출 · `Promise.all` · 스레드 시작과 기다림은 병렬 처리, 사용법 새 그림(무한 반복 안의 `receive` · 탈출 `break` + 병렬 처리 "shut down") → 로컬 앱 http://localhost:5173 , `3b0ee89` `3e45ba6` `1bd6271`
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- 화면 언어: `kok-IN`처럼 `ko`로 시작하지만 다른 언어는 이제 영어(BCP 47 앞부분으로 판정), 설정 명세 상수의 기본값은 `en` 그대로 두고 설정 창에만 실제 언어를 넣음 → [[2026-11-28-03-locale-blocks-impl]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- 블록 셋 구현에서 에이전트가 정한 것: 병렬 처리의 빈 분기에도 `∅`, 새 병렬 처리는 위 띠 텍스트 편집을 바로 엶(무한 반복은 고르기만), 분기 구간을 더블클릭해도 블록의 텍스트 편집, 분기에서 Enter는 거절 알림, 분기 삭제 거절 문구("분기가 둘뿐이라 …"), 풀기 알림을 블록마다 따로, 텍스트로 복사할 때 무한 반복은 "(무한 반복)" 줄 · 병렬 처리는 분기마다 `∥` 줄, 표시 이름("무한 반복" · "탈출" · "병렬 처리" / Endless Loop · Exit · Parallel), 탈출을 블록 위에 끌어 놓으면 아래에 넣음, 모델 · 파일은 분기 하나도 허용(편집 명령만 둘 이상), 분기는 라벨 없는 `Branch`를 다시 씀 → 로컬 앱 http://localhost:5173, `c35a824` `c51c252`
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용

### 2026-11-28 세션 02에 Claude가 정한 것

- 무한 반복의 위 · 아래 띠 두께는 왼쪽 띠 폭(22px) → 시안 M79 https://claude.ai/artifact/G3TYprDPbqavA6oEHERrK8 · 사본 `diary/assets/2026-11-28-endless-loop-study.html`
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용

### 2026-11-03 세션 06에 Claude(에이전트)가 정한 것

- ADR-0041(그림 문구의 언어)의 세부: 모르는 언어 값, 선택지 차례, 영어 문구, 설정 창의 자리 → [[0041-drawing-locale-in-document|ADR-0041]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- US1(저장하지 않은 새 문서)의 질문 문구 · 버튼 · 묻는 때 · 예제 모달 문구 → [[ux-decisions#US1. 저장하지 않은 새 문서를 두고 다른 문서를 열 때|US1]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- 커버리지를 세는 방식(여러 줄 문장 안의 줄은 가장 안쪽 문장으로) → [[test-coverage]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- 새 Method로 빼기에서 Claude가 정해 둔 것 → M54의 표(https://claude.ai/artifact/J11wWw9DVKUZkUP2ubT94n, `diary/assets/2026-11-03-extract-method-study.html`)
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- 브라우저 안의 문서에서 Claude가 정해 둔 것 → M55의 표(https://claude.ai/artifact/CLz2Y1yXLYJfdn6q27Y1PV, `diary/assets/2026-11-03-browser-storage-study.html`). BS1이 2번이 되어 메뉴 이름과 US1 버튼은 구현 때 맞춤
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- 새 Method로 빼기를 구현하며 에이전트가 정한 것(`5f543b4`) → [[ux-decisions#XM3. 헤더 없는 다이어그램에서 블록에 m은 고르는 목록|XM3]]의 덧붙임
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용

### 2026-11-04 11-03 밤에 에이전트들이 만든 기능의 추천안 (써 보고 정해 주세요)

메인테이너가 추천안을 받아들여 0.2.0에 넣은 것. 바꾸고 싶은 것만 알려 주세요 → [[2026-11-03-06-agents-bugs-locale-extract#매듭 뒤 (2026-11-03 밤 ~ 11-04)]]

- 접기 · 호출 블록: FD1 ~ FD10, CB3 ~ CB11 → [[ux-decisions#2026-11-03 접기 · 호출 블록 (밤사이 에이전트가 만듦, 메인테이너가 추천안을 받아들임)|접기 · 호출 블록의 절]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- 블록 텍스트의 언어 · 구문 강조: TK1 ~ TK3, SY1 · SY2 → [[ux-decisions#2026-11-03 블록 텍스트의 언어 · 구문 강조 (밤사이 에이전트가 만듦, 메인테이너가 추천안을 받아들임)|언어 · 구문 강조의 절]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- 테마 · 고대비: TM1 ~ TM5 → [[ux-decisions#2026-11-03 테마 · 고대비 (밤사이 에이전트가 만듦, 메인테이너가 추천안을 받아들임)|테마 · 고대비의 절]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- 공유 링크 · 보기 모드: SH1 ~ SH6 → [[ux-decisions#2026-11-03 공유 URL · 보기 모드 (밤사이 에이전트가 만듦, 메인테이너가 추천안을 받아들임)|공유 URL · 보기 모드의 절]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- 내보내기 · 파일 검사: XS1, PD1 ~ PD3, PT1, DC1, OL1 → [[ux-decisions#2026-11-03 내보내기 · 파일 검사 (밤사이 에이전트가 만듦, 메인테이너가 추천안을 받아들임)|내보내기 · 파일 검사의 절]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- 브라우저 안의 문서를 구현하며 에이전트가 정한 것(`8f6dbca`): 편집기 안의 열기 · 저장 모달, 겹치는 이름은 "이름 (2)", 최근 파일의 "(브라우저)" 등 → [[06-web#1.3 브라우저 문서]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용

### 2026-11-10 세션에 Claude(에이전트)가 정한 것

- 열지 못한 링크 · JSON의 모달과 "오류 내용 복사", 사용법 `#ai` 꼭지 → [[ux-decisions#LG6. 열지 못한 링크의 까닭|LG6]], [[06-web#3.1 LLM · 에이전트를 위한 안내서]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- 화면을 조작하는 AI에게 보이는 숨은 안내문과 도움말 메뉴 "AI에게 그려 달라고 하기" → [[ux-decisions#LG7. 화면을 조작하는 AI에게도 안내가 보이게|LG7]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- AT-05 점검 모드 `?perf`의 명령 · 자리 · 횟수 · 합격 기준 → [[06-web#9. 점검 모드]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- 정합성 장치: 규칙 C1 ~ C10, CI는 커밋 범위 전체 · 훅은 커밋마다, 값을 비교할 수 있는 것은 테스트로 → [[07-coding-guide#13. 문서와 코드의 정합성]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용

### 2026-11-17 세션에 Claude(에이전트)가 정한 것

- C&C 뷰의 내용(컴포넌트 16개, 커넥터 C-01 ~ C-26, 한눈에 그림, 선 색, 시스템 컨텍스트의 문단) → [[01-architecture#3. 실행 중의 모습]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- BUG-16: 펼친 접기 영역의 이름 띠 테두리를 구조선 색(`line.structure`)으로 → [[defects#BUG-16]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용

### 2026-11-17 마무리 뒤 미룬 결정 (Claude가 최선으로 적용함)

→ [[2026-11-17-01-cc-view#마무리 뒤]]

- 측정 구간 여덟과 예산, 합격은 전체 p95로만, "개발 기계 + CPU 4배 감속" → [[03-quality-attribute-scenarios#QA-07 편집 반응 시간]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- 목표의 근거와 21쌍의 중요도 × 난이도 → [[03-quality-attribute-scenarios#1. 목록]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- 민감점 S-01 ~ 05 · 상충점 T-01 ~ 05의 목록과 ID 방식 → [[01-architecture#8.1 민감점]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- 결정 지도와 추적의 배정 → [[01-architecture#10.1 품질 목표별 결정 지도]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- C-07 · C-09의 출발을 세션으로(ID는 그대로), 실패 흐름의 `EditorHandle.open`은 커넥터 ID 없이 → [[01-architecture#3.4 커넥터]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용

### 2026-11-18 세션에 Claude(에이전트)가 정한 것

- IE1: `Shift`+`L`로 라벨을 편집할 때는 블록 하이라이트를 유지 → [[ux-decisions#IE1. 인라인 에디터가 열린 동안의 선택 하이라이트|IE1]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- SL1: 기울기 0.25, 빈 상자도 기울임 → [[ux-decisions#SL1. 외곽선과 PDF도 기울여 그린다|SL1]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- ADR-0046: 풀기는 접힘을 이어받고, 호출 대상을 바꾸면 버리고, 복사는 이어받지 않음 → [[0046-site-folding-in-view|ADR-0046]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- CB13: 분기 전체가 Method의 접기 영역 하나이면 그 접기 영역을 접음 → [[ux-decisions#CB13. 펴 보인 곳의 접힘은 그 자리의 것|CB13]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- 풀기 뒤의 선택(분기 라벨 · 빈 default 칸이면 나온 블록들, 접기 영역이면 그 영역) → [[ux-decisions]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- 풀기를 분기 라벨 · 접기 영역 · 빈 default 칸의 컨텍스트 메뉴에도 보임 → [[ux-decisions]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- 결과 기호는 문서 설정에서 테마 바로 앞, 보기 전용 문서에서는 거절 → [[ux-decisions]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용

### 2026-11-21 세션에 Claude(에이전트)가 정한 것

- TB3: 이유는 첫 감싸기 명령의 것, 흐린 동안에도 접근성 이름은 "감싸기", 메뉴가 열린 채 흐려지면 닫음 → [[ux-decisions#TB3. 감쌀 것이 없을 때의 감싸기 ▾|TB3]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- M57: 화면 문구를 용어 규칙에 맞춤, `#ns1.` 링크도 알아봄, 선택 없이도 붙여넣기가 흐리지 않음, `Ctrl`+`Enter` 열기, 사용법에서 뺀 항목 → [[ux-decisions]] JP1 ~ RQ2, 시안 M57 https://claude.ai/artifact/QzYU7rsi5r15Xevc6XNgYm · 사본 `diary/assets/2026-11-10-ai-paste-study.html`
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- CB14 · ADR-0047: "이미 복사함" 표시 `b4/`, 복사의 실행 취소, 예전 파일은 열 때 복사 → [[0047-copy-method-folds-at-first-open|ADR-0047]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- UN1 · ADR-0048: 접고 펴기의 실행 취소 단계, 저장 안 됨(●) 표시, 대상이 아닌 것 → [[0048-folding-is-undoable|ADR-0048]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- 펴 보인 곳에서 다른 자리를 `Shift`+클릭하면 그 블록만 선택, 펴 보인 블록은 끌어 옮기지 않음 → [[02-interaction-rules]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- 호출 블록 변경에서 에이전트가 정한 것: 새 Method는 마지막 Method 뒤, 만든 뒤 헤더를 선택, 같은 이름의 Method가 있으면 잇기, `readOther`를 모든 셸에서 뺌, 예전 파일의 `lost` · `external`은 저장하면 바이트가 바뀜 → [[ux-decisions#CB15. Method 만들기|CB15]], [[0049-call-without-method-is-named|ADR-0049]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- Method 풀어 넣고 지우기에서 에이전트가 정한 것: 직접 재귀만 거절(서로 호출은 허용), 뒤의 선택, 호출 없으면 흐리게, 영어 알림 문구 → [[ux-decisions#CB16. Method 풀어 넣고 지우기|CB16]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- 다른 탭이 편집 중일 때의 라벨 · 툴팁 문구(하단 상태 줄의 라벨은 그대로) → [[ux-decisions#RO1. 다른 탭이 편집 중일 때의 보기만 하는 중|RO1]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- 정보 창: 이름표 아래에 전체 주소 → [[ux-decisions]] W4
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- Claude skill에서 에이전트가 정한 것: 번들 방식(파일 하나를 커밋, 실행 중 스키마 검사 없음), 이름 없을 때 첫 Method 이름, 마켓플레이스 이름 `ariadne-nsd`(설치 `ariadne-nsd@ariadne-nsd`), manifest의 author `reddiana` · `Apache-2.0` · `development`, 버전은 plugin.json에만 → [[0050-claude-skill-bundle-and-distribution|ADR-0050]], [[07-claude-skill]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용

### 2026-11-22 세션에 Claude(에이전트)가 정한 것

- README의 "Claude 스킬" 절의 문구와 자리(웹 베타 상자 아래) → [README](https://github.com/reddiana/AriadneNSD#claude-스킬)
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- BUG-19의 고침: 화면의 선 굵기를 화면 픽셀의 정수배로 올림(150%에서 1px 선이 2px), 좌표는 맞추지 않음, 대각선은 그대로 → [[defects#BUG-19]], [[09-visual-design]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- 알고리즘 갤러리에서 에이전트가 정한 것: 묶음(앱 예제 이진 탐색 · 퀵정렬 · 병합 정렬 · 다익스트라는 고전, Raft는 어려운 것, 미로는 재미), `#` 없으면 다익스트라, 화살표 키는 기록을 덮어씀, 어두운 테마에서도 흰 바탕, 새 OG 그림, 사용법 "예제" 꼭지에 링크(앱 도움말 메뉴에는 없음) → [[2026-11-22-02-promotion-gallery]], http://localhost:8093/gallery/ko/ (push 뒤 https://ariadnensd.com/gallery/ko/)
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- 사용법 동영상에서 정한 것: 동영상 아래 짧은 설명 둘과 안내 한 줄의 문구, 탭 폭 680px, 마우스판의 딱지 자리(상태 표시줄 위 오른쪽) → [[ux-decisions#MV1. 사용법의 힙 정렬 동영상|MV1]], https://ariadnensd.com/manual/ko/#tour
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용

### 2026-11-26 세션에 Claude(에이전트)가 정한 것

- 흐린 메뉴(D3): 툴팁은 마우스를 따라가지 않고 항목 아래에 고정 · 터치 화면에는 없음, 커맨드 팔레트는 색만 · 툴바는 글자색만(툴팁은 지금의 `title`) → [[2026-11-26-01-menu-about-drop]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- 맨 처음 · 맨 끝에 놓기(P2): 맨 끝에 놓은 블록은 접기 영역 밖, 헤더 없는 다이어그램은 아래 띠만, 이미 그 끝에 있는 블록은 놓을 수 없음 → [[2026-11-26-01-menu-about-drop]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- 정보 창: 문자 로고가 이름 글자 줄을 대신함(이름은 창 제목에 글자로), 문자 로고는 라이트 · 다크 같은 회갈색이라 다크에서 조금 흐림 → [[2026-11-26-01-menu-about-drop]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용

### 2026-11-27 세션 04에 Claude가 정한 것

- 플러그인 README(영어)의 내용: 들어 있는 것 · 실행하는 것, 네트워크 · 데이터 수집 없음, 1MB 스크립트의 까닭(base64 글꼴 · wasm, 소스 위치), 베타 안내 → `src/skills/ariadne-nsd/plugin/README.md`
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- claude.ai 설치 안내의 영어 메뉴 이름(Plugins › Add › Add marketplace › Add from repository)은 한국어 화면에서 옮긴 것이라 실제 영어 화면과 다를 수 있음 → README, 사용법 `#claude-skill`
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용

## 알아만 두세요

- 2026-12-04, M101 드롭 다듬기에서 에이전트가 정한 세부 셋(메인테이너가 써 보시고 "고칠 것 없습니다"): 병렬 처리 위 띠의 양 끝 모서리도 드롭에서는 그 분기의 가장자리, 펴기는 접힌 본문 · 분기에 들어가는 모든 삽입 · 붙여넣기 · 드롭에 걸림, 접기 영역의 가장자리에 걸친 범위도 영역에서 나옴. 세로 드롭 줄의 고대비 테마 모습은 눈으로 보지 않음 → [[2026-12-03-06-drag-ux-review]]
