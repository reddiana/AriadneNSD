---
title: Outbox
tags:
  - plan
updated: 2026-11-28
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

- 글자 폭 스파이크 M12를 Firefox(기기가 있으면 Safari)에서 열어 보기. 저장 파일에는 영향 없고, 그 브라우저의 글자 폭이 셈한 폭에서 얼마나 벗어나는지만 봄 → [[atelier/03-sketchbook/README|스케치북]] M12 · M13
	- [ ] 열어 봄: 크게 벗어나지 않음
	- [ ] 열어 봄: 크게 벗어남(본 것을 아래에)
	- [ ] 보지 않기로 함(항목을 지움)

### 문서 · 저장소 · 일하는 방식

- 깨진 모델 JSON을 붙였을 때의 오류 글(`AriadneNSD could not open the pasted text (…)`)도 안내서 `llms.txt`에 한 줄 더할까? 지금은 공유 링크의 오류 글만 말함 → [[ux-decisions]] JP2
	- [ ] 더함(추천: AI가 오류를 보고 고쳐 다시 붙이게)
	- [ ] 더하지 않음

### 홍보

- 교사 홍보: 써 봐 줄 정보 교사가 주변에 있는지(독일어 화면은 2026-11-28에 넣기로 함) → [[promotion#교사]]
	- [ ] 있음(누구인지 · 어떻게 닿을지 아래에)
	- [ ] 없음(교사 홍보는 다른 길로)

## 확인해 주세요

### 2026-11-29, 삭제 결함 · 조작 규칙 그림에서 Claude가 정한 것

- 헤더 없는 다이어그램에 본문이 빈 제어 블록만 있을 때 풀면 옆 다이어그램을 선택(DS1과 같은 규칙을 따로 묻지 않고 적용) → [[2026-11-29-23-delete-selection-defects]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- 조작 규칙의 드래그 그림 설명에 "드래그로 복사하는 일은 없다(복사는 복사 · 붙여넣기)" 한 문장을 새로 더함 → [[2026-11-29-24-interaction-rules-figures]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용

### 2026-11-29, 3단계 구현에서 상황실이 정한 것

- 3-4 테스트에서 표와 코드가 다른 두 칸(새 분기의 라벨, 새로 넣은 이름 입력 호출의 이름 × 새로 만든 직후): 예전부터 전체 선택으로 열려 코드는 그대로 두고 [[02-interaction-rules]]의 표를 "모두 선택한 채"로 맞춤 → [[2026-11-29-15-stage3-4-tests-finish]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- 2-5에서 agy가 정하지 못한 둘: `withBranchList`의 라벨 겹침은 지금 그렇게 부르는 곳이 없어 backlog, `doc-index`의 `branches` 순서는 계약을 두지 않음 → [[2026-11-29-10-stage2-5-review]]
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
- 단계 진행을 상황실에 맡기심("각 단계를 알아서 진행해주세요. … 분신에게 필요하면 최고 등급의 최고 노력을 부여하세요.") → 2단계 스파이크(Fable · max)를 1단계와 나란히 시작(브랜치에서만, 문서만 merge), ADR 승인은 상황실이 위임으로 대신
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- 0.6.5 push를 스파이크 · 설계 문서 정리 회의실이 끝난 뒤로 미룸, 1단계 묶음 1-1 ~ 1-3을 Sonnet 회의실로 시작, 회의실의 merge 승인을 상황실이 대신함
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- 1단계 1-1 ~ 1-3 회의실이 정한 것: insertInside 대신 barredFolds 한 경로, core move는 좌우 이동만 남김 등 → [[2026-11-29-01-stage1-bundles-1-3]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용

### 2026-11-28 BL3 · BL4 · UN3 구현에서 Claude가 정한 것

- BL3의 에디터 · 알림, 접힌 분기에 접기 영역 만들기, 호출 대상 바꾸기의 동작 → [[ux-decisions]]의 BL3 · BL4 · UN3("확인받지 않음"), 로컬 앱 http://localhost:5173 (push 뒤 사이트)
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용

### 2026-11-28 세션 08(M87)에 Claude(에이전트)가 정한 것

- 조작 원칙 점검(M87 F3 ~ F8)에서 에이전트가 정한 것: 명령 이름 "Case를 If로 바꾸기" 그대로, 상태 표시줄의 물음 기능은 걷어 냄, Shift+누름은 접기 영역을 끌지 않음, 펴 보인 호출 블록은 띠 · 아래 8px 밖으로는 드롭할 수 없음, 헤더 컨텍스트 메뉴에는 삽입 · 붙여넣기가 없음 → 로컬 앱 http://localhost:5173 , [[dr-0024-ten-interaction-principles|DR-0024]], [[2026-11-28-08-ux-principles]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- F5(결과 기호도 실행 취소 대상)는 Claude가 추천대로 정함 → [[2026-11-28-08-ux-principles]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용

### 2026-11-28 세션 06 · 07에 Claude(에이전트)가 정한 것

- 접기 영역 곁의 드롭(M86)에서 에이전트가 정한 것: 접기 영역 끝의 드롭 줄은 바깥 3px · 안쪽 끝 6px, 감싼 접기 영역은 그대로 받아들임, 접기 영역이 겹치면 가장 안쪽이 안쪽 끝인지 밖인지를 정함, T-1586의 감싸기 확인 위치를 아래로 9px → [[ux-decisions]] DF1, `905a08d`
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- 시간 테스트: 환경 변수 이름 `SKIP_TIMING`, T-0171의 시간 제한 60초 → `1b7b814`
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- 상황실을 넘길 때(마무리 10번)는 새 세션을 맨 위로 떼어(detach) 새 상황실로 삼고 지금 상황실은 보관 → [[dr-0023-hub-and-side-sessions|DR-0023]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용

### 2026-11-28 세션 04(곁가지)에 Claude가 정한 것

- 설계 문서의 NS 차트는 흐름만: 레이아웃 그림에서 접기 영역 · 테두리(`insets`) · 펴 보기 처리와 인자 `context` · `at`을 빼고, `measureBlock`의 `return measureX(block)` 다섯 갈래를 default 한 칸으로 모음(뺀 것은 그림 아래에 한 줄). 그림 자리는 번호 목록 · 시퀀스 다이어그램 바로 아래 → [[2026-11-28-04-nsd-in-design-docs]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용

### 2026-11-28 세션 03에 Claude(에이전트)가 정한 것

- 드롭 표시(M85)의 흰 테두리는 어두운 종이에서는 종이 색(흰색은 너무 튐). 고대비 테마(검은 종이)에서는 검정 테두리가 되며 아직 눈으로 보지 않음 → `a920b40`
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- 독일어에서 에이전트가 정한 것: 용어 Struktogramm · Anweisung · Verzweigung · Fallauswahl · Endlosschleife · Aussprung · Parallelverarbeitung · Methode · Ereignis · Faltbereich, 메뉴 Datei · Bearbeiten · Diagramm · Ansicht · Hilfe, 삽입은 "Block darunter/darüber einfügen"(붙여넣기 "Darunter einfügen"과 겹치지 않게), 키 이름 `Ctrl` · `Shift`는 영어 그대로(툴팁만 Strg · Umschalt), 소개(`/about`) 링크는 "(Englisch)". 사용법 번역은 독일어를 아는 사람이 한 번 읽으면 좋음 → `188da36` `85071c4` `5cd33cf`
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- 동영상(폭 864px)에서 영어 · 독일어는 툴바가 두 줄로 접혀 "Examples" · "Beispiele"가 아랫줄로 감(한국어는 한 줄). 앱의 반응형 그대로 녹화 → `787fafd`
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- 블록 셋의 남은 일에서 에이전트가 정한 것: 갤러리 · 예제 14곳의 `while True` · `break` · `continue` · 중간 `return`을 무한 반복 · 탈출로(끝의 `return`은 처리 블록 그대로, 탈출 글자에 원래 주석을 그대로), 병렬 처리로 바꿀 곳은 없음(raft의 "피어마다"는 반복), 새 갤러리 항목 생산자-소비자(고전 선반, 22 → 23개), 스킬 안내에 `throw` · 이른 `return`도 탈출 · `Promise.all` · 스레드 시작과 기다림은 병렬 처리, 사용법 새 그림(무한 반복 안의 `receive` · 탈출 `break` + 병렬 처리 "shut down") → 로컬 앱 http://localhost:5173 , `3b0ee89` `3e45ba6` `1bd6271`
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- 화면 언어: `kok-IN`처럼 `ko`로 시작하지만 다른 언어는 이제 영어(BCP 47 앞부분으로 판정), 설정 명세 상수의 기본값은 `en` 그대로 두고 설정 창에만 실제 언어를 넣음 → [[2026-11-28-03-locale-blocks-impl]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- 블록 셋 구현에서 에이전트가 정한 것: 병렬 처리의 빈 분기에도 `∅`, 새 병렬 처리는 위 띠 텍스트 편집을 바로 엶(무한 반복은 고르기만), 분기 구간을 더블클릭해도 블록의 텍스트 편집, 분기에서 Enter는 거절 알림, 분기 삭제 거절 문구("분기가 둘뿐이라 …"), 풀기 알림을 블록마다 따로, 텍스트로 복사할 때 무한 반복은 "(무한 반복)" 줄 · 병렬 처리는 분기마다 `∥` 줄, 표시 이름("무한 반복" · "탈출" · "병렬 처리" / Endless Loop · Exit · Parallel), 탈출을 블록 위에 끌어 놓으면 아래에 넣음, 모델 · 파일은 분기 하나도 허용(편집 명령만 둘 이상), 분기는 라벨 없는 `Branch`를 다시 씀 → 로컬 앱 http://localhost:5173, `c35a824` `c51c252`
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용

### 2026-11-28 세션 02에 Claude가 정한 것

- 독일어 그림 글자: If 갈래 "ja · nein"(de.wikipedia의 DIN 그림), Case의 default "sonst" → [[ux-decisions]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- 탈출 블록은 위치를 검사하지 않고(반복 밖에도 넣을 수 있음), `continue`도 같은 블록에 적는다 → M80 X2
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- 병렬 처리의 갈래 조작은 Case를 따른다(더하기 · 지우기 · 옮기기, 최소 둘, 라벨 없음, 새로 넣으면 빈 갈래 둘) → M81 P2
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- 무한 반복의 위 · 아래 띠 두께는 왼쪽 띠 폭(22px) → M79
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용

### 2026-11-03 세션 06에 Claude(에이전트)가 정한 것

- ADR-0041(그림 문구의 언어)의 세부: 모르는 언어 값, 선택지 차례, 영어 문구, 설정 창의 자리 → [[0041-drawing-locale-in-document|ADR-0041]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- US1(저장하지 않은 새 문서)의 질문 문구 · 버튼 · 묻는 때 · 예제 모달 문구 → [[ux-decisions#US1. 저장하지 않은 새 문서를 두고 다른 문서를 열 때|US1]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- 커버리지를 세는 방식(여러 줄 문장 안의 줄은 가장 안쪽 문장으로) → [[test-coverage]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- 시간을 재는 T-0007(AT-05)은 커버리지를 기록할 때만 건너뜀 → [[02-test-architecture#5. 도구와 CI]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- 새 Method로 빼기에서 Claude가 정해 둔 것 → M54의 표(https://claude.ai/artifact/J11wWw9DVKUZkUP2ubT94n, `journal/assets/2026-11-03-extract-method-study.html`)
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- 브라우저 안의 문서에서 Claude가 정해 둔 것 → M55의 표(https://claude.ai/artifact/CLz2Y1yXLYJfdn6q27Y1PV, `journal/assets/2026-11-03-browser-storage-study.html`). BS1이 2번이 되어 메뉴 이름과 US1 버튼은 구현 때 맞춤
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
- AT-05를 고칠 길: "바뀐 블록만 DOM에 반영"을 할지(구조를 바꾸는 일) → 2026-11-27 함(M77 Q4), [[backlog#리팩토링]] (답 받음, 마무리 때 옮김)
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
- 호출 블록 `lost`의 `file?` 필드가 필요한지 → [[01-model]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- 풀기 뒤의 선택(분기 라벨 · 빈 default 칸이면 나온 블록들, 접기 영역이면 그 영역) → [[ux-decisions]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- 풀기를 분기 라벨 · 접기 영역 · 빈 default 칸의 컨텍스트 메뉴에도 보임 → [[ux-decisions]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- 결과 기호는 문서 설정에서 테마 바로 앞, 보기 전용 문서에서는 거절 → [[ux-decisions]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- `pnpm check`가 실패하는 채로 push함(T-0171 · T-1126은 나란히 돌 때만 실패, CI · Pages는 성공) → [[2026-11-18-01-docs-language-audit#마지막 검사 (2026-11-19 새벽, 커밋 aa2c710)]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용

### 2026-11-21 세션에 Claude(에이전트)가 정한 것

- TB3: 이유는 첫 감싸기 명령의 것, 흐린 동안에도 접근성 이름은 "감싸기", 메뉴가 열린 채 흐려지면 닫음 → [[ux-decisions#TB3. 감쌀 것이 없을 때의 감싸기 ▾|TB3]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- M57: 화면 문구를 용어 규칙에 맞춤, `#ns1.` 링크도 알아봄, 선택 없이도 붙여넣기가 흐리지 않음, `Ctrl`+`Enter` 열기, 사용법에서 뺀 항목 → [[ux-decisions]] JP1 ~ RQ2
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- CB14 · ADR-0047: "이미 복사함" 표시 `b4/`, 복사의 실행 취소, 예전 파일은 열 때 복사 → [[0047-copy-method-folds-at-first-open|ADR-0047]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- UN1 · ADR-0048: 접고 펴기의 실행 취소 단계, 저장 안 됨(●) 표시, 대상이 아닌 것 → [[0048-folding-is-undoable|ADR-0048]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- 펴 보인 곳에서 다른 자리를 `Shift`+클릭하면 그 블록만 선택, 펴 보인 블록은 끌어 옮기지 않음 → [[02-interaction-rules]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- 토큰 절약으로 CLAUDE.md · outbox · status를 줄임(`5bd7010` `2eabe73` `c7bfcd6`): 빠진 것이 없는지 한 번 훑어보기. CLAUDE.md는 18KB에서 멈춤(긴 절차를 how-we-work로 옮기면 2 ~ 3KB 더 줄지만 그때마다 따로 읽어야 함) → [[2026-11-21-02-clear-and-tokens]]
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
- 갤러리로 가는 링크에서 에이전트가 정한 것: 앱 도움말 메뉴에 구분선 · 단축키 없음, 아래 항목은 한 칸씩 내려감, 영어 이름 "Algorithm gallery" → [[ux-decisions#GL2. 갤러리로 가는 링크|GL2]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용

### 2026-11-26 세션에 Claude(에이전트)가 정한 것

- 흐린 메뉴(D3): 툴팁은 마우스를 따라가지 않고 항목 아래에 고정 · 터치 화면에는 없음, 커맨드 팔레트는 색만 · 툴바는 글자색만(툴팁은 지금의 `title`) → [[2026-11-26-01-menu-about-drop]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- 맨 처음 · 맨 끝에 놓기(P2): 맨 끝에 놓은 블록은 접기 영역 밖, 헤더 없는 다이어그램은 아래 띠만, 이미 그 끝에 있는 블록은 놓을 수 없음 → [[2026-11-26-01-menu-about-drop]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- 정보 창: 문자 로고가 이름 글자 줄을 대신함(이름은 창 제목에 글자로), 문자 로고는 라이트 · 다크 같은 회갈색이라 다크에서 조금 흐림 → [[2026-11-26-01-menu-about-drop]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용

### 2026-11-27 세션에 Claude(에이전트)가 정한 것

- 확대 · 축소 묶음: 100%에서도 가운데 칸은 흐리지 않음, 문구 "100%로" · 묶음 이름 "확대 · 축소", 휠은 50px마다 한 단계(줄 단위 16px, 방향을 바꾸면 새로 셈) → [[2026-11-27-01-zoom-buttons]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- 매듭에서 push를 빼면서 전체 검사(`test-list:strict` · `check` · `e2e`)도 마무리로 옮김. 매듭 때도 검사를 원하시면 알려 주세요 → [[2026-11-27-02-knot-without-push]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용

### 2026-11-27 세션 03에 Claude(에이전트)가 정한 것

- 리팩토링: 웹 셸은 `ShellContext` 하나를 부분들이 함께 씀, 편집 명령은 묶음 파일이 명령 객체를 돌려주고 예전 차례로 이음, 세션 · 캔버스는 도우미 클래스가 좁은 host 타입을 받음(타입 import도 순환으로 세는 depcruise 때문) → [[2026-11-27-03-refactoring]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- 영어 `/about`: Quartz의 화면 글자(탐색기 · 툴바)는 한국어로 남음, 문서 페이지의 사이트 이름은 한국어 소개(`/about/ko`)로 감, 앱 정보 창의 "문서"는 화면 언어를 따름 → http://localhost:8080/about (push 뒤 https://ariadnensd.com/about)
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- 문서 현행화: README 로드맵의 "Claude 스킬 베타 (지금)" 줄과 웹 1.0 줄의 문구 → [README](https://github.com/reddiana/AriadneNSD#roadmap)
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용

### 2026-11-27 세션 04에 Claude가 정한 것

- 플러그인 README(영어)의 내용: 들어 있는 것 · 실행하는 것, 네트워크 · 데이터 수집 없음, 1MB 스크립트의 까닭(base64 글꼴 · wasm, 소스 위치), 베타 안내 → `src/skills/ariadne-nsd/plugin/README.md`
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- claude.ai 설치 안내의 영어 메뉴 이름(Plugins › Add › Add marketplace › Add from repository)은 한국어 화면에서 옮긴 것이라 실제 영어 화면과 다를 수 있음 → README, 사용법 `#claude-skill`
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용

## 알아만 두세요

지금은 없습니다.
