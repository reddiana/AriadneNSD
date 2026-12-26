---
title: "ADR-0067: 조작의 개념(상태 · 알림의 종류 · 문서의 종류 · 삽입 방식)을 코드의 타입으로 둔다"
tags:
  - adr
status: 승인
date: 2026-12-26
supersedes:
superseded-by:
---

# ADR-0067: 조작의 개념(상태 · 알림의 종류 · 문서의 종류 · 삽입 방식)을 코드의 타입으로 둔다

> [!NOTE] 이후 변경
> - 2026-12-27: 후속 작업 넷(4B · 3B · 2B · 1B)을 구현했습니다. 정한 구조는 그대로이고 달라진 것은 하나입니다: 상태 표시줄의 `-- 편집 --` · `-- 영역 --`은 `Interaction`이 아니라 `ChromeState.mode`를 읽습니다. `Interaction`은 가장 안쪽 상태 하나라서, 영역 선택 중에 팝업을 열면 표시가 사라지기 때문입니다 → [[03-editor#2.6 조작 상태]]

## 배경

UX 설계를 조작의 개념으로 다시 세웠습니다(→ [[ux-decisions#UM1. UX 문서를 조작의 개념으로 다시 세움|UM1]]). 대상과 명령은 이미 코드의 표(`rules/` 테스트가 [[02-interaction-rules]]의 표와 대조)와 명령 목록([[0033-command-list-for-shells|ADR-0033]])으로 서 있습니다. 새로 세운 개념 넷은 문서에는 한 표로 있지만 코드에는 한 값이나 한 타입으로 있지 않습니다. 코드를 읽어 확인한 지금의 구조입니다(2026-12-26, `E` = `src/packages/editor/src`, `W` = `src/apps/web/src`).

| UX의 개념 | 문서 | 코드의 지금 |
| --- | --- | --- |
| 상태 일곱(선택 · 영역 선택 · 텍스트 편집 · 두 키 조합 대기 · 팝업 · 모달 · 드래그)과 S1 · S3 | [[02-interaction-rules#상태]] | 값이 네 곳에 나뉘어 있습니다: `EditorState`의 `selection` · `mode` · `editing` · `pendingKeys`(`E/state/editor-state.ts`), UI의 React 상태(`E/ui/editor-app.tsx`의 `popup` · 컨텍스트 메뉴, `menu-bar.tsx`, `toolbar.tsx`), `E/create-editor.ts`의 `dialog` · `picker`, `E/dom/`의 드래그 객체 셋. 팝업과 모달은 `Popup` 한 타입에 함께 있습니다(`editor-app.tsx`의 `'palette' \| 'shortcuts' \| 'preferences' \| …`). "가장 안쪽 상태가 키를 받는다"(S3)는 값으로 정하지 않고 DOM 포커스와 리스너마다의 `stopPropagation`으로 성립합니다. `keydown` 리스너는 열 곳이 넘습니다 |
| 알림의 종류 일곱과 F1 ~ F4 | [[02-interaction-rules#피드백]] | `Notice = { id, message, level: 'info' \| 'warn' }`(`E/contracts.ts`). 종류는 타입에 없고, 문구 키의 접두어(`reason.*` · `notice.*`)와 `level`의 대응을 정하는 곳도 없어 호출마다 `level`을 적습니다. 거절인데 `info`인 호출(`reason.nothingToUndo`), 거절의 문구가 `notice.*`인 호출(`cursor-commands.ts`)이 있습니다 |
| 문서의 종류 셋과 읽기 전용의 두 경우 | [[11-documents-and-files#문서의 종류와 생애]] | 종류는 `StoreOrigin`(`handle` · `copy` · `browser` · `none`, `W/files/web-document-store.ts`)이 가장 가깝지만 비공개이고, 밖에서는 `isNew` · `place` · `handle`의 조합으로 판단합니다. 읽기 전용의 이유는 `ReadOnlyReason = 'otherTab'` 하나이고, 보기 모드는 "이유 없음"과 UI의 `viewMode`로 표현합니다 |
| 삽입 방식(아래에 · 위에 · 감싸기)과 E3 | [[10-screen-layout#진입점]] | 방식마다 명령 id가 따로입니다(`block.insert.*` · `block.insertBefore.*` · `block.wrap.*`). 수식 키를 방식으로 바꾸는 코드가 두 곳입니다(`E/ui/command-ids.ts`의 `blockIconCommand`, `E/ui/context-menu-model.ts`의 `heldMode`). 타입 `InsertMode`는 컨텍스트 메뉴의 띠와 미리 보기에서만 씁니다 |

이 차이 때문에 생기는 문제입니다.

- 문서의 상태 표와 `Esc`의 규칙(S1)을 코드와 대조할 방법이 없습니다. 대상과 명령은 표 테스트가 있지만, 상태는 리스너 열 곳의 동작을 하나씩 테스트해야 합니다. 보기 모드의 안내 카드는 `Esc`를 document의 capture 단계에서 받고 전파를 차단하지 않아, 캔버스에 포커스가 있으면 카드를 닫는 `Esc`가 캔버스의 `Esc`로도 처리됩니다(코드를 읽어 확인, 실행하지 않음).
- 알림이 어느 종류인지는 호출한 곳의 관례뿐이라, 새 명령이 거절을 `info`로 보내거나 결과를 `warn`으로 보내도 타입 검사와 테스트가 알지 못합니다.
- "다른 문서를 열 때 확인을 요청하는가"(`W/shell/opening.ts`의 `mayLeave`) 같은 조건이 문서의 종류가 아니라 불리언의 조합으로 적혀 있어, [[11-documents-and-files]]의 표와 한눈에 대조되지 않습니다.

리팩토링(→ 다음 작업)의 방향을 정하려는 결정이고, 앱의 동작은 바꾸지 않습니다.

## 결정 기준

- UX 문서의 표와 코드가 같은 모양이라 표 테스트로 대조할 수 있다
- 동작을 바꾸지 않고 단계마다 나누어 옮길 수 있다(리팩토링의 부작용을 테스트가 검출한다)
- 패키지의 경계([[01-architecture]]: core는 DOM을 모른다, editor의 엔진은 React를 모른다)를 유지한다
- 새 타입이 읽는 사람에게 [[06-glossary|용어집]]과 UX 문서의 말로 읽힌다

## 검토한 대안

### 1. 조작 상태

#### 대안 1A: 그대로 두고 리스너마다 테스트한다

- 장점: 코드를 바꾸지 않습니다.
- 단점: 상태 표를 대조하는 테스트가 리스너의 수만큼 흩어지고, 새 팝업을 더할 때 `Esc`와 포커스의 규칙을 다시 구현합니다.

#### 대안 1B: 상태를 읽는 값 하나를 더한다(라우팅은 그대로)

엔진이 `interaction(): Interaction`을 제공합니다. `Interaction`은 구분된 합집합이고, 지금 나뉘어 있는 값에서 파생합니다. 팝업과 모달은 타입을 나누고, UI가 여는 것은 엔진에 알립니다(`openOverlay` · `closeOverlay`). 키의 라우팅은 지금처럼 DOM 포커스가 합니다.

```mermaid
classDiagram
    class Interaction {
        <<union>>
        kind
    }
    class Selecting { kind = "select" }
    class RangeSelecting { kind = "range" }
    class TextEditing { kind = "edit"; field }
    class KeyPending { kind = "pendingKeys"; keys }
    class PopupOpen { kind = "popup"; popup }
    class ModalOpen { kind = "modal"; modal }
    class Dragging { kind = "drag"; what }
    Interaction <|-- Selecting
    Interaction <|-- RangeSelecting
    Interaction <|-- TextEditing
    Interaction <|-- KeyPending
    Interaction <|-- PopupOpen
    Interaction <|-- ModalOpen
    Interaction <|-- Dragging
```

*범례: UML 클래스 다이어그램. 빈 삼각형 화살표는 합집합의 변형입니다.*

- 장점: 상태 표의 줄마다 "이 상태에서 `Esc` 뒤의 상태"를 값으로 단언하는 표 테스트를 쓸 수 있습니다. 상태 표시줄의 모드 표시와 캔버스의 "팝업이 열려 있으면 키를 처리하지 않는다"가 포커스가 아니라 값으로 정해집니다. 단계마다 나누어 옮길 수 있습니다.
- 단점: 파생 값과 실제 포커스가 어긋날 수 있어, 어긋남을 검출하는 테스트가 따로 필요합니다. UI가 엔진에 열림 · 닫힘을 알리는 호출이 늘어납니다.

#### 대안 1C: 키의 라우터를 하나로 모은다

window의 `keydown` 하나가 `Interaction`의 스택을 보고 가장 안쪽 상태의 처리기에 키를 전달합니다.

- 장점: S1 · S3이 한 곳의 코드로 성립합니다.
- 단점: 텍스트 입력(인라인 에디터, 커맨드 팔레트, 모달의 입력 필드)은 브라우저의 포커스와 IME에 맡겨야 해서 라우터가 포커스를 대신할 수 없습니다. 접근성(포커스 이동, 스크린 리더)의 표준 동작과 충돌할 위험이 있고, 한 번에 옮겨야 합니다.

### 2. 알림의 종류

#### 대안 2A: 그대로 두고 문서의 표만 생성한다

- 장점: 코드를 바꾸지 않습니다. 문구의 목록은 이미 생성합니다([[99-command-and-notice-list]]).
- 단점: 종류와 `level`의 대응은 여전히 호출마다 정합니다.

#### 대안 2B: 종류를 문구 키의 접두어로 정하고 한 곳에서 `level`을 파생한다

접두어가 종류입니다(`reason.*` 거절, `notice.*` 결과와 그 변형, 경고는 새 접두어 `warning.*`). `notify`는 `level`을 받지 않고 접두어에서 파생합니다. 접두어와 다른 `level`이 필요한 문구는 키를 옮깁니다.

- 장점: 호출하는 곳이 종류를 틀릴 수 없고, 카탈로그만 보면 종류를 압니다. 생성하는 목록의 분류와 코드가 같아집니다.
- 단점: 문구 키의 이름이 바뀌어 세 언어의 카탈로그와 테스트를 함께 고쳐야 합니다. 셸은 번역된 문자열을 넘기므로 셸의 `notify`는 종류를 인자로 받아야 합니다.

#### 대안 2C: `Notice`에 `kind` 필드를 두고 종류마다의 함수로 알린다

`Notice = { id, message, kind }`, `kind`는 UX의 일곱. `session.report()` · `refuse()` · `warn()` · `hint()`가 종류를 정하고, `level`은 `kind`에서 파생합니다.

- 장점: 일곱 종류가 타입에 있어 UI가 종류마다 다르게 표시할 수 있습니다(F2). 문구 키를 옮기지 않아도 됩니다.
- 단점: 일곱 가운데 "다른 대상에 적용 · 대신 한 작업 · 의미의 변경"은 지금 화면에서 결과와 같게 보여, 쓰지 않는 구분을 타입에 두게 됩니다.

### 3. 문서의 종류

#### 대안 3A: 그대로 둔다

- 장점: 코드를 바꾸지 않습니다.
- 단점: 조건이 불리언의 조합으로 남습니다.

#### 대안 3B: 셸이 문서의 종류와 읽기 전용의 이유를 타입으로 제공한다

`DocumentKind = 'new' | 'file' | 'browser'`를 `StoreOrigin`에서 파생해 공개하고(`copy`는 파일 문서이되 원래 파일에 쓸 수 없는 경우), `ReadOnlyReason = 'view' | 'otherTab'`으로 보기 모드를 이유에 더합니다. `mayLeave` · 자동 저장 · 이름 곁의 표시의 조건을 종류로 적습니다.

- 장점: [[11-documents-and-files#문서의 종류와 생애]]의 표와 코드의 `switch`가 같은 모양이 됩니다. 종류가 늘 때(데스크톱, Google Drive) 컴파일러가 빠진 곳을 알립니다.
- 단점: 편집기의 계약(`contracts.ts`)이 바뀌어 Obsidian 셸도 함께 고칩니다.

### 4. 삽입 방식

#### 대안 4A: 그대로 둔다

- 장점: 명령 id가 키 표 · 메뉴와 일대일이라 단순합니다.
- 단점: 수식 키의 뜻(E3)이 두 곳에 구현되어 있습니다.

#### 대안 4B: 수식 키를 삽입 방식으로 바꾸는 함수를 하나로 모은다

`insertModeOf(modifiers): InsertMode` 하나와 `commandFor(kind, mode)` 하나를 두고 툴바 · 컨텍스트 메뉴의 띠 · 붙여넣기 줄이 함께 씁니다. 명령 id는 그대로입니다.

- 장점: E3이 한 함수이고 그 함수의 테스트가 규칙의 테스트입니다. 변경이 작습니다.
- 단점: 없습니다(코드의 이동뿐입니다).

## 결정

메인테이너가 승인했습니다(2026-12-26: "ADR-0067 동의합니다. 설계문서에도 반영하세요."). 타입과 함수의 이름, 상태의 순서는 Claude가 정했고, 구현하면서 바뀌면 "이후 변경"에 기록합니다.

- **1B**(상태를 읽는 값 하나), **2B**(종류를 접두어로, `level`은 파생), **3B**(문서의 종류와 읽기 전용의 이유를 타입으로), **4B**(수식 키 → 삽입 방식의 함수 하나).
- 1C(키의 라우터 하나)는 하지 않습니다. 텍스트 입력과 접근성은 브라우저의 포커스에 맡기는 편이 안전합니다.
- 2C(일곱 종류의 필드)는 화면이 종류마다 다르게 표시하게 될 때 다시 봅니다.

## 결과

- 좋아지는 점: 상태 · 알림 · 문서의 종류에도 대상과 명령처럼 "문서의 표 ↔ 코드"를 대조하는 테스트를 둘 수 있습니다. 새 팝업 · 새 알림 · 새 문서 종류를 더할 때 빠진 곳을 타입 검사가 알립니다.
- 감수하는 점: 계약(`contracts.ts`)과 문구 키가 바뀌어 editor · web · obsidian의 판이 함께 올라갑니다. 1B의 파생 값이 실제 포커스와 어긋나지 않는지 보는 테스트가 필요합니다.
- 후속 작업(리팩토링에서. 순서는 작은 것부터 4B → 3B → 2B → 1B):
	- 4B: `E/ui/command-ids.ts`의 `blockIconCommand`, `E/ui/context-menu-model.ts`의 `heldMode` · `stripCommandId`, `E/ui/context-menu.tsx`의 `modeOfCommand`
	- 3B: `W/files/web-document-store.ts`의 `StoreOrigin` · `isNew` · `place`, `E/contracts.ts`의 `ReadOnlyReason` · `DocumentPlace`, `W/shell/opening.ts`의 `mayLeave` · `leaveCurrent`, `W/shell/status.ts`의 자동 저장 조건, `W/shell/shell-context.ts`의 `isReadOnly` · `readOnlyReason` · `isViewing`, `E/ui/menu-bar.tsx`의 배지
	- 2B: `E/contracts.ts`의 `Notice`, `E/session/session.ts`의 `notify` · `refuse`, `E/create-editor.ts`의 `notify`, `W/shell/shell-context.ts`의 `notices.show`, 세 언어의 카탈로그(`E/i18n/messages.*.ts`, `W/shell/messages.*.ts`), 접두어와 `level`이 다른 호출 열 곳 남짓(`reason.nothingToUndo`, `notice.internalError`, `notice.saveFailed`, `notice.otherTab` 등)
	- 1B: `E/state/editor-state.ts`, `E/session/key-reader.ts`, `E/ui/editor-app.tsx`의 `Popup`, `E/create-editor.ts`의 `dialog` · `picker`, `E/dom/canvas-input.ts` · `canvas-drag.ts` · `move-drag.ts` · `width-drag.ts`, `E/ui/view-bar.tsx`의 안내 카드
	- 테스트: 상태 표([[02-interaction-rules#상태]]) · 알림의 종류 · 문서의 종류의 표 테스트를 `E/rules/`의 방식으로 더합니다
	- 문서: 설계는 [[03-editor#2.6 조작 상태]] · [[03-editor#2.7 알림의 종류]] · [[03-editor#5.4 삽입 방식]] · [[03-editor#6.4 읽기 전용]], [[06-web#1.8 문서의 종류]], [[01-architecture#4.6 조작 규칙과 구성 요소의 대응]]에 반영했습니다. 코드가 따라올 때까지 그 절마다 "미완성" 콜아웃이 있고, 구현하면 콜아웃을 지우고 계약의 코드 블록(`ReadOnlyReason` · `DocStatus` · `notify`)을 맞춥니다
