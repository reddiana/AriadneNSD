---
title: 용어집
tags:
  - glossary
updated: 2026-12-10
---

# 용어집

문서와 코드에서 같은 개념을 같은 이름으로 부르기 위한 목록입니다. 코드 이름은 [[01-model]]의 타입과 필드 이름을 따릅니다. 화면의 텍스트는 영어가 기본이므로([[01-requirements#^r-nfr|R-NFR-04]]), "영어" 칸이 화면에 쓸 단어의 후보입니다.

> [!note] 단어를 고를 때
> - **선택**: 사용자가 블록을 집는 일은 "선택"이라고 씁니다(2026-11-01부터. 그 전의 문서는 "고르기"라고 적었습니다). If 블록의 옛 이름 "선택 블록"은 쓰지 않습니다.
> - **헤더 · 조건 칸**: 다이어그램 맨 위의 칸(Event 헤더 · Method 헤더)만 "헤더"라고 씁니다(2026-11-01부터. 그 전의 문서는 "머리"라고 적었습니다). If · Case · While의 윗부분과 Do-While의 아랫부분, 조건을 적는 곳은 "조건 칸"이라고 씁니다(2026-11-03부터. 2026-11-01부터 이날까지는 이것도 "헤더", 그 전에는 "머리"라고 적었습니다).
> - **붙여넣기**: 복사한 것을 넣는 일은 "붙여넣기"라고 씁니다. "붙이기"는 쓰지 않습니다.
> - **SW 용어**: 순한국어로 지어낸 말이나 영어를 직역한 말 대신 한국의 SW 엔지니어가 쓰는 말을 씁니다(2026-11-01부터: 시험 → 테스트, 판 → 버전, 갈래 → 분기, 고치기 → 편집, 넣기 → 삽입, 지우기 → 삭제, 옮기기 → 이동, 글자 → 텍스트, 임시 보관 → 로컬 백업 …). 그 전의 기록(`atelier/`)은 그때의 말 그대로입니다.

## 문서와 다이어그램

| 용어 | 영어 | 코드 이름 | 뜻 |
| --- | --- | --- | --- |
| 문서 | document | `Doc` | 파일 하나. 다이어그램 여러 개와 문서 설정을 담는다 → [[01-requirements#^r-edit\|R-EDIT-18]] |
| 다이어그램 | diagram | `Diagram` | NS 차트 하나. 헤더(없을 수도 있음)와 본문으로 이루어진다 |
| NS 차트 | Nassi-Shneiderman diagram (NS diagram) | — | 구조적 프로그래밍을 상자 안의 상자로 나타낸 도표. 이 제품이 그리는 것. 영어로는 NS diagram이라 쓰고 NS chart라 쓰지 않는다. 한국어에서 "NS" 없이 "차트"라고만 쓰지 않고 한 장은 "다이어그램"이라 쓴다 |
| 헤더 | head | `Head` | 다이어그램 맨 위의 칸. 없거나, Event 헤더이거나, Method 헤더다. 예전에는 "머리"라고 적었다 |
| 정한 폭 | set width | `Diagram.width` | 다이어그램의 오른쪽 가장자리를 끌어 정한 폭. 없으면 자동 폭이다 → [[05-editing-commands#여러 다이어그램의 배치]] |
| 수동 배치 | manual layout | `Diagram.position` | 다이어그램을 사용자가 끌어 놓은 자리에 두는 배치. `position`이 하나라도 있으면 수동 배치이고, 없으면 자동 배치다 → [[05-editing-commands#여러 다이어그램의 배치]] |
| Event | event | `kind: 'event'` | 문서 밖에서 시작되는 다이어그램(인터럽트, 타이머, 받은 메시지). 모자 모양 헤더를 단다. 호출 블록으로 호출할 수 없다 → [[0021-event-and-method\|ADR-0021]] |
| Method | method | `kind: 'method'` | 호출 블록이 호출하는 다이어그램. 폭 전체에 걸친 낮은 아치 헤더를 단다. 헤더의 첫 여는 괄호 앞까지가 이름이고, 괄호 안이 받는 것이다 → [[0022-call-name-follows-head\|ADR-0022]] |
| 본문 | body | `body` | 다이어그램 헤더 아래의 블록 목록. 반복 블록 안에서 반복되는 블록 목록도 본문이라고 한다 |
| 문서 설정 | document settings | `settings` | 문서마다 정해 파일에 저장하고, 바꾸면 실행 취소의 대상인 것: 블록 텍스트의 언어, 그림 문구의 언어, 테마, 헤더 모양, 텍스트를 외곽선으로 저장. 결과 기호도 문서마다 하나이고 파일에 저장되지만 뷰 상태다 |
| 그림 문구의 언어 | language of drawn labels | `settings.locale` | 편집기가 그림에 적는 고정 문구(If의 "참" · "거짓", "⋯ 블록 n개", "(이름 없음)", 헤더의 종류 라벨. 새 헤더의 기본 이름도 이 언어)의 언어. 문서 설정이다. 영어 · 한국어 · 독일어("ja" · "nein", default는 "sonst", 헤더는 "Ereignis" · "Methode")가 있다. 새 문서는 만든 사람의 화면 언어로 시작한다. 메뉴 · 알림은 화면 언어를 따른다 → [[0041-drawing-locale-in-document\|ADR-0041]] |

## 블록

| 용어 | 영어 | 코드 이름 | 뜻 |
| --- | --- | --- | --- |
| 블록 | block | `Block` | 다이어그램을 이루는 사각형 하나. 트리의 노드 |
| 시퀀스 | sequence | `Seq` | 위에서 아래로 차례로 실행되는 블록 목록. 다이어그램 · 분기 · 반복 블록 · 무한 반복의 본문, Try 본문과 catch의 본문이 모두 시퀀스다. 예전에는 "줄"이라고 적었다 |
| 처리 블록 | process | `Process` | 한 단계의 명령 |
| 제어 블록 | control block | — | 다른 블록을 안에 품는 블록 (If, Case, 반복, 무한 반복, 병렬 처리, Try) |
| 분기 블록 | branching block | — | 분기를 가진 제어 블록 (If, Case, 병렬 처리, Try). 본문이 하나인 반복 블록(While, Do-While, 무한 반복)과 함께 제어 블록을 이룬다 → [[02-interaction-rules#블록 종류]] |
| If 블록 | if-then-else | `If` | 조건에 따라 참 · 거짓 분기 가운데 하나를 실행 |
| Case 블록 (다중 선택 블록) | switch/case | `Case` | 값에 따라 여러 분기 가운데 하나를 실행. 편집기로 만든 Case는 맨 끝에 default 분기가 있다. 코드에서 가져온 것은 없을 수도 있다 |
| 전위 판정 반복 | while (pre-test loop) | `While` | 조건을 먼저 검사하는 반복 |
| 후위 판정 반복 | do-while / repeat-until (post-test loop) | `DoWhile` | 본문을 먼저 실행하고 조건을 검사하는 반복 |
| 횟수 반복 | for | `While` | 정해진 횟수만큼 하는 반복. 별도의 블록 종류가 아니라 While 블록의 텍스트가 `for i ← 0 to n − 1`처럼 `for`로 시작하는 것이다 → [[0057-merge-for-into-while\|ADR-0057]] |
| 무한 반복 | endless loop | `Endless` | 조건 없이 본문을 끝없이 반복. 나가는 길은 탈출 블록뿐이다 → [[ux-decisions#EL1. 무한 반복 블록\|EL1]] |
| 탈출 블록 | exit / break / return | `Exit` | 반복이나 Method를 중간에 끝내는 블록. 텍스트 하나(`break`, `return x` …) → [[ux-decisions#XB1. 탈출 블록\|XB1]] |
| 병렬 처리 블록 | parallel | `Parallel` | 분기 여럿을 동시에(또는 순서 없이) 실행하고, 모두 끝나면 다음으로 가는 블록. 분기 라벨이 없다 → [[ux-decisions#PB1. 병렬 처리 블록\|PB1]] |
| Try 블록 (예외 처리 블록) | try / catch / finally | `Try` | try 본문을 실행하고, 예외가 나면 그것을 받는 catch를, 끝에 finally를 실행하는 블록. NS 차트 표준에는 없고 Structorizer의 Try와 오간다. 블록에 텍스트가 없다. 던지기는 탈출 블록에 `throw x`로 적는다 → [[03-block-rules#Try 블록]], [[0058-try-block\|ADR-0058]] |
| catch | catch | `Catch` | Try의 분기. 예외 하나를 받는 본문과 라벨(예외 변수나 선언 `e`, `IOException e`, 비어도 됨). 하나 이상이고 위아래로 쌓인다. Case의 분기처럼 더하고 지우고 옮긴다 |
| finally | finally | `Try.finally` (`Branch`) | Try의 끝에 늘 실행하는 분기. 없거나 맨 아래에 하나이고 라벨이 없다. "finally 더하기"로 달고 분기 삭제로 지운다 |
| 호출 블록 | call | `Call` | Method를 호출하는 블록. 같은 문서의 Method나 이름만 적은 함수(Method가 없는 것)를 호출한다. 양옆 세로 이중선으로 그린다(NS 차트 표준의 서브루틴 호출 표기). `결과 ← 이름(인자)` 형태로 보인다 → [[0022-call-name-follows-head\|ADR-0022]] |
| 이름을 입력하는 호출 블록 | call by name | `named` (`CallTarget`) | 문서에 없는 것(라이브러리 함수, 아직 그리지 않은 서브루틴)을 이름 · 인자 · 결과를 적어 호출하는 호출 블록. 보통 호출 블록과 같은 모양이고, 펴 보거나 풀 수 없다 → [[01-requirements#^r-blk\|R-BLK-08]], [[03-block-rules#호출 블록]] |
| 인자 · 결과 | arguments · result | `args` · `result` | 호출 블록마다 적는 텍스트. 이름은 적지 않고 Method의 헤더를 따른다 |
| 결과 기호 | result symbol | `resultSymbol` | 결과를 받는 기호 `←` 또는 `=`. 문서마다 하나이고, 뷰 상태다(파일에 저장되고, 바꾸면 실행 취소의 대상) → [[ux-decisions#AR2. 결과 기호도 실행 취소의 대상\|AR2]] |
| 분기 | branch | `Branch` · `Arm` | If · Case 안의 각 경로. 시퀀스 하나를 가진다. 분기마다 분기 라벨이 있다(If는 처음에 "참" · "거짓", Case는 사용자가 적음). If의 분기와 default 분기는 `Branch`, Case의 나머지 분기는 `Arm`. 예전에는 "갈래"라고 적었다(분기 라벨은 "갈래 이름") |
| 조건 칸 | condition cell | — | If · Case · While의 윗부분, Do-While의 아랫부분. 조건을 적는 곳이다. If · Case에서는 빗금과 분기 라벨 줄도 이 칸에 있다. 다이어그램의 헤더와는 다르다. 레이아웃 코드에서는 `head`(`headHeight`)라고 부른다. 2026-11-03까지는 "헤더"라고 적었다 |
| 조건 | condition | `text` | 제어 블록의 조건 칸에 적는 판정 텍스트. 블록 텍스트와 같은 필드다 |
| 블록 텍스트 | block text | `text` | 블록에 적는 텍스트. 문서마다 언어(일반 텍스트, C, C++, Java, JavaScript · TypeScript, Python, Bash)를 선택하고, 그 언어로 구문 강조를 한다 → [[01-requirements#^r-lay\|R-LAY-06]], [[01-requirements#^r-lay\|R-LAY-07]]. 예전에는 "블록 글자"라고 적었다(언어는 "종류", 일반 텍스트는 "문장") |

## 편집

| 용어 | 영어 | 뜻 |
| --- | --- | --- |
| 선택 | select | 블록을 집는 일. 선택한 것은 항상 같은 부모 아래 이어진 블록들이다 → [[0008-contiguous-selection\|ADR-0008]] |
| 선택 영역 | selection range | 선택한 블록들. 다른 깊이의 블록까지 선택하면 둘을 함께 담는 가장 가까운 범위로 넓어진다(자동 확장) |
| 감싸기 | wrap (surround with) | 선택한 블록들을 새 제어 블록 안에 넣는 편집 |
| 풀기 | unwrap | 래퍼를 없애고 안의 것을 남기는 편집. 제어 블록을 선택했으면 그 제어 블록을 벗기고, 그 안의 블록을 선택했으면 담은 가장 가까운 제어 블록을 벗기며, 호출 블록을 선택했으면 호출하는 Method의 블록들로 바꾼다 → [[ux-decisions#Q7. 푸는 명령을 하나로 (R5)\|Q7]] |
| 새 Method로 빼기 | extract into new Method | 선택한 블록들을 새 Method의 본문으로 옮기고, 그 자리에 그 Method를 호출하는 호출 블록을 남기는 편집. 풀기(호출 블록)의 반대다 → [[05-editing-commands#새 Method로 빼기와 새 다이어그램]] |
| 붙여넣기 | paste | 복사하거나 잘라낸 블록을 선택한 것 뒤(또는 앞)에 넣는 편집 → [[05-editing-commands#붙여넣기]] |
| 편집 완료 | finish editing | 인라인 에디터를 닫으며 적은 텍스트를 문서에 넣는 일. `Enter` · `Esc`(→ [[dr-0009-vim-keys\|DR-0009]]), 다른 곳 클릭, 편집하는 중에도 처리하는 키(`Ctrl`+`S` 등)가 편집을 완료한다 → [[03-editor#3.4 텍스트 편집]]. 2026-11-03까지는 "받아들이기"라고 적었다 |
| 편집 명령 | command | 모델을 바꾸는 단위 작업. 실행 취소의 단위와 같다 |
| 내용 · 뷰 상태 | content · view state | 파일에 저장되는 것의 두 가지. 내용(블록, 텍스트, 구조, 접기 영역, 문서 설정)을 바꾸면 실행 취소의 대상이다. 뷰 상태(접힘, 펴 보기, 이름 띠 보기, 결과 기호)를 바꾸는 것도 대상이다. 코드 이름은 `view`다 → [[05-editing-commands#실행 취소]], [[01-model#2. 뷰 상태]], [[0018-save-as-shown\|ADR-0018]]. 예전에는 뷰 상태를 "보기 상태"라고도 적었다 |

## 접기와 펴 보기

| 용어 | 영어 | 뜻 |
| --- | --- | --- |
| 접기 | fold | 안쪽을 감추고 조건 칸이나 이름만 보이게 하는 것. 제어 블록의 안쪽(If · Case는 분기별)과 접기 영역을 접는다. 같은 명령이 펴 보인 호출 블록도 접는다 → [[06-folding#접기 · 펼치기]] |
| 접기 영역 | fold region | 같은 부모 아래 이어진 블록들의 묶음. 접으면 한 칸으로 줄고 이름이 보인다. 펴도 남아 있고, 이름과 함께 파일에 저장된다. 블록 하나로도 만든다 → [[0017-fold-name-in-model\|ADR-0017]]. 예전에는 "이름 붙은 영역", "이름 붙은 범위"라고 적었다 |
| 이름 띠 | name band | 펴진 접기 영역 맨 위에 붙는 얇은 줄. 이름이 적혀 있고 둘레의 테두리와 함께 켜고 끈다 |
| 접힌 칸 | folded region row | 접힌 접기 영역이 줄어든 한 칸. 이름이 보인다. 편집할 때는 앞에 펼침 삼각형 `▸` |
| 접힌 줄 | folded lane row | 접힌 제어 블록의 분기 자리에 보이는 한 줄. "⋯ 블록 n개"가 보인다 |
| 펴 보기 | expand in place | 호출 블록 자리에 호출하는 Method의 블록을 보기로만 보여 주는 것. 펴 보인 블록은 편집할 수 없다 → [[06-folding#호출 블록 펴 보기]] |
| 펴 보인 곳의 접기 영역 | site fold region | 펴 보인 호출 블록 자리에만 있는 접기 영역. Method의 원본에는 없다. 처음 펼 때 Method의 접기 영역을 복사한 것도 이것이다 → [[06-folding#펴 보인 곳의 접기 영역]] |
| 화면 id | screen id | 펴 보인 호출 블록 안에 그린 것의 id. 펴 보인 호출 블록의 경로를 `/`로 이은 뒤에 모델의 id를 붙인다(`b4/b17`). 같은 Method를 여러 곳에서 펴 보여도 섞이지 않는다 → [[03-editor#2. 상태와 선택]] |
| 보이는 구조 | shown structure | 시퀀스 하나가 지금 보이는 모습: 블록과 그 시퀀스의 접기 영역을 묶은 나무(펴 보인 곳의 접기 영역 포함). 레이아웃이 그리고 `editor`가 키보드 이동에 쓴다. 코드 이름은 `ShownItem`(core), 다이어그램 전체의 나무는 `ShownIndex`(editor) → [[02-layout#1.6 테두리가 있는 것]] |

## 시각 디자인

| 용어 | 영어 | 뜻 |
| --- | --- | --- |
| 문서 레이어 · 편집 레이어 | document layer · edit layer | 그림 위의 표시 가운데 파일에 저장되는 것(문서 레이어)과 화면에만 있는 것(편집 레이어: 선택 하이라이트, 인라인 에디터, 펼침 삼각형 등) → [[09-visual-design#원칙 3. 문서의 표시와 편집의 표시는 다른 레이어다\|원칙 3]] |
| 테마 | theme | 그림의 색 묶음. 문서마다 선택하고 파일에 저장한다(이름만). 밝은 테마 · 어두운 테마 · 고대비 · 흑백 인쇄가 있다 → [[09-visual-design#8. 테마]] |
| 밝은 테마 · 어두운 테마 | light theme · dark theme | 테마의 두 종류(종이가 밝은가 어두운가), 또는 그 종류의 기본 테마. 새 문서는 밝은 테마. 편집 레이어의 색은 이 종류를 따른다 |
| 고대비 | high contrast | 텍스트와 선이 7:1을 넘는 모습. 그림은 테마 "고대비"(검은 종이), 화면은 기기가 더 높은 대비를 요청할 때의 고대비 화면 색 → [[09-visual-design#3.6 고대비 테마]] |
| 흑백 인쇄 | black and white print | 배경은 모두 흰색, 선과 텍스트는 검정인 테마. 흑백 프린터로 출력할 문서에 → [[09-visual-design#9.3 흑백 인쇄 팔레트의 값]] |
| 토큰 | design token | 값 대신 쓰는 이름(`line.structure` → `#5b77ad`). 원시 · 의미 · 구성 요소의 세 단계 → [[09-visual-design#3. 디자인 토큰]] |
| 대비율 | contrast ratio | WCAG 2.2의 상대 휘도의 비. 텍스트는 4.5:1, 뜻을 가진 선은 3:1이 기준 |
| 구문 강조 | syntax highlighting | 블록 텍스트의 키워드 · 문자열 · 숫자 · 주석을 블록 텍스트의 언어의 문법대로 다른 색으로 칠하는 것. 색은 테마의 `syntax.*` 토큰이다. 코드에서 텍스트를 이렇게 분리하는 함수는 렉서(`tokenize`)다 → [[02-layout#3.1 구문 강조]] |

## 화면 (UI)

편집 화면의 부분과 조작의 이름입니다. 웹의 배치는 [[10-screen-layout|화면 배치]], 화면의 구조는 [[03-editor#1. 화면 구성]]에 있습니다.

| 용어 | 영어 | 뜻 |
| --- | --- | --- |
| 메뉴 바 | menu bar | 화면 맨 위의 메뉴(파일 · 편집 · 다이어그램 · 보기 · 도움말). 데스크톱은 운영체제의 메뉴 바에 둔다 → [[03-editor#5.1 메뉴 구성]] |
| 툴바 | toolbar | 메뉴 바 아래의 버튼 한 줄(파일, 되돌리기, 복사, 블록 아이콘, 감싸기, 확대) → [[10-screen-layout\|화면 배치]] |
| 블록 아이콘 | block icon | 블록의 모양을 줄인 버튼. 툴바에 아홉, 컨텍스트 메뉴의 띠에는 Try까지 열. 누르면 삽입하고, `Ctrl`+클릭하거나 블록 위에 끌어 놓으면 감싼다 → [[05-editing-commands#블록 아이콘으로 삽입 · 감싸기]] |
| 컨텍스트 메뉴 | context menu | 오른쪽 클릭으로 여는 메뉴. 블록 아이콘의 띠와, 선택한 것에 지금 적용되는 명령의 목록으로 되어 있다 → [[10-screen-layout#컨텍스트 메뉴]] |
| 띠 (컨텍스트 메뉴의) | strip | 컨텍스트 메뉴를 열면 포인터 위에 뜨는 블록 아이콘의 줄. 전환 단추(위에 · 아래에 · 감싸기)가 함께 있다 → [[10-screen-layout#블록 아이콘의 띠]] |
| 커맨드 팔레트 | command palette | 명령 이름의 일부를 쳐서 찾아 실행하는 창. Obsidian에서는 Obsidian의 명령 팔레트(Command palette)에 같은 명령을 올린다 → [[10-screen-layout#커맨드 팔레트]] |
| 키 힌트 | key hint | 두 키 조합의 첫 키를 누르고 0.4초가 지나면 선택 바로 아래에 뜨는, 이어 누를 키와 명령의 목록. `j` `k` `↑` `↓`로 줄을 골라 `Enter`로 실행할 수도 있다 → [[08-keymap]] |
| 상태 표시줄 | status bar | 화면 맨 아래 줄. 선택한 것과 알림을 보인다 → [[10-screen-layout\|화면 배치]] |
| 모달 | modal | 편집 화면 위에 띄워, 닫을 때까지 다른 조작을 차단하는 창(문서 설정, 환경 설정, 단축키 목록). 편집 화면 안의 창은 "대화상자"라고 쓰지 않는다(운영체제의 파일 대화상자는 그대로) → [[10-screen-layout\|화면 배치]] |
| 캔버스 | canvas | 다이어그램을 그리는 가운데 영역. 메뉴 바 · 툴바 · 상태 표시줄을 뺀 나머지를 모두 쓴다 → [[03-editor#1. 화면 구성]] |
| 줌 · 팬 | zoom · pan | 확대 · 축소와 화면 이동. 파일에도 실행 취소에도 들어가지 않는다 → [[03-editor#1.1 줌과 팬]] |
| 레이어 | layer | 편집 화면을 겹쳐 그리는 넷: 문서 레이어, 오버레이 레이어, 인라인 에디터, 팝업 레이어. 편집 레이어는 오버레이 레이어 · 인라인 에디터 · 팝업 레이어를 함께 부르는 말이다 → [[03-editor#1. 화면 구성]] |
| 선택 하이라이트 | selection highlight | 선택한 블록 · 범위 · 분기 라벨의 안쪽에 두르는 주황 테두리. 편집 레이어라 저장되지 않는다 → [[09-visual-design#7.1 상태 표]] |
| 호버 | hover | 마우스를 올려 둔 것. 블록에는 1px 테두리가 보이고, 블록 아이콘에는 이름과 키가 뜬다 → [[09-visual-design#7.1 상태 표]] |
| 펼침 삼각형 | disclosure triangle | 접힌 칸 앞의 `▸`, 이름 띠 앞의 `▾`. 누르면 펴고 접는다. 편집 레이어라 저장되는 그림에는 없다 → [[06-folding#접기 · 펼치기]] |
| 드래그 앤 드롭 | drag and drop | 블록이나 블록 아이콘을 끌어 다른 자리에 놓는 것 → [[07-drag-and-drop]] |
| 드롭 위치 | drop indicator | 드래그하는 동안 놓을 자리를 보이는 표시(블록 사이의 가로줄, 블록 위의 테두리) → [[03-editor#3.2 드래그 앤 드롭]] |
| 히트 영역 | hit area | 드래그하는 동안 "블록 사이"로 보는, 그림에 보이지 않는 구역(블록 위아래 8px, 다이어그램 아래 24px). 그림에 보이는 부분인 "띠"(이름 띠, 반복의 왼쪽 띠 등)와 구분한다 → [[07-drag-and-drop]], [[ux-decisions#TW1. 히트 영역과 분기 선택\|TW1]] |
| 분기 선택 | branch selection | 분기 하나를 고르는 것. If · Case는 분기 라벨을, 병렬 처리는 위 띠의 그 분기 위 구간을 누른다. 삽입 · 삭제 · 이동 · 접기 · 복사가 그 분기에 적용된다 → [[04-navigation-and-selection#분기 라벨 선택]] |
| 인라인 에디터 | inline editor | 텍스트를 편집하는 동안 블록 자리에 놓이는 입력 칸 → [[03-editor#3.4 텍스트 편집]] |
| 저장 안 됨 표시 | unsaved indicator | 파일 이름 뒤의 `●`. 마지막 저장 뒤 내용이나 뷰 상태가 바뀌었다는 뜻 → [[10-screen-layout\|화면 배치]] |
| 로컬 백업 · 자동 저장 · 최근 파일 | local backup · auto save · recent files | 로컬 백업은 편집할 때마다 브라우저 저장소에 두는 사본, 자동 저장은 편집하고 2초 뒤 원래 파일에 쓰는 것, 최근 파일은 열거나 저장한 파일 열 개의 목록 → [[06-web#2. 로컬 백업과 자동 저장]], [[06-web#1.1 최근 파일]]. 예전에는 로컬 백업을 "임시 보관"이라고 적었다 |
| 공유 링크 | share link | 문서 전체를 압축해 fragment(`#` 뒤)에 담은 웹 주소. 서버 없이 링크만으로 연다. 요구사항의 "공유 URL"과 같은 것이다. 코드는 `files/share-link.ts`(`writeShareLink` · `readShareLink`)다 → [[06-web#3. 공유 URL과 보기 모드]] |
| 보기 모드 | view mode | 메뉴 바 · 툴바 · 상태 표시줄 없이 그림과 한 줄의 막대(편집하기 버튼)만 보이는 화면. 공유 링크를 열면 이것으로 시작한다. 다른 탭이 편집 중이라 "보기만 하는 중"인 것(읽기 전용)과 다르다 → [[10-screen-layout#보기 모드]] |
| 브라우저 문서 · 열기 · 저장 창 | browser document · open · save modal | 브라우저 문서는 파일 없이 이름을 붙여 그 브라우저(IndexedDB)에 저장한 문서다(코드 `BrowserDocument`). "원래 파일"의 한 종류라 `Ctrl`+`S`와 자동 저장이 그리로 가고, 이름 옆에 "브라우저" 딱지가 붙는다. 열기 · 저장 창은 열기… · 다른 이름으로 저장…이 먼저 띄우는 모달로, "이 컴퓨터의 파일"과 "이 브라우저" 두 쪽을 둔다(코드 `PlacesModal`) → [[06-web#1.3 브라우저 문서]]. Firefox · Safari의 최근 파일이 기억하는 "브라우저 사본"과는 다르다 |
| 문서 설정 · 환경 설정 | document settings · preferences | 문서 설정은 파일에 저장되는 것(다이어그램 › 문서 설정…), 환경 설정은 나에게만, 그 브라우저나 기기에 남는 것(파일 › 환경 설정…) → [[10-screen-layout\|화면 배치]] |
| 화면 색 | screen colors | 툴바 · 캔버스 배경 같은 편집 화면의 색. 테마가 아니며 Obsidian · 기기의 밝기와 대비 설정을 따른다 → [[09-visual-design#2. 레이어와 출력]] |

## 구조 · 파일

| 용어 | 영어 | 뜻 |
| --- | --- | --- |
| 모델 | model | 문서의 원본 데이터. 다이어그램들의 트리, 문서 설정, 뷰 상태 |
| 레이아웃 | layout | 모델에서 각 블록의 위치와 크기를 계산한 결과 |
| 렌더링 | rendering | 레이아웃 결과를 SVG로 그리는 것 |
| 모델 내장 SVG | model-embedded SVG | 그림과 모델을 함께 담은 저장 파일(`.ns` / `.ns.svg`). 쓰인 문자만 추린 서브셋 글꼴도 들어간다 → [[01-file-format]] |
| Structorizer 파일 | Structorizer file (`.nsd`) | 오픈소스 NS 차트 편집기 Structorizer의 XML 파일. 다이어그램 하나가 든다. 열면 저장하지 않은 새 문서로 가져오고(원래 파일에는 쓰지 않음), 파일 › 내보내기 ▸ Structorizer(.nsd)…가 다이어그램 하나를 낸다. 코드 이름은 `readNsd` · `writeNsd` → [[01-file-format#8. Structorizer `.nsd`]], [[0059-structorizer-nsd-import-export\|ADR-0059]] |
| 서브셋 글꼴 | font subset | 번들한 글꼴에서 그 그림에 쓰인 문자만 추려 저장 파일에 넣은 것 → [[0026-bundled-font-metrics\|ADR-0026]]. 예전에는 "글꼴 조각"이라고 적었다 |
| 텍스트 외곽선 | text outlines | 그림의 텍스트를 번들 글꼴의 글리프 모양(path)으로 적은 것. 문서 설정 "텍스트를 외곽선으로 저장"(`settings.textOutlines`)이 켜면 저장 파일 · 순수 SVG가, PDF는 항상 이렇게 그린다. 모델의 텍스트는 그대로다. 코드 이름은 `GlyphOutlines`(글꼴의 외곽선), `placeGlyphs`(놓기) → [[01-file-format#4.3 텍스트 외곽선]] |
| 그림 지문 | drawing fingerprint | 저장 파일의 그림 부분(`<metadata>`를 뺀 나머지)의 SHA-256. 모델 요소의 `drawing-sha256`에 두고, 열 때 다시 계산해 다른 도구가 그림을 고쳤는지 감지한다. 코드 이름은 `checkDrawing` → [[01-file-format#4.1 그림 지문]] |
| 순수 SVG | pure SVG | 저장 파일에서 모델(`<metadata>`)만 뺀 그림. 파일 › 내보내기 ▸ "SVG로 내보내기(그림만)"가 `.svg`로 저장하고, 편집기로는 열리지 않는다. 코드 이름은 `serializeImage` · `assembleImageSvg` → [[01-file-format#4.2 순수 SVG]] |
| 페이지 나누기 · 인쇄 보기 | pagination · print view | PDF와 인쇄를 위해 그림을 인쇄 크기 그대로 종이 크기의 페이지로 자르는 것(`paginate`, 한 페이지는 `PrintPage`)과, 인쇄할 때만 보이는 그 페이지들의 화면(웹 셸의 `Printer`) → [[02-layout#5. 인쇄와 PDF의 페이지]], [[06-web#1.6 인쇄]] |
| 셸 | shell | 배포 대상별로 편집기를 감싸는 래퍼 앱 (`src/apps/*` → [[0036-code-layout\|ADR-0036]]) |
| 코어 | core | 배포 대상과 무관한 공통 로직 (`src/packages/core`) |
| 셸의 버전 · core 버전 | shell version · core version | 셸(웹 · Obsidian 플러그인 · Claude skill …)마다 자기 SemVer 버전이 있고(셸의 `package.json`, 셸이 `createEditor`에 `shellVersion`으로 전달), 셸이 번들하는 `core` · `editor` · `fonts`도 저마다 자기 버전을 갖는다. core 버전은 `packages/core`의 버전(`coreVersion`)이다. 셸의 버전은 번들하는 패키지의 버전이 오르면 오른다. 도움말 › AriadneNSD에 대하여의 버전 줄에 셸 · core · editor의 버전을 함께 보인다(`버전 0.10.2 · core 0.10.1 · editor 0.10.2`). 파일 형식 버전과는 따로다 → [[0063-versions-per-shell-and-core\|ADR-0063]] · [[0064-version-per-package\|ADR-0064]] |
