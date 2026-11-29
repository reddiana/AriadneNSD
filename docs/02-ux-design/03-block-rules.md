---
title: 블록 규칙
aliases:
  - 블록 규칙
tags:
  - design
  - ux
status: 초안
updated: 2026-11-29
---

# 블록 규칙

> [!abstract] 이 문서는
> 블록 종류마다의 모양과 조작 규칙(Event · Method 헤더, If · Case · For, 호출 블록 등)을 적은 설계 문서입니다. 원칙과 공통 규칙은 [[02-interaction-rules]]에 있습니다.

따르는 원칙([[02-interaction-rules#디자인 원칙|디자인 원칙]]): ① 구조 편집 · ③ 선택 후 명령

## 블록의 모양

요구사항: [[01-requirements#3.1 블록 종류]]. 표준의 블록은 DIN 66261 / 원 논문의 모양을 따른다. 기본 스타일의 색과 선은 [[dr-0003-default-visual-style|DR-0003]]에서 정했고, 값과 원칙은 [[09-visual-design]]에 있다.

블록마다의 모양(If 조건 칸의 V자 빗금, While의 왼쪽 띠, 호출 블록의 세로 이중선, Event의 모자, Method의 낮은 아치 등)과 치수는 [[09-visual-design#원칙 2. 뜻은 모양이 나르고, 색은 거들기만 한다|시각 디자인의 원칙 2]]와 [[09-visual-design#5. 기하와 해부도|해부도]]에 있다. Event 헤더의 모자는 [Scratch](https://scratch.mit.edu/)에서 가져온 표기이고, Method의 낮은 아치는 Event와 구분하려는 것이다(→ [[0021-event-and-method|ADR-0021]]).

![[interaction-block-kinds.png|389]]

*블록 종류 열 가지를 한 다이어그램에 그린 모습. 주황 테두리 대신 번호 딱지가 각 블록을 가리킨다. 앱에서 찍었다(`src/apps/web/doc-shots/interaction-blocks.spec.ts`).*

범례: 1 처리 · 2 If · 3 Case · 4 While · 5 For · 6 Do-While · 7 무한 반복 · 8 탈출 · 9 병렬 처리 · 10 호출

무한 반복 · 탈출 · 병렬 처리는 DIN 66261의 블록이다. 모양은 [[09-visual-design#원칙 2. 뜻은 모양이 나르고, 색은 거들기만 한다|모양 표]], 키는 [[08-keymap]]에 있다. 접기 영역 · 복사 · 잘라내기 · 붙여넣기 · 이동 · 드래그 앤 드롭은 다른 블록과 같고, 종류마다 다른 것(텍스트, 분기, 감싸기, 새로 삽입한 직후)은 [[02-interaction-rules#블록 종류|블록 종류]]의 표에 있다.

- **무한 반복**([[01-requirements#^r-blk|R-BLK-15]]): 조건 없이 본문을 끝없이 반복한다. 텍스트가 없고 본문만 있다. 나가는 길은 탈출 블록뿐이다. 감싸기와 접기는 다른 반복 블록과 같다([[02-interaction-rules#블록 종류|블록 종류]]). 텍스트가 없어 새로 삽입하면 선택만 하고, 텍스트 편집 명령은 "무한 반복에는 텍스트가 없습니다."라고 알리고 거절한다([[02-interaction-rules#텍스트 필드|텍스트 필드]]). 마우스로는 위 · 왼쪽 · 아래의 띠를 클릭해 선택한다 → [[ux-decisions#EL1. 무한 반복 블록|EL1]]

	![[interaction-endless-loop.png|519]]

	*무한 반복의 띠를 클릭해 선택하고 텍스트 편집 키를 누른 모습. 텍스트가 없어 거절하고 알린다. 앱에서 찍었다(`src/apps/web/doc-shots/interaction-blocks.spec.ts`).*

- **탈출**([[01-requirements#^r-blk|R-BLK-12]]): 반복이나 Method를 중간에 끝낸다. 텍스트 하나를 자유롭게 입력한다(`break`, `return x`, `exit`, `continue` …). 위치를 검사하지 않는다: 반복 · Method 어디에나 넣을 수 있고, 탈출 아래의 블록도 유지한다. 처리 블록처럼 감쌀 수 없다(툴바 아이콘의 `Ctrl`+클릭은 삽입, 블록 위에 드롭하면 그 아래에 삽입). 새로 삽입하면 빈 텍스트로 바로 인라인 에디터를 연다 → [[ux-decisions#XB1. 탈출 블록|XB1]]

	![[interaction-exit-insert.png|760]]

	*처리 블록 아래에 탈출 블록을 삽입하면 빈 인라인 에디터가 열린다. `break`를 입력해 마친다. 앱에서 찍었다(`src/apps/web/doc-shots/interaction-blocks.spec.ts`).*

- **병렬 처리**([[01-requirements#^r-blk|R-BLK-13]]): 분기 여럿을 동시에(또는 순서 없이) 실행하고, 모두 끝나면 아래 블록으로 간다. 위 띠에 텍스트를 입력할 수 있고 비워 둘 수도 있다. 새로 삽입하면 빈 분기 둘로 열고 위 띠 텍스트의 인라인 에디터를 바로 연다. 감싸면 선택한 블록이 첫 분기에, 빈 블록이 둘째 분기에 들어간다 → [[ux-decisions#PB1. 병렬 처리 블록|PB1]]
	- 분기에는 분기 라벨이 없고, **분기 선택**은 분기 칸 전체를 선택한다: 키보드로는 분기의 첫 블록에서 `↑`(한 번 더 누르면 병렬 처리 블록), 마우스로는 위 띠 가운데 그 분기 바로 위 구간을 클릭한다. 병렬 처리 블록 자체는 아래 띠나 띠 양 끝의 빗금을 클릭해 선택한다 → [[ux-decisions#BI1. 블록 셋 구현의 세부|BI1]]. 위 띠의 그 구간에 호버하면 그 구간과 분기 칸에 호버 표시를 한다(편집 표시라 저장되는 그림에는 넣지 않는다. T-1655) → [[ux-decisions#PH1. 병렬 처리의 분기 선택 구간에 호버 표시|PH1]]

		![[interaction-parallel-select.png|578]]

		*위 띠의 분기 위 구간을 클릭하면 그 분기가, 아래 띠를 클릭하면 블록 전체가 선택된다. 주황 테두리가 선택이고 포인터는 클릭하는 위치다. 앱에서 찍었다(`src/apps/web/doc-shots/interaction-blocks.spec.ts`).*

	- 분기를 선택했을 때의 분기 삽입 · 삭제 · 이동, `←` `→`와 접기는 [[04-navigation-and-selection#분기 라벨 선택|분기 라벨 선택]]과 같다. 새 분기는 빈 블록 하나를 담고 선택된 채로 들어온다(입력할 라벨이 없음). 분기는 **둘 이상** 남는다: 둘뿐일 때 분기를 삭제하면 "분기가 둘뿐이라 삭제할 수 없습니다. 병렬 처리를 없애려면 삭제하거나 푸세요."라고 알린다.

		![[interaction-parallel-branch.png|547]]

		*분기를 선택하고 삽입하면 새 분기가 선택된 채로 들어온다(입력할 라벨이 없다). 앱에서 찍었다(`src/apps/web/doc-shots/interaction-blocks.spec.ts`).*

		![[interaction-parallel-min.png|477]]

		*분기가 둘뿐일 때의 삭제는 거절하고 알린다. 앱에서 찍었다(`src/apps/web/doc-shots/interaction-blocks.spec.ts`).*

	- 분기를 선택하고 텍스트 편집 명령을 쓰면 "병렬 처리의 분기에는 라벨이 없습니다. 텍스트는 병렬 처리 블록을 골라 고칩니다."라고 알리고 거절한다. 분기 위의 위 띠 구간을 더블클릭하면 병렬 처리 블록의 텍스트를 편집한다.
	- 다른 도구로 만든 파일의 분기가 하나인 병렬 처리도 그대로 그리고 편집할 수 있다. 편집 명령이 그런 모양을 새로 만들지는 않는다 → [[0052-endless-exit-parallel-blocks|ADR-0052]]

## Event 헤더

요구사항: [[01-requirements#^r-blk|R-BLK-10]]

- Event는 문서 밖에서 시작된다(인터럽트, 타이머, 받은 메시지). 호출 블록으로 호출할 수 없다 (→ [[0021-event-and-method|ADR-0021]]).
- 임베디드 개발에서 이벤트는 곧 인터럽트 처리기다. 다이어그램 하나가 처리기 하나를 나타낸다.
- 한 문서 안에서 헤더의 이름은 Event와 Method를 통틀어 중복될 수 없고 비울 수도 없다. Method는 괄호 앞의 이름만으로 비교한다([[01-requirements#^r-blk|R-BLK-11]]). 앞뒤 빈칸은 무시하고 비교하며, 대문자와 소문자는 구분한다. 중복되는 이름을 입력하면 받아들이지 않고 인라인 에디터를 다시 연다. 이름을 비우면 편집 전의 이름으로 복원되고 인라인 에디터가 닫히며, 비울 수 없다고 알린다(필수 필드는 어디서나 기본값으로 복원된다 → [[ux-decisions#Q4. 비울 수 없는 칸 (R2)|Q4]]). 다시 열린 인라인 에디터에서만 `Esc`는 편집 전의 텍스트로 복원한다(다른 곳의 `Esc`는 입력한 대로 편집 완료다 → [[ux-decisions#Q3. `Esc`의 뜻 (R1)|Q3]]).

	![[interaction-head-duplicate.png|473]]

	*중복되는 이름을 입력하고 완료하면 받아들이지 않고 인라인 에디터를 다시 연다. 앱에서 찍었다(`src/apps/web/doc-shots/interaction-blocks.spec.ts`).*

- 이름이 중복된 헤더가 든 파일(다른 도구나 손으로 수정한 파일)은 그대로 연다. 파일을 수정하지 않고, 중복된 헤더에 표시를 붙여 이름이 중복된다고 알린다. 사용자가 직접 수정한다.
- 새 헤더에는 중복되지 않는 기본 이름(Event는 "Event 1", "Event 2" …, Method는 "Method 1", "Method 2" …)이 미리 들어가고, 바로 이름을 편집할 수 있게 선택된 채로 열린다. 아무것도 입력하지 않고 편집을 완료하면 기본 이름을 유지한다.

	![[interaction-head-new.png|760]]

	*헤더 없는 다이어그램에 Event 헤더를 달면 기본 이름이 선택된 채 인라인 에디터가 열린다. 앱에서 찍었다(`src/apps/web/doc-shots/interaction-blocks.spec.ts`).*


## Method 헤더

요구사항: [[01-requirements#^r-blk|R-BLK-11]]

- 헤더가 있는 다이어그램은 Event이거나 Method다. 헤더가 없는 다이어그램은 종류가 없고 호출할 수 없다.

	![[interaction-head-kinds.png|632]]

	*헤더의 종류: Event, Method, 헤더 없음. 앱에서 찍었다(`src/apps/web/doc-shots/interaction-blocks.spec.ts`).*

- Method의 헤더에는 이름을 입력한다. 받는 것(인자)이 있으면 이름 뒤 괄호 안에 입력한다(예: `partition(a, lo, hi)`). 첫 여는 괄호 `(` 앞까지가 이름이고, 괄호가 없으면 텍스트 전체가 이름이다. 괄호가 없거나 괄호 안이 비면(`reset()`) 받는 것이 없다 → [[ux-decisions#CB18. 빈 괄호의 Method는 받는 것이 없다|CB18]] (→ [[0022-call-name-follows-head|ADR-0022]]). 편집기가 텍스트를 파싱하는 곳은 이 괄호 하나다(원칙 ① 구조 편집의 "텍스트는 자유 입력이다"의 예외).

	![[interaction-method-params.png|495]]

	*Method 헤더의 괄호와 그것을 호출하는 호출 블록. 다이어그램 둘은 Event(헤더 없는 것 포함)가 왼쪽, Method가 오른쪽에 자동으로 놓인다. 앱에서 찍었다(`src/apps/web/doc-shots/interaction-blocks.spec.ts`).*

- 이름이 중복되는지는 이름만으로 비교한다. `sort(a)`와 `sort(a, lo, hi)`는 중복된다.
- 헤더의 종류는 바꿀 수 있다. 다만 호출하는 호출 블록이 있는 Method는 Event로 바꿀 수 없다.
- 헤더를 제거하거나 다이어그램을 삭제하면, 그것을 호출하던 호출 블록은 텍스트만 남는다([[01-requirements#^r-blk|R-BLK-07]]).

## 헤더 모양

요구사항: [[01-requirements#^r-lay|R-LAY-10]]

- 헤더 모양("모자 · 아치" 또는 "제목처럼")은 문서마다 선택하고 파일에 저장한다. 바꾸면 실행 취소의 대상이다. 모습은 [[09-visual-design#원칙 2. 뜻은 모양이 나르고, 색은 거들기만 한다|모양 표]]에 있다.

	![[interaction-head-shapes.png|760]]

	*같은 문서를 두 헤더 모양으로 그린 모습. 앱에서 찍었다(`src/apps/web/doc-shots/interaction-blocks.spec.ts`).*

- 사용자가 마지막으로 선택한 헤더 모양을 기억한다(사용자 설정. 웹은 그 브라우저에). 새 문서는 그 모양으로 시작한다. 선택한 적이 없으면 "제목처럼"이다 → [[ux-decisions#HS1. 머리 모양을 기억하고 기본은 제목처럼|HS1]]
- 파일을 열면 그 파일에 저장된 헤더 모양으로 보인다. 파일을 연다고 기억한 모양이 바뀌지는 않는다.

## If 블록

요구사항: [[01-requirements#^r-edit|R-EDIT-12]]

- 분기 라벨은 처음에 "참" · "거짓"(문서 설정의 "그림 문구의 언어")이다. 편집할 수 있다(예: "있음" · "없음", "yes" · "no"). Case 분기 라벨처럼 선택할 수 있고, 선택하고 텍스트 편집 명령으로 편집한다 → [[04-navigation-and-selection#분기 라벨 선택|분기 라벨 선택]]

	![[interaction-if-label-edit.png|760]]

	*If의 분기 라벨 「참」을 선택하고 텍스트 편집 키로 「있음」으로 고친다. 앱에서 찍었다(`src/apps/web/doc-shots/interaction-blocks.spec.ts`).*

- 이름을 비우면 기본값("참" · "거짓")으로 복원된다. 편집하지 않은 이름은 문서 설정의 "그림 문구의 언어"를 따르고(화면에서도, 저장 파일 · PNG에서도), 편집한 이름은 입력한 그대로다 → [[ux-decisions#Q24. If 갈래의 이름|Q24]], [[0041-drawing-locale-in-document|ADR-0041]]

	![[interaction-if-label-restore.png|557]]

	*고친 라벨을 모두 지우고 완료하면 기본값 「참」으로 복원된다. 앱에서 찍었다(`src/apps/web/doc-shots/interaction-blocks.spec.ts`).*


## Case 블록

요구사항: [[01-requirements#^r-blk|R-BLK-05]], [[01-requirements#^r-edit|R-EDIT-11]]

- 조건 칸은 NS 차트 표준 모양으로 그린다: 왼쪽 위에서 default 분기의 왼쪽 아래로 가는 긴 빗금과, 오른쪽 위에서 같은 점으로 가는 짧은 빗금. 분기 라벨은 빗금 아래에 적는다.
- 새 Case는 분기 둘과 default로 시작한다. default 분기는 항상 맨 오른쪽에 있고 삭제할 수 없다.
- 분기 삽입 · 삭제는 **분기 라벨을 선택하고** 블록과 같은 명령으로 한다: 아래에 처리 삽입은 선택한 분기 **오른쪽에**, 위에 처리 삽입은 **왼쪽에** 새 분기를 삽입하고 바로 분기 라벨의 인라인 에디터를 연다. default 분기의 오른쪽에 삽입하면 그 왼쪽에 삽입하고 "default 분기는 늘 맨 오른쪽이라 그 왼쪽에 삽입했습니다."라고 알린다. 삭제는 그 분기를 안의 블록과 함께 삭제한다. 선택한 요소가 분기 안의 블록이면 같은 명령이 블록에 적용된다 → [[ux-decisions#Q10의 세부와 Q5. 갈래 이름 고르기, 갈래 넣기와 지우기|Q10 · Q5]]

	![[interaction-case-insert-branch.png|760]]

	*분기 라벨을 선택하고 아래에 삽입하면 오른쪽에 새 분기가 생기고 라벨 인라인 에디터가 열린다. 앱에서 찍었다(`src/apps/web/doc-shots/interaction-blocks.spec.ts`).*

	![[interaction-case-default-insert.png|691]]

	*default 라벨에서 삽입하면 그 왼쪽에 넣고 알린다. 앱에서 찍었다(`src/apps/web/doc-shots/interaction-blocks.spec.ts`).*

- default가 아닌 분기는 **하나까지** 줄일 수 있다. 마지막 하나를 삭제하려 하면 아무 일도 하지 않고 알린다. 분기가 하나만 남아도 확인 없이 Case를 유지한다. If로 바꾸려면 **Case를 If로 바꾸기** 명령(키 없음, 다이어그램 메뉴 · 컨텍스트 메뉴 · 커맨드 팔레트, 그럴 수 있을 때만 메뉴에 보임)을 쓴다 → [[ux-decisions#MD3. Case 갈래의 최소 수|MD3]], [[ux-decisions#MD4. If ↔ Case는 묻지 않는다|MD4]]

	![[interaction-case-min.png|477]]

	*분기가 하나뿐일 때 라벨을 삭제하면 거절하고 알린다. 앱에서 찍었다(`src/apps/web/doc-shots/interaction-blocks.spec.ts`).*

	![[interaction-case-to-if.png|532]]

	***Case를 If로 바꾸기** 명령(메뉴 · 커맨드 팔레트)은 키가 없다. 분기 라벨이 참 분기로 따라오고 default가 거짓 분기가 된다. 앱에서 찍었다(`src/apps/web/doc-shots/interaction-blocks.spec.ts`).*

- If의 분기 라벨을 선택하고 분기를 삽입하면 확인 없이 **Case로 바꾼 뒤** 분기를 삽입하고, "If를 Case로 바꾸고 분기를 삽입했습니다. 실행 취소로 되돌릴 수 있습니다."라고 알린다. 실행 취소 한 번으로 If로 복원된다 → [[ux-decisions#MD4. If ↔ Case는 묻지 않는다|MD4]]
	- If → Case: 참 분기가 첫 분기(라벨이 없으면 `1`), 새 빈 분기가 둘째 분기, 거짓 분기가 default가 된다(거짓 분기의 라벨은 버린다). 조건 텍스트는 그대로다.
	- Case → If(default가 아닌 분기 하나와 default가 있을 때 Case를 If로 바꾸기 명령): 그 분기가 참 분기(라벨도 따라감), default가 거짓 분기가 된다. 조건 텍스트는 그대로다. 조건 텍스트를 다시 쓸지는 [[02-interaction-rules#미결정 사항|미결정 사항]]

	![[interaction-if-to-case.png|760]]

	*If의 분기 라벨에서 삽입하면 Case로 바뀌고, 실행 취소 한 번으로 If로 돌아간다. 앱에서 찍었다(`src/apps/web/doc-shots/interaction-blocks.spec.ts`).*

- 코드에서 가져온 Case는 default가 없거나 default만 있을 수 있다. 그대로 그리고 편집할 수 있다. 편집 명령이 그런 모양을 새로 만들지는 않는다 → [[01-model#1.4 블록]]
	- default가 없으면 **빈 default 칸**(`∅`)이 보인다(→ [[ux-decisions#CD1. default가 없는 Case|CD1]]). 이 칸은 빈 블록처럼 선택할 수 있다. 선택하고 텍스트를 입력하거나 블록을 삽입하면 그때 default 분기가 생긴다(실행 취소 한 번으로 복원됨). 선택만 하고 나오면 모델은 그대로다.

		![[interaction-case-empty-default.png|760]]

		*빈 default 칸을 선택하고 텍스트를 입력하면 default 분기가 생긴다. 앱에서 찍었다(`src/apps/web/doc-shots/interaction-blocks.spec.ts`).*

	- 빈 default 칸에서 복사 · 잘라내기 · 삭제는 아무 일도 하지 않고 그 이유를 알린다. 복사 · 잘라내기는 칸에 블록이 없다고, 삭제는 삭제할 default 분기가 없다고 알린다.
	- default만 있으면 짧은 빗금 하나로 그린다(→ [[ux-decisions#CD2. default만 있는 Case|CD2]]).

		![[interaction-case-default-only.png|184]]

		*default만 있는 Case. 앱에서 찍었다(`src/apps/web/doc-shots/interaction-blocks.spec.ts`).*

- 분기 라벨은 선택할 수 있는 요소다([[ux-decisions#Q10. 고를 수 있는 것의 목록|Q10]]) → [[04-navigation-and-selection#분기 라벨 선택|분기 라벨 선택]]
- 이동, 접기, 풀기는 다른 분기 블록과 같다([[02-interaction-rules#블록 종류|블록 종류]]).

## For 블록

요구사항: [[01-requirements#^r-blk|R-BLK-06]]

- For는 정해진 횟수만큼 실행하는 반복이다. 모양은 While과 같고, 조건 칸의 텍스트로 구분한다(예: `for i ← 0 to n − 1`) → [[09-visual-design#원칙 2. 뜻은 모양이 나르고, 색은 거들기만 한다|모양 표]], [[ux-decisions#FB1. For 블록의 모양|FB1]]

	![[interaction-for-while.png|687]]

	*While과 For는 모양이 같고 조건 칸의 글만 다르다. 앱에서 찍었다(`src/apps/web/doc-shots/interaction-blocks.spec.ts`).*

- 조건 칸의 텍스트는 While처럼 한 칸에 자유롭게 입력한다. 변수 · 시작 · 끝 · 간격을 칸으로 나누지 않는다. `for (p = head; p; p = p->next)`처럼 횟수로 적기 어려운 반복도 그대로 입력할 수 있다.
- 조작(선택, 이동, 접기, 감싸기, 풀기)은 다른 반복 블록과 같다([[02-interaction-rules#블록 종류|블록 종류]]). 키는 [[08-keymap]]에 있다.

## 호출 블록

요구사항: [[01-requirements#^r-blk|R-BLK-07]], [[01-requirements#^r-blk|R-BLK-08]], [[01-requirements#^r-edit|R-EDIT-26]]

- 호출 블록은 둘 가운데 하나를 호출한다: **같은 문서의 Method**, **이름만 적은 것**(문서에 없는 라이브러리 함수, 아직 그리지 않은 서브루틴, 지워진 Method). 다른 문서의 Method는 호출하지 않는다([[requirement-changes#^r-withdrawn|R-BLK-09]] 철회). → 선택한 과정: M18 호출 대상 시안(CB1 · CB2) https://claude.ai/artifact/RXopHw9gKu4hmz5GvFo6Vx, 사본 `journal/assets/2026-10-17-call-target-study.html`
- 호출 블록은 Method만 호출한다. Event는 호출할 수 없다. 두 Event가 같은 일을 하면 그 일을 Method로 빼서 둘 다 호출한다.
- 호출 블록은 `결과 ← 이름(인자)` 형태로 보인다(예: `p ← partition(a, lo, hi)`, `p = partition(a, lo, hi)`). 이름은 호출하는 Method의 헤더를 따르고, 호출 블록에서는 편집할 수 없다. 인자와 결과만 호출 블록마다 입력한다 (→ [[0022-call-name-follows-head|ADR-0022]]).
- 어느 Method를 호출하는지는 목록에서 선택한다(목록 안에서 이동하는 키 → [[08-keymap]]). 호출 블록을 삽입할 때 선택하고, 나중에 바꿀 수 있다. 목록에는 Method가 모두 나오고(자기 자신 포함), 그 뒤에 "새 Method를 만들고 호출"과 "이름을 입력해 호출하기"가 있다. "새 Method를 만들고 호출"에서 적은 이름은 새 Method의 헤더 이름이 된다.

	![[interaction-call-insert.png|760]]

	*호출 블록을 삽입하면 목록에서 Method를 고르고, 인자 칸에는 그 헤더의 괄호 안 텍스트가 미리 들어 있다. 목록은 Method, 새 Method를 만들고 호출, 이름을 입력해 호출하기 순이다. 앱에서 찍었다(`src/apps/web/doc-shots/interaction-call.spec.ts`).*

- **이름을 입력하는 호출 블록:** 이름 · 인자 · 결과를 모두 직접 입력한다. 모양은 같은 문서의 Method를 호출하는 호출 블록과 같다(실선 이중선). 남의 함수를 호출하는 것은 잘못이 아니기 때문이다. 같은 문서의 Method를 호출하지 않으므로 펴 보기와 풀기는 없다. 나중에 같은 문서에 Method를 그리면 호출할 Method 바꾸기로 잇고, 이으면 그때부터 이름이 헤더를 따른다.
	- 목록에서 "이름을 입력해 호출하기"를 고르면 이름을 입력하는 호출 블록을 삽입하고 바로 이름의 인라인 에디터를 연다. 호출할 Method 바꾸기에서 고르면 지금 보이는 이름이 인라인 에디터에 든 채로 열린다 → [[ux-decisions#CB6. 이름을 적어 호출하기|CB6]]

		![[interaction-call-named.png|760]]

		*"이름을 입력해 호출하기"를 고르면 이름의 인라인 에디터가 바로 열린다. 인자와 결과는 텍스트 편집으로 입력한다. 앱에서 찍었다(`src/apps/web/doc-shots/interaction-call.spec.ts`).*

	- 편집하는 칸은 셋이다: 인자 · 결과 · 이름. 편집을 시작하면 인자 칸에서 시작하고, 칸 이동 명령은 인자 → 결과 → 이름 → 인자로 순환한다. 이름도 한 줄이다.
	- **Method 만들기:** 이름을 입력하는 호출 블록 하나를 선택하고 "Method 만들기"를 하면 그 이름의 Method 다이어그램을 만들어 잇는다. 헤더는 `이름(호출 블록의 인자)`이고(인자가 비었으면 `이름`), 본문은 빈 블록 하나이며, 다른 새 다이어그램처럼 놓인다(→ [[05-editing-commands#여러 다이어그램의 배치|여러 다이어그램의 배치]]: 호출 블록이 Method에 있으면 그 바로 뒤, 아니면 Method의 맨 뒤). 문서 안에서 같은 이름을 입력한 호출 블록도 모두 새 Method를 호출하게 되고(빈 인자에는 헤더의 괄호 안 텍스트가 들어간다), 선택은 새 Method의 헤더로 간다. 실행 취소 한 번으로 모두 복원한다. "호출하는 Method로 가기"(키는 [[08-keymap]])도 이름을 입력하는 호출 블록에서는 Method 만들기를 한다. 컨텍스트 메뉴에는 이름을 입력하는 호출 블록에서만 "호출하는 Method로 가기" 대신 "Method 만들기"가 나온다. 같은 이름의 Method가 이미 있으면(손으로 쓴 파일) 만들지 않고 그 Method에 잇고, 같은 이름의 Event가 있거나 이름이 비었으면 거절하고 알린다 → [[ux-decisions#CB15. Method 만들기|CB15]]

		![[interaction-call-make-method.png|752]]

		*이름을 입력하는 호출 블록에서 호출하는 Method로 가기 키를 누르면 그 이름의 Method가 생기고 선택은 새 헤더로 간다. 앱에서 찍었다(`src/apps/web/doc-shots/interaction-call.spec.ts`).*

	- 한 번 입력한 이름은 필수 필드라 비울 수 없다. 비우면 편집 전의 이름으로 복원되고 알린다([[ux-decisions#Q4. 비울 수 없는 칸 (R2)|Q4]]). 새로 삽입하고 아무것도 입력하지 않았으면 이름 없이 남고 "(이름 없음)"이 보인다 → [[ux-decisions#CB7. 이름을 적는 호출 블록의 빈 이름|CB7]]

		![[interaction-call-unnamed.png|532]]

		*새로 삽입하고 아무것도 입력하지 않으면 이름 없이 남고 "(이름 없음)"이 보인다. 앱에서 찍었다(`src/apps/web/doc-shots/interaction-call.spec.ts`).*

- 결과를 받는 기호는 문서마다 하나로 정한다: `←` 또는 `=`. 문서 설정의 "결과 기호"에서 선택하고 파일에 저장한다. 바꾸면 실행 취소의 대상이다([[05-editing-commands#실행 취소|실행 취소]] → [[ux-decisions#AR2. 결과 기호도 실행 취소의 대상|AR2]]). 새 문서는 `←`로 시작한다. 한 문서 안의 호출 블록은 모두 같은 기호로 보인다. 결과 칸에는 결과만 입력한다.

	![[interaction-call-result-symbol.png|543]]

	*결과 기호 `←`와 `=`로 본 같은 호출 블록. 앱에서 찍었다(`src/apps/web/doc-shots/interaction-call.spec.ts`).*

- Method의 헤더 이름을 편집하면 그 Method를 호출하는 호출 블록의 이름이 모두 따라 바뀐다. 입력해 둔 인자와 결과는 남는다.

	![[interaction-call-rename.png|644]]

	*헤더의 이름을 고치면 호출 블록의 이름이 따라 바뀐다. 인자와 결과는 그대로다. 앱에서 찍었다(`src/apps/web/doc-shots/interaction-call.spec.ts`).*

- 호출할 Method를 바꾸면 이름이 바뀌고, 입력해 둔 인자와 결과는 남는다.
- 인자와 결과는 텍스트 편집 명령으로 편집한다. 호출 블록을 삽입하면 바로 인자의 인라인 에디터를 열고, 인자 칸에는 헤더의 괄호 안 텍스트가 미리 들어 있다.
- 편집하는 칸은 둘이다: 이름 앞의 결과 칸과 이름 뒤의 인자 칸. 이름은 칸이 아니고 건드릴 수 없다. 편집을 시작하면 인자 칸에서 시작하고, 칸 이동 명령으로 두 칸을 오간다. 받는 것이 없는 Method(괄호가 없거나 괄호 안이 빈 헤더)를 호출하는 호출 블록은 결과 칸 하나만 열린다(T-1801). 인자와 결과는 한 줄로 입력한다.

	![[interaction-call-fields.png|760]]

	*편집은 인자 칸에서 시작하고 `Tab`으로 결과 칸에 간다. 이름은 칸이 아니다. 앱에서 찍었다(`src/apps/web/doc-shots/interaction-call.spec.ts`).*

- 받는 것이 없는 Method를 호출하는 호출 블록에는 이름만 보인다(빈 괄호를 붙이지 않는다). 삽입할 때 인자를 입력받지 않고, 편집할 때는 결과만 입력한다. 헤더에 빈 괄호를 적었으면(예: `reset()`) 호출 블록에도 빈 괄호가 보인다.
- Method의 헤더에서 괄호를 삭제하거나 괄호 안을 비우면(받는 것이 없어지면), 그 Method를 호출하는 호출 블록에는 이름과 결과만 보인다. 입력해 두었던 인자는 사라지고, 편집기는 그것을 기억해 두지 않는다. 잘못 삭제했으면 실행 취소로 복원한다. 헤더에 괄호를 다시 붙이면 호출 블록에는 헤더의 괄호 안 텍스트가 채워진다.

	![[interaction-call-no-params.png|760]]

	*헤더의 괄호를 지우면 호출 블록에 이름과 결과만 남고, 실행 취소로 복원한다. 앱에서 찍었다(`src/apps/web/doc-shots/interaction-call.spec.ts`).*

- 헤더가 받는 것의 개수와 호출 블록이 전달하는 것의 개수가 달라도 알리지 않는다. 인자는 자유롭게 입력하는 텍스트이고, 편집기는 그 안을 검사하지 않는다.
- 받는 것이 있는 Method를 호출하는 호출 블록의 인자는 필수 필드라 비워 둘 수 없다. 인자 칸을 비우면 헤더의 괄호 안 텍스트가 다시 들어간다.

	![[interaction-call-arg-required.png|760]]

	*인자 칸을 비우고 확정하면 헤더의 괄호 안 텍스트가 다시 들어간다. 앱에서 찍었다(`src/apps/web/doc-shots/interaction-call.spec.ts`).*

- 이미 호출하고 있는 Method의 헤더에 나중에 괄호를 붙이면, 전달하는 것이 비어 있던 호출 블록에는 헤더의 괄호 안 텍스트가 채워져 보인다.
- 호출하던 Method가 없어지면(다이어그램을 삭제함, 헤더를 제거함) 호출 블록은 보이던 이름을 입력한 호출 블록이 된다. 보이던 텍스트 그대로이고 모양도 같으며(실선 이중선), 이름 · 인자 · 결과를 편집할 수 있다. Method 만들기로 다시 Method를 만들거나, 호출할 Method를 다시 선택하면 입력해 둔 인자와 결과가 그대로 이어진다 → [[0049-call-without-method-is-named|ADR-0049]]

	![[interaction-call-method-removed.png|522]]

	*헤더를 제거해도 호출 블록은 보이던 텍스트 그대로 남는다. 앱에서 찍었다(`src/apps/web/doc-shots/interaction-call.spec.ts`).*
