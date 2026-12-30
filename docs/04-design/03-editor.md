---
title: 편집기
tags:
  - design
status: 초안
updated: 2026-12-30
---

# 편집기

편집 화면과 사용자 입력 처리를 정의합니다. 주변 UI 컴포넌트(툴바, 메뉴, 설정 창, 대화창)는 React로 구현합니다. 다이어그램 영역, 선택 오버레이, 키 입력 처리, 텍스트 입력 요소는 React 밖의 TypeScript입니다 → [[0010-ui-framework|ADR-0010]]

코드: `src/packages/editor` (→ [[0036-code-layout|ADR-0036]])

이 문서는 **어떻게 만드는가**를 기술합니다. 무엇이 어떻게 움직여야 하는지(조작 규칙)는 [[02-interaction-rules]], 키는 [[08-keymap]], 모습은 [[09-visual-design]], 웹의 화면 배치는 [[10-screen-layout|화면 배치]]에 있습니다.

## 관련 요구사항

- [[01-requirements#3.2 편집]], 그 가운데 드래그 앤 드롭 [[01-requirements#^r-edit|R-EDIT-09]], 커맨드 팔레트 [[01-requirements#^r-edit|R-EDIT-24]]
- 호출 블록에서 Method 만들기: [[01-requirements#^r-edit|R-EDIT-26]], Method 풀어 넣고 지우기: [[01-requirements#^r-edit|R-EDIT-27]]
- 줌 · 팬: [[01-requirements#^r-lay|R-LAY-03]]
- [[01-requirements#^r-nfr|R-NFR-03]], [[01-requirements#^r-nfr|R-NFR-04]], [[01-requirements#^r-nfr|R-NFR-05]]

## 1. 화면 구성

편집 화면은 **레이어 넷**을 겹쳐 렌더링합니다. 아래 레이어일수록 자주 바뀌지 않습니다.

| 레이어 | 무엇 | 누가 렌더링하나 | 언제 다시 렌더링하나 |
| --- | --- | --- | --- |
| 문서 레이어 | 저장되는 렌더링 결과와 같은 SVG(블록, 텍스트, 접기 영역의 테두리와 이름 띠) | `core`의 렌더러(`layout` → `buildScene` → `toSvg`) → 렌더링 백엔드 → [[0030-swappable-drawing\|ADR-0030]] | 내용이나 뷰 상태가 바뀔 때 |
| 오버레이 레이어 | 선택 하이라이트, 키보드 포커스, 드롭 위치, 펼침 삼각형(`▸` `▾`), 이름이 중복된 헤더의 표시(`dom/name-mark.ts`) | `editor`가 `LayoutResult`의 상자로 렌더링하는 SVG 하나 | 선택 · 드래그 · 포커스가 바뀔 때, 인라인 에디터가 열리거나 닫힐 때 |
| 인라인 에디터 | 텍스트를 편집하는 동안의 `<textarea>` 하나 | `editor` | 편집을 시작 · 끝낼 때 |
| 팝업 레이어 | 컨텍스트 메뉴, 키 힌트, 커맨드 팔레트, 모달 | React | 열고 닫을 때 |

- 문서 레이어와 오버레이 레이어는 같은 좌표계(문서 좌표, px)를 씁니다. 오버레이 레이어는 문서 레이어 위에 같은 크기로 겹친 SVG이고, 저장할 때는 문서 레이어만 씁니다. 그래서 "편집 중에만 뜨는 표시는 저장되는 그림에 넣지 않는다"([[0018-save-as-shown|ADR-0018]])가 구조로 지켜집니다.
- 렌더러와 오버레이가 만든 마크업은 `DOMParser`로 파싱해 요소로 넣습니다(`dom/parse-markup.ts`). 캔버스의 CSS는 문서(창)마다 한 번 `adoptedStyleSheets`로 넣고(`installStyles`), 숨기고 보이는 것은 `ans-is-hidden` 클래스로 합니다. `innerHTML` · `<style>` 요소 · 고정 인라인 스타일은 Obsidian 커뮤니티 플러그인 목록의 자동 검토가 오류로 보므로 쓰지 않습니다 → [[04-obsidian-plugin#6. 배포]]
- 화면 색(라이트 · 다크, 고대비)은 팝업 레이어와 캔버스의 바깥에 적용됩니다. 문서 레이어는 문서의 테마로 렌더링합니다. 오버레이와 인라인 에디터는 종이 위에 렌더링하므로 화면 색이 아니라 테마의 종류(`Theme.kind`: 밝음 · 어두움)를 따릅니다: `CanvasView`가 문서의 테마 설정이 바뀔 때 `editColorsFor(kind)`를 정해 오버레이에 전달하고, 인라인 에디터의 색(테마의 `paper` · `text.primary` · `text.muted`, `edit.field` · `edit.error`)을 캔버스의 CSS 변수로 둡니다 → [[09-visual-design#2. 레이어와 출력]], [[09-visual-design#3.4 화면 색]], [[0044-document-themes|ADR-0044]]
- 오버레이 레이어의 색과 굵기는 시각 디자인의 편집 레이어 토큰(`edit.*`, 밝은 종이용과 어두운 종이용)을 씁니다 → [[09-visual-design#7.1 상태 표]]
- 문서 레이어의 둘레에는 화면에서만 그림자를 두릅니다(모서리 반지름 4px, CSS `box-shadow`). 저장 파일에는 들어가지 않습니다 → [[09-visual-design#원칙 4. 문서는 종이다]]
- 다이어그램 영역은 React 밖의 `CanvasView`(`dom/canvas-view.ts`)입니다(→ [[0010-ui-framework|ADR-0010]]). 문서 · 오버레이 레이어, 줌, 스크롤을 맡고, 세 부분을 둡니다: 입력(`dom/canvas-input.ts`: 키 · 포커스 · 컨텍스트 메뉴 · 포인터 · 더블클릭 · 휠, 3장), 드래그 앤 드롭(`dom/canvas-drag.ts`, 3.2), 인라인 에디터(`dom/inline-editor.ts`, 3.4). 부분들은 DOM 이벤트를 옮길 뿐이고, 정하는 것은 모두 세션이나 명령 목록을 거칩니다.

**컨텍스트 메뉴**(팝업 레이어)는 블록 위의 오른쪽 클릭, `Shift`+`F10`, 메뉴 키(`ContextMenu`)로 엽니다. 규칙 → [[10-screen-layout#컨텍스트 메뉴]]

- 두 부분입니다: 블록 아이콘의 띠(`ui/block-strip.tsx`)와 명령의 목록(`ui/context-menu.tsx`). 둘의 자리는 `placeMenu`가 겹치지 않게 정하고, 창보다 높은 목록은 스크롤합니다. 스크롤되는 목록은 넘친 것을 자르므로 그 하위 메뉴는 창을 기준으로(`position: fixed`) 항목 옆에 놓고 스크롤을 따라 옮깁니다(`ui/dropdown.tsx`) → [[defects#BUG-51|BUG-51]]. 무엇을 보일지는 `ui/context-menu-model.ts`의 `contextMenuModel` 하나가 정합니다 → [[ux-decisions#CM2. 컨텍스트 메뉴에 블록 아이콘의 띠|CM2]]
	- 항목은 명령 목록에서 `CommandSpec.context`에 지금 선택의 종류(`Selection.kind`)가 있고 `when`이 `true`인 명령입니다(5장). 잘라내기 · 복사 · 붙여넣기는 `when`이 이유를 반환해도 비활성으로 보입니다.
	- 순서와 묶음은 메뉴 바(5.1)가 아니라 이 모듈의 표(`lineTable`)를 따릅니다. `context`가 있는데 표에 없는 명령은 구조 묶음의 끝에 옵니다. 그래서 새 명령이 표에서 빠져도 메뉴에는 나옵니다.
	- 띠의 아이콘은 삽입 · 감싸기 명령(`block.insert.*` · `block.insertBefore.*` · `block.wrap.*`)을 실행합니다. 띠를 두는 것은 선택한 것의 아래에 블록을 삽입할 수 있을 때입니다(분기 라벨은 제외).
	- 이름은 `CommandSpec.contextTitle`이 있으면 그것을 씁니다("바깥 While 풀기").
	- 분기 라벨의 이동 단추는 이동 명령의 `inContext`가 고릅니다: 나란히 놓인 분기는 왼쪽 · 오른쪽, 쌓이는 분기(catch)는 위 · 아래, 마지막 분기(default · finally)는 없음.
	- 아이콘에 포인터나 포커스가 있으면 `EditorHandle.previewInsert`로 다이어그램에 삽입할 위치를 표시합니다. 위치는 `dom/insert-preview.ts`가 삽입 명령과 같은 규칙(3.5의 `spotOf`)으로 구하고, 드롭 표시와 같은 모양으로 오버레이에 렌더링합니다.
	- 아이콘의 끌기는 툴바처럼 4px 넘게 움직이면 `startBlockDrag`로 시작하고 메뉴를 닫습니다(3.2).
- 띠는 포인터 위, 목록은 포인터 아래에 둡니다. 아래에 공간이 없고 포인터가 창의 아래쪽 반에 있으면 뒤집습니다(`placeMenu`). 목록과 하위 메뉴는 창 안에 둡니다. 하위 메뉴는 오른쪽에 공간이 없으면 왼쪽으로 열고, 양쪽 모두 없으면 메뉴 위로 겹쳐 엽니다. `role="menu"`인 바깥 상자는 띠와 목록을 함께 감싸는 크기이고(스크린 리더 · 화면 확대기가 메뉴의 위치를 앎), 포인터는 받지 않습니다. 그래서 띠와 목록 사이를 클릭하면 메뉴가 닫힙니다.
- 다이어그램(React 밖)이 오른쪽 클릭 · 키를 받아 선택을 정한 뒤 `onContextMenu`로 열 위치(페이지 좌표)를 알리고, 주변 UI(React)가 메뉴를 렌더링합니다(6장). `Shift`+`F10` · 메뉴 키의 위치는 선택한 것의 아래, 왼쪽 끝에서 최대 24px 안쪽입니다.
- 창 밖으로 나갈 자리면 왼쪽 · 위로 당겨 창 안에 둡니다. 닫으면 키보드 포커스가 다이어그램으로 돌아갑니다.
- 메뉴가 떠 있는 동안 포커스는 메뉴 안에 있습니다. 포인터를 올린 항목이 포커스를 받고, 이동 단추는 명령을 실행한 뒤 포커스를 되찾습니다(명령 실행은 포커스를 다이어그램에 넘김). 포커스를 잃어도 `Esc`는 메뉴를 닫습니다.
- 하위 메뉴는 포인터를 올리거나 클릭하면 열리고, 다른 항목이 포커스를 받으면 닫힙니다. 터치에서는 탭의 클릭으로만 엽니다. 손가락이 닿을 때 열면 하위 메뉴가 손가락 밑에 떠서, 이어지는 클릭이 그 안의 명령을 실행하기 때문입니다.

### 1.1 줌과 팬

- 캔버스는 브라우저의 스크롤 영역(`overflow: auto`)이고, 팬은 그 스크롤입니다(휠, 터치패드, 스크롤바). 따로 손(팬) 도구를 두지 않습니다.
- 줌은 40% ~ 300%, 10% 단위입니다(키는 [[08-keymap]]). 문서 · 오버레이 레이어와 인라인 에디터를 감싼 요소에 배율을 곱하고(CSS `scale`), 줌한 뒤 기준점이 제자리에 남도록 스크롤을 맞춥니다. 기준점은 `Ctrl`+휠이면 마우스 아래, 키 · 메뉴로 했으면 선택한 것(없으면 화면 가운데)입니다. `Ctrl`+휠은 한 칸에 10%입니다.
- 정수가 아닌 배율(줌 × `devicePixelRatio`)에서는 캔버스가 크리스프 도형의 `stroke-width`를 `max(1, round(굵기 × 배율)) / 배율`로 바꿔 선이 정수 장치 픽셀로 그려지게 합니다(`dom/crisp-lines.ts`). 화면에서만 고치며 저장하는 SVG는 그대로이고, 그림을 다시 그리거나 줌 · `devicePixelRatio`가 바뀔 때 다시 맞춥니다 → [[09-visual-design#9.2 배율과 출력]]
- 블록을 선택하고 포인터가 다이어그램(`layout.diagrams`의 상자) 위에 있을 때 굴리는 휠은 50px마다 `↑` `↓` 한 번입니다(줄 단위 · 페이지 단위의 휠은 px로 바꿔 셈). 그쪽에 더 갈 곳이 없거나(`navigation/navigate.ts`의 `hasFurther`. 맨 아래에서 부모 블록으로 되돌아가는 `↓`는 갈 곳으로 치지 않음) 빈 캔버스 위면 브라우저의 스크롤을 그대로 둡니다 → [[ux-decisions#WH1. 마우스 휠|WH1]]. 줌은 뷰 상태라 파일에도 실행 취소에도 들어가지 않습니다(그 브라우저의 환경 설정에도 남기지 않음).
- 선택한 것이 화면 밖으로 나가면 가장 가까운 쪽으로만 스크롤합니다(`scrollIntoView({ block: 'nearest' })`와 같음). 줌 중에는 배율을 곱한 상자로 계산합니다.

### 1.2 다시 렌더링

- 편집할 때마다 문서 전체를 처음부터 다시 계산합니다(→ [[0037-two-pass-full-layout|ADR-0037]], [[02-layout#4. 성능]]). 문서 레이어는 바뀐 요소만 고칩니다(`DocumentLayer`, `dom/document-layer.ts`). 새 렌더링을 앞 렌더링과 요소(SVG의 한 줄)마다 견줍니다. 렌더링 결과는 그룹 안에 요소 하나가 한 줄이고(`toSvg`), 두 줄은 시작 태그에서 숫자를 뺀 열쇠로 짝짓습니다. 편집 아래로 밀린 블록은 열쇠가 같아 기존 요소에 새 좌표만 쓰고(파싱하지 않음), 짝이 없는 줄만 파싱해 넣습니다. 처음 그릴 때와 짝지을 수 없는 내용이면 전체를 다시 그립니다. 결과 DOM은 전체를 다시 파싱한 것과 같습니다([[99-test-list#^t-packages-editor-src-dom-document-layer-test-ts|T-1519]]).
- 선 맞추기(1.1)는 배율이 그대로면 고친 요소에만 하고(`snapCrispElements`), 처음 그릴 때와 배율이 바뀔 때만 문서 레이어 전체에 합니다.
- 큰 문서에서 남는 비용은 브라우저 쪽입니다. 문서의 높이가 바뀌거나 밀린 블록의 좌표를 고치면 브라우저가 SVG의 글자를 다시 배치합니다 → [[03-quality-attribute-scenarios#QA-07 편집 반응 시간|QA-07]]
- 한 프레임에 한 번만 렌더링합니다. 명령이 여럿 이어져도(예: 붙여넣은 뒤 선택) `requestAnimationFrame` 하나로 모읍니다.
- 오버레이 레이어는 선택만 바뀌면 문서 레이어를 건드리지 않고 다시 렌더링합니다. 키로 블록 사이를 오갈 때 문서 레이어를 다시 그리지 않으려는 것입니다. 만든 오버레이의 마크업이 앞과 같으면(호버 · 드래그 중) 다시 넣지 않습니다.
- 오버레이 · 인라인 에디터의 색(1장)은 문서의 테마 설정이 바뀔 때만 다시 정합니다.

## 2. 상태와 선택

`editor`가 기억하는 것은 아래 하나입니다. 파일에 들어가는 것은 `doc`뿐이고, 나머지는 메모리에만 있습니다(→ [[01-architecture#4.3 의존 규칙]]).

```ts
type EditorState = {
  doc: Doc;                       // 내용 + 뷰 상태 → [[01-model]]
  undo: Doc[]; redo: Doc[];       // 내용과 뷰 상태의 스냅숏 → [[0048-folding-is-undoable|ADR-0048]]. 500단계까지
  selection: Selection | null;
  lastSelected: Selection | null; // 선택한 것을 푼 뒤 이동 키를 누르면 이것을 다시 선택. 범위는 focus 블록 하나로 남김
  editing: Editing | null;        // 인라인 에디터가 열려 있으면
  dirty: boolean;                 // 마지막 저장 뒤 내용이나 뷰 상태가 바뀌었는가 (저장 안 됨 표시 ●)
  readOnly: boolean;              // 보기만 함 (웹: 같은 파일을 다른 탭이 편집하고 있을 때) → 6.4
  zoom: number;                   // 줌 배율 0.4 ~ 3
  layout: LayoutResult;           // 마지막으로 센 결과. 히트 테스트와 오버레이 레이어가 쓴다
  revision: number;               // 내용이나 뷰 상태가 바뀔 때마다 1씩 오름 (DocStatus.revision)
  mode: 'normal' | 'visual';      // visual: v로 영역을 선택하는 중 → [[08-keymap]]
  pendingKeys: string | null;     // 두 키 조합의 첫 키를 받고 둘째를 기다리는 중
};

type Selection =
  | { kind: 'blocks'; seq: SeqRef; anchor: Id; focus: Id; anchorFold?: Id } // 같은 시퀀스 안의 연속 범위 → ADR-0008. `anchorFold`는 범위가 시작한 접기 영역 → 2.1
  | { kind: 'head'; diagram: Id }
  | { kind: 'branchLabel'; branch: Id }                      // 분기 라벨 (If · Case), 병렬 처리의 분기 칸 전체 → 조작 규칙 "분기 라벨 선택"
  | { kind: 'fold'; fold: Id; path?: Path }                  // 접기 영역 전체 (이름 띠나 접힌 칸). 펴 보인 호출 블록 안이면 그 경로
  | { kind: 'missingDefault'; block: Id }                    // default가 없는 Case에 그려 둔 빈 default 칸 (UX CD1)
  | { kind: 'peek'; path: Path; anchor: Id; focus: Id; branch?: Id; anchorFold?: Id }; // 펴 보인 호출 블록 안의 블록들: 경로와 Method의 한 시퀀스 안의 범위. `branch`는 If · Case `anchor`의 분기 라벨을 선택한 것
type SeqRef = { owner: Id; slot: string };                   // 그 시퀀스를 가진 노드(다이어그램 · 블록 · 분기)와 자리
```

- `missingDefault`를 선택하고 텍스트를 적거나 블록을 삽입하면, `editor`가 `addDefaultBranch`와 그 편집을 undo 한 단계로 실행합니다 → [[01-model#4.1 내용을 바꾸는 명령]], [[ux-decisions#CD1. default가 없는 Case|CD1]]
- 상태 밖에, 세션은 연 파일에서 모델이 담지 못한 설정 값(지원하지 않는 `textKind`)을 별도로 보유했다가 저장할 때 다시 기록합니다 → [[01-file-format#3.3 노드별 필드]]

- 선택은 언제나 **id**로 기록합니다. 내용이 바뀌어 id가 사라지면 그 선택은 풀립니다(`null`). 위치(몇 번째)로 기록하지 않는 이유는 undo · 이동 뒤에도 같은 것을 가리키게 하려는 것입니다.
- 펴 보인 블록(호출 블록 안에 보이는 Method의 블록)의 **화면 id**는 펴 보인 호출 블록의 경로를 `/`로 이은 뒤에 모델의 id를 붙인 문자열입니다(예: `b4/b17`, 겹쳐 폈으면 `b4/b9/b17`). 모델의 id가 아니라 화면(`LayoutResult`, 보이는 나무)에만 있는 id입니다. 선택은 화면 id가 아니라 경로와 모델의 id로 기록합니다(`peek`의 `path` · `anchor` · `focus`, `fold`의 `path`) → [[01-model#2. 뷰 상태]], [[ux-decisions#CB3. 펴 보인 블록의 화면 id|CB3]]
- 펴 보인 블록을 선택했을 때 내용을 바꾸는 명령(`edits: true`)은 적용되지 않고 "편집할 수 없다"고 알립니다. 그 자리의 접기 영역(처음 펼 때 Method에서 복사한 것 포함)을 만들고 풀고 이름을 바꾸는 명령만 됩니다(`CommandSpec`을 만들 때 `onPeek`). 복사 · 접기 · 펴기 · 이동은 됩니다.
- 펴 보인 곳에서 분기, 반복 블록의 본문을 접으면 뷰 상태의 `folded`에 경로를 앞에 붙인 항목(`b4/r3`)을 넣고 빼고, 그 자리의 접기 영역을 접으면 그 id를 넣고 빼므로 Method와 다른 호출 블록은 바뀌지 않습니다. 분기나 본문 전체가 그 자리의 접기 영역 하나이면 그 접기 영역을 접습니다. 접기 명령의 대상은 펴 보인 곳 밖과 같은 차례로 찾고, 맨 끝에 그것을 담은 호출 블록을 둡니다(`commands/fold-commands.ts`의 `foldTargets`). 세션은 문서를 받거나 뷰 상태 · 내용이 바뀔 때마다 그려지는 호출 경로에 접힘을 채우고 Method의 접기 영역을 복사합니다. 이 복사는 펼 때 그 펴 보기와 실행 취소 한 단계가 되고, 명령 · 실행 취소 뒤에는 그 단계에 묶이며, 열 때와 보기 모드에서는 단계가 아닙니다 → [[01-model#2. 뷰 상태]], [[0047-copy-method-folds-at-first-open|ADR-0047]]

### 2.1 범위를 넓히기 (자동 확장)

`Shift`+클릭과 `Shift`+`↑` `↓`는 다른 함수를 씁니다. 둘 다 결과는 한 시퀀스에 이어진 범위입니다 → [[0008-contiguous-selection|ADR-0008]], [[04-navigation-and-selection#여러 블록 선택]]

- `Shift`+클릭은 `extendTo`입니다. 두 위치의 조상을 견주어 둘을 함께 담는 가장 가까운 시퀀스까지 범위를 넓힙니다(깊이가 달라도 됩니다).
- `Shift`+`↑` `↓`(와 범위 선택의 `j` `k`)는 `extendBy`입니다. 지금 시퀀스 안에서 범위의 끝을 한 칸 옮기고, 시퀀스의 끝이면 넓히지 않고 "같은 부모 안에서만 영역을 넓힐 수 있습니다."를 알립니다.
- 둘 다 컨테이너 트리(2.2)를 읽습니다. 넓힐 수 있는 선택은 `blocks` · `peek` · `fold`이고, 접기 영역(`fold`)은 그 영역의 블록 전체에서 시작합니다. 범위는 시작한 영역을 `anchorFold`로 기억해 언제나 그 전체를 담고, 거기까지 다시 줄이면 그 영역을 선택합니다. 한쪽이 다른 쪽을 담으면(영역과 그 안의 블록) 담는 쪽을 선택합니다. 접힌 접기 영역은 한 칸으로 셉니다: 범위의 끝이 그 안에 들면 영역 전체를 담고(`wholeCells`), 범위가 접힌 영역 하나로 돌아오면 그 영역을 선택합니다 → [[ux-decisions#UM2. 문서와 코드를 대조하며 나온 물음 여덟|UM2]]
- 화면에 없는 것을 선택으로 남기지 않습니다(`navigation/shown-selection.ts`의 `drawnSelection` · `drawnFocus`). 범위 선택(`v`)을 마칠 때, 해제한 위치로 돌아갈 때, 펴 보인 접기 영역에서 Method로 갈 때 접힌 영역 안의 블록은 그 영역으로, 그려지지 않는 접기 영역(이름 띠를 끔)은 그 블록들로 바꿉니다.

1. 처음 선택한 것과 새로 가리킨 것을 각각 시퀀스(`owner`)와 그 안의 구간(`lo` ~ `hi`)으로 구합니다(`endsOf`). 구간이 없는 선택(헤더, 분기 라벨)이거나 호출 경로가 다르면 넓히지 않고 새로 가리킨 것만 선택합니다.
2. 두 구간에서 바깥으로 가며(자기, 그것을 담은 블록, …) 처음 만나는 **같은 시퀀스**를 찾습니다(`outwards`).
3. 그 시퀀스 안의 두 구간이 범위의 두 끝입니다(`anchor`, `focus`).
4. 같은 시퀀스가 없으면(다른 다이어그램) 새로 가리킨 것만 선택합니다.

`extendTo`의 흐름입니다(`editor/src/navigation/extend-selection.ts`). 처음 선택한 쪽을 안에서부터 차례로 보며 같은 시퀀스에 든 새로 가리킨 쪽을 처음 찾은 곳이 가장 가까운 시퀀스입니다.

![[extend-to.ns.svg]]

AriadneNSD로 그린 NS 차트입니다. 왼쪽 쐐기가 있는 칸은 탈출 블록(여기서는 `return`), `∅`는 빈 분기입니다. 파일을 AriadneNSD에서 열면 편집할 수 있습니다.

접기 영역은 시퀀스에 붙은 표시라(→ [[0017-fold-name-in-model|ADR-0017]]) 바깥으로 가는 목록에 들어가지 않습니다.

### 2.2 이동

- **컨테이너 트리**(`src/packages/editor/src/model/container-tree.ts`): 조작 규칙의 [[02-interaction-rules#요소와 컨테이너|요소와 컨테이너]]를 구조 하나로 표현한 것입니다(→ [[0054-command-target-resolution|ADR-0054]]). `editor`가 문서(내용과 뷰 상태)에서 만들고, 레이아웃이 렌더링하는 구조([[02-layout#1.6 테두리가 있는 것]]의 "보이는 구조")와 같은 `core`의 `shownItems`를 씁니다.
	- 노드는 다이어그램, 블록, 분기, 접기 영역입니다. 노드는 자기 시퀀스의 항목(`items`: 블록 · 접기 영역)과 분기 노드(`branches`)를 따로 보유합니다. 반복 블록의 노드는 `items`만, If · Case · 병렬 처리의 노드는 `branches`만, Try의 노드는 둘 다 보유합니다. 다이어그램 · 분기 · 접기 영역 · 펴 보인 호출 블록의 노드는 `items`만 보유합니다. 접기 영역은 그 시퀀스 안에 중첩된 노드입니다. `model/shown-index`와 `model/tree-targets`가 이것을 읽습니다.
	- 노드는 화면 id와 모델의 id, 호출 경로, 시퀀스 안의 범위를 가지고, 보이는지(`isShown`), 접혔는지(`isFolded`), 읽기 전용인지(`isReadOnly`)를 표시합니다.
	- 이름 띠를 끈 상태의 펴진 접기 영역도 노드이고 `isShown`이 `false`입니다. 이 영역을 보는 명령(접기, 접기 영역 풀기)과 없는 것으로 다루는 조작(방향키, 이동)이 같은 트리를 읽습니다(T4).
- 키보드 이동(`h` `j` `k` `l`, 방향키, `Ctrl`+방향키, `gg` `G`, `[[` `]]`)은 **화면에 보이는 것**으로 계산합니다. 그것이 **보이는 나무**(`model/shown-index.ts`)이고, 컨테이너 트리의 뷰입니다. 보이는 구조를 내용(`Content`) 타입으로 다시 기술한 것이고, id는 화면 id입니다. `isShown`이 `false`인 접기 영역은 건너뛰어 안의 블록을 그 위치에 둡니다.
	- 접힌 줄은 그 분기의 블록 대신 들어간 블록 하나(`~` + 분기 id), 접힌 칸은 접기 영역의 id를 가진 블록 하나입니다.
	- 펴진 접기 영역(이름 띠를 켰을 때)과 펴 보인 호출 블록은 안의 블록을 본문으로 가진 반복 블록처럼 들어갑니다. 그래서 띠는 반복 블록의 조건 칸처럼 한 칸이고, 그 안으로 `↓`로 들어갑니다.
	- 만든 블록마다 무엇을 대신하는지(접힌 줄, 접기 영역, 펴 보인 블록)를 기록해 둡니다. 이동 키는 선택을 보이는 나무의 선택으로 바꾼 뒤 규칙([[04-navigation-and-selection#키보드로 이동하고 삽입하기]])대로 움직이고, 그 결과를 모델의 선택으로 되돌립니다(`navigation/shown-selection.ts`). 접힌 줄은 그 분기의 블록 전체, 접힌 칸과 이름 띠는 그 접기 영역(`fold`)이 됩니다.
- Try는 분기 블록이지만 본문(try 본문, catch · finally)이 위아래로 쌓여 있어, 이동 키는 그 본문들을 열(column)로 보지 않습니다. 분기의 배치는 기술자에서 읽습니다(`navigation/navigate.ts`가 `core`의 `hasBranchColumns` · `hasBranchStack`을 조회). 분기를 옮기는 키 · 분기 삽입 명령의 제목 · 거절 문구도 배치와 종류에서 구합니다. 본문의 끝에서 `↓`는 다음 catch · finally의 띠(분기 라벨, `bandBelow`)로 가고, 띠에서의 방향키는 `stepFromBand`가 정합니다 → [[04-navigation-and-selection#키보드로 이동하고 삽입하기]]
- **위 · 아래 이동**(`edit.move.up` · `down`)은 컨테이너 트리에서 한 걸음의 목적지를 구해(`model/tree-place.ts`의 `moveStep`) `core`의 `moveTo`로 실행합니다([[05-editing-commands#이동]]). 옮기는 블록을 포함하는 가장 가까운 "보이는" 컨테이너 안에서 차례로 판정합니다.
	1. 옆 항목이 있으면 그것을 지납니다. 블록 하나, 또는 보이는 접기 영역 전체입니다.
	2. 보이는 접기 영역의 끝이면 블록 순서는 그대로 두고 그 영역의 밖으로 나옵니다.
	3. 반복 블록의 본문이나 분기의 끝이면 그 블록의 바로 위 · 아래로 나옵니다.
	4. 다이어그램 본문의 끝이면 거절합니다(`atTop` · `atBottom`).
	- 목적지의 `inside`로 보이는 컨테이너를 지정하므로, 보이지 않는 접기 영역은 옮기는 블록이 그 영역의 블록 사이에 있는 동안만 포함합니다([[ux-decisions#FM1. 이름 띠를 끈 접기 영역에서의 이동|FM1]]).
- 이 함수들은 DOM을 쓰지 않고 `Doc`만 받습니다. 그래서 Node에서 단위 테스트를 합니다 → [[02-test-architecture]]

### 2.3 명령 뒤의 선택

편집 명령은 `touched`(새로 생기거나 바뀐 노드의 id, 순서에 의미가 있음)를 반환합니다 → [[01-model#4. 편집 명령]]. `commit(result)`는 인자가 없으면 `touched`를 선택합니다(`session/after.ts`의 `touchedSelection`). 같은 시퀀스의 블록들은 범위 하나, 분기는 그 라벨, 헤더가 있는 다이어그램은 그 헤더(없으면 첫 블록), 접기 영역은 영역 전체입니다. `touched`가 비면 선택은 그대로입니다. 명령은 규칙과 다를 때만 `After`를 전달합니다: `created`(만든 것을 선택하고 그 필드를 엶), `keep`(선택을 유지하고, 선택한 것이 없어졌으면 `touched`), 삭제 뒤의 선택(`afterDelete`), 뷰 상태(`{ view }`). 규칙은 [[04-navigation-and-selection#키보드로 이동하고 삽입하기]]에 있습니다.

| 명령 | 다음 선택 |
| --- | --- |
| 삽입 · 붙여넣기 · 감싸기 · 이동 | `touched`(삽입한 것, 감싼 새 블록, 이동한 것). 이동은 `keep` |
| 분기 라벨에서의 삽입 · 붙여넣기 | 새 분기의 라벨(칸을 엶. 병렬 처리는 선택만). 이름을 먼저 입력해야 하는 호출은 그 호출 블록 · 새 Method의 이름 칸 → [[ux-decisions#BL3. 분기 라벨에서 처리가 아닌 블록 삽입\|BL3]] |
| 삭제 · 잘라내기 · 분기 삭제 · 다이어그램 삭제 | `afterDelete`: 삭제한 범위의 다음 블록 → 앞 블록 → 담고 있던 블록, 분기는 옆 분기의 라벨, 다이어그램은 다음 다이어그램의 헤더 (삭제 **전**의 문서로 계산하는 함수를 명령이 전달한다) |
| 풀기 | 남은 안의 블록들. 안쪽에서 풀었으면 선택한 것 그대로(`keep`, 접기 영역도 그대로). 선택한 것이 풀면서 없어졌으면(분기 라벨 · 빈 default 칸, 빈 분기의 빈 블록) 나온 블록들. 나온 블록이 없으면 `afterDelete`(다음 블록 → 앞 블록, 그 시퀀스의 하나뿐인 블록이면 그 위치에 생긴 빈 블록) → [[ux-decisions#UW1. 풀고 나온 블록이 없으면 다음 블록을 선택한다\|UW1]] |
| Method 풀어 넣고 지우기 | 들어온 블록들: 호출 블록에서 했으면 그 자리의 것, Method 헤더에서 했으면 문서 순서로 첫 자리의 것(`sites`) → [[ux-decisions#CB16. Method 풀어 넣고 지우기\|CB16]] |
| 새 Method로 빼기 | 새 Method의 헤더(이름 칸을 엶). 이름 칸을 닫으면 그 위치에 남은 호출 블록(`touched`의 둘째) → [[ux-decisions#XM2. 빼고 난 뒤의 선택과 화면\|XM2]] |
| 실행 취소 · 다시 하기 | 선택한 것이 남아 있으면 그대로, 없으면 `null` |

### 2.4 인라인 에디터의 상태

`EditorState.editing`은 인라인 에디터가 열려 있는 동안의 상태입니다(`state/editor-state.ts`).

```ts
type Editing = {
  field: EditField;                 // 어느 칸을 편집하는가
  initial: string;                  // 칸을 연 때의 텍스트. 닫을 때 같으면 명령을 실행하지 않는다
  text: string;                     // 칸이 시작하는 텍스트: initial, 또는 비우고 새로 쓰기(cc)의 ''
  caret: Caret;
  call?: { args: string; result: string; name?: string };  // 호출 블록의 칸들에 지금까지 입력한 것. 닫을 때 editCall 한 번으로 기록
  isRejected?: boolean;             // 이름이 중복되어 다시 연 칸. Esc는 편집 전의 이름으로 되돌림
  extracted?: Extracted;            // 새 Method로 빼기가 연 이름 칸. 이름을 빼기의 undo 단계에 합침
  joins?: Doc;                      // 명령이 연 칸. 그 명령 전의 문서(= 칸이 열린 동안 undo 스택의 맨 위). 입력한 텍스트를 그 명령의 undo 단계에 합침
};
type EditField =
  | { kind: 'block'; block: Id }                     // 처리 블록의 텍스트, 제어 블록의 조건
  | { kind: 'branchLabel'; branch: Id }              // If · Case의 분기 라벨
  | { kind: 'missingDefault'; block: Id }            // 빈 default 칸. 입력하면 default 분기가 생김
  | { kind: 'head'; diagram: Id }                    // 다이어그램의 헤더
  | { kind: 'call'; block: Id; part: CallPart }      // 호출 블록의 칸 하나
  | { kind: 'fold'; fold: Id; path?: Path };         // 접기 영역의 이름. path는 펴 보인 곳의 접기 영역
type CallPart = 'args' | 'result' | 'name';          // 이름 칸은 이름을 입력하는 호출 블록에만
type Caret = 'selectAll' | 'start' | 'end';          // 커서의 시작 위치
type Extracted = { call: Id; count: number };        // 그 위치에 남은 호출 블록, 뺀 블록의 수
```

### 2.5 세션

`EditorSession`(`session/session.ts`)이 편집의 중심입니다. `EditorState`를 하나 보유하고, 문서를 바꾸는 모든 경로가 이 클래스를 지납니다. 명령의 실행은 명령 목록이 담당하고(3장), 세션은 명령이 호출하는 기능을 제공합니다.

| 메서드 | 하는 일 |
| --- | --- |
| `commit(result, after = {}, isAmend?)` | 편집 명령의 결과를 반영합니다. `ok: false`면 이유를 알리고, 성공하면 `After`(생략하면 `touched`를 선택, 2.3)를 정한 뒤 `apply`합니다. `after`는 `ok` 결과를 받는 함수일 수도 있습니다. 결과의 `note`(If를 Case로 바꿨다는 알림, 조건을 확인하라는 알림)도 처리합니다 |
| `apply(content, after, isAmend?)` (`private`) | `commit`이 호출합니다. 내용을 undo 한 단계로 바꿉니다. `isAmend`이면 새 단계를 추가하지 않고 앞 단계에 합칩니다. 내용이 바뀌었으면 먼저 불변식을 검사하고(3장), 다음 선택 · 뷰 상태와 인라인 에디터(`After`)를 적용합니다. 인라인 에디터를 열 때 내용이 바뀌었으면 그 명령의 undo 단계를 `Editing.joins`로 기억시킵니다(3.4) |
| `setView(view, selection?)` | 뷰 상태만 바꿉니다. 접힘 · 펴 보기(`folded` · `opened`), 이름 띠(`bands`), 결과 기호 가운데 하나라도 값으로 달라지면 undo 한 단계를 만들고 redo를 비웁니다. 읽기 전용이면 단계도 dirty도 없습니다 |
| `select(selection)` | 선택을 바꿉니다. 없어진 id를 가리키는 선택은 버립니다(`validSelection`) |
| `handleKey(stroke)` | 다이어그램 영역의 키 하나를 읽습니다. 처리했는지를 반환합니다(4장) |
| `startEditing` · `commitEditing` · `cancelEditing` · `switchCallPart` | 인라인 에디터를 열고, 닫고, 호출 블록의 칸을 바꿉니다(3.4) |
| `previewDiagramWidth` · `commitDiagramWidth` · `cancelDiagramWidth` · `smallestDiagramWidth` | 폭 손잡이를 끄는 동안 새 폭의 문서를 그리기만 하고, 놓으면 `setDiagramWidth` 한 번(undo 한 단계), 취소하면 문서를 다시 그립니다. 가장 좁은 폭은 `core`의 `smallestDiagramWidth`(3.2) |
| `previewDiagramPositions` · `commitDiagramPositions` · `cancelDiagramPositions` · `moveDiagramBy` | 옮기기 손잡이를 끄는 동안 새 자리의 문서를 그리기만 하고, 놓으면 `setDiagramPositions` 한 번(undo 한 단계), 취소하면 문서를 다시 그립니다. `moveDiagramBy`는 키보드로 8px씩 옮깁니다(3.2) |
| `history(direction)` | 실행 취소 · 다시 하기. 스냅숏의 내용과 뷰 상태로 돌아갑니다 |
| `load(doc, options)` | 문서를 전체 교체합니다. undo를 비우고 선택은 옵션의 값으로 둡니다 |
| `notify(message)` · `refuse(reason)` | 상태 표시줄의 알림, 명령이 거절한 이유(2.7) |
| `index()` · `tree()` · `shown()` | 모델의 색인, 컨테이너 트리, 보이는 나무(2.2)를 계산합니다. 문서가 바뀔 때까지 재사용합니다 |

세션의 부분 둘은 따로 된 모듈이고, 상태는 세션이 보유하며 부분은 세션을 통해 읽고 씁니다: 인라인 에디터의 텍스트 흐름(`TextEditing`, `session/text-editing.ts`: 칸을 열 때의 텍스트, 호출 블록의 칸 사이 이동, 닫을 때의 텍스트 편집 명령 하나 → 3.4)과 다이어그램 영역의 키 읽기(`KeyReader`, `session/key-reader.ts`: 두 키 대기, 키 힌트, 범위 선택 키, `Esc`, 상태 표시줄의 물음에 답하는 키 → 4장). 호출 블록의 칸과 이름을 내용의 색인에서 읽는 것은 `session/call-names.ts`입니다. 그 밖에 모듈 둘이 규칙을 한 곳에 둡니다: 필드의 표와 접근자(`session/fields.ts`, 3.4 · 3.5)와 명령이 끝난 뒤의 처리(`session/after.ts`: `After`의 타입, `created` · `keep`, `touchedSelection`, 2.3).

세션을 만드는 옵션(`SessionOptions`)은 클립보드, 타이머, 키 힌트를 보일지, 로그, 키 표, 시간 측정기입니다. 문서를 받을 때의 옵션(`LoadOptions`)은 파일에서 읽어 보유할 설정 값(`kept`), 처음 선택, 저장 안 됨 여부, 읽기 전용 여부입니다. 명령이 끝난 뒤의 처리(`After`)는 다음 선택, 함께 바꿀 뷰 상태, 바로 열 인라인 에디터, 새 Method로 빼기의 이름 칸(`extracted`)입니다. 어느 부분도 생략하면 규칙을 따릅니다.

### 2.6 조작 상태

조작 규칙의 상태 일곱([[02-interaction-rules#상태]])은 코드에서 값 하나로 읽습니다. 엔진이 `EditorHandle.interaction()`으로 지금의 상태를 제공합니다. 이 값은 따로 보유하지 않고, 이미 있는 값에서 `interactionOf`가 파생합니다(`state/interaction.ts`). 바뀐 것을 알리는 이벤트는 없고, 필요할 때 읽습니다.

```ts
type Interaction =
  | { kind: 'select' }                      // 선택 (기본)
  | { kind: 'range' }                       // 영역 선택
  | { kind: 'edit'; field: EditField }      // 텍스트 편집: 열려 있는 필드 → 3.4
  | { kind: 'pendingKeys'; keys: string }   // 두 키 조합 대기: 받은 첫 키
  | { kind: 'popup'; popup: PopupKind }     // 팝업 → [[10-screen-layout#팝업]]의 표의 한 줄
  | { kind: 'modal'; modal: ModalKind }     // 모달 → [[10-screen-layout#모달]]의 표의 한 줄
  | { kind: 'drag'; what: DragKind };       // 드래그: 블록 · 아이콘, 다이어그램 옮기기, 폭

type PopupKind = 'menuBar' | 'toolbarList' | 'contextMenu' | 'palette' | 'picker';
type ModalKind = 'dialog' | 'places' | 'preferences' | 'documentSettings' | 'shortcuts' | 'examples' | 'about' | 'whatsNew';
type DragKind = 'blocks' | 'diagram' | 'width';
```

| 상태 | `kind` | 파생하는 값 |
| --- | --- | --- |
| 선택 | `select` | 아래의 어느 것도 아닐 때 |
| 영역 선택 | `range` | `EditorState.mode`가 `'visual'` |
| 텍스트 편집 | `edit` | `EditorState.editing` |
| 두 키 조합 대기 | `pendingKeys` | `EditorState.pendingKeys` |
| 팝업 | `popup` | 주변 UI가 `openOverlay`로 알린 팝업(메뉴 바의 메뉴, 툴바의 목록, 컨텍스트 메뉴, 커맨드 팔레트)과 엔진이 여는 Method 목록(`create-editor.ts`의 `picker`) |
| 모달 | `modal` | 주변 UI가 `openOverlay`로 알린 모달과 엔진이 여는 확인 · 입력 모달(`create-editor.ts`의 `dialog`) |
| 드래그 | `drag` | `dom/`의 드래그 객체 셋(`canvas-drag.ts` · `move-drag.ts` · `width-drag.ts`) 가운데 끌고 있는 것 |

- 여러 값이 함께 있으면 가장 안쪽 상태를 반환합니다(S3). 안쪽부터 드래그, 모달, 팝업, 텍스트 편집, 두 키 조합 대기, 영역 선택, 선택의 순서입니다.
- 팝업과 모달은 타입을 구분합니다(`PopupKind` · `ModalKind`). 닫는 규칙이 다르기 때문입니다(팝업은 O1 ~ O4, 모달은 O5 ~ O8). 주변 UI는 열 때 `openOverlay`, 닫을 때 `closeOverlay`로 엔진에 알립니다(React에서는 `useOverlay`, `ui/use-engine.ts`). 확인 · 입력 모달이나 열기 · 저장 창 때문에 가려진 모달은 닫힌 것으로 알립니다. 열기 · 저장 창은 확인 모달이 위에 열려도 화면에 남아 열린 것으로 둡니다.
- 팝업이나 모달이 닫힐 때, 다른 팝업이나 모달이 아직 열려 있으면 포커스는 다이어그램이 아니라 그쪽으로 돌아갑니다. 다이어그램이 포커스를 받아도 `Esc`밖에 처리하지 않기 때문입니다.
- `openOverlay`는 닫는 함수도 받습니다. 포커스가 다이어그램에 있을 때의 `Esc`가 그것을 호출합니다(S1).
- 키의 라우팅은 DOM 포커스가 담당합니다. `Interaction`은 읽는 값이고 키를 전달하지 않습니다. 텍스트 입력 · IME와 접근성의 포커스 이동을 브라우저에 맡기기 위해서입니다. 그래서 파생한 값이 실제 포커스와 같은지를 테스트로 확인합니다.
- 읽는 곳: 캔버스가 키를 처리할지의 판단(`dom/canvas-input.ts`: 드래그 중이면 `Esc`만 처리하고, 팝업이나 모달이 열려 있으면 `Esc`로 가장 안쪽 것을 닫을 뿐 다른 키는 처리하지 않음), 상태 표의 줄마다 `Esc` 앞뒤의 상태와 포커스를 단언하는 표 테스트(`ui/states-escape.test.tsx`).
- 상태 표시줄의 `-- 편집 --` · `-- 영역 --`은 `Interaction`이 아니라 `ChromeState.mode`를 읽습니다. `Interaction`은 가장 안쪽 상태 하나라서, 영역 선택 중에 컨텍스트 메뉴를 열거나 두 키 조합의 첫 키를 누르면 바깥 상태인 영역 선택을 알 수 없기 때문입니다.
- 키 힌트는 두 키 조합 대기를 보이는 화면이라 `PopupKind`에 없습니다.
- 읽기 전용은 상태가 아니라 문서와 대상의 성질이라 `Interaction`에 없습니다(6.4).

### 2.7 알림의 종류

알림의 종류([[02-interaction-rules#피드백]])는 문구 키의 접두어가 정합니다. 접두어를 종류로 읽는 것은 `noticeKindOf`, 종류에서 `level`을 정하는 것은 `noticeLevel` 하나입니다(`i18n/messages.ts`).

| 접두어 | 알림의 종류 | `level` |
| --- | --- | --- |
| `reason.*` | 거절 | `warn` |
| `notice.*` | 결과, 다른 대상에 적용, 대신 한 작업, 다음 입력의 안내 | `info` |
| `warning.*` | 의미의 변경, 경고 | `warn` |

- 세션의 `notify`는 문구 키만 받습니다(`NoticeMessage`: 세 접두어의 키). 접두어와 다른 `level`이 필요한 문구는 키를 맞는 접두어로 옮깁니다.
- 명령이 적용되지 않는 이유(`Applies`, 편집할 칸을 찾지 못한 이유 등)의 타입은 `RefusalMessage`라 `reason.*`의 키만 쓸 수 있습니다.
- 셸은 번역한 문자열을 전달하므로 `EditorHandle.notify`는 종류(`NoticeKind`)를 인자로 받습니다. 웹 셸은 자기 문구 키의 접두어에서 종류를 정합니다(`shell/notices.ts` → [[06-web#10. 모듈과 시작 순서|웹 10]]).
- `Notice`는 `{ id, message, kind, level }`입니다. `notice.*`의 네 종류와 `warning.*`의 두 종류는 저마다 화면에서 같게 보여 타입으로 구분하지 않습니다.
- 세션은 마지막 알림(`ChromeState.notice`)과 열린 경고의 목록(`ChromeState.warnings`, 새것이 앞)을 따로 가집니다. 새 알림과 명령은 `notice`만 바꾸므로 경고를 지우지 않습니다. 같은 문구의 경고는 하나만 둡니다.
- 경고는 무엇에 관한 것인지(`WarningTopic`)를 함께 받을 수 있습니다. 같은 것에 관한 새 경고는 앞의 것을 대신하고, 풀리면 세션의 `endWarnings`가 지웁니다: `save` · `drawing` · `changedOutside`는 저장에 성공했을 때, `otherTab`은 `setReadOnly(false)`, `condition`은 분기의 맞바꿈을 실행 취소하거나 그 If의 조건을 고쳤을 때, `sameName`은 이름이 중복된 헤더가 없어졌을 때. 문서를 새로 열면(`load`) 모두 지웁니다.
- 이름이 중복된 헤더는 셸이 알리지 않고 세션이 찾습니다(`checkNames`). 내용이나 보기 전용이 바뀔 때마다 `core`의 `nameClashes`로 다시 찾고, 전에 없던 이름이 중복되면 `sameName`의 경고를 냅니다. 오버레이는 같은 결과(`clashingHeads`)로 표시를 그립니다. 보기 전용이면 비어 있습니다.
- 토스트(`ui/toasts.tsx`)는 `warnings` 전부와, 경고가 아닌 `notice` 하나를 그립니다. 경고는 `role="alert"`로, 나머지는 상태 표시줄의 `role="status"`로 한 번씩만 읽힙니다 → [[ux-decisions#NT2. 모든 알림을 토스트로도|NT2]]
- 문구의 목록은 종류별로 [[99-command-and-notice-list]]에 생성합니다.

## 3. 입력에서 명령까지

키 · 메뉴 · 툴바 · 컨텍스트 메뉴 · 커맨드 팔레트는 모두 **명령 id 하나**로 모입니다. 실행은 한 곳(`run(id, args)`)에서 합니다 → [[0033-command-list-for-shells|ADR-0033]]

명령 목록을 거치지 않는 입력이 둘 있습니다. 더블클릭 편집은 세션의 `startEditing`으로 칸을 열고, 문서 설정 창은 `EditorHandle.setDocumentSetting`을 호출합니다. 드롭은 명령 `edit.drop`으로 같은 `run`을 거칩니다(→ 3.2).

```mermaid
sequenceDiagram
    actor U as 사용자
    participant I as 입력 처리<br/>(키 · 마우스)
    participant R as 명령 목록<br/>(CommandRegistry)
    participant C as 편집 명령<br/>(core, 순수 함수)
    participant S as EditorState
    participant D as 화면<br/>(문서 · 오버레이 레이어)
    U->>+I: 키 / 클릭 / 메뉴
    I->>I: 키 → 명령 id (키 표, 두 키 대기)
    I->>+R: run(id, args)
    R->>R: 적용되는가? (when)
    alt 적용되지 않음
        R-->>I: 이유
        I-->>U: 상태 표시줄에 알림
    else 적용된다
        R->>+C: command(content, args + 선택)
        C-->>-R: 결과
        alt ok: false (reason)
            R-->>I: 이유
            I-->>U: 상태 표시줄에 알림
        else ok: true (content, touched)
            R->>+S: undo에 앞 Doc · 새 내용 · 다음 선택 · dirty
            S-->>-R: 바뀜
            R-->>I: 끝
            S->>+D: 다음 프레임에 다시 그리기
            D-->>-U: 새 그림
        end
    end
    deactivate R
    deactivate I
```

UML 시퀀스 다이어그램입니다. 실선 화살표는 호출, 점선 화살표는 반환, `alt`는 조건 분기, 세로 막대는 그 참여자가 실행 중인 구간(activation)입니다.

- 편집 명령은 `core`의 순수 함수입니다. `when`을 지나도 명령이 사전 조건으로 거절할 수 있습니다(`{ ok: false, reason }`). 결과의 타입은 [[01-model#4. 편집 명령]]에 있습니다. 선택은 명령의 인자로 전달하고, 명령은 선택을 바꾸지 않습니다. 선택은 2.3의 규칙으로 `editor`가 정합니다.
- "적용되는가"(`when`)는 지금의 `EditorState`를 받는 함수입니다. 메뉴의 흐린 항목, 커맨드 팔레트의 흐린 줄, 툴바의 꺼진 버튼이 모두 이것을 씁니다.
- 실행하면 안 되는 상태(펴 보인 블록에 내용 명령)는 명령이 아니라 `when`이 차단하고, 이유를 알립니다("막지 않고 알린다" → [[02-interaction-rules#디자인 원칙]]).
- `run` 앞뒤의 처리입니다.
	- **앞(`beforeRun`):** 인라인 에디터가 열려 있으면 먼저 입력한 대로 편집을 완료합니다. 그래서 명령은 항상 편집이 끝난 문서에서 실행됩니다.
	- **내용을 바꾸기 전(`apply`):** 새 내용의 불변식을 검사합니다(`checkInvariants`). 위반이면 버그이므로 문서를 그대로 두고, 로그에 남기고 "내부 오류" 알림(`warning.internalError`)을 보입니다.
	- **예외(`onError`):** 명령이 던진 예외(비동기 명령의 거부 포함)를 받아 로그에 남기고 같은 알림을 보입니다 → [[07-coding-guide#5. 오류 처리]]

### 3.1 히트 테스트

마우스가 무엇을 가리키는지는 DOM이 아니라 `LayoutResult`로 계산합니다(→ [[01-architecture#4.3 의존 규칙]]).

- 마우스 좌표를 문서 좌표로 바꿉니다(스크롤, 확대 배율, 캔버스의 여백을 뺌).
- 상자는 [[02-layout]]이 `LayoutResult`에 담는 **클릭 영역**입니다. 제어 블록은 조건 칸만, 펴진 접기 영역과 펴 보인 호출 블록은 띠만, 분기 라벨은 그 칸의 라벨 줄입니다 → [[02-layout#1.1 두 단계]]
- 그 점을 담는 **가장 안쪽** 상자를 찾습니다. 상자의 종류: 블록, 조건 칸, 다이어그램 헤더, 분기 라벨 칸, 접힌 줄, 접힌 칸, 이름 띠, 펴 보기의 띠, 펼침 삼각형, 펴 보인 블록. 펼침 삼각형과 분기 라벨 칸처럼 작은 상자가 그 아래 블록보다 먼저입니다. 찾은 상자의 id는 보이는 나무의 id라, 클릭은 2.2와 같은 경로로 모델의 선택이 됩니다.
- 펼침 삼각형을 누르면 그것이 붙은 것을 선택하고 접기 · 펴기를 실행합니다. 접힌 줄을 더블클릭하면 펼칩니다(편집할 텍스트가 없음). 접힌 칸과 이름 띠의 더블클릭은 접기 영역의 이름 편집입니다 → [[ux-decisions#Q1 · Q2. 고치기를 시작하는 방법과 더블클릭|Q2]]
- 드래그는 모델의 블록, 접힌 줄, 접기 영역(이름 띠 · 접힌 칸)이 시작합니다([[ux-decisions#DF2. 접기 영역을 끌어 옮기기|DF2]], [[ux-decisions#DF4. 접힌 줄을 끌어 옮기기|DF4]]). 접힌 줄을 드래그하면 그 분기 · 본문의 블록 전체를 선택해 옮깁니다. 펴 보인 블록을 누르면 선택만 합니다.
- 호버는 가리킨 블록, 또는 병렬 처리의 위 띠에서 분기를 선택하는 구간이면 그 분기에 둡니다. 분기의 호버 테두리는 그 구간과 분기 칸을 합친 상자입니다 → [[ux-decisions#PH1. 병렬 처리의 분기 선택 구간에 호버 표시|PH1]]
- 블록 500개까지는 모든 상자를 차례로 보아도 1ms 안쪽이라, 공간 색인(R-tree 등)은 두지 않습니다.

### 3.2 드래그 앤 드롭

규칙은 [[07-drag-and-drop]], 모습은 [[09-visual-design#7.1 상태 표]]에 있습니다.

- 드래그는 HTML5 드래그 앤 드롭(`dragstart`)이 아니라 포인터 이벤트(`pointerdown` → `pointermove` → `pointerup`)로 직접 만듭니다. 드롭 위치를 블록 사이 · 블록 위로 나눠 보이고, 드래그하는 동안 오버레이 레이어를 렌더링해야 하기 때문입니다. 터치에서도 같은 코드가 동작합니다.
- 4px 넘게 움직여야 드래그로 판정합니다. 그 전에 떼면 클릭입니다.
- **구역과 위치:** 드롭 위치는 두 단계로 정합니다(`input/drop.ts`). 먼저 `zoneAt`이 포인터의 구역(`DropZone`)을 반환합니다: 어느 요소의 앞 · 뒤(`beside`), 요소의 위(`on`), 본문의 맨 끝(`bodyEnd`), 접기 영역 안의 끝(`insideEnd`). 접힌 줄(`foldedRowOf`: 접힌 본문 · 분기의 줄)은 위 반이면 그 본문 · 분기의 첫 블록 앞, 아래 반이면 끝 블록 뒤의 `beside`입니다(그 블록들의 범위를 선택했을 때의 `spotOf`). 요소는 그것을 클릭했을 때의 선택(`Selection`)으로 표현합니다. 그 뒤 위치는 키보드와 같은 삽입 위치의 표 `spotOf`(`model/tree-place.ts` → 3.5)가 정합니다. 요소의 앞 · 뒤와 빈 블록 · 분기 라벨 · 빈 default 칸의 위는 그 요소를 선택했을 때의 `spotOf`이고, 본문의 맨 끝은 선택한 것이 없을 때의 `spotOf`입니다. 접기 영역 안의 끝만 드롭에만 있는 위치입니다(`placeInsideEnd`). 드롭의 결과(`DropAction`)는 둘입니다: `put`(새 블록이나 드래그하는 블록을 `PutSpot`에: 위치, 새 분기, 빈 default 칸)과 `wrap`(감싸기). 드래그하는 블록 자신과 그 안쪽인지는 위치의 기준 블록(새 분기 · 빈 default 칸이면 그 분기 블록) 하나로 검사합니다. 표시선은 위치에서 나옵니다: 위치가 빈 블록을 교체하면 그 블록의 테두리, 아니면 구역의 가로줄입니다.
- **드롭 위치 계산:** 가리킨 블록 상자의 위쪽 8px과 아래쪽 8px 히트 영역은 "그 블록의 위 · 아래 사이", 나머지는 "블록 위"입니다. 블록의 높이가 24px보다 작으면 위아래를 반씩 나눠 "사이"만 둡니다. 본문의 맨 앞 · 맨 끝은 `bodyEndOf`가 블록보다 먼저 판정합니다: 헤더 상자(`diagramHead`)의 아래쪽 8px(`betweenBand`)은 본문의 맨 앞, 다이어그램 본문 바로 아래 `bodyEndBand`(종이 여백 `space.paper`, 24px, 본문 폭)는 본문의 맨 끝입니다. 아래에 가로로 겹치는 다이어그램이 있으면 그 간격의 위 반까지로 줄여(`endBandOf`) 다음 다이어그램에 닿지 않습니다. 그 자리는 첫 · 마지막 블록의 종류와 관계없이 그 블록의 앞 · 뒤 사이로 취급하고, 위치의 `inside`를 `null`로 해 그 끝의 접기 영역에 들어가지 않게 합니다(선택한 것이 없을 때의 삽입과 같음). 맨 끝의 위치(`placeAtEnd`)는 마지막 블록이 빈 블록이면 `besideEmpty`로 그것을 남기고, 본문이 빈 블록 하나뿐일 때만 그 자리를 채웁니다([[ux-decisions#DE3. 마지막 블록이 빈 블록일 때의 맨 끝|DE3]]). 맨 앞의 위치(`placeAtStart`)도 같아서, 첫 블록이 빈 블록이고 다른 블록이 있으면 그 앞에 `besideEmpty`로 넣어 그것을 남깁니다([[ux-decisions#DE7. 본문의 맨 앞도 빈 블록을 남긴다|DE7]]). 이미 그 끝에 있는 블록을 옮기면 드롭할 수 없고, 가로줄은 본문의 윗선 · 다이어그램의 아랫선에 그립니다 → [[ux-decisions#DE1. 본문의 맨 앞 · 맨 끝에 놓기|DE1]] 분기의 빈 블록(`∅`)은 전체가 "빈 블록 위"입니다.
- **분기 라벨 위:** 히트 영역("사이")이 먼저이고, 그 밖은 그 분기입니다. 제어 블록 아이콘은 분기의 블록(`branchTarget`)을 감싸는 `wrap`, 처리 · 탈출 아이콘과 드래그하는 블록은 새 분기에 넣는 `put`(`PutSpot`의 `newBranch`)입니다. 삽입 · 붙여넣기와 같은 `putAt`이 분기 삽입(`runInsertBranch`)의 경로로 `insertBranch`(If면 `convertIfToCase`)를 호출해 분기를 만들고 그 빈 블록에 넣는 것까지 한 번에 반영합니다(실행 취소 한 단계). 처리 아이콘은 새 분기의 빈 블록이 곧 그 블록입니다. 테두리는 라벨 줄과 분기 칸을 합친 상자에 그립니다 → [[ux-decisions#BL5. 분기 라벨 위에 놓기|BL5]]
- **분기 라벨의 가장자리:** 라벨의 왼쪽 · 오른쪽 `labelEdgeOf`(라벨 폭의 1/4, `labelEdgeMin` 8px 이상 `labelEdgeMax` 16px 이하)는 라벨의 가운데(`on`)가 아니라 그 분기의 앞 · 뒤(`beside`, 구역의 요소는 분기 라벨의 선택)입니다. 위치는 키보드의 라벨 선택에서 앞 · 뒤 삽입 · 붙여넣기와 같은 `spotOf`이고 `PutSpot`의 `newBranch`가 방향(`side`)을 가집니다. 그래서 제어 블록 아이콘도 감싸는 `wrap`이 아니라 새 분기에 넣는 `put`이고, 같은 `putAt`이 default의 오른쪽(왼쪽에 놓고 알림) · If(Case로 바꾸고 알림)를 처리합니다. 병렬 처리 위 띠 양 끝 모서리의 fork · join 표시(블록의 머리로 히트되는 곳)는 `labelUnder`가 그 분기의 라벨로 바꿔 가장자리로 판정합니다(클릭 선택은 그대로). 위치가 정해지면 표시선은 새 `DropMark`인 `bar`(세로 줄 `{ x, y, height }`)로, 새 분기가 생길 경계(If는 참 칸과 거짓 칸 사이, default 곁은 실제로 생길 자리)에 라벨 윗변부터 분기 칸 아랫변까지 그립니다(`dropBar`, 양 끝에 `dropArrowOut` 7px 바깥의 화살촉) → [[ux-decisions#BL6. 분기 라벨의 가장자리에 놓기|BL6]]
- **접기 영역의 가장자리:** 본문의 맨 앞 · 맨 끝 다음, 가리킨 블록보다 먼저 판정합니다(`zoneAt`). 펴진 접기 영역(이름 띠를 보일 때)의 이름 띠(히트 테스트의 `fold`, 펼침 삼각형은 빼고)는 그 접기 영역 앞, 접힌 칸은 위 반이면 앞 · 아래 반이면 뒤입니다. 펴진 접기 영역 상자의 아래쪽 8px(`betweenBand`)은 그 접기 영역 뒤, 그 위 8px(아래 끝에서 8 ~ 16px)은 접기 영역 안의 끝(마지막 블록 뒤)입니다. 앞 · 뒤의 위치는 접기 영역을 선택했을 때의 `spotOf`, 곧 키보드와 같은 `placeBeside`(`model/tree-place.ts`)가 정합니다: 그 접기 영역과 그 안의 접기 영역에는 들어가지 않고, 감싼 접기 영역에는 들어갑니다. 안의 끝은 `inside`가 그 접기 영역입니다. 접기 영역이 겹치면 띠가 포인터를 담은 가장 안쪽 접기 영역이 이깁니다. 이 자리에서는 블록 아이콘도 감싸지 않고 삽입합니다. 가로줄은 밖이면 접기 영역 상자의 위 · 아래에서 3px 바깥(`foldOutsideGap`, 상자 폭), 안의 끝이면 아랫선에서 6px 안(`foldInsideEndGap`, 양옆 `size.fold-edge`만큼 안쪽)에 그립니다. 끄는 블록이 그 가장자리 블록이거나 그것을 담으면 `isOnItself`가 참이지만, 끄는 것이 영역의 가장자리 블록(첫 · 끝 블록, 가장자리에 걸친 범위)이고 놓는 곳이 그 영역의 앞 · 뒤(밖)이면 `leavingSpot`이 `placeLeavingFold`로 위치(영역 밖의 다음 블록 곁, 순서는 그대로)를 구해 영역에서 나옵니다. 블록을 모두 끌거나 영역 자신을 끌면 `null`이라 드롭할 수 없고, `isSamePlace`는 범위가 일부만 걸친 그려진 영역이 있으면 제자리로 보지 않습니다 → [[ux-decisions#DF6. 접기 영역의 가장자리 블록을 끌어 영역 밖으로|DF6]]. 펴 보인 호출 블록 안의 접기 영역은 대상이 아닙니다 → [[ux-decisions#DF1. 접기 영역 곁에 놓기|DF1]]
- **아랫선이 겹친 끝:** 접기 영역의 가장자리와 펴 보인 호출 블록 다음, 가리킨 블록의 구역(`zoneOf`)보다 먼저 판정합니다(`endStackOf`). 가리킨 블록에서 시작해 담은 제어 블록(`SeqPlace.holder`)으로 올라가며 상자의 아랫선이 같은 것(0.5px 안)을 모읍니다. 다이어그램 본문에 바로 놓인 블록에서 멈추고 그것은 넣지 않습니다(그 뒤는 다음 블록의 위쪽 히트 영역이나 `bodyEndBand`). 빈 블록은 자신을 넣지 않고, 겹도 아래 `betweenBand` 하나(가장 안쪽 제어 블록)만 둡니다([[ux-decisions#DE4. 빈 블록 위의 겹은 아래 8px 하나|DE4]]). 제어 블록이 하나도 모이지 않으면 판정하지 않습니다. 아랫선에서 위로 `betweenBand`마다 한 겹이고 맨 아래가 가장 바깥이며, 위쪽 히트 영역(24px보다 낮은 블록은 위 반)을 남기고 들어가는 만큼만 안쪽부터 둡니다. 그 겹의 블록 뒤(`beside`, `after`)로 판정하므로 위치는 키보드와 같은 `spotOf`가 정하고, 블록 아이콘도 감싸지 않고 삽입합니다. 가로줄은 그 블록 상자의 아랫선에서 겹 수 × `endLineStep`(6px, `foldInsideEndGap`과 같음)만큼 올려 그 상자 폭으로 그립니다(`Pointed.lift`) → [[ux-decisions#DE2. 아랫선이 겹친 끝에 놓기|DE2]]
- **접기 영역의 끝과 제어 블록의 끝:** 이름 띠가 보이는 접기 영역의 마지막 블록이 아래 띠 없는 제어 블록이고 그 안의 마지막 블록과 아랫선이 겹치면, `endStackOf`가 모은 겹에 접기 영역의 두 끝이 든다(`foldInside`, `foldAfter`). 아래에서 위로 영역의 뒤(밖) → 영역 안의 끝(그 제어 블록의 뒤) → 안쪽 블록의 뒤이고, 제어 블록 자신의 뒤는 `foldAfter`가 대신한다. 영역의 아래 띠보다 먼저 판정해야 하므로 `zoneAt`이 `foldEdgeOf`보다 앞서 `foldedStackAt`을 부릅니다(영역이 없는 스택은 그대로 아래의 겹). 빈 블록, 아래 띠가 있는 블록, 겹친 영역, 이름 띠를 끈 영역은 겹에 넣지 않습니다. 줄은 안쪽일수록 `endLineStep`(6px)씩 올려 그립니다 → [[ux-decisions#DE6. 접기 영역의 끝도 겹에 쌓는다|DE6]]
- **펴 보인 호출 블록의 가장자리:** 펴 보인 호출 블록은 접기 영역과 같이 판정합니다. 띠는 호출 블록 앞, 상자의 아래쪽 8px은 호출 블록 뒤이고, 가로줄은 보라 테두리에서 3px 바깥에 그립니다. 안의 끝은 없고, 펴 보인 블록 위는 지금처럼 드롭할 수 없습니다 → [[ux-decisions#DF3. 펴 보인 호출 블록 곁에 놓기|DF3]]
- **빈 곳:** `zoneAt`이 구역을 찾지 못한 점이 모든 다이어그램 상자에서 `emptySpaceGap`(종이 여백 `space.paper`, 24px)보다 멀면(`isEmptySpace`, 가로 · 세로 거리 가운데 하나라도) 빈 곳입니다. 끄는 블록이면 `DropAction` `extract`(그 `Target`), 블록 아이콘이면 `newMethod`(블록 종류)이고, 표시는 `ghost`: 포인터에서 `ghostOffset`(16, 4)만큼 떨어진 점선 상자로, 높이는 헤더 띠(`size.band`) + 끄는 블록 윤곽의 높이, 크기는 `ghostMax`(200 × 120px)까지(아이콘이면 120 × 32px)입니다. 커서 곁 글은 `dropLabelKey`가 정합니다(`drag.extract` · `drag.newMethod`). `edit.drop`은 `extract`를 키 `m`과 같은 `extractInto`로, `newMethod`를 `newDiagram`(Method, 맨 뒤) + `insertBlock`의 한 실행 취소 단계로 실행하고, 이름 필드를 엽니다(닫으면 `Extracted`의 `call`을 선택, `count` 0이면 알림 없음) → [[ux-decisions#XM4. 빈 곳에 끌어 놓아 새 Method로 빼기|XM4]]
- **접기 영역 끌기:** 펴진 접기 영역의 이름 띠나 접힌 칸에서 시작한 드래그는 그 접기 영역 전체(접기 영역 선택, 키보드 이동과 같은 대상)를 옮깁니다. 놓는 자리의 판정과 "자신과 그 안쪽에는 놓을 수 없음"은 블록과 같습니다 → [[ux-decisions#DF2. 접기 영역을 끌어 옮기기|DF2]]
- 드래그하는 동안 오버레이 레이어에 놓을 결과를 렌더링합니다: 사이면 테두리를 깐 가로줄 + 양 끝 화살촉, 블록 위면 테두리를 깐 그 블록의 안쪽 테두리 + 커서 곁의 텍스트("If로 감싸기"). 드래그하는 동안(`overlayContent`의 `isDragging`)에는 선택 하이라이트를 그리지 않습니다 → [[ux-decisions#DI1. 드롭 표시와 선택|DI1]] 드롭할 수 없으면 아무것도 렌더링하지 않고 커서를 금지 모양으로 바꿉니다.
- 놓으면 `runDrop`이 명령 `edit.drop`을 명령 목록의 `run`으로 실행합니다(인자는 `DropAction`). 그래서 읽기 전용 검사, 인라인 에디터 닫기, 예외 처리가 다른 명령과 같은 곳입니다(3장). `edit.drop`은 `put`이면 삽입 · 붙여넣기와 같은 `putAt`으로 실행하고(새 블록은 `insertBlock`, 드래그하는 블록은 `moveTo`). `putAt`은 블록이 접힌 본문 · 분기 안에 들어가면 그 접힘을 같은 실행 취소 단계 안에서 펴므로(접힌 줄 곁의 드롭 · 키보드의 삽입 · 붙여넣기 모두, 새 블록의 인라인 에디터가 보이는 곳에서 열리게) 접힌 줄에 놓은 결과가 보입니다([[ux-decisions#DF5. 접힌 줄에 놓으면 넣고 편다|DF5]]), `wrap`이면 `wrap`으로 실행합니다. 포인터가 인자를 주어야 실행되는 명령이라 `isHidden`으로 명령 목록의 `list`에서 빠집니다(메뉴 · 커맨드 팔레트 · 키 표에 보이지 않음 → 5장). 드래그하는 블록의 바로 앞뒤에 놓으면 `isSamePlace`(`model/tree-place.ts`)가 화면에 보이는 컨테이너가 지금과 같은지 판정하고, 같으면 `moveTo`에 `inside`를 전달하지 않아 아무것도 바뀌지 않습니다. 다르거나 위치가 빈 블록을 교체하면 그 위치로 옮깁니다([[ux-decisions#TG5. 끄는 블록의 바로 곁에 놓아도 보이는 접기 영역의 안팎이 다르면 옮긴다|TG5]]). 드래그 자체는 명령이 아니라서, 놓기 전에 `Esc`를 누르면 아무 일도 없습니다.
- 캔버스 가장자리 32px 안으로 드래그하면 그쪽으로 자동 스크롤합니다.

**다이어그램의 폭 손잡이**(`dom/width-drag.ts`) → [[ux-decisions#LT3. 다이어그램의 폭을 끌어 정한다|LT3]], [[0065-diagram-width-and-wrap|ADR-0065]]

- 포인터가 다이어그램 위에 있으면 오버레이 레이어에 그 다이어그램의 오른쪽 가장자리 손잡이를 그립니다(`overlayContent`의 `widthHandle`, 모습은 [[09-visual-design#7.1 상태 표]]). 손잡이의 히트 영역은 오른쪽 선의 안쪽 4px부터 바깥쪽 6px까지, 다이어그램의 높이 전체입니다(`widthHandleZone`). 그 위에서는 캔버스에 `ans-on-width-handle`을 붙여 커서가 `ew-resize`입니다. 읽기 전용이면 손잡이가 없습니다.
- 손잡이에서 누르면(`pointerdown`) 블록 드래그 · 선택보다 먼저 폭 끌기가 시작됩니다. 누른 점과 오른쪽 선의 거리를 두고, 움직일 때마다 폭 = max(가장 좁은 폭, 포인터 x − 그 거리 − 다이어그램의 왼쪽 x)를 정수로 반올림해 세션의 `previewDiagramWidth`로 그립니다(`state.layout`만 바뀌고 `doc` · 실행 취소 · 저장 표시는 그대로). 커서 곁에 폭(`N px`)을 보입니다.
- 놓으면(`pointerup`) 움직였을 때만 `commitDiagramWidth`(`core`의 `setDiagramWidth`, undo 한 단계, 선택은 그대로). 움직이지 않았거나 `Esc` · `pointercancel`이면 `cancelDiagramWidth`로 문서를 다시 그립니다.
- 손잡이를 더블클릭하면 자동 폭으로 돌아갑니다(`setDiagramWidth`의 `null`). 다이어그램 메뉴와 헤더의 컨텍스트 메뉴의 "자동 폭으로"(`diagram.autoWidth`)도 같습니다. 폭을 정하지 않은 다이어그램이면 `reason.autoWidth`로 거절합니다.
- 키 `<` `>`와 메뉴의 "폭 좁히기" · "폭 넓히기"(`diagram.narrower` · `diagram.wider`)는 `state.layout`에 그려진 폭을 반올림한 값에서 8px을 빼고 더해 `commitDiagramWidth`로 실행합니다. `smallestDiagramWidth`보다 좁아지지 않고, 이미 그 폭이면 `reason.narrowestWidth`로 거절합니다 → [[ux-decisions#WK1. 폭과 수동 배치를 키로|WK1]]
- 끄는 동안 다이어그램의 넓이가 바뀌어 여러 다이어그램의 배치([[02-layout#1.7 여러 다이어그램의 배치]])가 다시 고를 수 있습니다(수동 배치에서는 오른쪽 · 아래 이웃이 밀림). 폭은 늘 지금 레이아웃의 다이어그램 왼쪽 x에서 셉니다.
- 정한 폭의 다이어그램에서 입력하면(3.4의 `previewEditing`) 다이어그램이 넓어지지 않고 그 폭 안에서 줄을 바꿉니다.

**다이어그램의 옮기기 손잡이**(`dom/move-drag.ts`, `session/diagram-places.ts`) → [[ux-decisions#DG1. 다이어그램을 끌어 옮긴다|DG1]], [[0066-diagram-position|ADR-0066]]

- 포인터가 다이어그램 위에 있으면 오버레이 레이어에 그 다이어그램의 옮기기 손잡이(점 여섯)를 그립니다(모습은 [[09-visual-design#7.1 상태 표]]). 히트 영역은 다이어그램 위 끝의 왼쪽에, 다이어그램과 2px 떨어진 12 × 20px입니다(`moveHandleZone`). 그 위에서는 캔버스에 `ans-on-move-handle`을, 끄는 동안은 `ans-is-moving`을 붙여 커서를 바꿉니다. `(hover: none)`인 기기에서는 선택이 있는 다이어그램의 손잡이를 그리고, 그리지 않은 손잡이의 영역도 누르면 잡습니다. 읽기 전용이거나 블록 · 폭을 끄는 동안은 손잡이가 없습니다.
- 손잡이에서 누르면 블록 드래그 · 선택보다 먼저 옮기기가 시작됩니다. 그때 그려진 모든 다이어그램의 상자(종이 여백을 뺀 좌표, `drawnBoxes`)를 시작 자리로 두므로, 자동 배치였던 문서는 그 자리에서 수동 배치가 됩니다.
- 움직일 때마다 잡은 다이어그램이 포인터를 따라가고(누른 점과의 거리를 둠), 다른 다이어그램의 시작 자리와 같은 가장자리(왼쪽 · 오른쪽 · 위 · 아래)가 화면에서 6px(`snapDistance` ÷ 줌) 안이면 거기에 붙이고 안내선을 오버레이에 그립니다(`snap`). `Alt`를 누르고 있으면 붙이지 않습니다. 그 자리로 `placesAfterMove`가 `core`의 `resolveDiagramOverlaps`를 잡은 다이어그램을 맨 먼저 놓게 해 돌리고, 세션의 `previewDiagramPositions`로 그립니다(`doc` · 실행 취소 · 저장 표시는 그대로).
- 놓으면 시작 자리에서 움직였을 때만 `commitDiagramPositions`(`core`의 `setDiagramPositions`에 모든 다이어그램의 자리, undo 한 단계). `Esc` · `pointercancel`이면 `cancelDiagramPositions`로 문서를 다시 그립니다. 왼쪽 · 위로 0을 넘겨 끌면 `setDiagramPositions`가 모두를 옮겨 맞추므로, 화면에서는 다른 다이어그램이 오른쪽 · 아래로 밀려 보입니다.
- 수동 배치에서 헤더를 선택하고 `Alt`+방향키(`h` `j` `k` `l`)를 누르면 세션의 `moveDiagramBy`가 그 다이어그램을 8px 옮깁니다(같은 겹침 풀기, undo 한 단계). 자동 배치에서는 순서를 바꿉니다. 헤더 없는 다이어그램은 본문의 블록을 모두 선택했을 때 같은 길로 갑니다(`cursor-commands.ts`의 `headlessOf`).
- 다이어그램 메뉴와 헤더의 컨텍스트 메뉴의 "수동 배치로"(`diagram.manualArrange`)는 세션의 `arrangeByHand`로 지금 그려진 자리를 모든 다이어그램에 기록하고, 이미 수동 배치면 `reason.manualArrange`로 거절합니다 → [[ux-decisions#WK1. 폭과 수동 배치를 키로|WK1]]
- 다이어그램 메뉴와 헤더의 컨텍스트 메뉴의 "자동 배치로"(`diagram.autoArrange`)는 `clearDiagramPositions`이고, 이미 자동 배치면 `reason.autoArrange`로 거절합니다.

### 3.3 클립보드

- 복사 · 잘라내기는 시스템 클립보드에 둘을 함께 씁니다:
	- `text/plain`: 블록의 텍스트를 들여쓰기한 줄로(다른 프로그램에 붙여넣으면 의사코드처럼 보이게). 호출 블록은 렌더링된 대로 `ys ← MergeSort(xs)`. 무한 반복은 그림 문구 "(무한 반복)"(`endless.name`) 줄 아래에 본문을, 병렬 처리는 위 띠의 텍스트(있으면) 아래에 분기마다 `∥` 줄과 그 블록을 한 단 더 들여 적습니다
	- `web application/x-ariadne-nsd+json`: 블록 목록의 모델 JSON(Chromium의 웹 사용자 정의 형식). 첫 다이어그램(헤더 없음)이 복사한 블록이고, 그 블록의 호출 블록이 호출하는 Method마다 헤더만 있는 빈 Method가 뒤따릅니다. 그래서 클립이 그 자체로 올바른 문서이고(불변식 6), 호출 블록이 부르던 Method의 이름이 따라갑니다. 붙여넣으면 호출 블록은 붙이는 문서에서 **이름이 같은 Method**를 호출하고, 없으면 그 이름을 입력한 호출 블록이 됩니다 → [[ux-decisions#CB11. 다른 문서에 붙인 호출 블록|CB11]]
- **다이어그램의 복사**(헤더에서 복사): 같은 두 형식에 씁니다. 모델 JSON은 첫 다이어그램이 복사한 다이어그램(헤더 있음)이고, 호출하는 다른 Method의 빈 Method가 뒤따릅니다. 첫 다이어그램에 헤더가 있는지로 블록의 클립과 구분합니다. `text/plain`은 헤더의 텍스트 한 줄과 한 단 들여쓴 본문입니다. 붙여넣으면 선택한 것과 관계없이 `core`의 `pasteDiagram`으로 새 다이어그램을 만들고 그 헤더를 선택합니다 → [[ux-decisions#HC1. 헤더에서 복사하면 다이어그램|HC1]]
- 붙여넣기는 사용자 정의 형식이 있으면 그것을 씁니다. 없으면(다른 브라우저, 다른 프로그램에서 복사) `text/plain`의 줄마다 처리 블록 하나를 만듭니다.
- 셸이 `pastedDocument`(6장의 `createEditor` 옵션)를 전달했고 사용자 정의 형식이 없으며 `pastedDocument.isDocument(text)`가 참이면(AriadneNSD 문서인 텍스트, [[01-requirements#^r-web|R-WEB-11]] → [[06-web#3.2 붙여넣은 문서]]), 블록을 만들기 전에 모달(`Dialog`, 제목 "AriadneNSD")로 묻습니다. "새 문서로 열기"(확인 버튼)면 `pastedDocument.open(text)`를 호출하고 지금 문서는 바꾸지 않으며, "텍스트로 붙여넣기"(넷째 버튼)면 위의 규칙대로 붙이고, 취소면 아무것도 하지 않습니다 → [[ux-decisions#JP2. 알아본 뒤의 동작|JP2]]
	- 붙여넣기 명령의 `when`은 펴 보인 블록을 선택했을 때만 거절합니다(읽기 전용은 명령 목록이 거절). 나머지는 클립보드에 무엇이 있느냐에 달려 있어 실행할 때 정합니다: 헤더에서 위에 붙여넣기는 블록이면 알리고(`reason.cannotPasteOnHead`) 다이어그램이면 붙입니다. 헤더에서 아래에 붙여넣기는 본문의 맨 앞입니다 → [[ux-decisions#HD1. 헤더에서 아래에 삽입|HD1]]
- 선택한 것이 없으면 삽입처럼 지금 다이어그램의 맨 끝에 붙입니다 → [[ux-decisions#PS1. 선택한 것이 없을 때의 붙여넣기|PS1]]
	- 저장은 진행 중인 붙여넣기를 기다리지만(`Ctrl`+`V` 뒤의 `Ctrl`+`S`), 문서인 텍스트를 알아본 순간 더 기다리지 않습니다. 그 뒤의 모달(US1의 "저장")이 저장을 호출하기 때문입니다.
- 브라우저가 시스템 클립보드를 막으면(권한 거절, 지원하지 않음) 편집기 안의 클립보드(메모리)를 씁니다. 그때 다른 탭과는 나누지 못하고, 그렇다고 상태 표시줄에 알립니다.
- 분기 라벨을 선택했을 때 복사 · 감싸기는 그 분기의 블록 전체에, 잘라내기는 그 블록들의 복사 + 분기 삭제(분기 삭제의 거절 조건 그대로)로 적용합니다. 붙여넣기는 `putAt`(3.5)이 분기 삽입(`runInsertBranch`)과 같은 경로로 새 분기를 만들고 그 빈 블록을 붙인 블록으로 교체한 것까지 한 번에 반영합니다(실행 취소 한 단계, [[ux-decisions#BL2. 분기 라벨에서 붙여넣기|BL2]]). 처리가 아닌 블록과 호출 블록의 삽입도 같은 `putAt`으로 실행합니다([[ux-decisions#BL3. 분기 라벨에서 처리가 아닌 블록 삽입|BL3]]). 새 Method로 빼기와 접기 영역 만들기는 감싸기처럼 명령의 표(3.5)에서 분기(그 블록 전체)를 대상으로 받습니다([[ux-decisions#BL4. 분기 라벨에서 새 Method로 빼기 · 접기 영역 만들기|BL4]]) → [[ux-decisions#BL1. 분기 라벨에서 복사 · 잘라내기 · 감싸기|BL1]]
- 붙여넣은 블록은 모두 새 id를 받습니다 → [[01-model#4.1 내용을 바꾸는 명령]]

### 3.4 텍스트 편집

- 인라인 에디터는 `<textarea>` 하나를 다시 씁니다. 편집할 상자의 위치(`LayoutResult`)에 배율을 곱해 놓고, 블록 글꼴과 같은 글꼴 · 크기로 둡니다.
- 가운데 정렬 텍스트(If · Case · 병렬 처리)의 상자는 머리 칸이 아니라 글자 둘레입니다. `core`의 `blockTextPlace`가 상자(`box`)와 머리 칸(`cell`)을 주고, 그리기(`buildScene`)와 같은 함수(`centeredTextAt`)로 글자의 자리를 정해 입력 중의 글자와 그린 글자가 겹칩니다. 글이 상자보다 넓으면 인라인 에디터는 양쪽으로 넓어지되 머리 칸의 왼쪽을 넘지 않습니다. 다이어그램의 정한 폭 때문에 그린 글의 줄이 바뀌면(`lineCount`) 인라인 에디터도 줄을 바꿉니다 → [[ux-decisions#IE2. 조건은 글자 둘레의 작은 칸에서 입력한다|IE2]]
- 필드마다의 상자 · 글자의 정렬 · 모양은 `dom/field-place.ts`의 `fieldPlace` 하나가 정합니다. 모양은 넷입니다: `cell`(칸을 채움), `aroundText`(가운데 정렬 텍스트의 둘레), `row`(칸의 텍스트보다 낮은 분기 라벨 줄과 이름 띠: 12px 글자, 높이 16px), `title`(제목 헤더의 이름 줄). `cell`만 테두리가 블록의 선 안쪽에 있고 나머지는 상자의 가장자리가 테두리입니다 → [[defects#BUG-52|BUG-52]], [[defects#BUG-53|BUG-53]]
- 인라인 에디터의 바탕과 테두리는 CSS가 아니라 `<textarea>` 뒤의 SVG 사각형 하나입니다(`dom/field-frame.ts`). 정수가 아닌 배율에서 CSS 테두리는 블록의 선과 따로 반올림되어 선과 테두리의 간격이 변마다 한 픽셀씩 달라지기 때문입니다. 블록의 선에서 화면 픽셀의 정수만큼 떨어지게 자리를 정하고 `crispEdges`로 그려서, 네 변의 간격이 어느 배율에서나 같습니다. 배율이 바뀌면 다시 그립니다 → [[ux-decisions#IE3. 입력 칸의 테두리는 블록의 선 안쪽에 가는 주황|IE3]]
- 칸을 열고 닫을 때까지가 명령 하나입니다. 닫을 때 세션이 텍스트 편집 명령을 한 번 실행합니다(명령 목록의 `run`을 거치지 않습니다). 어느 명령인지는 필드의 모듈의 `writeField`가 정하고(블록의 텍스트 · 분기 라벨 · 접기 영역의 이름은 `editText`, 헤더는 `editHead`, 호출 블록은 `editCall`, 빈 default 칸은 `andThen`으로 default 분기를 만든 뒤 `editText`), 처음과 같으면 실행하지 않습니다 → [[01-model#4.4 텍스트 편집과 undo]]
- 필드의 사실은 `session/fields.ts` 하나에 있습니다. 값의 표 `fieldRules`(필드마다 만든 직후의 커서 위치와 빈 칸의 문구)와 접근자 다섯입니다: `fieldOfSelection` · `blockField`(선택에서 필드), `createdField`(만든 것의 필드와 커서), `fieldText`(여는 텍스트 또는 거절 사유), `writeField`. 필드의 종류로 분기하는 코드는 이 모듈과 인라인 에디터의 상자 위치(`dom/overlay`)뿐입니다.
- 비울 수 없는 칸을 비우면 기본 텍스트로 되돌리고 닫습니다. 헤더의 이름이 중복될 때만 칸을 다시 엽니다 → [[05-editing-commands#텍스트 편집]]. 다시 연 칸은 테두리를 `edit.error`로 그리고(→ [[09-visual-design#7.1 상태 표]]), 그 칸의 `Esc`만 편집 전의 이름으로 되돌리고 닫습니다.
- 만든 직후 칸을 여는 명령은 `After`에 `created`를 줄 뿐이고 합칠지를 전달하지 않습니다(`createdField`가 필드와 커서를 정함. 필드가 없는 것은 선택만 함). 세션은 그 명령이 내용을 바꾼 때만 칸을 열면서 그 명령의 undo 단계를 `Editing.joins`에 기억시킵니다. 닫을 때 그 단계가 undo 스택의 맨 위일 때만 텍스트 편집 명령을 `commit`의 `isAmend`로 반영해 명령과 한 단계로 만듭니다. 칸이 열려 있는 동안 다른 단계가 생겼으면 합치지 않고 따로 한 단계입니다. `Tab`으로 호출 블록의 칸을 바꾸거나 중복되는 이름으로 다시 연 칸도 `joins`를 유지합니다. 내용을 바꾸지 않은 삽입(헤더 아래의 빈 첫 블록에서 처리 삽입) 뒤의 입력은 합칠 단계가 없어 따로 한 단계입니다. 호출 대상을 "이름을 입력해 호출하기"로 바꾼 뒤 입력한 이름도 같은 규칙으로 그 바꾸기와 한 단계입니다. 빈 default 칸(`missingDefault`)은 칸을 닫을 때 default 분기와 텍스트를 한 번에 반영합니다 → [[05-editing-commands#실행 취소]], [[ux-decisions#UN3. 만든 직후 입력한 텍스트는 만들기와 한 단계|UN3]], [[ux-decisions#UN4. 명령이 연 인라인 에디터의 입력은 그 명령과 한 단계|UN4]]
- 새 Method로 빼기가 연 이름 칸(`Editing.extracted`)도 같은 `joins` 규칙으로 닫을 때의 `editHead`를 빼기의 실행 취소 단계에 합칩니다(새 단계를 추가하지 않음). 그래서 빼기와 이름이 실행 취소 한 단계입니다. 칸을 닫으면(`Enter` · `Esc` · 다른 곳 클릭) 남은 호출 블록을 선택하고, 중복되는 이름이면 다른 헤더처럼 칸을 다시 엽니다 → [[05-editing-commands#새 Method로 빼기와 새 다이어그램]]
- 입력할 때마다(`input`) 세션의 `previewEditing`이 `writeField`로 입력 중의 글을 넣은 문서를 만들어 레이아웃과 그림만 다시 계산합니다(`state.layout`이 바뀌고 `doc` · 실행 취소 · 저장 표시는 그대로). 같은 칸이 열린 채 레이아웃이 바뀌면 인라인 에디터는 값과 커서를 두고 자리와 크기만 새 칸에 맞춥니다. 칸이 닫히면(`editing`이 `null`) 세션이 문서를 다시 그립니다. 빈 default 칸은 닫을 때 새 id로 분기를 만들어서, 거절되는 글(중복되는 헤더 이름)은 반영할 수 없어서 미리 그리지 않고, 인라인 에디터가 글의 폭 · 높이(`scrollWidth` · `scrollHeight`)만큼 스스로 넓어집니다 → [[ux-decisions#LT2. 입력하는 동안 다이어그램이 글을 따라 넓어진다|LT2]]
- 호출 블록의 칸(인자 · 결과)도 같은 `<textarea>`를 씁니다. 위치는 세로 이중선의 안쪽이고, 빈 칸에는 칸의 이름("인자" · "결과")을 흐리게 보입니다. `Tab`으로 칸을 바꾸면 적은 것을 기억해 두고, 닫을 때 두 칸을 `editCall` 한 번으로 실행합니다. 그래서 두 칸을 고쳐도 실행 취소 한 단계입니다 → [[03-block-rules#호출 블록]]
- 주석의 칸(`EditField`의 `comment`)도 같은 `<textarea>`입니다. 자리는 레이아웃의 `comments`(`PlacedComment`: 띠의 상자와 글자의 시작점)에서 옵니다. 주석이 없는 블록에서 열 때와 비운 동안에는 폭이 없는 문자 하나를 적은 것으로 미리 그려 줄을 만들어 두고(`EditorSession.drawTyped`), 비운 채 닫으면 그 줄이 없어집니다. `Tab`(`switchField`)은 지금 칸을 확정하고 짝이 되는 칸(`pairedField`)을 엽니다. 앞 칸이 만든 undo 단계를 `joins`로 넘겨 둘이 한 단계가 됩니다. 주석 보기가 꺼져 있으면 `view.comments`를 켜고 그 단계에 합칩니다 → [[03-block-rules#주석]]
- 주석 보기를 껐을 때의 말풍선은 오버레이가 레이아웃의 `hiddenComments`로 그립니다(`dom/comment-mark.ts`). 포인터가 그 위에 오면 `CanvasView`가 주석을 곁에 띄웁니다. 창의 끝에서 글이 눌리거나 잘리지 않게, 가로와 세로 모두 포인터에서 자리가 더 넓은 쪽에 놓습니다.
- 한글 입력(IME) 조합 중의 `Enter`(`isComposing`)는 편집 완료로 보지 않습니다.
- 편집하는 중에도 처리하는 키가 넷 있습니다: `Ctrl`+`S`(저장), `Ctrl`+`Shift`+`S`(다른 이름으로 저장), `Ctrl`+`Shift`+`P` · `F1`(커맨드 팔레트). 문자를 넣지 않는 키라서, 다른 곳을 클릭한 것처럼 편집을 완료한 뒤 그 명령을 실행합니다. IME 조합 중에는 듣지 않습니다. 그 밖의 키는 인라인 에디터가 받습니다(4장) → [[08-keymap]]

### 3.5 조작 규칙의 표를 구현하는 곳

조작 규칙의 공통 규칙([[02-interaction-rules#공통 규칙]])마다 그것을 구현하는 코드의 위치입니다. 조작 규칙의 개념 하나에 요소 하나를 대응시키는 것이 방침입니다(→ [[01-architecture#4.6 조작 규칙과 구성 요소의 대응]]).

공통 규칙의 표 가운데 요소와 컨테이너, 블록 종류, 텍스트 필드, 명령마다 받는 대상의 표 1 · 2, 삽입 위치, 명령 × 대상 매트릭스는 테스트(`editor`의 `rules/table-*.test.ts`)가 조작 규칙의 문서에서 읽어 편집기의 동작과 대조합니다. 칸마다 테스트 하나가 그 칸의 문구와 동작을 함께 확인하므로, 칸이 바뀌면 그 테스트가 실패하고 행이나 열이 바뀌면 표의 모양을 확인하는 테스트가 실패합니다. 표의 칸을 고칠 때는 테스트에 적은 문구와 기대 동작을 함께 고칩니다.

| 조작 규칙 | 구현하는 곳 |
| --- | --- |
| 요소와 컨테이너(T1 ~ T4) | 컨테이너 트리(`model/container-tree.ts`, 2.2). 방향키와 클릭은 그 뷰인 보이는 나무(`model/shown-index.ts`). 삽입 위치와 위 · 아래 이동은 `model/tree-place.ts`, 명령의 대상은 `model/tree-targets.ts`가 이 트리에서 구한다. 드롭은 `input/drop.ts`의 `zoneAt`이 포인터의 구역을 요소와 그 부분(앞 · 뒤 · 위)으로 반환하고, 위치는 같은 `model/tree-place.ts`에서 구한다(3.2) |
| 명령마다 받는 대상(표 1 · 표 2), C1 | 표 1은 `model/tree-targets.ts`의 `chainOf` 하나(선택한 것과 그것을 포함하는 컨테이너를 가까운 것부터, 펴 보인 곳도 같음). 표 2는 `commands/command-table.ts`의 `rows`다: 명령마다 한 줄이 선택한 것일 때 받는 대상(`takes`), 상위로 올라가서 받는 대상(`up`, 올라가지 않는 명령은 빈 목록), 거절하는 이유(`refusal`)를 가진다. `takenBy`가 사슬에서 그 줄의 대상을 구하고, 대상이 선택한 것 자체인지(`isSelected`)를 함께 반환한다. 명령의 `when`(`applies`)과 컨텍스트 메뉴에 보일 선택의 종류(`contextOf` → 5장)가 같은 줄에서 나온다. 복사 · 잘라내기 · 삭제 · 이동 · 감싸기 · 풀기 · 접기 영역 만들기 · 접기 영역 풀기 · 새 Method로 빼기가 이 표에서 대상을 구한다. 접기 · 펴기는 무엇이 무엇을 대신해 접히는지의 규칙이 있어 `foldTargets`가 대상을 구하고, 표의 줄은 거절하는 이유와 컨텍스트 메뉴에 쓴다. "어디에 적용했는지"의 알림(C1)은 대상이 선택한 것이 아닐 때 낸다: 접기 · 펴기는 `FoldTarget.isSelected`, 좌우 이동은 `isSelected`. 분기 삽입 · 삭제의 대상은 `branchOf` |
| 삽입 위치, C2 | `model/tree-place.ts`의 `spotOf` 하나가 선택과 방향에서 위치(`Insertion`), 새 분기, 빈 default 칸, 거절 가운데 하나를 반환한다. 그 결과에 넣는 것은 `commands/command-helpers.ts`의 `putAt` 하나다: 위치에 넣거나, `runInsertBranch`로 새 분기를 · `intoMissingDefault`로 default 분기를 만들고 그 안에 넣는 것까지 실행 취소 한 단계로 반영한다. 삽입 · 붙여넣기 · 호출 블록 삽입 · 드롭이 `spotOf`와 `putAt`을 함께 쓴다. 드롭은 포인터의 구역(`zoneAt`)이 정한 요소로 같은 `spotOf`를 호출하고(3.2), 드래그하는 블록의 바로 앞뒤이며 화면에 보이는 컨테이너가 같으면 바꾸지 않는다(`isSamePlace`). 삽입 명령의 `when`과 컨텍스트 메뉴에 보일 선택의 종류(`spotKinds`)도 이 표에서 나온다 |
| 블록 종류 | `core`의 블록 종류 기술자(`model/block-kinds`, → [[01-model#1.4 블록]])와 텍스트 칸 위치(`layout/text-place.ts`의 `blockTextPlace` · `branchLabelBox`)와 분기 라벨의 렌더링되는 텍스트(`layout/branch-label.ts`의 `drawnBranchLabel`), `editor`의 키 · 툴바 표(`block-kind-ui.ts`). 선택 설명(`session`)과 인라인 에디터 위치(`dom/overlay`)는 이 둘을 호출하고 종류와 비교하지 않는다. 색인 · 컨테이너 트리 · 보이는 나무 · 복사한 텍스트의 호출 Method 나열은 `childSeqs` · `withChildSeqs`를 읽고, 텍스트 · 라벨 · 제어 블록 판정은 `hasText` · `hasUnlabeledBranches` · `isControlKind`를 읽는다. 삽입 · 감싸기 명령, 키 바인딩(`input/keys.ts`), 툴바, 드래그 레이블과 종류별 카탈로그 키(`notice.unwrapped.<종류>` · `reason.tooFewBranches.<종류>` · `command.block.*.<종류>`)는 기술자의 타입과 `block-kind-ui.ts`에서 나온다. 분기가 세로로 쌓인 종류와 마지막 분기가 있는 종류마다 다른 문구도 종류를 접미사로 하는 키(`command.branch.insert.<종류>` · `reason.atLeftmost.<종류>` · `selection.lastBranch.<종류>` · `notice.defaultStaysLast.<종류>` 등)이고, 키의 목록은 표에서 파생한 종류 타입의 template literal 타입이라 카탈로그에 키가 없으면 컴파일되지 않는다 |
| 텍스트 필드 | `session/fields.ts`: 값의 표 `fieldRules`(만든 직후의 커서 위치, 빈 칸의 문구), `fieldOfSelection` · `blockField`(선택에서 필드), `createdField`(만든 직후 여는 필드), `fieldText`(편집할 수 있는지와 여는 텍스트), `writeField`(닫을 때 실행할 명령). `EditField`(2.4), `core`의 편집 명령(비웠을 때의 처리), `session/call-names.ts`의 `callParts`(호출 블록의 필드 순서) |
| C3 명령 후 선택 | `commit(result)`의 기본 규칙과 `session/after.ts`(`After`, `created` · `keep`, `touchedSelection`)(2.3). 삭제 뒤의 선택은 `commands/command-helpers.ts`의 `afterDelete` 하나 |
| C4 실행 취소 단위 | 세션의 `commit` · `apply` · `setView`(2.5). 명령이 연 칸의 텍스트를 그 명령의 단계에 합치는 것은 `Editing.joins` 하나(3.4. 새 Method로 빼기의 이름도 같음). 명령 안에서 `core` 명령 둘을 이을 때는 `core`의 `andThen`으로 합성해 `commit`을 한 번 부름 |
| C5 읽기 전용 | `commands/spec.ts`의 `spec()`(`edits` · `onPeek`)과 명령 목록의 읽기 전용 검사(6.4) |
| 명령은 하나, 진입점은 여럿 | 명령 목록의 `run(id, args)`(3장). 드롭도 명령 `edit.drop`으로 거친다. 더블클릭 편집 · 문서 설정 창은 거치지 않는다 |

## 4. 단축키

키 표는 [[08-keymap]]에 있습니다. 이 절은 키 이벤트를 명령 id로 바꾸는 구현입니다.

- 문자 키는 **자판의 위치**(`KeyboardEvent.code`, 예: `KeyJ`)로 읽습니다. 그래서 한글 입력 상태에서도 `j`가 동작합니다. 대문자는 `Shift`를 함께 본 것입니다 → [[keyboard-keys-and-ime]]
- 인라인 에디터 · 입력 상자 · 메뉴에 포커스가 있으면 편집 키를 처리하지 않습니다(그 요소가 키를 받음).
- **키 시퀀스**(두 키 조합: `dd` `za` `a` + 종류 …): 첫 키를 받으면 "대기 중"이 되고, 둘째 키를 기다리는 시간에 끝은 없습니다. 0.4초가 지나면 선택 바로 아래에 키 힌트(이어 누를 키의 목록)를 띄웁니다. 위치는 `EditorHandle.popupAnchor()`(키보드로 연 컨텍스트 메뉴와 같은 위치)에서 받습니다. 대기 중에 `j` `k` `↑` `↓`는 키 힌트의 줄을 고르고(힌트가 아직 없으면 바로 띄움), `h` `l` `←` `→`는 고른 줄을 그대로 두며(이동 키는 `Shift`와 함께여도 같음), `Enter`는 고른 줄의 둘째 키를 누른 것으로 읽습니다. 줄은 키 표에서 지금의 모드 · 선택에 맞는 둘째 키를 모은 것(`keyHintRows`, `input/keys.ts`. 블록 종류의 줄은 `blockKindOrder`의 순서, 나머지는 키의 순서)이고, 키 읽기와 키 힌트가 이 목록 하나를 함께 씁니다. 맞지 않는 키나 `Esc`, 고른 줄 없는 `Enter`, 캔버스의 클릭, 캔버스를 떠나는 것은 대기를 끝냅니다. 키 힌트를 누르는 것은 캔버스의 포커스를 빼앗지 않습니다 → [[ux-decisions#K3. 두 키 조합의 안내 자리 (다시)|K3]], [[ux-decisions#K4. 클릭하면 기다리던 키를 버린다|K4]], [[ux-decisions#K5. 키 힌트에서 줄을 고른다|K5]]
- 목록과 메뉴(컨텍스트 메뉴, 메뉴 바의 메뉴, 고르는 목록, 브라우저 문서 목록)도 글자 · 숫자 키를 자판의 위치로 읽습니다(`ui/list-keys.ts`가 `strokeOf`를 씀). `Ctrl` · `Alt` · `Meta`와 함께 누른 글자는 읽지 않습니다 → [[ux-decisions#K7. 모든 메뉴에서 j k h l|K7]] 팝업 메뉴의 이동 키는 `moveKeyOf` 하나가 네 방향으로 바꿉니다. `Dropdown`은 마우스로 열면 목록 자신(`<ul>`)이 포커스를 받아 키를 읽습니다 → [[ux-decisions#MI2. 모든 팝업 메뉴의 이동 키|MI2]]
- 블록 종류의 순서(`blockKindOrder`)와 명령 id에서 종류를 얻는 함수(`blockKindOfCommand`)는 `block-kind-ui.ts` 한 곳에 있습니다. 키 힌트 · 메뉴 · 컨텍스트 메뉴의 띠의 순서와 팝업 메뉴의 블록 아이콘이 모두 이것을 씁니다 → [[ux-decisions#MI1. 팝업 메뉴의 블록 아이콘과 순서|MI1]]
- 키 표는 데이터(`{ keys: 'd d', command: 'cut' }` 목록) 하나이고, 컨텍스트 메뉴 · 커맨드 팔레트 · 도움말의 키 표가 같은 데이터를 보입니다.
- `Backspace`는 `Delete`와 같습니다.
- 다이어그램 영역 안의 키 입력은 어느 배포 대상에서든 `editor`가 처리합니다. 호스트 프로그램(Obsidian, IDE)의 단축키와 충돌하는 키는 그 셸을 설계할 때 정합니다 → [[0033-command-list-for-shells|ADR-0033]]
- `Alt`+방향키(이동), `Ctrl`+`Shift`+`P`(커맨드 팔레트)처럼 브라우저 · 운영체제가 선점하는 키는 셸마다 확인해 두고, 선점되면 다른 키를 함께 둡니다(예: 맥의 `Option`).

## 5. 명령 목록과 메뉴

명령 목록(`CommandRegistry`)은 명령 하나에 항목 하나입니다. 메뉴 · 툴바 · 컨텍스트 메뉴 · 커맨드 팔레트 · 키 표는 모두 이 목록에서 만듭니다 → [[0033-command-list-for-shells|ADR-0033]]

```ts
type CommandSpec = {
  id: string;                         // 'block.insert.if', 'edit.cut', 'view.zoom.in' …
  title: Message | ((ctx: CommandContext) => Message);  // 화면 언어마다의 이름 (R-NFR-04). 상황에 따라 바뀌면 함수
  keys: string[];                     // 키 표의 키 ('a i', 'Ctrl+X') — 표시용. editor의 명령은 4장의 키 표가 채운다
  menu?: MenuPlace;                   // 메뉴 바의 자리
  toolbar?: { group: number; order: number; icon: string };  // icon: 툴바 아이콘의 id ('file.save', 'block.if' …)
  context?: SelectionKind[];          // 컨텍스트 메뉴에 보일 선택의 종류
  inContext?(ctx: CommandContext): boolean;    // 그 종류 가운데서도 지금 선택에 컨텍스트 메뉴로 보일지. 없으면 늘 ("Method 만들기"는 이름을 입력하는 호출 블록에서만)
  contextTitle?(ctx: CommandContext): ContextTitle | null;  // 컨텍스트 메뉴에서의 이름: 지금 적용될 대상을 말한다 ("바깥 While 풀기"). 없거나 null이면 title
  edits: boolean;                     // 문서를 바꾸는가. 읽기 전용이면 적용되지 않는다 → 6.4
  isHidden?: true;                    // 목록(list)에 나오지 않는다: 인자를 주는 제스처로만 실행되는 명령(드롭의 edit.drop → 3.2)
  when(ctx: CommandContext): true | Message;   // 적용되는가, 아니면 이유
  run(ctx: CommandContext, args?: unknown): void | Promise<void>;
  checked?(ctx: CommandContext): boolean;      // 체크 표시가 있는 메뉴 항목 ("접기 영역 보기 ✓")
};
type MenuPlace = { menu: MenuId; group: number; order: number; submenu?: SubmenuId };  // 같은 group이 가로줄 사이의 한 묶음
type MenuId = 'file' | 'edit' | 'diagram' | 'view' | 'help';
type SubmenuId = 'recent' | 'export' | 'insert' | 'insertBefore' | 'wrap';  // 최근 파일 ▸ · 내보내기 ▸ · 아래에 삽입 ▸ · 위에 삽입 ▸ · 감싸기 ▸
type ContextTitle = { title: Message; of?: WrapKind; icon?: ContextIcon };  // of: 이름의 {name}에 넣을 블록 종류. icon: 목록 맨 위 단추의 그림(새 분기가 생길 쪽)
type CommandContext = { state: EditorState; store: DocumentStore; settings: SettingsStore };
```

- 메뉴 · 커맨드 팔레트의 흐린 항목(`when`이 이유를 반환함)도 누를 수 있습니다. 누르면 실행하지 않고 그 이유를 상태 표시줄에 알립니다. 메뉴(컨텍스트 메뉴에 비활성으로 보이는 잘라내기 · 복사 · 붙여넣기 포함)의 흐린 항목은 마우스를 올리면 같은 이유를 툴팁으로 바로 보이고(`@media (hover: hover)`일 때만, 브라우저의 `title`이 아니라 `aria-describedby`로 연결한 요소), 제목과 키를 `ui.disabled`로 칠하며 hover 배경은 없습니다(키보드 포커스의 배경은 유지). 커맨드 팔레트는 글자 색만, 툴바 버튼은 글자 색만 흐립니다("막지 않고 알린다" → [[02-interaction-rules#디자인 원칙]]).
- 메뉴의 모달(`ui/info-modals.tsx`)과 열기 · 저장 모달(`ui/places-modal.tsx`)의 코드는 첫 다운로드에 없고 `ui/fetched-modals.ts`가 받습니다(웹에서 받는 때 → [[06-web#5. 배포]]). 받는 동안에는 뒤의 화면만 흐려지고 `Esc`로 그만둘 수 있습니다. 받지 못하면(오프라인) 모달을 닫고 `warning.windowNotLoaded`로 알리며, 다시 열면 다시 받습니다 → [[0061-first-download-only-what-first-screen-needs|ADR-0061]]
- `Modal`의 `size="narrow"`는 짧은 안내를 위한 좁은 창(폭 440px)이고 정보 창이 씁니다. 정보 창의 로고(그림 · 문자)는 `ui/about-logo.ts`의 별도 모듈이라 창을 열 때 동적 `import`로 받고(첫 다운로드에 들지 않음), 오기 전에는 같은 크기의 빈 상자가 자리를 지킵니다. 그림 로고는 장식(`alt=""`), 문자 로고의 대체 글자가 "AriadneNSD"입니다 → [[ux-decisions#AL1. 정보 창의 로고|AL1]]
- UI의 한 부분을 여는 명령(환경 설정 · 커맨드 팔레트 · 문서 설정 · 사용법 · 알고리즘 갤러리 · AI에게 그려 달라고 하기 · 단축키 목록 · 이 버전에서 바뀐 것 · 개인정보 처리방침 · AriadneNSD에 대하여)은 그 UI(`editor`의 React 주변 UI)가 직접 등록합니다. 메뉴의 `group`을 90으로 두어 같은 메뉴의 다른 묶음 뒤에 옵니다. 키(`Ctrl`+`,` · `Ctrl`+`Shift`+`P` · `F1` · `?`)는 4장의 키 표가 이 명령 id로 보냅니다.

- 이름이 상황에 따라 바뀌는 예: 원래 파일에 쓸 수 없는 브라우저(`store.canWriteInPlace`가 false)에서는 "저장"을 "내려받기"로 표시합니다 → [[06-web#1. 파일 열기·저장]]. 선택에 따라 바뀌는 이름은 `title`을 함수로 두어, 주변 UI가 명령을 보일 때마다 그때의 `CommandContext`로 계산합니다: Try의 catch에서 분기 삽입 둘(5.1), 다이어그램이 여럿일 때 "Structorizer(.nsd) — 이름…"([[06-web#1.7 Structorizer 파일]])
- 명령의 대부분은 `editor`가 만듭니다. 저장 · 다른 이름으로 저장도 `editor`의 명령이고(`DocumentStore`를 거쳐 셸에 전달됨), 셸은 새로 · 열기 · 최근 파일 · 내보내기(웹은 공유 링크 복사도)만 만들어 같은 목록에 더합니다 → 6.1
- `editor`의 명령은 묶음마다 모듈 하나에서 만들고, `commands/editor-commands.ts`의 `editorCommands`가 이것을 모아 목록의 순서를 정합니다.
- 컨텍스트 메뉴에 보일 선택의 종류(`context`)는 조작 규칙의 표에서 만듭니다([[ux-decisions#TG6. 컨텍스트 메뉴의 항목은 명령 × 대상 매트릭스에서 나온다|TG6]]). [[02-interaction-rules#명령 × 대상 매트릭스]]의 명령은 `spec()`(`commands/spec.ts`)의 `row`에 명령의 표의 줄(`commands/command-table.ts` → 3.5)을 주면 `contextOf`가 그 줄이 받는 대상에서 종류를 구하고, 삽입 · 붙여넣기는 삽입 위치의 표의 `spotKinds` · `pasteKinds`를 씁니다. 매트릭스의 칸이 "거절"이 아닌 종류와 같다는 것은 표 대조 테스트(`rules/table-matrix.test.ts`)가 문서에서 읽어 확인합니다. 매트릭스에 없는 명령은 `context`를 직접 기술합니다.

| 모듈 (`commands/`) | 명령 |
| --- | --- |
| `insert-wrap-commands.ts` | 삽입, 감싸기 · 풀기 |
| `fold-commands.ts` | 접기 · 펴기, 호출 블록 펴 보기, 접기 영역 만들기 · 풀기, 이름 띠 보기 |
| `branch-commands.ts` | 분기의 삽입 · 삭제, If ↔ Case 바꾸기, finally 더하기 |
| `clipboard-commands.ts` | 잘라내기 · 복사 · 붙여넣기 · 삭제 |
| `cursor-commands.ts` | 블록 옮기기, 텍스트 편집, 실행 취소 · 다시 하기, 선택 · 이동, 줌 |
| `call-commands.ts` | 호출 블록(삽입, 대상 정하기, 대상으로 가기, Method 만들기, Method 펼쳐 넣기) |
| `method-commands.ts` | 헤더와 다이어그램, 새 Method로 빼기 |
| `file-commands.ts` | 저장 · 다른 이름으로 저장 |
| `drop-command.ts` | 드롭(`edit.drop`, 목록에 보이지 않음) |
| `command-table.ts` | 명령의 표(조작 규칙의 표 2): 명령마다 받는 대상, 상위로 올라가서 받는 대상, 거절하는 이유. 대상을 구하는 `takenBy`, 컨텍스트 메뉴의 종류를 구하는 `contextOf` |
| `command-helpers.ts` | 묶음들이 함께 쓰는 것: 명령이 받는 의존(`CommandDeps`), 삽입 위치의 표의 결과에 넣는 `putAt`, 여러 묶음이 쓰는 작은 함수, 선택을 살피는 도우미 |

- 메뉴 바 · 툴바 · 키 힌트 등 명령을 보이는 주변 UI는 명령마다의 화면 이름 · 적용 여부 · 이유(`CommandView`)를 `commandViewSource`(`ui/command-view.ts`) 하나에서 함께 읽습니다. 명령 목록이 바뀌었다고 알린 뒤(`onChange`: 명령의 등록 · 해제, 상태가 바뀌어 적용 여부가 달라졌을 수 있을 때) 처음 읽을 때 한 번만 계산해 모든 컴포넌트가 함께 쓰고, 인자 없는 메시지 키의 문구는 한 번만 만들며, 바뀌지 않은 명령의 `CommandView`는 앞의 것을 그대로 씁니다. 그래서 편집마다 컴포넌트 수만큼 `when`과 이름을 다시 계산하지 않습니다 → [[03-quality-attribute-scenarios#QA-07 편집 반응 시간|QA-07]]

### 5.1 메뉴 구성

웹과 데스크톱이 같은 메뉴를 씁니다(웹은 페이지 안의 메뉴 바, 데스크톱은 운영체제의 메뉴 바 → [[10-screen-layout|화면 배치]]). Obsidian 플러그인의 편집 탭도 같은 메뉴 바를 보이고, 명령은 Obsidian의 명령 팔레트에도 올립니다.

| 메뉴 | 묶음 (가로줄로 나눔) |
| --- | --- |
| 파일 | 새로 · 열기… · 붙여넣은 JSON으로 열기…(웹 → [[06-web#3.2 붙여넣은 문서]]) · 최근 파일 ▸ ／ 저장 · 다른 이름으로 저장… ／ 내보내기 ▸ (PNG · SVG(그림만) · PDF · Structorizer(.nsd) → [[06-web#1.7 Structorizer 파일]]) · 인쇄… · 공유 링크 복사(웹 → [[06-web#3. 공유 URL과 보기 모드]]) ／ 환경 설정… · 이 브라우저에 남은 것 지우기…(웹 → [[06-web#1.9 이 브라우저에 남은 것 지우기]]) |
| 편집 | 실행 취소 · 다시 하기 ／ 잘라내기 · 복사 · 위에 붙여넣기 · 아래에 붙여넣기 · 삭제 ／ 텍스트 편집 · 주석 편집 ／ 위로 · 아래로 · 왼쪽으로 · 오른쪽으로 이동 ／ 커맨드 팔레트… |
| 다이어그램 | 위에 삽입 ▸ · 아래에 삽입 ▸ (둘 다 처리 · If · Case · While · Do-While · 무한 반복 · 탈출 · 병렬 처리 · 호출… · Try) ／ 감싸기 ▸ (If · Case · While · Do-While · 무한 반복 · 병렬 처리 · Try) · 풀기 ／ 왼쪽에 분기 삽입 · 오른쪽에 분기 삽입 · 분기 삭제 · Case를 If로 바꾸기 · finally 더하기 ／ 호출할 Method 바꾸기… · 새 Method로 빼기 · 호출하는 Method로 가기 · Method 만들기 · Method 풀어 넣고 지우기 ／ Event 헤더 · Method 헤더 · 헤더 제거 ／ 새 Event 다이어그램 · 새 Method 다이어그램 · 다이어그램 삭제 · 폭 좁히기 · 폭 넓히기 · 자동 폭으로 · 수동 배치로 · 자동 배치로 ／ 문서 설정… |
| 보기 | 접기 · 펴기 ／ 접기 영역 만들기 · 접기 영역 풀기 ／ 접기 영역 보기 ✓ · 주석 보기 ✓ ／ 확대 · 축소 · 100% |
| 도움말 | 사용법 · 알고리즘 갤러리 · AI에게 그려 달라고 하기 · 단축키 목록 · 예제… ／ 이 버전에서 바뀐 것 · 개인정보 처리방침(웹) · AriadneNSD에 대하여 |

- 짝이 되는 항목은 이름의 방향대로 놓습니다: "위에 …"가 "아래에 …"의 위, "왼쪽에 …"가 "오른쪽에 …"의 위입니다(메뉴 바, 하위 메뉴, 컨텍스트 메뉴). 명령 id(`block.insert.*` · `block.insertBefore.*` · `edit.paste` · `edit.pasteBefore` · `branch.insert` · `branch.insertBefore`)는 그대로입니다 → [[ux-decisions#NM1. 위에 · 아래에, 왼쪽에 · 오른쪽에|NM1]], [[ux-decisions#MO1. 메뉴에서 짝의 차례|MO1]]
- "알고리즘 갤러리"(`help.gallery`)는 사이트의 갤러리를 새 탭으로 엽니다. 화면 언어의 것(셸이 준 갤러리 주소, 웹은 `gallery/` · `gallery/ko/` · `gallery/de/`)입니다 → [[06-web#5.1 알고리즘 갤러리]], [[ux-decisions#GL2. 갤러리로 가는 링크|GL2]]
- "이 버전에서 바뀐 것"(`help.whatsNew`)은 웹의 글입니다. 자기 Release 노트가 있는 셸(Obsidian)은 `EditorApp`의 `hasWhatsNew`를 꺼 이 명령을 등록하지 않습니다 → [[0063-versions-per-shell-and-core|ADR-0063]]
- "개인정보 처리방침"(`help.privacy`)은 셸이 주소(`privacyUrl`)를 줄 때만 등록되어 웹에만 있습니다. 사이트의 처리방침을 화면 언어로(`privacy/` · `privacy/ko/` · `privacy/de/`) 새 탭으로 엽니다 → [[06-web#5.3 개인정보 처리방침]]
- "AI에게 그려 달라고 하기"(`help.askAi`)는 사용법의 "AI에게 그려 달라고 하기" 꼭지(`#ai`)를 새 탭으로 엽니다. 사용법처럼 화면 언어의 것(셸이 준 사용법 주소 + `#ai`)입니다. AI가 화면을 조작하려 할 때 사용자가 할 일(AI에게 공유 링크를 청함)을 찾게 합니다 → [[ux-decisions#LG7. 화면을 조작하는 AI에게도 안내가 보이게|LG7]]
- 분기 삽입 둘은 Try의 catch · finally를 선택했으면(그 안의 블록도) 이름이 "위에 catch 삽입" · "아래에 catch 삽입"입니다(`title`이 함수, 메시지 `command.branch.insert.catch` · `command.branch.insertBefore.catch`). catch는 위아래로 쌓이기 때문입니다 → [[03-block-rules#Try 블록|Try 블록]]
- "finally 더하기"(`branch.addFinally`)는 선택한 Try, 선택한 catch · finally 라벨의 Try, 선택한 블록을 품은 가장 가까운 Try에 `core`의 `addFinally`를 실행하고 새 finally의 빈 블록을 선택합니다. Try가 없으면 `reason.notTry`, finally가 이미 있으면 `reason.hasFinally`를 `when`이 돌려주고, 컨텍스트 메뉴(`context: ['blocks', 'branchLabel']`)에는 될 때만 보입니다(`inContext`). 키는 없습니다.
- "Event 헤더" · "Method 헤더"는 선택한 것에 따라 이름이 바뀝니다: 헤더 없는 다이어그램에서는 "… 헤더 달기", 헤더에서는 "…로 바꾸기"입니다. 헤더가 있는 다이어그램의 블록에서는 흐리게 보입니다(헤더를 선택하라고 알림) → [[05-editing-commands#새 Method로 빼기와 새 다이어그램]]
- "새 Method로 빼기"(`diagram.extractMethod`)는 블록이나 접기 영역을 선택했을 때 됩니다. 메뉴 · 컨텍스트 메뉴 · 커맨드 팔레트에서는 묻지 않고 뺍니다. 키 `m`으로 실행하면(인자 `fromKey`) 헤더 없는 다이어그램에서만 고르는 목록(`ChromeState.picker`, 6장) "1 새 Method로 빼기 · 2 Method 헤더 달기"를 먼저 엽니다 → [[ux-decisions#XM3. 헤더 없는 다이어그램에서 블록에 m은 고르는 목록|XM3]]
- "호출…" · "호출할 Method 바꾸기…"는 고르는 목록(`ChromeState.picker`, 6장)을 엽니다. 목록은 문서의 Method 전부(렌더링된 순서), "새 Method를 만들고 호출", "이름을 입력해 호출하기"입니다.
- "호출하는 Method로 가기"(`call.goTo`, `gd`)는 다이어그램 메뉴의 "새 Method로 빼기" 다음에 둡니다. 선택을 바꾸는 명령이라 읽기 전용에서도 됩니다. 이름을 입력하는 호출 블록에서는 "Method 만들기"를 실행합니다(읽기 전용이면 거절).
- "Method 만들기"(`call.makeMethod`, [[01-requirements#^r-edit|R-EDIT-26]])는 이름을 입력하는 호출 블록 하나를 선택했을 때 됩니다. `core`의 `makeMethod`로 Method를 만들고 같은 이름의 호출 블록을 이은 뒤(실행 취소 한 단계), 선택을 새 Method의 헤더로 옮깁니다. 컨텍스트 메뉴에는 이름을 입력하는 호출 블록에서만 보이고(`inContext`), 그때 "호출하는 Method로 가기"는 컨텍스트 메뉴에서 빠집니다 → [[ux-decisions#CB15. Method 만들기|CB15]]
- "Method 풀어 넣고 지우기"(`diagram.inlineMethod`, [[01-requirements#^r-edit|R-EDIT-27]])는 같은 문서의 Method를 호출하는 호출 블록이나 Method 헤더를 선택했을 때 그 Method에 적용됩니다. `core`의 `inlineMethod`를 실행하고(실행 취소 한 단계), 자리마다 펴 보기 · 접힘(`view.opened` · `view.folded`)을 호출 블록 풀기처럼 사본으로 옮긴 뒤, 들어온 블록을 선택하고 "호출 n곳에 풀어 넣고 {이름}을(를) 지웠습니다."를 알립니다. `when`은 `core`와 같은 검사로 `recursiveMethod` · `noCallers`를 미리 돌려주어 메뉴에서 흐리게 합니다. 컨텍스트 메뉴(`context: ['blocks', 'head']`)에는 호출 블록 · Method 헤더에서만 보입니다(`inContext`). 키는 없습니다 → [[ux-decisions#CB16. Method 풀어 넣고 지우기|CB16]]
- 보기 메뉴의 접기 명령: "접기 · 펴기"(`view.fold.toggle`), "접기 영역 만들기"(`fold.make`), "접기 영역 풀기"(`fold.remove`), "접기 영역 보기 ✓"(`view.bands`, 이름 띠 켜고 끄기). 키로만 실행하는 "펴기"(`view.fold.open`, `zo`)와 "접기"(`view.fold.close`, `zc`)는 커맨드 팔레트에도 있습니다. 모두 접기 · 모두 펴기([[01-requirements#^r-edit|R-EDIT-17]], `P2`)는 아직 없습니다.
- 접기 · 펴기의 대상(`FoldTarget`)은 무엇인지(`of`: 블록의 안쪽, 분기, 접기 영역, 호출 블록)를 함께 가집니다. 선택한 것 자체가 아닌 대상에 적용하면 `foldNotice`가 그것을 말하는 알림을 만듭니다([[ux-decisions#FD13. 접기 · 펴기의 알림은 선택한 것이 아닐 때 대상을 말한다|FD13]]).
- 뷰 상태를 바꾸는 명령(`edits: false`)은 세션의 `setView`로 뷰 상태만 바꿉니다. 접기 · 펴기 · 펴 보기와 이름 띠 켜고 끄기는 하나가 실행 취소 한 단계입니다([[0048-folding-is-undoable|ADR-0048]], [[ux-decisions#UN2. 이름 띠 보기도 실행 취소의 대상|UN2]]). 읽기 전용이 아니면 저장 안 됨(`dirty`)을 켭니다(읽기 전용이면 단계도 만들지 않음). 접기 영역을 만들면 내용을 바꾸는 명령 하나가 그 영역을 접은 뷰 상태까지 함께 정하고(`After.view`, 접힌 분기 · 본문에 만들면 그것은 폄), 이름 칸을 엽니다. 그 칸에서 적은 이름은 다른 새 요소처럼 만들기의 실행 취소 단계에 합칩니다(`Editing.joins` → 3.4, [[ux-decisions#FD4. 만들 때 적은 이름은 만들기와 한 단계|FD4]]).
- 메뉴 항목 옆에는 키를 표시합니다. 키가 둘이면(`dd`와 `Ctrl`+`X`) 표준 키를 표시하고, Vim 키는 커맨드 팔레트와 단축키 목록에서 보입니다.

### 5.2 툴바

[[10-screen-layout|화면 배치]]의 순서대로: 새로 · 열기 · 저장 · 내보내기 ／ 실행 취소 · 다시 하기 ／ 잘라내기 · 복사 · 붙여넣기 ／ 블록 아이콘 아홉(처리 · If · Case · While · Do-While · 무한 반복 · 탈출 · 병렬 처리 · 호출) ／ 감싸기 ▾ · 확대 · 축소 묶음 · 예제(예제 모달을 엶). 확대 · 축소 묶음(`ans-zoom-group`)은 [돋보기−] 지금 배율(`100%`) [돋보기+]의 세 버튼을 여백 없이 붙인 것으로, 배율을 누르면 100%로 돌아가고, 묶음 위의 휠은 50px마다 한 단계 배율을 바꿉니다(줄 단위는 16px, 방향을 바꾸면 새로 셈 → [[ux-decisions#ZM1. 툴바의 확대 · 축소 버튼|ZM1]]). "감싸기 ▾"(`DropdownButton`의 `isDimmedWhenNoneApply`)는 감싸기 명령 일곱이 모두 `when`에서 이유를 반환하면 `aria-disabled`로 흐려지고, 툴팁은 첫 감싸기 명령의 이유입니다. 누르면 목록을 열지 않고 그 명령을 실행해, 레지스트리가 이유를 상태 표시줄에 알립니다(흐린 메뉴 항목과 같음 → [[ux-decisions#TB3. 감쌀 것이 없을 때의 감싸기 ▾|TB3]]). 목록(`Dropdown`)의 줄은 체크 표시의 칸에 그 블록의 그림(`BlockIcon`)을 보입니다. 어느 블록인지는 명령 id에서 얻어(`wrapKindOfCommand`) 항목의 `icon`으로 넘깁니다 → [[ux-decisions#TB5. 감싸기 ▾의 목록에 블록 아이콘|TB5]]. 블록 아이콘의 누르기 · `Shift`+클릭 · `Ctrl`+클릭 · 드래그는 [[05-editing-commands#블록 아이콘으로 삽입 · 감싸기]]에 있습니다.

### 5.3 명령 id 목록

| 묶음 | 명령 id |
| --- | --- |
| 삽입 | `block.insert.<kind>` · `block.insertBefore.<kind>` (`process` `if` `case` `while` `doWhile` `endless` `exit` `parallel` `try`), `block.insert.call` · `block.insertBefore.call` |
| 감싸기 · 풀기 | `block.wrap.<kind>` (`if` `case` `while` `doWhile` `endless` `parallel` `try`. 탈출은 감쌀 수 없음), `block.unwrap` |
| 분기 | `branch.insert` · `branch.insertBefore` · `branch.delete`, `branch.convertIfToCase` · `branch.convertCaseToIf`, `branch.addFinally` |
| 편집 | `edit.undo` · `edit.redo`, `edit.cut` · `edit.copy` · `edit.paste` · `edit.pasteBefore` · `edit.delete`, `edit.text` · `edit.textStart` · `edit.textClear` · `edit.comment` · `edit.branchLabel`, `edit.move.up` · `edit.move.down` · `edit.move.left` · `edit.move.right`, `edit.commandPalette`, `edit.drop`(드롭. 목록에 보이지 않음) |
| 선택 · 이동 | `select.up` · `select.down` · `select.left` · `select.right`, `select.unitUp` · `select.unitDown`, `select.branchLeft` · `select.branchRight`, `select.first` · `select.last`, `select.previousDiagram` · `select.nextDiagram`, `select.extendUp` · `select.extendDown`, `select.parent`, `select.visual`, `select.clear` |
| 호출 | `call.setTarget` · `call.goTo` · `call.makeMethod` |
| 다이어그램 | `diagram.event` · `diagram.method` · `diagram.removeHead`, `diagram.extractMethod` · `diagram.inlineMethod`, `diagram.newEvent` · `diagram.newMethod` · `diagram.delete` · `diagram.autoWidth` · `diagram.autoArrange`, `diagram.documentSettings` |
| 접기 · 보기 | `view.fold.toggle` · `view.fold.open` · `view.fold.close`, `fold.make` · `fold.remove`, `view.bands`, `view.comments`, `view.zoom.in` · `view.zoom.out` · `view.zoom.reset` |
| 파일 | `file.save` · `file.saveAs`, `file.preferences`. 웹 셸이 더하는 것: `file.new` · `file.open` · `file.recent.<n>`, `file.export.png` · `file.export.svg` · `file.export.pdf` · `file.export.nsd`, `file.print`, `file.share`, `file.openPasted`, `file.clearRecent` · `file.clearData` |
| 도움말 | `help.shortcuts` · `help.manual` · `help.gallery` · `help.askAi` · `help.whatsNew` · `help.privacy` · `help.about` · `help.examples`, `example.<id>`(예제 하나를 여는 명령. 커맨드 팔레트에 보임) |

### 5.4 삽입 방식

블록 아이콘에서 수식 키의 뜻([[10-screen-layout#진입점|E3]])은 `ui/command-ids.ts`의 함수 둘이 정합니다 → [[0067-interaction-concepts-as-types|ADR-0067]]

```ts
type InsertMode = 'below' | 'above' | 'wrap';
insertModeOf(keys: { shiftKey: boolean; ctrlKey: boolean; metaKey: boolean }): InsertMode;
commandFor(kind: ToolbarBlockKind, mode: InsertMode): string;   // block.insert.* · block.insertBefore.* · block.wrap.*
```

- `insertModeOf`: `Ctrl`(macOS는 `Cmd`)이면 `wrap`, `Shift`이면 `above`, 수식 키가 없으면 `below`입니다. 둘을 함께 누르면 `wrap`입니다.
- `commandFor`: 감쌀 수 없는 종류(처리 · 탈출 · 호출 → `canWrap`)는 `wrap`을 받아도 아래에 삽입하는 명령을 반환합니다. 그래서 이 종류의 아이콘은 `Ctrl`+`Shift`+클릭도 아래에 삽입합니다.
- 컨텍스트 메뉴의 띠에서는 누른 수식 키가 전환 단추보다 앞섭니다. 수식 키가 없으면 전환 단추의 방식입니다(`heldMode`). 전환 단추가 "감싸기"이면 감쌀 수 없는 종류는 비활성입니다.
- 툴바의 블록 아이콘, 컨텍스트 메뉴의 띠와 그 미리 보기, 컨텍스트 메뉴의 붙여넣기 줄이 같은 함수를 씁니다. 붙여넣기에는 감싸기가 없어 `below` · `above`만 씁니다.
- 명령 id는 방식마다 따로인 그대로입니다(5.3). 키 표는 방식을 키의 글자로 구분하므로 이 함수를 쓰지 않습니다(4장).

## 6. 셸과의 연결

`editor`와 셸 사이의 인터페이스는 방향이 다른 두 쌍입니다 → [[01-architecture#4.2 editor와 셸의 인터페이스]]

| 방향 | 인터페이스 | 정의 | 구현 | 사용 | 결정 |
| --- | --- | --- | --- | --- | --- |
| 필요 인터페이스 (required, 포트) | `DocumentStore`, `SettingsStore` | `editor` | 셸 (어댑터) | `editor` | [[0031-shell-interfaces\|ADR-0031]] |
| 제공 인터페이스 (provided) | `CommandRegistry`, `SettingsSchema`, `EditorHandle` | `editor` | `editor` | 셸 | [[0033-command-list-for-shells\|ADR-0033]] |

셸이 부르는 `createEditor`는 `create-editor.ts`에 있고, 세션 · 명령 목록 · 캔버스 뷰를 만들어 잇고 `EditorHandle`을 반환합니다. 두 부분은 따로 된 모듈입니다: `editor`가 아는 설정의 id와 목록, 문서 설정을 바꿀 때의 검사(`settings.ts`, 6.6)와, 열 것(`OpenedDocument`)을 문서로 읽거나 읽지 못한 까닭을 내는 것(`read-document.ts`: 로컬 백업, 만들어 둔 문서, 새 문서, 파일의 순서).

```ts
// 시작: 셸이 editor를 만든다
function createEditor(options: {
  host: HTMLElement;                             // editor가 그릴 자리
  shellVersion: string;                          // 셸의 버전(웹은 apps/web/package.json, Obsidian은 manifest.json에서 빌드 때 읽음). 도움말 › 정보와 문제 알리기 보고서가 core 버전(`coreVersion`) · editor 버전(`editorVersion`)과 함께 보인다 → ADR-0063 · ADR-0064
  settings: SettingsStore;
  appearance: Appearance;                        // 화면 밝기와 UI 글꼴 (호스트에서 받음)
  doc: OpenedDocument;                           // 처음 보일 문서
  fonts: SaveFonts;                              // 저장 파일의 서브셋 글꼴을 만들 것. 처음 저장할 때 한 번 호출한다
  locale?: Locale;                               // 환경 설정에 화면 언어가 없을 때의 언어(웹은 브라우저 언어). 없으면 영어. 새 문서의 그림 문구의 언어도 화면 언어다
  screenFontUrl?: string;                        // 화면에 쓸 블록 글꼴(woff2)의 주소
  clipboard?: ClipboardPort;                     // 없으면 시스템 클립보드(막히면 메모리)
  pastedDocument?: PastedDocumentPort;           // 붙여넣은 텍스트가 AriadneNSD 문서이면 새 문서로 여는 셸 (R-WEB-11 → 3.3). 없으면 텍스트는 항상 블록
  log?: (text: string, detail?: unknown) => void; // 예상하지 못한 오류 → 문제 알리기 보고서의 로그 (R-REP-01)
  time?: PhaseTimer;                             // 편집의 부분(명령 · 검사 · 레이아웃 · 그림 · 알림 · DOM)마다 시간을 잼. 점검 모드만 줌 (06-web 9)
}): EditorHandle;

type OpenedDocument = {
  store: DocumentStore;                          // 이 문서의 읽기 · 쓰기
  text: string | null;                           // .ns.svg · .ns 문자열. null이면 새 문서 (R-ALL-03)
  readOnly?: boolean;                            // 보기만 함 → 6.4
  readOnlyReason?: ReadOnlyReason;               // 보기만 하는 까닭 (readOnly일 때만 읽음) → 6.4
  restored?: string;                             // 로컬 백업에서 복원한 내용(스냅숏). 있으면 text 대신 열고 dirty로 둔다 → 6.3
  doc?: Doc;                                     // 만들어 둔 문서(예제 → R-EDIT-25). 있으면 text 대신 새 문서로 열고, 저장 안 됨이 아니며 선택한 것이 없다
};
type PastedDocumentPort = {                    // 붙여넣은 문서를 여는 셸 (R-WEB-11, 웹 → 06-web 3.2)
  isDocument(text: string): boolean;             // 텍스트 전체가 셸이 여는 문서인가 (JP1). 동기
  open(text: string): Promise<void>;             // 새 문서로 연다. US1 · LG6의 모달은 셸이 띄운다
};
type Appearance = { scheme: 'light' | 'dark'; uiFont: string };
type SaveFonts = () => Promise<{ subsetter: Subsetter; ttf: Uint8Array }>;  // 웹: hb-subset wasm과 번들 TTF를 받아 온다

// 필요 인터페이스: 셸이 구현해 전달한다
interface DocumentStore {
  readonly name: string;                         // 파일 이름 (화면의 "예제.ns.svg"). 다른 이름으로 저장하면 바뀐다
  readonly canWriteInPlace: boolean;             // 원래 파일에 쓸 수 있는가 (웹의 Firefox · Safari는 false)
  readonly kind: DocumentKind;                   // 문서의 종류. 'browser'면 이름 옆에 "브라우저" 딱지 (웹의 브라우저 문서 → 06-web 1.3)
  read(): Promise<string>;                       // .ns.svg 문자열
  write(svg: string): Promise<WriteResult>;      // 원래 자리에. 못 쓰면 셸이 내려받기 등으로 대신한다
  writeAs(svg: string, suggestedName: string): Promise<WriteResult>;
  saving?(ended: Promise<void>): void;                       // save()를 시작함. 끝나면 ended (6.3)
}
type WriteResult = { ok: true; name: string } | { ok: false; reason: 'cancelled' | 'denied' | 'failed'; detail?: string; message?: Message };  // message: 셸의 문장 (브라우저의 저장 공간이 모자람). 있으면 editor의 일반 알림 대신 보인다

interface SettingsStore {
  get<T>(key: string): T | undefined;            // 동기: 시작할 때 셸이 모두 읽어 둔다
  set<T>(key: string, value: T): void;           // 저장은 셸이 알아서 (늦게 써도 됨)
  onChange(listener: (key: string) => void): () => void;  // 다른 창에서 바뀐 것 (Obsidian 설정 화면 등)
}

// 제공 인터페이스: editor가 만들어 셸에 건넨다
interface CommandRegistry {
  list(): CommandSpec[];                         // 키 표의 키를 채운 명령 전부
  run(id: string, args?: unknown): void;         // 적용되지 않으면 이유를 상태 표시줄에
  register(spec: CommandSpec): () => void;       // 셸의 명령을 추가한다 (새로 · 열기 · 최근 파일 · 내보내기). 반환된 함수로 뺀다
  onChange(listener: () => void): () => void;    // "적용되는가"가 바뀌었을 때 (셸이 메뉴를 다시 그림)
  context(): CommandContext;                     // when · title · checked를 지금 계산할 때 넘길 것
}
interface SettingsSchema {
  list(): SettingSpec[];                         // id · 표시 이름 · 흐린 한 줄 설명(있으면) · 허용 값(과 그 표시 이름) · 기본값 · 범위('user' | 'document')
}
interface EditorHandle {
  readonly shellVersion: string;                 // createEditor에 준 셸의 버전
  readonly commands: CommandRegistry;
  readonly settingsSchema: SettingsSchema;
  open(doc: OpenedDocument): boolean;            // 문서를 바꾼다. undo · 선택은 비운다. 열 수 없으면 false (문서는 그대로)
  status(): DocStatus;
  onStatus(listener: (s: DocStatus) => void): () => void;  // 상태가 바뀔 때마다 (셸이 이름 · ● · 로컬 백업을 다룸)
  state(): EditorState;                          // 주변 UI가 읽는 상태 전부
  onChange(listener: (state: EditorState) => void): () => void;  // 선택 · 문서 · 줌 · 편집 … 무엇이든 바뀌었을 때
  chromeState(): ChromeState;                    // 상태 표시줄과 키 힌트가 보일 것
  onChromeState(listener: () => void): () => void;
  serialize(): Promise<string>;                  // 지금 문서의 .ns.svg 문자열 (저장 · 자동 저장). 서브셋 글꼴을 만들므로 비동기
  serializeImage(): Promise<string>;             // 모델을 뺀 순수 SVG (R-EXP-02): serialize()와 같은 그림 · 글꼴에서 <metadata>만 없음
  rendering(): Rendering;                        // 지금 그린 것(레이아웃 · 장면 · 그림): 셸의 인쇄 · PDF가 쓴다 (R-EXP-03)
  exportTarget(): { content: Content; diagramId: Id };  // Structorizer로 내보낼 것 (R-EXP-05): 지금 내용과, 선택이 있는 다이어그램(선택이 없으면 첫 다이어그램)
  snapshot(): string;                            // 지금 문서의 모델 JSON (로컬 백업에 씀. 서브셋 글꼴을 만들지 않아 가볍다)
  save(): Promise<WriteResult>;                  // "저장" 명령과 같음: serialize → store.write → 성공하면 dirty를 끈다. 쓸 곳은 내용과 함께 처음에 정한다 → 6.3
  markUnsaved(): void;                           // 지금 문서가 화면에만 있음(공유 링크의 "편집하기" 직후, UX UM2): 편집이 없어도 저장할 때까지 저장 안 됨
  setReadOnly(readOnly: boolean, reason?: ReadOnlyReason): void;  // reason은 메뉴 바 오른쪽 라벨에 보일 까닭. readOnly가 false면 버린다 → 6.4
  setAppearance(a: Appearance): void;            // 호스트의 밝기가 바뀌었을 때
  documentSetting(id: string): unknown;          // 문서 설정(scope: 'document')의 지금 값
  setDocumentSetting(id: string, value: unknown): void;  // 문서 설정을 바꾼다. 내용에 드는 것이면 undo 대상 (W5)
  startBlockDrag(kind: ToolbarBlockKind, event: PointerEvent): void;  // 툴바나 컨텍스트 메뉴의 띠의 블록 아이콘에서 드래그를 시작 (4px 넘게 움직인 뒤)
  previewInsert(preview: InsertPreview | null): void;  // 컨텍스트 메뉴의 블록 아이콘이 블록을 넣을 위치를 다이어그램에 표시한다. null이면 지운다 → 1장
  interaction(): Interaction;                    // 지금의 조작 상태, 가장 안쪽 하나 (2.6)
  openOverlay(overlay: PopupKind | ModalKind, close: () => void): void; // 주변 UI가 팝업이나 모달을 열었다 (2.6)
  closeOverlay(overlay: PopupKind | ModalKind): void;  // 닫았다
  focus(): void;                                 // 키보드 포커스를 다이어그램에, 편집 중이면 인라인 에디터에 (모달을 닫은 뒤)
  hoverKeyHint(index: number | null): void;      // 포인터가 키 힌트의 줄 위에 있다: 그 줄을 고른다 (null은 벗어남, 고른 줄은 그대로 → K5)
  runKeyHint(index: number): void;               // 키 힌트의 줄을 클릭했다: 그 줄의 둘째 키를 누른 것과 같다
  notify(message: Message, kind?: 'reason' | 'notice' | 'warning', topic?: WarningTopic): void;  // 셸의 알림을 편집기의 알림(토스트와 상태 표시줄)으로. kind는 알림의 종류이고 없으면 notice, topic은 경고가 풀리는 때 (2.7)
  closeWarning(id: number): void;                // 사용자가 경고의 토스트를 닫았다
  confirm(message: Message, buttons?: { confirm?: Message; cancel?: Message; title?: Message }): Promise<boolean | null>;  // 모달로 예/아니오를 묻는다. 확인 버튼이면 true, 취소 버튼이면 false, 답이 없으면(Esc나 닫기 버튼, 다른 모달이 그 자리에 뜸, 편집기가 닫힘) null. title은 묻지 않고 알리는 모달의 제목 (LG6의 "AriadneNSD")
  choose(message: Message, buttons: { confirm: Message; other: Message; second?: Message; cancel?: Message }): Promise<'confirm' | 'other' | 'second' | 'cancel'>;  // 모달로 답이 셋(second가 있으면 넷)인 것을 묻는다 (US1의 저장 · 브라우저에 저장 · 버리고 열기 · 취소). 확인 버튼이 기본
  prompt(message: Message, value: string, options?: { title?: Message; confirm?: Message; isMultiline?: boolean }): Promise<string | null>;  // 모달로 텍스트를 묻는다 (value로 시작). 취소하면 null. options는 제목 · 확인 버튼의 이름 · 여러 줄 입력 칸 (JP3의 "붙여넣은 JSON으로 열기")
  select(message: Message, checks: { id: string; title: Message; detail?: Message; warning?: Message; isChecked: boolean }[], buttons?: { confirm?: Message; title?: Message }): Promise<string[] | null>;  // 모달의 체크 상자로 여럿을 고르게 한다 (BC1). 켠 것의 id, 취소하면 null. 하나도 켜지 않으면 확인 버튼은 비활성
  onContextMenu(listener: (request: ContextMenuRequest) => void): () => void;  // 다이어그램이 컨텍스트 메뉴를 청했다 (오른쪽 클릭, Shift+F10 → 1장)
  popupAnchor(): { x: number; y: number; top: number };  // 키보드로 여는 팝업의 위치(페이지 좌표): 선택한 것의 바로 아래, 선택이 없으면 캔버스의 왼쪽 위. top은 선택의 위쪽 끝으로, 아래에 공간이 없는 팝업은 이 위로 뒤집는다
  dispose(): void;
}
type DocStatus = { name: string; dirty: boolean; readOnly: boolean; readOnlyReason?: ReadOnlyReason; revision: number; kind: DocumentKind };  // readOnlyReason: 셸이 알린 까닭(보기만 할 때만). revision: 내용 · 뷰 상태가 바뀔 때마다 1씩 오름. kind: store의 kind
type DocumentKind = 'new' | 'file' | 'browser';   // 한 번도 저장하지 않은 문서 · 파일 문서 · 브라우저 문서 (→ 06-web 1.8)
type ReadOnlyReason = 'view' | 'otherTab';      // 보기 모드(웹 → 06-web 3) · 다른 탭이 같은 문서를 편집하고 있음(웹 → 06-web 2)
type ChromeState = {
  selection: Message | null;                     // 선택한 것 ("If 블록", "블록 3개")
  notice: Notice | null;                         // 마지막 알림 { id, message, kind, level: 'info' | 'warn' }
  warnings: Notice[];                            // 닫지 않았고 풀리지 않은 경고, 새것이 앞 (2.7)
  pendingKeys: string | null;                    // 둘째 키를 기다리는 첫 키
  mode: 'normal' | 'editing' | 'visual';
  isKeyHintShown: boolean;                       // 첫 키 뒤 0.4초가 지났고 설정이 켜져 있다 (K1)
  keyHintRows: { step: string; command: string }[];  // 키 힌트의 줄(둘째 키와 명령). 뜨지 않았으면 빈 목록. 키 읽기가 줄을 옮길 때와 같은 목록
  keyHintIndex: number | null;                   // 고른 줄 (j k ↑ ↓ · 포인터 → K5). Enter · 클릭이 실행. 없으면 null
  keyHintTitle: Message | null;                  // 키 힌트의 제목 ("아래에 삽입")
  zoom: number;
  dialog: Dialog | null;                         // 셸이 청한 모달(confirm · choose · prompt · select). 주변 UI가 모달로 보인다
  picker: Picker | null;                         // 고르는 목록(호출할 Method). 주변 UI가 컨텍스트 메뉴처럼 보인다
};
type Picker = {
  id: number;
  title: Message;                                // 무엇을 고르나 ("호출할 Method")
  items: { title: Message; isLiteral: boolean }[];  // isLiteral: 사용자가 적은 텍스트(헤더)라 카탈로그에서 찾지 않음
  x: number; y: number;                          // 열 자리 (페이지 좌표). 선택한 것의 아래, 왼쪽 끝에서 최대 24px 안쪽. 없으면 캔버스의 왼쪽 위
  active: number;                                // 처음 가리키는 줄 (지금 호출하는 Method)
  choose(index: number | null): void;            // 고른 줄. 닫으면 null
};
type Dialog = {
  id: number;
  message: Message;                              // 줄바꿈(\n)은 그대로 줄을 바꾼다
  title?: Message;                               // 제목 막대의 글. 없으면 "질문"
  input: string | null;                          // null이면 예/아니오 물음, 아니면 이 값으로 시작하는 입력 칸
  confirm: Message;                              // 확인 버튼의 이름 ("복원")
  cancel: Message;                               // 취소 버튼의 이름 ("버리기")
  other: Message | null;                         // 셋째 버튼의 이름 (choose의 "버리고 열기"). 없으면 null. 셋째 · 취소 · 넷째 · 확인의 순서로 놓는다
  second?: Message;                              // 넷째 버튼의 이름 (choose의 "브라우저에 저장"). 없으면 없음
  isMultiline?: boolean;                         // 입력 칸이 여러 줄 (JP3). Enter는 줄 바꿈, Ctrl+Enter가 확인
  answer(value: string | null): void;            // 사용자의 답: 입력한 글자(예/아니오면 ''), 취소 버튼이면 null
  answerOther(): void;                           // 사용자가 셋째 버튼을 눌렀다
  answerSecond?(): void;                         // 사용자가 넷째 버튼을 눌렀다
  dismiss(): void;                               // Esc나 닫기 버튼으로 답 없이 닫았다 (US2). confirm만 취소와 구별하고, choose · prompt는 취소와 같다
};
type ContextMenuRequest = { x: number; y: number };  // 컨텍스트 메뉴를 열 자리 (페이지 좌표)
type InsertPreview = { kind: ToolbarBlockKind; mode: InsertMode };
type InsertMode = 'below' | 'above' | 'wrap';    // 블록 아이콘이 하는 일: 아래에 삽입 · 위에 삽입 · 감싸기 (W2)
type ToolbarBlockKind = NewBlockKind | 'call';   // 새로 만들 수 있는 블록의 종류와 호출
```

- 읽기 · 쓰기는 비동기(`Promise`)입니다. 파일 · 네트워크 · 권한 묻기가 끼기 때문입니다. 설정 읽기는 시작할 때 다 읽어 두어 동기입니다(렌더링해야 할 때 기다리지 않게).
- 오류는 던지지 않고 값(`WriteResult`, `null`)으로 반환합니다. 사용자가 저장 창을 닫은 것(`cancelled`)은 오류가 아닙니다.
- 설정의 범위가 둘입니다: `user`(환경 설정, `SettingsStore`)와 `document`(문서 설정, 모델의 `settings`와 뷰 상태의 결과 기호) → [[ux-decisions#W5. 설정|W5]]
- 문서 설정의 결과 기호(`document.resultSymbol`, 모델의 `view.resultSymbol`)는 뷰 상태입니다. `setDocumentSetting`이 세션의 `setView`로 바꾸므로 한 번이 실행 취소 한 단계이고(→ [[ux-decisions#AR2. 결과 기호도 실행 취소의 대상|AR2]]), 다른 뷰 상태처럼 저장 안 됨(`dirty`)을 켭니다. 읽기 전용이면 다른 문서 설정처럼 거절합니다.
- 문서 설정의 블록 텍스트의 언어(`document.textKind`, 모델의 `settings.textKind`)는 문서 설정 목록의 맨 위입니다. 값은 `core`의 `textKinds` 목록이고, 렌더러만 이 값을 읽습니다(구문 강조 → [[02-layout#3.1 구문 강조]]). 새 문서는 언제나 `'plain'`입니다 → [[ux-decisions#TK2. 문서 설정의 자리와 이름|TK2]]. 예제로 연 새 문서만 그 예제의 언어입니다(병합 정렬 · 다익스트라 · 퀵소트 · 미로 찾기는 `'python'`, UART 명령 · 타이머 인터럽트 · 이진 탐색은 `'c'`, 문장으로 쓴 자판기 · 엘리베이터 · Raft 합의는 `'plain'` → [[ux-decisions#GL5. 갤러리 코드의 주석은 코드 위 줄, 블록 텍스트의 언어는 Python|GL5]]).
- 문서 설정의 그림 문구의 언어(`document.locale`, 모델의 `settings.locale`)는 렌더링 결과에 표시하는 고정 문구("참" · "거짓" 등)의 언어입니다. 레이아웃 · 렌더러 · 텍스트로 복사가 이 값을 읽고, 화면 언어(`ui.locale`)는 메뉴 · 알림에만 씁니다. 새 문서(`text: null`)와 예제는 지금의 화면 언어로 시작하고, `locale`이 없는 파일과 로컬 백업은 지금의 화면 언어로 엽니다. 이 값은 사용자 설정에 기억하지 않습니다 → [[0041-drawing-locale-in-document|ADR-0041]]
- 문서 설정의 텍스트를 외곽선으로 저장(`document.textOutlines`, 모델의 `settings.textOutlines`, 기본은 끔)을 켜면 `serialize()` · `serializeImage()`가 렌더링 결과의 텍스트를 번들 글꼴의 외곽선(path)으로 직렬화합니다. 화면은 그대로 텍스트로 그리고, 외곽선을 읽는 코드(글리프 읽기)는 그때 처음 로드합니다. 내용에 드는 설정이라 undo 대상입니다 → [[01-file-format#4. 그림 부분]], [[0045-export-pipeline|ADR-0045]]
- 파일을 연 `open`(처음 문서 포함)은 그 파일의 그림 지문을 확인해, 다른 도구가 그림 부분을 고쳤으면 상태 표시줄에 경고합니다: "“{이름}”의 그림이 다른 도구로 고쳐져 모델과 다를 수 있습니다. 편집기는 모델을 보여 줍니다. 저장하면 그림을 모델로 다시 그리므로, 그림에서만 고친 것은 사라집니다." 문서는 저장 안 됨이 되지 않습니다. 로컬 백업 · 예제 · 새 문서는 확인하지 않습니다 → [[01-requirements#^r-fmt|R-FMT-09]], [[01-file-format#4.1 그림 지문]]
- 문서 설정의 헤더 모양(`document.headStyle`)을 바꾸면 `editor`가 그 값을 사용자 설정 `editor.headStyle`에도 기록하고, 새 문서(`text: null`)는 그 값으로 시작합니다(없으면 `'title'`). 파일을 열 때는 파일의 값을 따르고 이 사용자 설정은 바꾸지 않습니다. 환경 설정 창에는 보이지 않는 값입니다 → [[ux-decisions#HS1. 머리 모양을 기억하고 기본은 제목처럼|HS1]]
- 텍스트 폭은 셸이 주입하지 않습니다. `core`가 번들 글꼴의 advance 폭 테이블로 계산합니다 → [[0026-bundled-font-metrics|ADR-0026]]
- `Message`는 카탈로그의 키(와 값)이거나, 셸이 자기 카탈로그로 만든 문자열입니다 → [[07-coding-guide#8. 화면의 문자열]]
- 처음 문서(`doc`)를 열 수 없으면 `editor`는 새 문서를 **읽기 전용**으로 보이고 이유를 상태 표시줄에 알립니다. 열 수 없는 파일 위에 편집한 내용을 쓰지 않게 하려는 것입니다.
- 저장이 성공해도 알리지 않습니다(자동 저장이 자주 하므로). 실패(`denied` · `failed`)와 "다른 이름으로 저장"의 성공만 상태 표시줄에 알립니다.
- 알림 · 확인 · 입력은 셸도 `editor`의 것을 씁니다. 셸은 자기 토스트나 브라우저의 `window.confirm` · `window.prompt`를 두지 않고 `notify` · `confirm` · `choose` · `prompt`를 호출합니다. 그래서 모든 알림은 편집기의 토스트와 상태 표시줄에 같은 규칙으로 보이고(→ [[02-interaction-rules#피드백]]), 물음은 다른 모달과 같은 모습입니다. 웹 셸을 만드는 옵션에도 알림판 · `confirm` · `prompt`가 없습니다. 웹의 예: "지난번 내용을 복원할까요?"(복원 / 버리기), 내려받을 파일 이름 → [[06-web#2. 로컬 백업과 자동 저장]]
- 화면 색의 밝기(라이트/다크)와 UI 글꼴은 호스트 플랫폼에서 받습니다(Obsidian이면 Obsidian의 테마 밝기) → [[09-visual-design#8. 테마]]. 설정이 아니라 호스트의 상황이라 `SettingsStore`에 넣지 않고, 시작할 때 `appearance`로 전달하고 바뀌면 `setAppearance`로 알립니다.

### 6.1 새로 · 열기 · 최근 파일

`editor`는 문서 하나만 관리합니다. 어떤 파일을 열지, 최근 파일을 어디에 기억할지, 창이나 탭을 몇 개 둘지는 셸이 정합니다(웹은 항상 하나 → [[10-screen-layout|화면 배치]], 데스크톱은 탭마다 `editor` 하나).

- 새로 · 열기 · 최근 파일 · 내보내기(PNG · SVG · PDF · Structorizer `.nsd`) · 인쇄 · 공유 링크 복사(웹) · 붙여넣은 JSON으로 열기(웹) 명령은 셸이 `commands.register`로 더합니다. 인쇄의 키 `Ctrl`+`P`는 4장의 키 표가 `file.print`로 보냅니다(그 명령을 더하지 않은 셸에서는 아무 일도 하지 않음). 그래서 메뉴 · 커맨드 팔레트 · 키 표에는 `editor`의 명령과 같이 보입니다.
- 셸은 파일을 고르고 읽은 뒤 그 파일의 `DocumentStore`를 만들어 `open({ store, text })`을 호출합니다. 새 문서는 `text: null`이고, `editor`가 다이어그램 하나와 빈 블록 하나를 만듭니다([[01-requirements#^r-all|R-ALL-03]]).
- 예제([[01-requirements#^r-edit|R-EDIT-25]])는 `editor`가 내보내는 예제 목록에서 셸이 문서를 만들어 `open({ store, text: null, doc })`로 엽니다. 파일 이름은 화면 언어로 적은 예제의 이름(`병합 정렬.ns.svg`, `Merge sort.ns.svg`)이고 원래 파일은 없습니다. 예제의 텍스트도 화면 언어를 따릅니다: 문장 · 주석 · 메시지 · 헤더의 이름처럼 말이 든 예제 일곱(UART 명령 · 타이머 인터럽트 · 이진 탐색 · 미로 찾기 · 자판기 · 엘리베이터 · Raft 합의)은 한국어판과 영어판이 있고 블록의 위치는 같습니다. 코드만 든 셋(병합 정렬 · 다익스트라 · 퀵소트)은 하나입니다. 셸이 전달하는 `locale`(그림 문구의 언어와 같은 값)로 고릅니다. 예제 모달과 그것을 여는 도움말 › 예제… · 툴바의 "예제"는 `editor`의 화면에 있고, 셸은 예제를 여는 법과 첫 방문인지, 웹은 환영 모달의 소개 글(`WelcomeIntro`: h1 · 문장 · 링크 · 예제 제목 · 예제 안내)도 전달합니다 → [[10-screen-layout|화면 배치]]
- 열기 · 저장 창(어디서 열고 어디에 저장할지: 이 컴퓨터의 파일 / 이 브라우저)도 `editor`의 화면(`EditorApp`의 `places`, `PlacesModal`)에 있습니다. 셸이 요청(열기 · 저장, 처음 보일 쪽, 이름 칸의 값)을 두면 모달이 뜨고, 사용자의 답(이 컴퓨터 · 이 브라우저 문서 열기 · 이 이름으로 저장 · 닫기)을 셸이 받아 처리합니다. 목록의 이름 바꾸기 · 내보내기 · 삭제 · 모두 내보내기 · 가져오기도 셸의 함수를 호출합니다. 이것을 전달하지 않는 셸(Obsidian, 데스크톱)에는 이 창이 없습니다 → [[06-web#1.3 브라우저 문서]]
- 지금 문서가 저장 안 됨이면, 문서를 바꾸기 전에 셸이 묻습니다("저장할까요?"). 웹은 로컬 백업이 있어, 파일로 연 문서는 묻지 않고 바꾸고 원래 파일에는 들어가지 않았음을 알립니다(그 파일을 다시 열면 복원을 묻습니다). 한 번도 저장하지 않은 새 문서(새 문서, 예제)는 복구할 방법이 없어 `choose`로 묻습니다: 저장 · 버리고 열기 · 취소(웹은 브라우저에 저장을 더해 넷 → [[06-web#2. 로컬 백업과 자동 저장]]). 저장이 끝나지 않으면(저장 창을 닫음, 실패) 바꾸지 않고, 버리면 그 로컬 백업을 지웁니다 → [[ux-decisions#US1. 저장하지 않은 새 문서를 두고 다른 문서를 열 때|US1]], [[11-documents-and-files#다른 문서를 열 때]]
- 열 수 없는 텍스트(모델이 없는 SVG, 프로토타입의 파일, 깨진 파일, 더 새 버전의 형식)를 받으면 `open`은 문서를 바꾸지 않고 `false`를 반환하며 이유를 상태 표시줄에 보입니다 → [[01-file-format#1. 확장자와 판별]]

```mermaid
sequenceDiagram
    actor U as 사용자
    participant S as 셸 (웹)
    participant E as editor
    participant F as 브라우저 파일 · IndexedDB
    U->>+S: 파일 ▸ 열기
    S->>+E: 열기 · 저장 창 (places)
    E-->>-S: 이 컴퓨터의 파일 / 이 브라우저의 문서
    S->>+F: 파일 선택 창
    F-->>-S: 파일 핸들 · 텍스트
    S->>S: 열 수 있는 파일인가 (openSvgFile)
    alt 열 수 없음
        S-->>U: 이유를 상태 표시줄에 알림 (문서는 그대로)
    else 열 수 있음
        opt 지금 문서가 한 번도 저장하지 않은 새 문서이고 저장 안 됨 (US1)
            S->>+E: choose(먼저 저장할까요?)
            E-->>-S: 저장 / 브라우저에 저장 / 버리고 열기 / 취소
        end
        S->>+F: 문서 키 찾기, 로컬 백업 읽기
        F-->>-S: 키 · 백업
        opt 이 문서의 로컬 백업이 있음
            S->>+E: confirm(지난번 내용을 복원할까요?)
            E-->>-S: 복원 / 버리기
        end
        S->>S: DocumentStore를 만들고 탭 잠금 (06-web 2.1)
        S->>+E: open({ store, text, readOnly?, readOnlyReason?, restored? })
        E-->>-S: onStatus(name, dirty)
        S->>F: 최근 파일에 더함
        S-->>-U: 메뉴 바에 파일 이름
    end
```

### 6.2 editor가 셸에 알리는 것

셸은 `onStatus`로 문서의 상태를 받습니다. 내용이나 뷰 상태가 바뀔 때마다, 저장한 뒤, 읽기 전용이 바뀔 때 옵니다.

| 셸이 하는 일 | 쓰는 것 |
| --- | --- |
| 파일 이름과 저장 안 됨 표시(`●`), 창 제목 | `name`, `dirty` |
| 브라우저 탭이나 창을 닫을 때 묻기 | `status().dirty` |
| 로컬 백업 (웹) | `revision`이 바뀌면 `snapshot()` |
| 자동 저장 | `dirty`가 켜지면 `save()` |

### 6.3 자동 저장과 로컬 백업은 셸이 담당한다

타이머는 셸에 둡니다. 언제 어디에 쓸지가 대상마다 다르기 때문입니다(웹은 원래 파일에 쓸 수 있는 브라우저에서만, Obsidian은 Obsidian의 저장 규칙). `editor`는 "바뀌었다"를 알리고 `save()` · `snapshot()`을 내줄 뿐입니다.

- 웹의 자동 저장: `dirty`가 켜진 뒤 2초 동안 더 바뀌지 않으면 `save()`. 저장하는 사이에 또 바뀌면 끝난 뒤 다시 2초를 기다립니다 → [[06-web#2. 로컬 백업과 자동 저장]]
- 웹의 로컬 백업: `revision`이 바뀌면 0.5초 안의 것을 모아 `snapshot()`을 IndexedDB에 씁니다. `save()`가 성공하면 그 칸을 삭제합니다.
- 저장하는 사이에 다른 문서를 열 수 있습니다. 저장할 내용을 만드는 동안(처음에는 글꼴도 받음) 기다리기 때문입니다. 그래서 `save()` · 다른 이름으로 저장은 기다리기 전에 문서와 그 `DocumentStore`를 함께 잡아, 끝까지 그 문서를 그 자리에 씁니다. 저장됨이 되는 것도 그 문서뿐이고, 새로 연 문서의 상태는 그대로입니다. 같은 `DocumentStore`에 새 내용을 다시 열었으면(바깥에서 바뀐 파일) 앞의 내용은 쓰지 않습니다(`cancelled`) → [[defects#BUG-27|BUG-27]]
- `save()`가 도는 동안에는 저장하고 있는 내용과 다른 것이 모두 `dirty`입니다. 실행 취소로 마지막에 저장한 상태까지 돌아가도 그렇습니다. 파일이 곧 취소한 편집을 담기 때문입니다 → [[defects#BUG-46|BUG-46]]
- `save()`를 시작하면 `DocumentStore.saving(ended)`로 셸에 알립니다(다른 이름으로 저장은 아님). 셸은 같은 문서를 다시 열기 전에 그 저장이 끝나기를 기다립니다 → [[defects#BUG-45|BUG-45]]
- 떠난 문서의 저장이 실패하면 새로 연 문서 위에 알리지 않고 로그만 남깁니다. 저장되지 않은 편집이 있다는 것은 떠날 때 셸이 이미 알렸습니다. 저장할 곳을 물은 저장(다른 이름으로 저장, 새 문서의 첫 저장)이면 그 문서의 이름을 넣어 알립니다("“이름”을(를) 저장하지 못했습니다.") → [[defects#BUG-48|BUG-48]]
- 복원: 셸이 시작할 때 로컬 백업 칸을 찾으면 묻고, 복원하기로 하면 `open({ store, text, restored })`로 엽니다. 그 문서는 `dirty`로 열립니다. 답이 없으면(`confirm`이 `null`) 로컬 백업을 지우지 않습니다.
- 로컬 백업이 `serialize()`가 아니라 `snapshot()`을 쓰는 이유: 저장 텍스트는 서브셋 글꼴을 만들어 넣어 무겁고([[02-layout#2.2 서브셋 글꼴의 크기]]), 로컬 백업은 편집할 때마다 씁니다.

### 6.4 읽기 전용

`readOnly`이면 `edits: true`인 명령이 모두 "보기만 하는 중"이라는 이유로 적용되지 않습니다. 선택 · 이동 · 복사 · 줌 · 접기와 펴기(뷰 상태)는 됩니다. 뷰 상태는 바뀌어도 `dirty`를 켜지 않습니다(저장할 수 없으므로).

- 웹: 같은 파일을 다른 탭이 편집하고 있으면 셸이 까닭과 함께 `setReadOnly(true, 'otherTab')`를 호출합니다(처음 열 때는 `open`의 `readOnly` · `readOnlyReason`). 그 탭이 닫히면 `false`로 되돌리고 알립니다 → [[06-web#2. 로컬 백업과 자동 저장]]
- 메뉴 바 오른쪽(이름 뒤)과 상태 표시줄 오른쪽에 "보기만 하는 중"을 둡니다. 까닭이 `otherTab`이면(`DocStatus.readOnlyReason`) 메뉴 바의 라벨은 "보기만 하는 중 · 다른 탭에서 편집 중"이고 툴팁은 "그 탭을 닫으면 여기서 편집할 수 있습니다."입니다 → [[ux-decisions#RO1. 다른 탭이 편집 중일 때의 보기만 하는 중|RO1]]
- 읽기 전용의 이유는 `ReadOnlyReason = 'view' | 'otherTab'`입니다. `view`는 보기 모드(공유 링크로 연 문서 → [[06-web#3. 공유 URL과 보기 모드]]), `otherTab`은 다른 탭이 편집 중인 문서입니다. 메뉴 바의 라벨은 `DocStatus`의 이 값에서 나옵니다. 보기 막대(편집하기 버튼)는 셸이 `EditorApp`의 `viewMode`로 요청하고, 셸은 이 값이 `view`인지로 판단합니다 → [[0067-interaction-concepts-as-types|ADR-0067]]

### 6.5 주변 UI와 셸의 계약

주변 UI(메뉴 바 · 툴바 · 모달)는 React 컴포넌트 `EditorApp` 하나이고, 셸은 이것을 렌더링할 때 아래를 전달합니다(`ui/editor-app.tsx`, `ui/places-modal.tsx`).

```ts
type EditorAppProps = {
  handle: EditorHandle;             // createEditor가 만든 것
  canvas: HTMLElement;              // createEditor의 host. 캔버스 위치로 옮긴다
  locale: Locale;                   // 화면 언어
  appearance: Appearance;
  settings: SettingsStore;          // 파일 › 환경 설정…이 읽고 쓰는 사용자 설정
  formatMessage?: MessageFormatter; // 메시지를 문자열로 바꾸는 함수. 없으면 기본
  manualUrl?: string;               // 도움말 › 사용법이 새 탭으로 여는 주소
  galleryUrl?: string;              // 도움말 › 알고리즘 갤러리가 새 탭으로 여는 주소
  privacyUrl?: string;              // 도움말 › 개인정보 처리방침의 주소. 없으면 그 항목이 없다
  hasWhatsNew?: boolean;            // 도움말 › 이 버전에서 바뀐 것을 둘지 (기본: 둔다)
  examples?: ExamplesHost;          // 없으면 예제 모달이 없다
  viewMode?: { onEdit(): void };    // 있으면 보기 모드: 메뉴 바 · 툴바 · 상태 표시줄 대신 막대 하나
  places?: PlacesHost;              // 없으면 열기 · 저장 창이 없다
};
type ExamplesHost = {
  open(id: string): void;           // 예제 하나를 새 문서로 연다
  isFirstVisit: boolean;            // 처음 온 사람이면 환영 모달을 띄운다
  onWelcomed(): void;               // 환영 모달을 닫았다
  welcomeIntro?(locale: Locale): WelcomeIntro;  // 환영 모달의 맨 위에 놓을 소개 글(웹). 없으면 예제만. 메뉴에서 연 모달에는 없다
  opensNewFile?: boolean;           // 셸이 예제를 새 파일로 열 수 있다(Obsidian). 모달의 안내가 바뀌고 "빈 문서" · "파일 열기…" 카드가 없다
  thumbnailUrl?(id: string, locale: Locale): string | undefined;  // 미리 렌더링한 썸네일. 없으면 모달이 `loadExamples`로 내용을 받아 직접 렌더링
};
type PlaceSide = 'computer' | 'browser';
type BrowserDocumentInfo = { key: string; name: string; savedAt: number; size: number };
type PlacesRequest = {
  id: number;                       // 새 요청이면 모달을 새로 시작한다
  mode: 'open' | 'save';
  side: PlaceSide;                  // 처음 보일 쪽
  name: string;                     // 저장: 이름 칸의 처음 값
  currentKey: string | null;        // 지금 연 문서의 키 (목록에서 굵게)
  isDownload: boolean;              // 저장: 이 컴퓨터 쪽이 내려받기인가 (Firefox · Safari)
};
type PlacesAnswer =
  | { kind: 'computer' } | { kind: 'open'; key: string } | { kind: 'save'; name: string } | null;  // null: 닫음
type PlacesHost = {
  request(): PlacesRequest | null;
  onRequest(listener: () => void): () => void;
  answer(answer: PlacesAnswer): void;
  documents(): Promise<ReadonlyArray<BrowserDocumentInfo>>;  // 최신순
  rename(key: string): Promise<void>;
  exportDocument(key: string): Promise<void>;
  remove(key: string): Promise<void>;   // 묻고 나서 삭제
  exportAll(): Promise<void>;
  importFiles(): Promise<void>;
};
```

### 6.6 설정 목록

`SettingsSchema.list()`가 반환하는 설정입니다. 사용자 설정은 `SettingsStore`에, 문서 설정은 모델의 `settings`에(결과 기호만 뷰 상태 `view.resultSymbol`에) 저장합니다. 문서 설정은 문서 설정 창에 이 순서로 보입니다.

```ts
type SettingSpec = {
  id: string;
  title: Message;
  hint?: Message;                   // 이름 아래의 흐린 한 줄 설명
  values: unknown[];                // 허용 값
  valueTitles?: Message[];          // 값의 표시 이름
  defaultValue: unknown;
  scope: 'user' | 'document';
};
```

| id | 범위 | 값 | 기본값 |
| --- | --- | --- | --- |
| `ui.locale` (화면 언어) | `user` | `core`의 `locales` (`en` · `ko` · `de`) | 지금 쓰는 언어(아래) |
| `editor.keyHint` (키 힌트) | `user` | 켬 · 끔 | 켬 |
| `editor.focusOutline` (캔버스 포커스 테두리 항상 보이기) | `user` | 켬 · 끔 | 끔 |
| `file.autoSave` (자동 저장) | `user` | 켬 · 끔 | 켬 |
| `document.textKind` (블록 텍스트의 언어) | `document` | `core`의 `textKinds` | `plain` |
| `document.locale` (그림 문구의 언어) | `document` | `core`의 `locales` (`en` · `ko` · `de`) | 화면 언어 |
| `document.ifLabels` (If 분기 라벨) | `document` | `ja-nein` · `wahr-falsch`. `ja-nein`이면 모델의 `settings.ifLabels`를 생략. `document.locale`이 `de`일 때만 화면에 보임(`shownWhen`) | `ja-nein` |
| `document.headStyle` (헤더 모양) | `document` | `title` · `shape` | `title` |
| `document.textOutlines` (텍스트를 외곽선으로 저장) | `document` | 켬 · 끔 | 끔 |
| `document.resultSymbol` (결과 기호) | `document` | `core`의 `resultSymbols` (`←` · `=`) | `←` |
| `document.theme` (테마) | `document` | `core`의 `themeIds` | `default` |

- **화면 언어**는 `core`의 `screenLocale` 하나로 정합니다: 환경 설정에서 고른 값(`ui.locale`)이 `locales`에 있으면 그것, 없으면 셸이 준 언어(웹은 브라우저 언어 `navigator.language`의 BCP 47 앞부분이 `locales`에 있으면 그것, `de-AT`는 `de`), 그것도 아니면 영어입니다. 셸과 편집기가 같은 함수를 써서 늘 같은 언어를 보입니다. 언어의 목록은 `core`의 `locales` 한 곳에만 있습니다 → [[01-requirements#^r-nfr|R-NFR-04]]
- 환경 설정 창의 "화면 언어"는 고르지 않았을 때 지금 쓰는 언어를 보입니다(`specsWithScreenLocale`). 설정 명세 상수(`settingSpecs`)의 기본값은 아무것도 모를 때의 영어입니다. 그래서 한국어 브라우저에서는 "한국어"가 보이고, 영어를 고르면 바뀐 것으로 저장됩니다.
- 화면 문자열의 카탈로그(엔진 · UI)는 영어 표만 번들에 있고, 다른 언어는 처음 보일 때 받습니다(`core`의 `lazyCatalog` → [[0053-lazy-screen-language-catalogs|ADR-0053]]). 셸이 첫 화면 전에 그 언어를 받아 둡니다(`loadLocale`). 화면 언어를 바꾸면 `editor`는 그 언어를 받은 뒤에 바꾸고, 그동안은 앞 언어를 보입니다. 셸이 받아 두지 않았으면 영어로 보이다가 받은 뒤 다시 렌더링합니다. 받지 못하면(오프라인) 로그를 남기고 바꾼 언어로 가되, 받지 못한 문자열은 영어입니다.
- 독일어(`de`)의 그림 문구는 If의 분기 라벨 `ja` · `nein`, Case의 default `sonst`, 헤더의 종류("제목처럼" 헤더의 라벨과 새 헤더의 기본 이름) `Ereignis` · `Methode`입니다 → [[ux-decisions#DL1. 독일어의 그림 문구|DL1]], [[ux-decisions#DL3. 독일어의 머리글 라벨과 새 헤더의 기본 이름|DL3]]. 화면의 용어는 [[ux-decisions#DL2. 독일어 화면의 용어|DL2]]

## 미결정 사항

- [ ] 맥에서 `Alt`(`Option`)+방향키, `Ctrl`+`Shift`+`P`가 운영체제 · 브라우저와 충돌하는지 → 4장
