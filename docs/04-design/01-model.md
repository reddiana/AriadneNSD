---
title: 모델
tags:
  - design
status: 작성 중
updated: 2026-12-30
---

# 모델

문서 모델의 데이터 구조, 불변식(invariant), 편집 명령을 정의합니다. → [[0004-structure-editor|ADR-0004]]

코드: `src/packages/core` (→ [[0036-code-layout|ADR-0036]])

모델의 개념 구조(문서 → 다이어그램 여럿 → 헤더 · 본문, 호출 블록은 Method를 id로 참조, 접기 영역은 시퀀스에 붙은 마커, 내용과 뷰 상태)는 UML 클래스 다이어그램으로 [[01-architecture#4.4 문서 모델]]과 [[01-architecture#4.5 내용과 뷰 상태]]에서 정했습니다. 이 문서는 그 구조를 TypeScript 타입과 불변식과 명령으로 구체화합니다. 파일에 쓰는 모양은 [[01-file-format#3. 모델 JSON]]에 있습니다.

## 관련 요구사항

- 블록 종류: [[01-requirements#3.1 블록 종류]]
- 정합성: [[01-requirements#^r-nfr|R-NFR-01]]
- 실행 취소: [[01-requirements#^r-edit|R-EDIT-02]], [[05-editing-commands#실행 취소]]
- 감싸기 · 풀기: [[01-requirements#^r-edit|R-EDIT-06]], [[01-requirements#^r-edit|R-EDIT-07]], [[01-requirements#^r-edit|R-EDIT-08]], Method 풀어 넣고 지우기 [[01-requirements#^r-edit|R-EDIT-27]]
- 이동 · 붙여넣기 · 분기: [[01-requirements#^r-edit|R-EDIT-09]], [[01-requirements#^r-edit|R-EDIT-10]], [[01-requirements#^r-edit|R-EDIT-11]]
- 새 Method로 빼기: [[01-requirements#^r-edit|R-EDIT-19]]
- 문서 설정(블록 텍스트의 언어, 헤더 모양): [[01-requirements#^r-lay|R-LAY-06]], [[01-requirements#^r-lay|R-LAY-07]], [[01-requirements#^r-lay|R-LAY-10]]
- 여러 다이어그램, Event · Method, 호출 블록: [[01-requirements#^r-edit|R-EDIT-18]], [[01-requirements#^r-blk|R-BLK-10]], [[01-requirements#^r-blk|R-BLK-11]], [[01-requirements#^r-blk|R-BLK-07]], [[01-requirements#^r-blk|R-BLK-08]], [[01-requirements#^r-edit|R-EDIT-26]]
- 접기 영역과 뷰 상태: [[01-requirements#^r-edit|R-EDIT-13]], [[01-requirements#^r-edit|R-EDIT-14]], [[01-requirements#^r-edit|R-EDIT-16]], [[0018-save-as-shown|ADR-0018]]

## 1. 타입

TypeScript로 기술합니다. 모든 값은 불변 객체(readonly)로 다룹니다. 명령은 수정한 새 값을 만들고, 바뀌지 않은 하위 트리는 앞의 값과 공유합니다(구조적 공유). → [[0029-immutable-document-undo|ADR-0029]]

### 1.1 문서

```ts
type Doc = {
  content: Content;   // 내용: undo 대상
  view: View;         // 뷰 상태: undo 대상 (2장)
};

type Content = {
  settings: Settings;
  diagrams: Diagram[];   // 순서가 있다. 적어도 하나
};

type Settings = {
  textKind: TextKind;    // 블록 텍스트의 언어: 구문 강조의 문법. 글꼴과 레이아웃은 바꾸지 않는다 → [[0042-text-kind-keeps-block-font|ADR-0042]]
  theme: ThemeId;        // 그림의 색 묶음 → [[09-visual-design#8. 테마]]
  headStyle: 'shape' | 'title';  // 헤더 모양: 모자 · 아치 그대로, 또는 제목처럼 → [[01-requirements#^r-lay|R-LAY-10]]
  locale: Locale;        // 그림 문구의 언어: 그림에 적는 고정 문구("참" · "거짓" 등)의 언어 → [[0041-drawing-locale-in-document|ADR-0041]]
  ifLabels?: 'wahr-falsch'; // 분기 라벨을 편집하지 않은 If에 적는 문구. 없으면 locale의 문구
  textOutlines?: boolean; // 저장 파일의 텍스트를 번들 글꼴의 외곽선으로 기록한다. 없으면 끔 → [[01-requirements#^r-fmt|R-FMT-10]]
};
type TextKind = 'plain' | 'c' | 'cpp' | 'java' | 'javascript' | 'python' | 'bash';  // 일반 텍스트, C, C++, Java, JavaScript · TypeScript, Python, Bash
type ThemeId = string;   // 테마의 이름: 'default' · 'dark' · 'high-contrast' · 'print'. 지원하지 않는 이름은 기본 테마로 그리고 그대로 둔다 (ADR-0044)
type Locale = 'en' | 'ko' | 'de';  // core의 locales와 같은 목록(화면 언어의 목록 → R-NFR-04)
```

- `TextKind`는 유니온이라 파일에 기록된 지원하지 않는 값을 담지 못합니다. 그런 파일을 열면 모델에는 `'plain'`을 두고, 받은 값은 모델 밖에 따로 두었다가 저장할 때 다시 기록합니다 → [[01-file-format#3.3 노드별 필드]]. `ThemeId`는 문자열이라 지원하지 않는 이름도 그대로 담습니다. `Locale`도 유니온이라, 지원하지 않는 언어가 기록된 파일은 연 사람의 화면 언어로 그리고 받은 값은 `TextKind`처럼 모델 밖에 두었다가 다시 기록합니다. `locale`이 없는 파일(ADR-0041 전에 저장한 파일)은 연 사람의 화면 언어로 엽니다.

- 내용과 뷰 상태를 처음부터 나눠 둡니다. undo 스택에는 `Doc`(내용과 뷰 상태)의 스냅숏이 저장되고, 되돌리면 둘 다 그때의 값이 됩니다 → [[0048-folding-is-undoable|ADR-0048]], [[ux-decisions#UN2. 이름 띠 보기도 실행 취소의 대상|UN2]]
- 화면의 줌 · 스크롤 위치, 선택, UI 언어(화면 언어)는 모델에 없습니다. `editor`의 메모리 상태입니다. 렌더링 결과에 표시하는 고정 문구의 언어는 화면 언어와 따로, 문서 설정 `locale`입니다.

### 1.2 다이어그램과 헤더

```ts
type Diagram = {
  id: Id;
  head: Head | null;   // null이면 헤더 없음: 종류가 없고 호출할 수 없다
  comment?: Comment;   // 주석 (1.4). 없으면 필드를 두지 않는다
  position?: { x: number; y: number }; // 끌어 놓은 자리(px, 0 이상의 정수). 하나라도 있으면 수동 배치
  width?: number;      // 정한 폭(px, 양의 정수). 없으면 자동 폭
  body: Seq;
};

type Head = {
  kind: 'event' | 'method';
  text: string;        // Event는 텍스트 전체가 이름. Method는 첫 '(' 앞이 이름, 괄호 안이 받는 것(비면 없음)
};
```

- `width`가 있으면 다이어그램을 그 폭으로 그리고 텍스트를 그 안에서 줄바꿈합니다. 없으면(보통) 가장 긴 줄만큼 넓습니다. 가장 좁은 폭보다 작은 값도 모델에는 그대로 두고, 그릴 때만 가장 좁은 폭으로 그립니다 → [[02-layout#1.9 정한 폭의 다이어그램]], [[ux-decisions#LT3. 다이어그램의 폭을 끌어 정한다|LT3]], [[0065-diagram-width-and-wrap|ADR-0065]]
- `position`은 사용자가 끌어 놓은 자리이며 종이 여백 안쪽의 그림 좌표입니다. 문서에 `position`이 있는 다이어그램이 하나라도 있으면 수동 배치이고, 레이아웃이 자리 없는 다이어그램을 앞 다이어그램 아래에 놓고 겹침을 밀어 풉니다 → [[02-layout#1.7 여러 다이어그램의 배치]], [[ux-decisions#DG1. 다이어그램을 끌어 옮긴다|DG1]], [[0066-diagram-position|ADR-0066]]
- Method 헤더의 이름과 매개변수는 `text`에서 필요할 때 파싱해 얻습니다(파생 값이라 저장하지 않음). 규칙은 [[03-block-rules#Method 헤더]]에 있습니다. → [[0022-call-name-follows-head|ADR-0022]]

### 1.3 시퀀스

블록의 순서 있는 시퀀스(`Seq`)입니다. 다이어그램의 본문, 분기의 본문, 반복 블록 · 무한 반복의 본문이 모두 `Seq`입니다.

```ts
type Seq = {
  blocks: Block[];       // 비지 않는다
  folds: FoldMark[];     // 이 시퀀스에 붙은 접기 영역
};

type FoldMark = {
  id: Id;
  first: Id;             // 묶은 범위의 처음 블록
  last: Id;              // 끝 블록 (처음과 같을 수 있음)
  name?: string;         // 없으면 기본 이름("첫 블록의 텍스트 외 n개")을 보인다
};
```

- 접기 영역은 블록을 감싸는 컨테이너 노드가 아니라 **시퀀스에 붙은 마커**(annotation)입니다. 블록 트리는 접기 영역이 있든 없든 같습니다. → [[0017-fold-name-in-model|ADR-0017]]
- 범위를 인덱스(몇 번째)가 아니라 **블록의 안정 id**로 기록합니다. 블록을 삽입하고 삭제해도 마커를 갱신할 일이 적습니다. 범위 안의 블록이 시퀀스 밖으로 나가면 범위가 줄어듭니다 → 3장의 규칙 F

### 1.4 블록

```ts
type Block = Process | If | Case | While | DoWhile | Endless | Exit | Parallel | Try | Call;
// 모든 종류가 선택 필드 comment?: Comment를 갖는다. 아래의 타입에서는 생략했다
type Comment = string;  // 주석. 한 줄 이상의 일반 텍스트. 빈 문자열은 두지 않는다 → R-BLK-17

type Process = { id: Id; kind: 'process'; text: string };

type If = {
  id: Id; kind: 'if'; text: string;   // 조건
  yes: Branch; no: Branch;            // 참 분기, 거짓 분기
};

type Case = {
  id: Id; kind: 'case'; text: string; // 견줄 값
  arms: Arm[];                        // default가 아닌 분기들. 순서가 있다
  otherwise: Branch | null;           // default 분기. 있으면 항상 맨 끝
};

type Branch = { id: Id; label?: string; body: Seq };  // If의 분기와 default 분기. 라벨이 없으면 편집기가 정한 텍스트를 보인다
type Arm = { id: Id; label: string; body: Seq };      // Case의 분기. 라벨 (예: 1, 'a'..'z')

type While   = { id: Id; kind: 'while';   text: string; body: Seq };  // 횟수 반복도 While이다: text가 `for i ← 0 to n − 1`로 시작한다 → ADR-0057
type DoWhile = { id: Id; kind: 'doWhile'; text: string; body: Seq };  // Do-While과 Repeat-Until은 모양이 같고 텍스트만 다르다

type Endless  = { id: Id; kind: 'endless'; body: Seq };              // 무한 반복: 텍스트 없음
type Exit     = { id: Id; kind: 'exit'; text: string };             // 탈출: break, return x …
type Parallel = {
  id: Id; kind: 'parallel'; text: string;  // 위 띠의 텍스트. 비울 수 있다
  branches: Branch[];                      // 왼쪽부터. label은 두지 않는다. 하나 이상
};
type Try = {
  id: Id; kind: 'try';                     // 텍스트 없음: try · catch · finally는 그림의 고정 낱말
  body: Seq;                               // try 본문. 시퀀스의 주인은 블록 자신(반복의 본문처럼)
  catches: Catch[];                        // 위부터. 하나 이상
  finally: Branch | null;                  // finally 분기. label은 두지 않는다. 있으면 항상 맨 끝
};
type Catch = { id: Id; label: string; body: Seq };    // Try의 catch. Case의 분기(Arm)와 같은 모양. 라벨은 예외 변수나 선언(e, IOException e), 비어도 된다
```

- **블록 종류의 사실은 `model/block-kinds`의 표(`blockDescriptors`) 하나에 둡니다.** 한 줄이 조작 규칙의 "블록 종류" 표([[02-interaction-rules#블록 종류]])의 한 종류이고, 독립된 사실을 값으로 가집니다: 블록이 시퀀스를 직접 보유하는가(`hasBody`), 텍스트의 역할(`text`), 분기의 규칙(`branches`, 없으면 `null`), 새 블록을 만드는 법(`create`, 감싸기도 이것). 분기의 규칙은 분기의 배치(`arrangement`: 나란히 `columns`, 세로로 쌓임 `stack`), 라벨의 유무(`hasLabels`), 라벨을 비울 수 있는가(`canLabelBeEmpty`), 분기가 고정인가(`isFixed`), 최소 개수(`minimum`), 마지막 분기의 규칙(`last`: 없으면 `null`, 있으면 삭제할 수 있는가 `isDeletable`)입니다. 분류(안에 블록이 없음 · 반복 블록 · 분기 블록)는 표의 값이 아니라 `groupOfKind`(블록은 `groupOf`)가 파생합니다: 분기가 있으면 분기 블록, 분기 없이 본문이 있으면 반복 블록, 둘 다 없으면 안에 블록이 없음. 타입마다 시퀀스를 다르게 보유하는 것은 같은 모듈의 `childSeqs`(안의 시퀀스를 읽기) · `withChildSeqs`(시퀀스를 교체한 블록) · `withBranchList`(분기 목록을 고친 블록) · `withLastBranch`(마지막 분기를 교체하거나 없앤 블록)에만 기술합니다. 문서를 순회하거나 복사하는 코드는 이 접근자를 쓰고 종류를 구분하지 않습니다. 본문의 유무 · 분기의 배치 · 마지막 분기는 조회 함수(`ownBody` · `hasBranchColumns` · `hasBranchStack` · `canHaveLastBranch`)로 읽습니다. 편집 명령도 이것을 읽습니다: `deleteBranch`는 `last.isDeletable`, `editText`는 `canLabelBeEmpty`, `unwrap`은 `ownBody`. 종류의 목록과 유니온 타입(`NewBlockKind` · `WrapKind` · 분기 블록의 종류)은 표에서 파생하고, 표와 모델 타입이 다르면 컴파일되지 않습니다. 한 종류의 고유 기능(호출 블록, If ↔ Case, Case의 default, 빈 블록, Try의 finally 추가)만 그 종류와 비교합니다 → [[0055-block-kind-descriptor|ADR-0055]], [[0060-block-structure-facts|ADR-0060]]
- 조건이나 반복의 텍스트는 모두 `text` 필드 하나에 둡니다. 텍스트 편집 명령이 블록 종류(`kind`)마다 다른 필드로 분기하지 않아도 됩니다.
- **주석**(`comment`)은 블록과 다이어그램의 필드라, 이동 · 복사 · 삭제 · 실행 취소 때 그 블록 · 다이어그램을 따라갑니다. 종류를 바꾸는 명령(If ↔ Case)과 호출 대상을 바꾸는 명령도 주석을 유지합니다. 주석이 없는 상태는 필드가 없는 것 하나뿐입니다(빈 문자열은 파서가 거절하고, `editComment`는 필드를 없앰). 분기와 접기 영역에는 두지 않습니다(라벨과 이름이 있음) → [[03-block-rules#주석]], [[0069-block-comments|ADR-0069]]
- **빈 블록**은 텍스트도 주석도 없는 처리 블록입니다(`{ kind: 'process', text: '' }`). 빈 블록은 그 위치에 삽입하는 블록으로 교체되므로, 주석이 있으면 빈 블록으로 보지 않습니다(`isEmptyBlock`). 빈 분기, 새 반복의 본문은 빈 블록 하나로 채웁니다.
- If의 분기 라벨은 편집할 수 있습니다(`label`). 편집하지 않았으면 비어 있고, 편집기가 문서 설정 `locale`의 언어로 "참" · "거짓"을 표시합니다 → [[01-requirements#^r-edit|R-EDIT-12]], [[01-requirements#^r-nfr|R-NFR-04]], [[0041-drawing-locale-in-document|ADR-0041]]. default 분기의 라벨은 편집하지 않으며 항상 "default"입니다(독일어는 "sonst" → [[ux-decisions#DL1. 독일어의 그림 문구|DL1]]).
- 분기(`Branch`)에도 id가 있습니다. If와 Case는 분기별로 접히므로, 뷰 상태가 분기를 id로 참조합니다.
- **Case는 모델이 편집 명령보다 넓습니다.** 모델(타입과 불변식)은 default가 없는 Case와 default만 있는 Case도 표현할 수 있습니다. 코드에서 가져온 `switch`(리버스 엔지니어링 → [[01-requirements#^r-ide|R-IDE-03]])가 그런 모양일 수 있기 때문입니다. 사용자가 편집할 때는 편집 명령이 더 좁은 사전 조건을 지킵니다: 새 Case에는 항상 default가 있고, default는 삭제할 수 없고, default가 아닌 분기는 하나까지 줄일 수 있습니다 → [[03-block-rules#Case 블록]] → [[ux-decisions#MD3. Case 갈래의 최소 수|MD3]]

- **무한 반복**(`Endless`)은 본문(`body: Seq`)만 가집니다. `text`가 없어서, 텍스트가 들어갈 자리(접기 영역의 기본 이름, 텍스트로 복사)에는 그림 문구 "(무한 반복)"을 씁니다 → [[ux-decisions#EL1. 무한 반복 블록|EL1]]
- **탈출**(`Exit`)은 처리 블록처럼 `text` 하나만 가집니다(`break`, `return x` …). 안에 블록이 없어 감쌀 수 없습니다(`WrapKind`에 없음). 어디에 놓였는지 불변식으로 검사하지 않습니다 → [[ux-decisions#XB1. 탈출 블록|XB1]]
- **병렬 처리**(`Parallel`)는 위 띠의 `text`(비울 수 있음)와 분기들(`branches`)을 가집니다. 분기는 If의 분기와 같은 `Branch`이고 `label`을 두지 않습니다. **모델이 편집 명령보다 넓습니다:** 모델은 분기가 하나 이상이면 되고(불변식 4), 편집 명령은 둘 이상을 지킵니다(새로 넣으면 빈 분기 둘, 둘뿐이면 분기 삭제를 `tooFewBranches.parallel`로 거절) → [[ux-decisions#PB1. 병렬 처리 블록|PB1]], [[0052-endless-exit-parallel-blocks|ADR-0052]]
- **예외 처리**(`Try`)는 try 본문(`body`), catch들(`catches`), finally(`finally`, 없으면 `null`)를 가집니다. 블록 자체에는 `text`가 없습니다(무한 반복처럼). 본문(`hasBody: true`)과 분기를 함께 보유하는 종류이고, 분류는 분기 블록입니다. 기술자의 분기 규칙은 `{ arrangement: 'stack', hasLabels: true, canLabelBeEmpty: true, isFixed: false, minimum: 1, last: { isDeletable: true } }`입니다: catch가 Case의 default가 아닌 분기처럼 더하고 지우고 옮기는 분기이고, finally가 마지막 분기(`childSeqs`의 `slot: 'otherwise'`)입니다. 다만 Case의 default와 달리 finally는 지울 수 있고(`last.isDeletable`), `addFinally`로 다시 답니다. `childSeqs`의 순서는 try 본문(분기가 아님, `slot: 'body'`), catch들, finally입니다. 새 Try와 감싼 Try는 try 본문과 라벨이 빈 catch 하나이고 finally가 없습니다. catch의 라벨은 비어도 되고(`canLabelBeEmpty`, `emptyLabel`로 거절하지 않음), finally에는 라벨이 없습니다. 던지기는 블록이 따로 없고 탈출 블록에 `throw x`로 적습니다 → [[01-requirements#^r-blk|R-BLK-16]], [[0058-try-block|ADR-0058]]

### 1.5 호출 블록

```ts
type Call = {
  id: Id; kind: 'call';
  target: CallTarget;
  args: string;          // 인자. 한 줄
  result: string;        // 반환값을 받는 것. 한 줄. 비어 있으면 결과 기호도 보이지 않는다
  siteFolds: SiteFold[]; // 인라인으로 펴 보인 이 호출 지점에만 있는 접기 영역 (1.6)
};

type CallTarget =
  | { kind: 'local'; diagram: Id }                                   // 같은 문서의 Method
  | { kind: 'named'; name: string };                                 // 이름을 적어 부름 (Method가 없는 것 모두)
```

- 같은 문서의 Method는 **id로만** 참조합니다. 표시할 이름은 그 Method의 헤더에서 조회합니다. → [[0022-call-name-follows-head|ADR-0022]]
- `named`는 이름만 기록한 것입니다. 처음부터 이름을 적은 것(문서에 없는 라이브러리 함수, 아직 그리지 않은 서브루틴)과 Method를 잃은 것을 나누지 않습니다. 모양도 편집도 같기 때문입니다 → [[0049-call-without-method-is-named|ADR-0049]]
- 참조하던 Method가 없어지면(다이어그램을 삭제함, 헤더를 제거함) 그 명령이 호출 블록을 보이던 이름의 `named`로 바꿉니다. 헤더에 빈 괄호를 적었고 호출 블록에 인자가 없으면 이름에 `()`까지 남깁니다(`reset()`, `writtenName`). 다른 문서에 붙여 넣을 때도 같습니다. 그래서 `local`은 언제나 존재하는 Method를 참조합니다(불변식 6). 상태 전이는 아래 그림과 같습니다.
- 예전 파일의 `lost`(Method를 잃음)와 `external`(다른 문서의 Method)은 읽을 때 `lastName`을 이름으로 한 `named`가 됩니다 → [[01-file-format#3.3 노드별 필드]]
- 결과 기호(`←` / `=`)는 호출 블록마다가 아니라 문서마다 하나이고, 뷰 상태에 있습니다(2장).

```mermaid
stateDiagram-v2
    direction LR
    [*] --> local : 호출 블록 삽입 (목록에서 Method를 선택함)
    [*] --> named : 이름만 적어 삽입
    local --> named : 다이어그램 삭제 · 헤더 제거 · 이름을 입력해 호출하기
    named --> local : 호출할 것 바꾸기 · Method 만들기
```

UML 상태 다이어그램입니다. 상태는 `CallTarget.kind`이고, 화살표 위의 레이블은 전이를 트리거하는 편집 명령입니다. 헤더 이름 편집은 전이가 아닙니다(id로 참조하므로 `local` 그대로). 이름을 입력하는 호출 블록의 이름 편집도 `named` 그대로입니다.

### 1.6 펴 보인 곳의 접기 영역

```ts
type SiteFold = {
  id: Id;
  via: Id[];       // 이 호출 블록에서 중첩해 펴 보인 안쪽 호출 블록들의 id 경로. 바로 안이면 []
  first: Id;       // 호출 대상 Method의 블록 id
  last: Id;
  name?: string;
};
```

- 펴 보인 블록은 문서에 사본으로 있지 않습니다(인라인 전개는 레이아웃 단계의 일이며 모델을 바꾸지 않음). 레이아웃이 Method의 블록을 그 위치에 다시 배치해 렌더링할 뿐입니다 → [[01-architecture#5.1 편집]]
- 그래서 이 자리의 접기 영역은 **가장 바깥 호출 블록**에 합성되고, 중첩해 편 안쪽이면 `via`로 경로를 기록합니다. 호출 블록을 삭제하면 함께 사라집니다.
- Method가 바뀌어 `first`나 `last`가 dangling id가 되어도 갱신하지 않습니다. 레이아웃 때 남은 블록으로 범위를 줄이고, 하나도 남지 않으면 렌더링하지 않습니다 → [[06-folding#펴 보인 곳의 접기 영역]]
- 호출 블록을 처음 펼 때 Method의 접기 영역(`FoldMark`, 안쪽 시퀀스의 것까지)을 이름과 함께 새 id의 `SiteFold`로 복사합니다. 그 경로의 `via`를 붙이고, 그 자리에 `first` · `last`가 같은 영역이 이미 있으면 복사하지 않습니다. 복사한 뒤 그 자리(뷰 상태의 표시 `b4/`가 있는 자리, 2장)에는 Method의 `FoldMark`를 렌더링하지 않고 `SiteFold`만 렌더링합니다. 그 뒤 Method의 `FoldMark`가 바뀌어도 이 사본은 바뀌지 않습니다 → [[0047-copy-method-folds-at-first-open|ADR-0047]], [[ux-decisions#CB14. 펴 보인 곳의 접기 영역은 처음 펼 때 복사한다|CB14]]

### 1.7 id

```ts
type Id = string;  // 예: "d1"(다이어그램), "b17"(블록), "r3"(분기), "f2"(접기 영역)
```

- 문서 안에서 유일합니다. 종류마다 접두사를 붙이고 뒤는 정수입니다. 정수는 15자리까지입니다(`maxIdNumber`). JavaScript의 수가 정확히 세는 범위 안이라, 큰 수를 읽다가 자릿수를 잃어 같은 id가 두 번 나오는 일이 없습니다.
- 새 id는 **문서에서 그 접두사로 쓴 가장 큰 수 + 1**로 발급합니다(UUID · 시각 · 난수를 쓰지 않음). 같은 문서에 같은 명령을 하면 같은 id가 나오므로 결정적입니다(테스트하기 쉽고 파일이 항상 같음). 가장 큰 수가 이미 15자리의 끝이면 쓰지 않은 가장 작은 수를 씁니다.
- id 생성기(`createIdGenerator(content, alsoAvoid)`)는 명령의 인자로 받습니다. `alsoAvoid`는 내용에는 없지만 다시 쓰면 안 되는 id입니다. `editor`는 뷰 상태가 가리키는 id를 여기에 넣어, undo로 사라진 블록의 접힘이 새 블록에 옮겨 붙지 않게 합니다(2장의 약한 참조). 인자를 주지 않으면 명령이 내용만으로 만듭니다.
- 붙여넣기, 호출 블록 풀기, 다른 문서에서 가져오기처럼 블록이 복사되어 들어오면 새 id로 다시 매깁니다. 복사본 안의 접기 영역의 `first` · `last`도 새 id로 매핑합니다.

## 2. 뷰 상태

```ts
type View = {
  folded: Id[];        // 접힌 것: 접기 영역(FoldMark · SiteFold), 분기(If · Case · 병렬 처리, Try의 catch · finally), 반복 블록 · 무한 반복 · Try(본문). 펴 보인 곳의 접힘은 경로를 앞에 붙인다
  opened: Path[];      // 인라인으로 펴 보인 호출 블록. 중첩해 편 것은 경로로 적는다
  bands: boolean;      // 이름 띠를 보이는가
  comments: boolean;   // 주석을 렌더링하는가. 저장되는 그림에도 적용된다 → R-LAY-12
  resultSymbol: '←' | '=';
};
type Path = Id[];      // [바깥 호출 블록 id, 그 안에서 편 호출 블록 id, …]
```

- 뷰 상태는 내용의 id를 참조하는 별도 구조입니다. 떼어 내면 "모두 펼친 그림"이 됩니다.
- **dangling id를 참조해도 오류가 아닙니다**(약한 참조). undo로 내용이 앞으로 돌아가면, 뷰 상태에 지금 없는 id가 남을 수 있습니다. 레이아웃은 없는 id를 무시하고, 직렬화할 때는 있는 id만 기록합니다. undo 스택의 스냅숏이 담은 접힘이 그 뒤의 내용과 어긋나도 일관성이 깨지지 않습니다.
- 펴 보인 블록 안의 접힘은 호출 경로마다 따로 저장합니다 → [[0046-site-folding-in-view|ADR-0046]], [[ux-decisions#CB13. 펴 보인 곳의 접힘은 그 자리의 것|CB13]]
	- `b4/`는 경로 `b4`가 자기 접힘과 자기 접기 영역을 갖는다는 표시이고, `b4/r3`은 그 자리에서 Method의 분기 · 반복 블록 `r3`이 접혀 있다는 뜻입니다. 겹쳐 폈으면 `b4/b9/r3`입니다. 이 자리의 접기 영역(`SiteFold`, Method에서 복사한 것 포함)은 자리마다 id가 다르므로 경로 없이 적습니다.
	- 표시가 없는 경로는 아직 접힘과 접기 영역을 가져오지 않은 자리로, Method의 접힘과 접기 영역으로 그립니다. `editor`의 세션은 문서를 받거나 뷰 상태 · 내용이 바뀔 때마다, 그려지는 경로 가운데 표시가 없는 것에 그 순간의 Method 접힘을 복사하고 Method의 접기 영역을 `SiteFold`로 복사합니다(`settleSiteFolds`, 1.6). 접기 영역의 복사는 내용을 바꾸므로, 호출 블록을 펼 때 일어나면 그 펴 보기와 실행 취소 한 단계가 되고([[0048-folding-is-undoable|ADR-0048]]), 명령이나 실행 취소 · 다시 실행 뒤에 일어나면 그 단계에 묶이며, 문서를 열 때와 보기 모드에서는 단계를 만들지 않습니다 → [[0047-copy-method-folds-at-first-open|ADR-0047]]
	- 호출 대상이 다른 Method로 바뀌면 그 호출 블록을 지나는 경로의 항목을 버립니다(`forgetRetargeted`). 호출 블록이나 Method를 삭제해도 항목은 세션에 남아, 실행 취소하면 접힘이 돌아옵니다. 직렬화할 때는 있는 경로만 기록합니다. 호출 블록을 풀면 그 자리의 접힘을 사본으로 옮깁니다(`foldedAfterInline`).
- 결과 기호를 뷰 상태에 두는 이유는 [[ux-decisions#Q9. 실행 취소의 대상 (R7)|Q9]]에 있습니다. 뷰 상태의 값(접힘 `folded`, 펴 보기 `opened`, 이름 띠 `bands`, 주석 보기 `comments`, 결과 기호)은 모두 실행 취소의 대상입니다 → [[ux-decisions#UN1. 접고 펴기도 실행 취소의 대상|UN1]], [[ux-decisions#UN2. 이름 띠 보기도 실행 취소의 대상|UN2]], [[0048-folding-is-undoable|ADR-0048]]

## 3. 불변식

문서의 불변식(invariant)입니다. 명령이 새 문서를 만들 때마다(사후 조건), 그리고 파일을 역직렬화할 때마다 검사합니다. 위반하는 문서는 만들어지지 않습니다 → [[01-architecture#6. 공통 관심사]]

| # | 조건 |
| --- | --- |
| 1 | 다이어그램이 적어도 하나 있다 |
| 2 | 모든 시퀀스는 비지 않는다 |
| 3 | 문서 안의 id(다이어그램, 블록, 분기, 접기 영역)는 모두 다르다 |
| 4 | If는 분기가 둘이다. Case는 분기(default를 포함해)가 적어도 하나 있다. 병렬 처리는 분기가 적어도 하나 있다. Try는 catch가 적어도 하나 있다(finally는 없거나 맨 끝에 하나) |
| 5 | 접기 영역의 `first`와 `last`는 그 시퀀스의 블록이고, `first`가 `last`보다 앞이거나 같다. 한 시퀀스의 접기 영역들은 서로 떨어져 있거나 하나가 다른 하나를 온전히 품는다(부분 중첩되지 않음). 범위가 똑같은 접기 영역은 둘이 없다 |
| 6 | `local` 호출 블록이 가리키는 다이어그램은 있고, 그 헤더는 Method다 |
| 7 | 헤더도 주석도 내용도 없는 다이어그램(헤더와 주석이 없고 본문이 빈 블록 하나)은 문서에 다이어그램이 그것 하나일 때만 있다 |
| 8 | 다이어그램의 `width`는 있으면 1 이상 1,000,000 이하의 정수다 |
| 9 | 다이어그램의 `position`은 있으면 `x` · `y`가 0 이상 1,000,000 이하의 정수다 |
| 10 | 블록은 200겹까지 중첩된다. 블록을 품은 제어 블록과 접기 영역을 하나씩 한 겹으로 센다 |

- 10은 문서를 재귀로 순회하는 코드(읽기 · 검사 · 레이아웃 · 렌더링)가 호출 스택을 넘지 않게 합니다(`model/nesting.ts`의 `maxNesting`). Structorizer 파일의 읽기와 같은 값입니다.
- 7은 "헤더도 내용도 없는 다이어그램은 자동으로 사라진다"([[05-editing-commands#여러 다이어그램의 배치]])를 불변식으로 기술한 것입니다. 명령이 끝날 때 그런 다이어그램을 삭제해 정규화합니다.
- **헤더 이름의 규칙**(유일함, 비지 않음)은 불변식이 아닙니다. 두 헤더의 이름이 같은지는 문서의 언어에 따라 `headKey`(`model/head-names.ts`) 하나가 정하고, 중복된 헤더 모두는 `clashingHeads`가 줍니다(→ [[0068-duplicate-name-by-language|ADR-0068]]). 다른 도구나 손으로 수정한 파일에는 이름이 중복된 헤더가 있을 수 있고, 그런 파일도 열어야 하기 때문입니다([[03-block-rules#Event 헤더]]). 이름을 바꾸는 명령이 사전 조건 검증으로 중복되는 이름을 거부할 뿐이고, 중복된 헤더는 화면에 표시해 알립니다.
- 파일을 열 때 1~10을 위반하면 "편집할 수 없다"고 알리고 원본은 건드리지 않습니다. 자동 복구하지 않습니다.

**그리는 양의 한도**(`layout/drawn-size.ts`): 작은 문서도 Method 하나를 수천 곳에 펴 보이면 그림이 커집니다. 레이아웃 전에 그릴 양을 셉니다. 블록과 접기 영역은 하나에 1, 텍스트는 100자에 1이고, 호출 블록에는 호출하는 Method의 이름도, 펴 보인 호출 블록에는 그 Method의 블록도 셉니다. 한도(`maxDrawnSize`)는 20,000입니다. 이만큼을 Chromium이 여는 데 약 2초가 걸립니다(2026-12-27, 개발 PC).

| 넘은 것 | 하는 일 |
| --- | --- |
| 펴 보인 호출 블록이 더 그리는 양, 또는 펴 보인 곳까지 센 중첩(200겹) | 모두 접은 채로 읽는다(`view.opened`를 비움). 내용은 그대로다. 파일 · 링크 · 백업에 모두 적용한다 |
| 내용 자체의 양(`contentSize`) | 공유 링크와 붙여넣은 문서는 열지 않는다([[06-web#3. 공유 URL과 보기 모드]]). 파일은 사용자의 작업일 수 있으므로 크기와 상관없이 연다 |

## 4. 편집 명령

명령은 모두 **문서의 내용을 받아 새 내용을 반환하는 순수 함수**입니다(커맨드 패턴). 실행 흐름은 아래 시퀀스 다이어그램과 같습니다.

```mermaid
sequenceDiagram
    participant E as editor
    participant C as 편집 명령
    participant V as 불변식 검사
    participant H as undo 스택
    E->>+C: command(content, args)
    alt 사전 조건 불만족
        C-->>E: { ok: false, reason }
        Note over E: 아무것도 바꾸지 않고 이유를 알림
    else 새 content를 만듦
        C->>+V: check(새 content)
        alt 위반 (명령의 버그)
            V-->>C: 위반
            C-->>E: 새 content를 버리고 보고서 로그에 남김
        else 통과
            V-->>-C: 통과
            C-->>-E: { ok: true, content, touched }
            E->>+H: push(앞의 Doc)
            H-->>-E: 넣음
            Note over E: touched로 다음 선택을 정하고 다시 그림
        end
    end
```

UML 시퀀스 다이어그램입니다. 실선 화살표는 호출, 점선 화살표는 반환, `alt`는 조건 분기, 세로 막대는 실행 중(activation)입니다. 뷰 명령(4.2)은 편집 명령과 불변식 검사를 거치지 않고, 뷰 상태(접힘 · 펴 보기, 이름 띠, 주석 보기, 결과 기호)가 값으로 달라졌을 때만 앞의 `Doc`을 undo 스택에 push합니다.

```ts
type Command<A> = (content: Content, args: A) => Result;
type Result =
  | { ok: true; content: Content; touched: Id[]; note?: Note }  // touched: 새로 생기거나 바뀐 노드의 id. 명령 뒤의 선택을 editor가 정하는 데 쓴다
  | { ok: false; reason: Reason };                   // 사전 조건 불만족. 아무것도 바꾸지 않고 이유를 알린다 ("막지 않고 알린다")
type Reason = { code: ReasonCode; node?: Id };       // node: 이유가 가리키는 노드. editor가 code를 카탈로그의 문장으로 바꾼다
type Note = { kind: 'checkCondition'; node: Id };  // 성공한 뒤 editor가 알릴 것
type Target =                                        // 명령이 적용되는 곳. editor가 선택을 이것으로 변환해 전달한다
  | { kind: 'blocks'; first: Id; last: Id }          // 한 시퀀스 안의 연속 범위 (순서는 아무래도 됨). 시퀀스는 따로 적지 않고 블록에서 찾는다
  | { kind: 'fold'; fold: Id };                      // 접기 영역 전체
type Place = { to: Id; side: 'after' | 'before'; inside?: Id | null };  // 블록을 놓는 위치 (4.3)
```

삽입 · 붙여넣기 명령(`insertBlock` · `paste` · `insertCall` · `insertNamedCall` · `newMethodAndCall`)은 놓는 곳을 `Target`이 아니라 위치(`Place`)로 받습니다. `moveTo`는 옮길 대상을 `Target`으로, 놓는 곳을 위치로 받습니다. 선택에서 위치를 정하는 것은 `editor`입니다([[03-editor#3.5 조작 규칙의 표를 구현하는 곳]]). `to`가 빈 블록이면 새 블록이 그 자리를 대신하고(처리 블록 삽입은 내용을 바꾸지 않음), `besideEmpty`이면 빈 블록을 남기고 그 곁에 놓습니다.

- **바꿀 것이 없으면** `ok: true`에 받은 `content`를 그대로(같은 객체) 반환합니다(예: 빈 블록에 처리 블록 삽입, 같은 텍스트로 편집). `editor`는 같은 객체이면 undo 스택에 넣지 않습니다.
- `ReasonCode`는 `notFound` · `wrongKind` · `notContiguous` · `unsupported` · `alreadyEmpty` · `atTop` · `atBottom` · `atLeftmost` · `atRightmost` · `notInBranch` · `defaultBranchFixed` · `tooFewBranches.<종류>`(남길 최소 분기 수에 도달: `tooFewBranches.case` · `tooFewBranches.parallel` · `tooFewBranches.try`) · `ifBranchesFixed` · `emptyLabel` · `defaultLabelFixed` · `cannotWrapWithProcess` · `noControlBlock` · `notConvertible` · `emptyClip` · `intoItself`(끌어 놓은 블록을 그 안쪽에 놓음) · `noHead`(헤더가 없는 다이어그램의 이름을 편집함) · `emptyHeadName` · `duplicateHeadName`(헤더의 이름이 비거나 다른 헤더와 중복됨) · `methodHasCallers`(호출하는 호출 블록이 있는 Method를 Event로 바꿈) · `lastDiagram`(하나뿐인 다이어그램을 삭제함) · `foldExists`(같은 범위의 접기 영역이 이미 있음) · `foldsCross`(접기 영역이 다른 접기 영역의 끝에 걸침) · `notCallable`(같은 문서의 Method를 호출하지 않는 호출 블록을 펴 보거나 풂) · `emptyCallName`(입력한 호출 이름을 비움) · `recursiveMethod`(자기를 호출하는 Method를 풀어 넣고 지움) · `noCallers`(호출하는 곳이 없는 Method를 풀어 넣고 지움)입니다. `askConvertIfToCase`는 If에 분기를 삽입하면 돌아오는 거절입니다. `editor`는 If에서 `insertBranch`를 호출하지 않고 묻지 않은 채 `convertIfToCase`로 바꾼 뒤 분기를 삽입합니다([[ux-decisions#MD4. If ↔ Case는 묻지 않는다|MD4]]).
- `Note`: `checkCondition`은 If의 분기를 맞바꾼 뒤 조건을 고치라고 알리게 합니다. Case에 분기가 하나 남아도 묻지 않습니다(If로는 `convertCaseToIf` 명령으로 → [[ux-decisions#MD4. If ↔ Case는 묻지 않는다|MD4]]).
- **undo 스택은 `core`가 아니라 `editor`에 있습니다**(`core`에는 history가 없음). 명령은 새 내용을 반환할 뿐이고, `editor`가 앞의 `Doc`(내용과 뷰 상태)을 스택에 저장합니다. 500단계까지 두고 그보다 오랜 것은 버립니다 → [[03-editor#2. 상태와 선택]]
- 새 id가 드는 명령은 id 생성기를 인자(`ids`)로 받습니다(1.7).
- 명령 안에서 시퀀스(`Seq`)는 따로 id가 없으므로 그 주인(다이어그램 · 분기 · 반복 블록)의 id로 가리킵니다.

- 명령 하나가 undo 한 단계입니다. 감싸기, 풀기, 새 Method로 빼기처럼 여러 노드를 바꾸는 명령도 원자적으로 한 단계입니다.
- 명령이 끝나면 불변식을 검사합니다. 위반하면 그것은 명령의 버그이므로, 새 내용을 버리고(롤백) 문제 알리기 보고서의 로그에 남깁니다.
- 명령이 끝난 뒤의 선택은 `editor`가 정합니다. `commit`의 기본 규칙이 `touched`를 선택하므로 **`touched`의 순서가 계약입니다**: 첫 id의 종류가 선택의 종류를 정합니다. 블록이면 `touched`의 블록들(한 시퀀스에 있으면 범위 하나, 아니면 첫 블록), 분기면 그 분기의 라벨, 다이어그램이면 그 헤더(없으면 첫 블록), 접기 영역이면 그 영역 전체입니다. 그래서 명령은 선택해야 할 것을 맨 앞에 둡니다(예: 새 다이어그램과 호출 블록이면 다이어그램이 앞, `touched`의 둘째를 읽는 명령도 있음). 비어 있으면 선택은 그대로입니다 → [[04-navigation-and-selection#키보드로 이동하고 삽입하기|명령 뒤의 선택]], [[03-editor#2.3 명령 뒤의 선택]]
- 명령 안에서 명령 둘을 이어 한 단계로 만들 때는 `andThen(first, next, touched)`로 합성합니다. `first`가 거절하면 그것이 결과이고, 아니면 `first`의 결과로 `next`를 실행해 그 결과를 반환합니다(`next`의 거절도 결과). `touched`는 어느 쪽의 `touched`를 쓸지입니다: `'next'`(기본)는 `next`가 만든 것, `'first'`는 `first`가 한 것. 합성은 순수 함수의 합성이라 불변식 검사와 렌더링이 한 번이고 undo 한 단계입니다(예: 빈 default 칸에 텍스트를 입력하면 `addDefaultBranch` 뒤 `editText`).
- 명령의 표시 이름과 키 바인딩, 메뉴는 명령 레지스트리(`CommandRegistry`) 하나에서 생성됩니다 → [[0033-command-list-for-shells|ADR-0033]]

### 4.1 내용을 바꾸는 명령

| 묶음 | 명령 | 규칙 |
| --- | --- | --- |
| 블록 | 삽입 (위 · 아래 · 빈 블록 위치) | [[04-navigation-and-selection#키보드로 이동하고 삽입하기]] |
| | 삭제 | 줄이 비게 되면 빈 블록 하나를 남긴다 |
| | 복사 · 잘라내기 | 복사(`copy`)는 내용을 바꾸지 않으므로 명령이 아니라, 범위의 블록(과 범위 안의 접기 영역)을 클립으로 반환하는 함수다. 잘라내기(`cut`)는 삭제의 결과에 그 클립을 더해 반환한다 |
| | 텍스트 편집 | 블록의 `text`, 호출 블록의 `args` · `result`, 헤더, 분기 라벨, 접기 영역 이름. If의 분기 라벨을 비우면 `label`을 지워 기본 라벨("참" · "거짓")로 돌아간다. Case의 분기 라벨은 비울 수 없고(`emptyLabel`), default의 라벨은 편집하지 않는다(`defaultLabelFixed`) |
| | 주석 편집 (`editComment`) | 블록이나 다이어그램의 `comment`를 바꾼다. 빈 줄뿐인 텍스트면 필드를 없앤다. CRLF는 LF로 바꾸고 그 밖에는 텍스트를 유지한다. 분기 · 접기 영역(펴 보인 곳의 것도)이면 `unsupported`, 같은 주석이면 바뀌는 것이 없다. `touched`는 그 블록이나 다이어그램 → [[01-requirements#^r-blk\|R-BLK-17]] |
| | 좌우 이동 | [[05-editing-commands#이동\|이동]]. 왼쪽 · 오른쪽으로 옮기는 것은 분기이고, 어느 분기인지는 `editor`가 정해 `moveBranch`를 실행한다(아래 "분기"). 위 · 아래 이동도 `core`의 명령이 따로 없고, `editor`가 놓을 위치를 정해 `moveTo`로 실행한다 → [[03-editor#2.2 이동]] |
| | 위치를 지정해 이동 (`moveTo`: 드래그 앤 드롭, 위 · 아래 이동 키) | 블록을 문서의 아무 블록 곁으로 옮긴다. id는 그대로이고 이웃 제어 블록 안으로도 들어간다. 빈 시퀀스에는 빈 블록을 남기고, 놓은 곳이 빈 블록이면 그것을 바꾼다. `besideEmpty`이면 빈 블록을 남기고 그 곁에 놓는다. 제자리에 놓으면(`inside`를 지정했으면 속하는 접기 영역까지 같으면) 바뀌는 것이 없고, 자기 안쪽에 놓으면 `intoItself`로 거절한다 |
| | 붙여넣기 | [[05-editing-commands#붙여넣기]]. 새 id를 받는다. 클립이 Method의 헤더 텍스트(`names`)를 가지고 있으면 호출 블록은 이 문서에서 괄호 안까지 같은 Method를, 없으면 이름이 같은 Method가 하나뿐일 때 그것을 호출하고(`methodLike`), 그 밖에는 그 이름의 `named`가 된다([[0068-duplicate-name-by-language\|ADR-0068]]). 이름이 없으면 id가 같은 Method를 호출하고, 없으면 빈 이름의 `named`(불변식 6) |
| | 다이어그램 붙여넣기 (`pasteDiagram`) | 복사한 다이어그램을 새 다이어그램으로 넣는다. `after`의 다이어그램이 같은 종류면 그 바로 뒤, 아니면 그 종류의 맨 뒤다. 헤더의 이름이 중복되면 이름 뒤에 번호를 붙인다(`sort 2`, 괄호 안은 그대로). 주석과 정한 폭도 복사한다. 자기를 호출하던 호출 블록은 새 다이어그램을 호출하고, 다른 호출은 붙여넣기와 같다 → [[ux-decisions#HC1. 헤더에서 복사하면 다이어그램\|HC1]] |
| | 감싸기 | [[05-editing-commands#감싸기 · 풀기]]. 블록은 반복 · 무한 반복의 본문, If의 참 분기, Case · 병렬 처리의 첫 분기, Try의 try 본문으로 들어간다(병렬 처리의 둘째 분기, Try의 catch는 빈 블록 하나). 새 블록의 텍스트는 비어 있고(`editor`가 바로 편집을 연다), 새 Case의 분기는 `1` · `2` · default다(새로 삽입한 Case도 같음). 처리 · 탈출 블록으로는 감싸지 않는다(`cannotWrapWithProcess`) |
| | 풀기 (제어 블록) | 내용이 있는 분기를 순서대로 이어 붙인다. Try는 try 본문의 블록만 남기고 catch · finally는 버린다 |
| | 풀기 (호출 블록, `inlineCall`) | Method의 블록을 새 id로 깊은 복사해 그 위치에 인라인한다. 이 자리의 접기 영역(`via`가 `[]`)은 보통 접기 영역이 되고(Method의 접기 영역과 걸치거나 같은 범위면 버린다. 그 자리가 Method의 접기 영역을 이미 복사했으면(`ownRegions`, [[0047-copy-method-folds-at-first-open\|ADR-0047]]) Method의 접기 영역은 들어오지 않고 이 자리의 것만 들어온다), 더 안쪽 경로의 것은 그 안쪽 호출 블록의 사본에 한 단계 짧은 `via`로 옮긴다. 같은 문서의 Method를 호출하지 않으면(`named`) `notCallable`. `touched`는 들어온 블록들이고, 원래 id → 사본 id의 표(`renamed`)도 반환한다(`editor`가 뷰 상태를 옮기는 데 쓴다) |
| | Method 풀어 넣고 지우기 (`inlineMethod`) | Method를 호출하는 `local` 호출 블록마다 문서 순서로 `inlineCall`을 하고(자리마다 `ownRegions`를 따로 묻는다) 그 Method 다이어그램을 지운다. undo 한 단계([[01-requirements#^r-edit\|R-EDIT-27]]). 다이어그램이 없으면 `notFound`, Method가 아니면 `wrongKind`, 그 Method 안에 자기를 호출하는 호출 블록이 있으면 `recursiveMethod`(서로 호출하는 Method는 거절하지 않음), 호출하는 호출 블록이 없으면 `noCallers`. `touched`는 자리마다 들어온 블록들(문서 순서)이고, 자리마다 바뀐 호출 블록 · 들어온 블록 · `renamed`의 목록(`sites`)도 반환한다(`editor`가 자리마다 뷰 상태를 옮기고 선택을 고르는 데 쓴다) |
| | 새 Method로 빼기 (`extractMethod`) | 한 시퀀스에 이어진 블록(또는 접기 영역 하나)이 새 Method의 본문이 되고, 그 위치에 그 Method를 호출하는 `local` 호출 블록 하나가 남는다(인자 · 결과는 빈 채, 이름에 괄호가 있으면 인자를 채움). 새 Method는 뺀 Method 바로 뒤, Event나 헤더 없는 다이어그램에서 뺐으면 Method의 맨 뒤에 놓인다([[ux-decisions#XM1. 새 Method의 자리\|XM1]]). 이름은 `Method n`, 접기 영역 하나를 뺐으면 그 이름(새 이름이 될 수 있을 때)이고 그 접기 영역은 없어진다. 범위 안의 접기 영역은 따라가고, 범위를 품은 것은 호출 블록을 품으며(규칙 F), 범위의 경계에 걸친 것은 없애고 그 수(`removedFolds`)를 반환한다. 안의 호출 블록은 호출하던 대상을 그대로 호출한다(재귀 포함). `touched`는 새 다이어그램, 호출 블록 |
| 분기 | 분기 삽입 · 삭제 · 맞바꾸기 | [[03-block-rules#Case 블록]], [[05-editing-commands#이동]], [[04-navigation-and-selection#분기 라벨 선택]]. 병렬 처리의 새 분기는 라벨 없이 빈 블록 하나를 담고, 분기가 둘뿐이면 삭제하지 않는다(`tooFewBranches.parallel`). Case의 default가 아닌 분기는 하나까지 줄인다(`tooFewBranches.case`). default는 삭제하지 않고 항상 맨 오른쪽(배열의 맨 뒤)에 있다("default 오른쪽에 분기 삽입"은 default 바로 왼쪽에 삽입). 새 분기는 빈 블록 하나를 담고, 그 Case에서 아직 쓰지 않은 가장 작은 양의 정수를 라벨로 받는다. Try의 catch는 Case의 분기처럼 삽입 · 삭제 · 맞바꾸기를 하고(새 catch는 라벨이 비어 있음), 하나뿐이면 삭제하지 않는다(`tooFewBranches.try`). finally는 맞바꾸지 않고 늘 맨 끝이며("finally 뒤에 삽입"은 마지막 catch 뒤), 삭제하면 `finally`가 `null`이 된다 |
| | default 분기 달기 (`addDefaultBranch`) | default가 없는 Case에 빈 default 분기를 단다([[ux-decisions#CD1. default가 없는 Case\|CD1]]). 렌더링해 둔 빈 default 칸에 텍스트를 적거나 삽입하면 `editor`가 그 편집과 함께 undo 한 단계로 실행한다 |
| | finally 달기 (`addFinally`) | finally가 없는 Try에 빈 블록 하나를 담은 finally를 단다. Try가 아니거나 finally가 이미 있으면 `wrongKind`. `touched`는 새 finally, 그 빈 블록 → [[01-requirements#^r-blk\|R-BLK-16]] |
| | If 분기 맞바꾸기 | 분기의 id는 블록을 따라가고, 라벨은 제자리(참 · 거짓 슬롯)에 남는다. 조건은 바꾸지 않고 `checkCondition`으로 알린다 |
| | If를 Case로 · Case를 If로 바꾸기 | 어느 쪽도 바꿀지 묻지 않는다. 분기 라벨을 선택하고 분기를 삽입하려 한 If는 `editor`가 Case로 바꾼 뒤 분기를 삽입하고 상태 표시줄에 알린다(undo 한 단계). 분기를 삭제해 default가 아닌 분기가 하나만 남은 Case는 Case로 남고, If로 바꾸려면 "Case를 If로 바꾸기" 명령을 쓴다(그 분기 하나와 default가 있어야 하고, 아니면 `notConvertible`) → [[ux-decisions#MD4. If ↔ Case는 묻지 않는다\|MD4]]. If → Case는 참 분기가 첫 분기(라벨이 없으면 `1`), 새 빈 분기가 둘째, 거짓 분기가 default(라벨은 버림)가 된다. Case → If는 그 분기가 참(라벨도), default가 거짓이 된다. 블록과 분기의 id, 블록의 주석은 그대로다. 텍스트를 옮기는 법은 미결정 |
| 호출 | 호출 블록 삽입 (`insertCall`) | 같은 문서의 Method를 호출하는 호출 블록을 삽입한다(빈 블록이면 그것을 바꾼다). `args`는 그 Method의 괄호 안 텍스트로 시작하고 `result`는 빈 채다. Method가 아니면 `wrongKind`. `touched`는 새 호출 블록 |
| | 새 Method를 만들고 호출 (`newMethodAndCall`) | 빈 Method(놓는 위치는 새 다이어그램과 같고 `after`는 선택한 요소가 있는 다이어그램)와 그것을 호출하는 호출 블록을 undo 한 단계로 만든다. 이름을 전달하면 헤더 이름의 규칙으로 검사한다(`emptyHeadName` · `duplicateHeadName`). `touched`는 새 다이어그램, 새 호출 블록 |
| | 호출할 것 바꾸기 (`setCallTarget`) | `target`을 바꾸고 `args` · `result`는 남긴다. 다만 `args`가 비어 있으면 새 Method의 괄호 안 텍스트로 채우고, 호출 위치의 접기 영역(`siteFolds`)은 비운다(이전 Method의 블록을 가리키므로). Method가 아니면 `wrongKind`, 이미 호출하는 Method면 바뀌는 것이 없다. 이름을 적어 호출하게 바꾸는 것은 `nameCallTarget`(이 자리의 접기 영역은 없어진다) |
| | 이름을 입력하는 호출 블록 삽입 (`insertNamedCall`) | `named` 대상의 호출 블록을 삽입한다([[01-requirements#^r-blk\|R-BLK-08]]). 이름은 한 줄, 앞뒤 공백 없이. 보통 빈 이름으로 넣고 `editor`가 이름 칸을 연다 |
| | 인자 · 결과 · 이름 편집 (`editCall`) | 이름(`name`)은 `named` 대상에만 기록한다(아니면 `wrongKind`). 한 번 적은 이름을 비우면 `emptyCallName`. 인자가 없던 호출에 인자를 적으면 이름 끝의 빈 괄호는 뗀다(`reset()`에 `now` → `reset(now)`) |
| | Method 만들기 (`makeMethod`) | `named` 호출 블록에서 헤더가 `이름(인자)`(인자가 비면 적은 이름 그대로, `reset()`이면 `reset()`)이고 본문이 빈 블록 하나인 Method를 만들고(놓는 위치는 새 다이어그램과 같고 `after`는 호출 블록의 다이어그램), 그 Method를 뜻하는 `named` 호출 블록을 모두 그 Method의 `local`로 바꾼다(빈 `args`는 괄호 안 텍스트로 채우고 `siteFolds`는 비움). undo 한 단계([[01-requirements#^r-edit\|R-EDIT-26]]). 호출이 뜻하는 Method가 이미 있으면 만들지 않고 그것에 잇는다. 무엇을 뜻하는지는 `methodForCall`이 정한다: 이름이 같고(끝의 빈 괄호는 견주지 않음), 오버로딩이 있는 언어에서는 인자 수까지 같은 것. 인자도 괄호도 없는 호출은 이름이 같은 Method가 하나뿐이면 그것이다([[0068-duplicate-name-by-language\|ADR-0068]]). `named`가 아니면 `wrongKind`, 이름이 비거나 같은 이름의 Event가 있으면 `emptyHeadName` · `duplicateHeadName`. `touched`는 Method, 그다음 이은 호출 블록들 |
| 다이어그램 | 새 다이어그램 (Event · Method) | `after`(선택한 요소가 있는 다이어그램)가 같은 종류면 그 바로 뒤, 종류가 다르거나 없으면 그 종류의 맨 뒤다. 새 다이어그램을 만드는 명령은 모두 이 규칙(`insertDiagramAt`)을 쓴다([[ux-decisions#NP1. 새 다이어그램의 자리\|NP1]]) |
| | 삭제 | 이 Method를 호출하던 호출 블록을 보이던 이름의 `named`로 바꾼다 |
| | 헤더 달기 · 제거 · 종류 바꾸기 | 제거하면 호출하던 호출 블록이 보이던 이름의 `named`가 된다. 호출하는 호출 블록이 있는 Method는 Event로 바꿀 수 없다 |
| | 헤더 이름 편집 | 중복되거나 빈 이름은 받지 않는다. 호출 블록은 id로 가리키므로 따로 수정할 것이 없다. 괄호를 삭제하거나 괄호 안을 비우면 호출하는 호출 블록의 `args`를 비운다([[ux-decisions#CB18. 빈 괄호의 Method는 받는 것이 없다\|CB18]]) |
| | 순서 바꾸기 | Event는 Event끼리, Method는 Method끼리 |
| | 폭 정하기 · 자동 폭으로 (`setDiagramWidth`) | `width`를 양의 정수로 두거나 `null`이면 키를 없앤다(자동 폭). 양의 정수가 아니면 `unsupported`, 같은 값이면 바뀌는 것이 없다. 가장 좁은 폭(`smallestDiagramWidth`)은 검사하지 않는다(`editor`가 끄기를 거기서 멈춤). `touched`는 그 다이어그램. 다이어그램을 붙여 넣으면 `width`도 따라간다 → [[ux-decisions#LT3. 다이어그램의 폭을 끌어 정한다\|LT3]] |
| | 자리 정하기 · 자동 배치로 (`setDiagramPositions` · `clearDiagramPositions`) | `setDiagramPositions`는 주어진 다이어그램들의 `position`을 한 번에 바꾸고, 자리가 있는 다이어그램 가운데 가장 작은 x · y가 0이 되게 모두를 옮긴다. 같은 값이면 바뀌는 것이 없다. 겹침은 검사하지 않는다(`editor`가 `resolveDiagramOverlaps`로 푼 자리를 넘김). `clearDiagramPositions`는 모든 `position`을 지우고, 이미 없으면 거절한다. 다이어그램을 붙여 넣으면 `position`은 따라가지 않는다 → [[ux-decisions#DG1. 다이어그램을 끌어 옮긴다\|DG1]] |
| 접기 영역 | 만들기 (`makeFold`) | [[06-folding#접기 · 펼치기]]. 한 시퀀스의 연속 범위에 `FoldMark`를 붙인다. 이름은 없이 시작한다(`editor`가 바로 이름 칸을 연다). 같은 범위가 이미 있으면 `foldExists`, 다른 접기 영역의 끝에 걸치면 `foldsCross`(불변식 5). `touched`는 새 접기 영역 |
| | 펴 보인 곳의 접기 영역 만들기 (`makeSiteFold`) | [[06-folding#펴 보인 곳의 접기 영역]]. 가장 바깥 호출 블록의 `siteFolds`에 `via` 경로와 함께 둔다. Method는 바뀌지 않는다. 두 끝이 Method의 다른 줄이면 `notContiguous`, 같은 자리의 접기 영역(Method에서 복사한 것 포함)과 같은 범위면 `foldExists`, 끝이 걸치면 `foldsCross`. Method의 접기 영역은 그 자리에 그려지지 않으므로 검사하지 않는다 |
| | 풀기 (`removeFold`) | 접기 영역(펴 보인 곳의 것도)과 그 이름을 없앤다. 블록은 그대로다. `touched`는 그 영역의 처음과 끝 블록 |
| | 이름 편집 (`renameFold`, 텍스트 편집 `editText`) | 이름을 바꾼다. 빈 이름은 이름을 지워 기본 이름이 다시 보이게 한다 |
| 문서 설정 | 블록 텍스트의 언어, 그림 문구의 언어, If 분기 라벨, 테마, 헤더 모양, 텍스트를 외곽선으로 저장 | |
| 문서 | 새 문서 | 헤더 없는 다이어그램 하나와 빈 블록 하나. 설정은 `textKind: 'plain'`, `theme: 'default'`, 헤더 모양은 사용자가 마지막에 고른 것(없으면 `'title'` → [[ux-decisions#HS1. 머리 모양을 기억하고 기본은 제목처럼\|HS1]]), 그림 문구의 언어는 만든 사람의 화면 언어([[0041-drawing-locale-in-document\|ADR-0041]]). 뷰 상태는 이름 띠 켬, 주석 보기 켬, 결과 기호 `←` |

### 4.2 보기 명령

뷰 상태(`View`)만 바꿉니다. 아래의 명령은 하나가 undo 한 단계입니다. 어느 것이든 dirty 표시("저장 안 됨")는 뜹니다(보기 모드에서는 둘 다 없음) → [[0048-folding-is-undoable|ADR-0048]]

| 명령 | 규칙 |
| --- | --- |
| 접기 · 펴기 | 적용되는 곳은 [[06-folding#접기 · 펼치기]] |
| 모두 접기 · 모두 펴기([[01-requirements#^r-edit\|R-EDIT-17]], `P2`) | 아직 없습니다 |
| 호출 블록 펴 보기 · 접기 | [[06-folding#호출 블록 펴 보기]] |
| 이름 띠 켜고 끄기 | |
| 주석 보기 켜고 끄기 ([[01-requirements#^r-lay\|R-LAY-12]]) | |
| 결과 기호 바꾸기 | |

### 4.3 규칙 F: 접기 영역의 범위가 시퀀스 밖으로 나갈 때

블록을 삭제하거나 시퀀스 밖으로 이동하면, 그 블록을 `first`나 `last`로 가리키던 접기 영역은 **남은 블록으로 줄어듭니다**. 범위 안의 블록이 모두 나가면 접기 영역은 사라집니다. 범위의 처음과 끝 **사이**에 삽입한 블록은 범위에 포함됩니다. 펴 보인 곳의 접기 영역과 같은 규칙입니다([[06-folding#펴 보인 곳의 접기 영역]]).

이동 · 감싸기 · 풀기 때의 접기 영역:

- **이동(`moveTo`: 드래그 앤 드롭과 이동 키) · 잘라내기 · 붙여넣기:** 범위 안에 온전히 든 접기 영역은 블록과 함께 갑니다. 같은 시퀀스 안의 `moveTo`는 빼고 넣는 두 단계로 나누지 않고 한 번에 계산합니다(`moveWithin`). 빼기만 한 중간 상태에서 두 접기 영역의 범위가 같아지면, 결과에서는 서로 다를 영역 하나가 사라지기 때문입니다(불변식 5).
- **놓는 위치(`Place`: 삽입 · 붙여넣기 · `moveTo`):** 블록 `to`와 방향 `side`, 그리고 그 가장자리에서 블록을 받는 접기 영역 `inside`(놓인 블록을 포함하는 가장 안쪽 접기 영역)입니다. `inside`와 그것을 포함하는 영역은 함께 넓어지고, 그 안쪽 · 옆의 영역은 넓어지지 않으며, `null`이면 어느 영역도 넓어지지 않습니다. 생략하면 `to`를 포함하는 영역이 그대로 포함합니다. 놓은 자리가 어떤 영역의 블록 사이면 `inside`와 관계없이 그 영역이 포함합니다 → [[0054-command-target-resolution|ADR-0054]]
- **감싸기:** 범위 안의 접기 영역은 블록과 함께 새 제어 블록 안으로 들어갑니다. 범위와 똑같은 접기 영역은 밖에 남아, 이제 새 제어 블록 하나를 묶습니다.
- **풀기:** 안의 접기 영역은 블록과 함께 밖으로 나옵니다.

범위의 **바로 앞이나 바로 뒤**에 삽입한 블록은 **선택한 것을 따릅니다**. 영역 안의 블록을 선택해 삽입했으면 영역에 묶고(중첩된 영역이면 그 블록을 담은 영역 모두), 영역 전체(이름 띠, 접힌 칸)를 선택해 삽입했으면 묶지 않습니다. `editor`가 선택에서 위치의 `inside`를 정하고, 영역 전체를 선택했으면 그 영역을 포함하는 영역이 됩니다([[ux-decisions#TG1. 겹친 접기 영역의 곁은 키와 드롭이 같다|TG1]]). → [[ux-decisions#MD1. 접기 영역의 끝에 넣은 블록|MD1]]

### 4.4 텍스트 편집과 undo

인라인 에디터(텍스트 입력 요소)를 열고 닫을 때까지가 **명령 하나, undo 한 단계**입니다. 칸을 닫을 때 `editor`가 텍스트 편집 명령을 한 번 실행합니다. 텍스트가 처음과 같으면 실행하지 않습니다. 명령이 연 칸이면 `editor`가 그 텍스트 편집을 그 명령의 undo 단계에 합쳐 명령과 텍스트가 한 단계가 됩니다(만든 직후의 칸, 새 Method로 빼기의 이름 칸, 호출 대상을 이름 입력으로 바꾼 칸. [[ux-decisions#UN3. 만든 직후 입력한 텍스트는 만들기와 한 단계|UN3]], [[ux-decisions#UN4. 명령이 연 인라인 에디터의 입력은 그 명령과 한 단계|UN4]], [[03-editor#3.4 텍스트 편집]]). `core`의 명령은 그대로이고 합치는 것은 undo 스택을 가진 `editor`의 일입니다. 칸이 열려 있는 동안의 되돌리기는 그 입력 요소의 자체 undo가 담당하고 모델은 관여하지 않습니다 → [[05-editing-commands#실행 취소]] → [[ux-decisions#MD2. 글자 고치기의 실행 취소 단위|MD2]]

## 5. 직렬화

모델과 JSON 사이의 직렬화 · 역직렬화입니다. 모양은 [[01-file-format#3. 모델 JSON]]에 있습니다.

- 1장의 타입을 그대로 JSON으로 매핑합니다. `Doc.content`의 `settings` · `diagrams`가 맨 위에, `view`가 그 옆에 놓입니다.
- 다른 곳은 시퀀스(`Seq`) 하나입니다. 시퀀스는 언제나 한 주인의 하나뿐인 본문이라 파일에서는 객체를 두지 않고, `blocks`를 주인의 `body`에, `folds`를 주인의 `folds`에 펼쳐 둡니다.
- 객체 키의 순서는 이 문서의 타입에 기술한 순서로 고정합니다(결정적 출력).
- 생략하는 필드: `Diagram.head`(헤더 없음), `Diagram.comment` · 블록의 `comment`(주석 없음), `FoldMark.name`(없음), `Branch.label`(없음), `Case.otherwise`(없음), `Try.finally`(없음), `Call.siteFolds`(빈 목록), `Seq.folds`(빈 목록), `Settings.textOutlines`(끔), `Settings.ifLabels`(그림 문구의 언어의 문구), `Diagram.position`(자동 배치), `Diagram.width`(자동 폭). 그 밖에는 항상 기록합니다.
- 노드별 필드의 표와 예는 [[01-file-format#3.3 노드별 필드]]에 있습니다.

## 미결정 사항

- [ ] If를 Case로, Case를 If로 바꿀 때 텍스트를 옮기는 법(예: Case `key`의 분기 `1` → If의 조건 `key == 1`인가) → 4.1. 정할 때까지 MVP는 조건 텍스트를 그대로 둔다(`src/packages/core/src/commands/branch.ts`)
- [ ] 코드의 fall-through(`break` 없이 다음 분기로 이어지는 `case`)를 모델에 어떻게 담을지 → [[01-requirements#3.6 코드 연동]]
- [ ] 논리 · 물리 뷰([[01-requirements#^r-ide|R-IDE-08]])를 담는 슬롯. 블록에 선택 필드 하나(예: 설명 문장이나 코드 가운데 지금의 `text`가 아닌 쪽)를 더하고, 어느 얼굴을 보이는지는 뷰 상태에 둔다. 필드를 더하는 일이라 지금의 타입 · 레이아웃 · 렌더러의 구조는 바꾸지 않아도 된다. 레이아웃은 보이는 얼굴의 문자를 측정할 뿐이다
