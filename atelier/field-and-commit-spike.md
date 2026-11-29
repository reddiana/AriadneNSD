---
title: 필드의 표와 commit의 기본 동작 스파이크
tags:
  - atelier
  - spike
  - architecture
status: 스파이크 끝. ADR-0056 제안됨(2026-11-29). 코드는 merge하지 않고 구현 때 묶음마다 정리해 옮김
updated: 2026-11-29
---

# 필드의 표와 commit의 기본 동작 스파이크

> [!abstract] 이 문서는
> [[interaction-abstraction-review#5.2 단계]]의 3단계(필드의 기술자, 실행 취소 묶음의 메커니즘 하나, `commit`의 기본 `after`)를 실제 코드로 확인한 결과다. 물음은 셋이다: 조작 규칙의 "텍스트 필드" 표와 C3(명령 후 선택) · C4(실행 취소 단위)에 코드의 요소를 하나씩 대응시킬 수 있는가, 그렇게 바꿔도 동작이 같은가, 비용과 순서는 무엇인가.
> - 브랜치 `claude/spike-stage3-field-descriptor-69824f`(main `6207279`: 1단계와 2단계의 2-1 ~ 2-4를 구현한 상태). 코드는 이 브랜치에만 있다.
> - 방법은 앞의 두 스파이크([[container-tree-spike]], [[block-kind-descriptor-spike]])와 같다: 기존 구현의 사본을 기준(oracle)으로 두고 임의의 조작으로 결과를 견준다. 여기에 둘을 더했다: 변환 전과 후에 같은 항목을 세고, 표의 값 하나와 규칙 하나를 바꿔 그 칸의 경로가 모두 바뀌는지 확인했다.
> - 결정은 [[0056-field-table-and-commit-defaults|ADR-0056]](제안됨)에 있다. 단계의 진행은 메인테이너가 Claude에 위임했다(2026-11-28: "각 단계를 알아서 진행해주세요."). 설계는 Claude가 정했다. 동작이 바뀌는 칸(5.3)과 ADR의 승인은 메인테이너의 확인을 받는다.
> - 시작하며 [[0055-block-kind-descriptor|ADR-0055]]의 미결정 넷을 정했다 → [[block-kind-descriptor-spike#11. 미결정 넷의 결정]]

## 1. 결론

1. **셋 모두 코드의 한 곳에 대응시킬 수 있다.** 필드는 `editor`의 모듈 하나(`session/fields`), 명령 후 선택은 `commit`의 기본 규칙(`session/after`), 실행 취소 묶음은 규칙 하나("명령이 연 인라인 에디터에 입력한 텍스트는 그 명령의 단계에 합친다")다. 실제 코드를 모두 변환했다: 제품 코드 706줄 추가 · 715줄 제거(새 모듈 385줄 포함), `commit` 호출 39곳과 텍스트 확정의 흐름 전체(6장).
2. **`commit(result)`의 기본 동작이 C3의 첫 문장이다.** 인자가 없으면 명령이 만들거나 바꾼 것(`touched`)을 선택한다. 명령은 규칙과 다를 때만 전달한다: 만든 것의 필드를 연다(`created`), 선택을 유지한다(`keep`), 삭제 뒤의 다음 요소(`afterDelete`), 뷰 상태. 새로 만든 직후 여는 필드와 커서 위치를 정하던 함수 9개가 필드의 모듈의 함수 하나(`createdField`)가 되었다(4.3).
3. **필드의 표의 다섯 열 가운데 값으로 둘 수 있는 것은 하나다.** "새로 만든 직후"의 커서 위치만 문서를 보지 않고 정해진다. 편집할 수 있는지는 문서를 읽어야 하고(블록 종류의 기술자), 비웠을 때의 규칙은 `core`의 편집 명령의 동작이다. 그래서 3단계의 결과는 블록 종류의 기술자 같은 표 하나가 아니라, 값의 표와 접근자 다섯을 가진 모듈 하나다. `core`에 필드 기술자를 두는 안은 택하지 않았다(3 · 4.6장).
4. **묶음의 메커니즘은 플래그가 아니라 규칙이 되었다.** 인라인 에디터를 여는 명령이 합칠지를 전달하지 않는다. 세션이 인라인 에디터를 열 때 그 명령 전의 문서를 기억시키고(`Editing.joins`), 닫을 때 실행 취소 스택의 맨 위가 그 문서인지 확인한다. 합치는 경로 둘이 하나가 되고, 합치기 플래그 10줄이 없어졌다(4.5).
5. **동작은 네 칸을 빼고 같다.** 기존 구현의 사본과 변환한 엔진에 같은 임의의 조작을 실행해 걸음마다 문서 · 뷰 상태 · 선택 · 열린 필드 · 실행 취소 스택 · 알림 · 클립보드를 견줬다. 변환 전의 기준 실행은 차이 0건이고, 변환 뒤의 차이는 네 종류뿐이다(5.3). 넷 가운데 하나(D1)는 지금의 규칙을 바꾸는 것이라 메인테이너께 확인을 요청한다. 둘(D2 · D4)은 기존 구현이 규칙의 문장과 달랐던 곳이고, 하나(D3)는 화면에서 도달할 수 없는 순서다. `core` 563개 · `editor` 1,582개의 기존 테스트는 기대값을 바꾸지 않고 통과한다.
6. **한 곳을 고치면 그 칸의 경로가 모두 바뀐다.** ⟦실험 요약⟧
7. **스파이크가 결함 후보를 넷 찾았다.** 접힌 접기 영역 곁의 블록을 삭제하면 보이지 않는 블록이 선택된다, 본문이 빈 제어 블록을 안에서 풀면 선택이 없어진다, 중복 이름으로 거절된 헤더의 이름이 다른 명령의 단계에 합쳐진다, 호출 대상을 이름 입력으로 바꾼 뒤 실행 취소 한 번에 Method와의 연결이 끊긴 호출 블록이 남는다(7장).
8. **비용은 작고 대부분 기계적이다.** 구현은 묶음 넷이다: 세션과 텍스트 흐름, 넣는 명령, 삭제 · 풀기 · 접기 · Method의 명령, 규칙의 테스트와 문서. 위험은 `touched`의 순서에 선택이 의존한다는 것과, 기본 규칙을 알아야 명령의 코드를 읽을 수 있다는 것이다(8 · 9장).

## 2. 기준선

main `6207279`(1단계와 2단계의 2-1 ~ 2-4를 구현한 상태)의 `editor`다. 읽기 전용의 조사 셋으로 셌다(테스트 제외).

필드([[02-interaction-rules#텍스트 필드]])

| 무엇 | 수 | 어디 |
| --- | --- | --- |
| `EditField`(여섯 종류)의 종류로 분기하는 곳 | 10 | `session/text-editing.ts` 7(`fieldText`와 `commitText`의 `switch`, `if` 다섯), `dom/inline-editor.ts` 2(`placeholderOf` · `isCentered`), `dom/overlay.ts` 1(`fieldBox`) |
| 선택이나 히트에서 필드를 만드는 곳 | 3 | `commands/command-helpers.ts`의 `fieldOfSelection`, `session/text-editing.ts`의 `blockField`, `dom/canvas-input.ts`의 더블클릭 |
| 새로 만든 직후 여는 필드와 커서 위치를 정하는 곳(`After.edit`을 만드는 함수) | 9 | `afterInsert` · `afterHead` · `toBranch`(`command-helpers`), `branch.convertIfToCase`, `afterNamed` · `afterCall`(`call-commands`), `afterDrop`(`drop-command`), `afterMade`(`fold-commands`), `runExtract`(`method-commands`) |
| 헤더 이름의 중복으로 인라인 에디터를 다시 여는 코드 | 2 | `commitText`의 `head`, `nameExtracted` |
| 비웠을 때의 규칙 | 명령 넷 | `core`의 `editText`(블록의 텍스트 · 분기 라벨 · 접기 영역의 이름), `editHead`, `editCall`, `renameFold` |
| 편집할 수 있는지의 판정 | 두 계층 | `editor`의 `fieldText`(인라인 에디터를 열기 전)와 `core`의 명령(사전 조건). 둘 다 블록 종류의 기술자(`hasText`, 분기의 규칙)를 읽는다 |
| 블록 종류의 기술자에서 텍스트의 역할 값(`text` · `condition` · `band`)을 읽는 제품 코드 | 0 | `hasText`가 `null`인지만 읽는다. 값은 표 대조 테스트(T-2204 ~ T-2206)가 읽는다 |

C3 명령 후 선택

| 무엇 | 수 | 내용 |
| --- | --- | --- |
| `session.commit(` 호출 | 39 | 그 밖에 `apply`를 직접 호출하는 곳 하나(`nameExtracted`) |
| 다음 선택을 정하는 곳 | 42 | `after`를 전달받아 그대로 전달하는 함수 둘(`putAt` · `intoMissingDefault`)의 호출처 다섯을 포함 |
| 그 42곳의 분류 | | `touched`를 그대로 선택 5, `touched`를 선택하고 인라인 에디터를 엶 13, 삭제 뒤의 다음 요소 5, 그 밖 19(선택 유지 10, 뷰 상태를 함께 변경 4, 명령 전의 선택이 필요 3, 다른 명령의 결과가 필요 1, 명령의 인자가 필요 1) |
| `after`로 전달하는 함수 | 약 26 | 공유 함수 다섯(`selectTouched` · `afterInsert` · `afterHead` · `afterBranchDelete` · `selectionAfterDelete`), 모듈 안의 함수 넷(`afterDrop` · `afterFoldDrop` · `afterMade` · `afterNamed`와 `afterCall`), 그 자리의 함수 약 17 |

C4 실행 취소 단위

| 무엇 | 수 | 내용 |
| --- | --- | --- |
| 한 단계 | | `EditorState.undo`의 원소 하나: 문서의 스냅숏(내용과 뷰 상태). 선택과 열린 필드는 저장하지 않는다 |
| 단계를 만드는 진입점 | 2 | `commit` → `apply`, 뷰 상태만 바꾸는 `setView` |
| 앞 단계에 합치는 경로 | 2 | `Editing.joinsLast` → `commit`의 `isAmend`, `Editing.extracted` → `nameExtracted`가 `apply`를 직접 호출 |
| 합치기 플래그(`joinsLast: true`)를 전달하는 곳 | 8 | `After.edit`을 만드는 함수 가운데 `runExtract`를 뺀 여덟(코드로는 10줄) |
| 명령 안에서 `core` 명령 둘을 이어 `commit` 한 번 | 4 | `intoMissingDefault`, `runInsertBranch`의 `fill`, 호출 대상 바꾸기의 새 Method, 빈 default 칸의 확정. 모양이 서로 다르다 |
| 내용과 뷰 상태를 한 단계로(`After.view`) | 3 | 접기 영역 만들기, 호출 블록 풀기, Method 풀어 넣고 지우기 |

## 3. 표와 코드의 대응

### 3.1 텍스트 필드의 표

[[02-interaction-rules#텍스트 필드]]의 표는 16행 × 5열이다. 열마다 그 사실을 어디에 두는지는 아래와 같다. 모두 `editor`의 `session/fields` 한 모듈에 있다.

| 표의 열 | 코드의 요소 | 형태 | 대응 |
| --- | --- | --- | --- |
| 요소 · 필드 | `EditField`(여섯 종류)와 필드의 이름 `FieldName`(여덟: `block` · `branchLabel` · `missingDefault` · `head` · `fold` · `call.args` · `call.result` · `call.name`) | 유니온과 `fieldName` | 표의 16행은 필드의 이름 여덟을 요소의 종류로 다시 나눈 것이다. 블록의 4행(텍스트 · 조건 · 위 띠의 텍스트 · 없음)은 블록 종류의 기술자의 `text`에서, 분기 라벨의 4행은 분기의 규칙에서 나온다(2단계) |
| 편집 | `fieldText` | 접근자(`switch`) | 편집할 수 있으면 인라인 에디터가 여는 텍스트를, 없으면 거절 사유를 반환한다. 문서를 읽어야 정해진다 |
| 비우면 | `writeField`가 호출하는 `core`의 편집 명령(`editText` · `editHead` · `editCall`) | 명령의 동작 | 값이 아니다. 표의 칸은 그 명령의 규칙과 대응한다(3.3) |
| 새로 만든 직후 | `createdField`(어느 필드를 여는가)와 `fieldRules`의 `created`(커서 위치) | 접근자와 표의 값 | 1:1. 표의 "기본 이름을 모두 선택한 채"가 `selectAll`, 그 밖의 "인라인 에디터를 연다"가 `end`, "선택만 한다"와 빈칸이 `null` |
| (표에 없음) 빈 필드에 보이는 문구 | `fieldRules`의 `placeholder` | 표의 값 | 호출 블록의 세 필드에만 있다 |

16행 가운데 필드의 모듈이 직접 구분하는 것은 필드의 이름 여덟이다. 블록의 종류와 분기의 규칙에 따른 구분은 블록 종류의 기술자를 읽는다(`hasText` · `hasUnlabeledBranches`). 그래서 블록의 종류를 추가해도 필드의 모듈은 수정하지 않는다. 텍스트의 역할 이름(텍스트 · 조건 · 위 띠의 텍스트)은 기술자에 그대로 두었다([[block-kind-descriptor-spike#11.2 텍스트의 역할 이름은 기술자에 둔다]]).

### 3.2 C3와 C4

[[02-interaction-rules#모든 명령의 규칙]]의 C3와 C4는 문장마다 코드의 요소 하나와 대응한다.

| 규칙의 문장 | 코드의 요소 |
| --- | --- |
| C3 "명령이 끝나면 생성되거나 변경된 요소를 선택한다" | `commit(result)`의 기본 동작: `touchedSelection`이 `touched`에서 선택을 구한다 |
| C3 "새로 생성된 요소에 필드가 있으면 바로 인라인 에디터를 연다" | `created`: 다음 선택에 `createdField`를 적용한다. 필드가 없으면 선택만 한다 |
| C3 "삭제한 뒤에는 같은 레벨의 다음 요소, 없으면 이전 요소, 둘 다 없으면 상위 컨테이너" | `afterDelete`: 블록 · 분기 · 다이어그램의 세 경우를 가진 함수 하나 |
| C3 "풀기, 접기 · 펴기, 접기 영역 풀기, 새 Method로 빼기 … 뒤의 선택은 그 명령의 절에 있다" | 그 명령이 전달하는 `After`: `keep`, `{ view }`, 결과를 받는 함수 |
| C4 "명령 하나가 실행 취소 한 단계다" | `commit` 한 번이 한 단계. 명령 안에서 `core` 명령을 이을 때는 `andThen`으로 합성해 `commit` 한 번 |
| C4 "요소를 만든 직후 연 인라인 에디터에 입력한 텍스트는 그 생성과 한 단계로 묶인다" | 세션이 인라인 에디터를 열 때 `Editing.joins`에 그 명령 전의 문서를 기억시키고, 닫을 때 확인한다 |
| C4 "만들면서 바뀐 것이 없으면 입력한 텍스트가 따로 한 단계다" | 내용이 바뀌지 않았으면 `joins`를 주지 않는다(`apply`의 한 줄) |

### 3.3 값이 되지 않는 열

"비우면"의 열은 값 하나로 표현되지 않는다. 분기 라벨은 If와 Case가 다르고(기본값으로 복원 / 편집 전의 라벨로 복원하고 알림), 호출 블록의 인자는 호출하는 Method가 받는 것이 있는지에, 이름은 이미 입력했는지에 따라 다르다. 헤더의 이름은 중복 검사와 호출하는 블록의 인자 맞추기를 포함한다. 이 규칙들은 지금 `core`의 편집 명령에 있고(사전 조건과 동작), 표로 옮기면 표의 칸에 그 명령과 같은 코드의 함수를 두게 된다. 스파이크는 이 열을 명령에 그대로 두고, 필드의 모듈은 필드마다 어느 명령을 호출하는지만 가진다(`writeField`).

"편집"의 열도 값이 아니다. 무한 반복에는 텍스트가 없다, default 분기의 라벨은 바꿀 수 없다, 같은 문서의 Method를 호출하는 블록의 이름은 편집할 수 없다는 판정은 문서의 그 요소를 읽어야 한다. `fieldText`가 그 판정을 하고, 블록의 종류에 관한 것은 블록 종류의 기술자를 읽는다.

## 4. 설계

### 4.1 구성

| 요소 | 위치 | 내용 |
| --- | --- | --- |
| 필드의 모듈 | `editor`의 `session/fields.ts`(306줄, 새 파일) | 값의 표 `fieldRules`, 접근자 다섯(`fieldOfSelection` · `blockField`, `createdField`, `fieldText`, `writeField`) |
| 명령 뒤 처리의 모듈 | `editor`의 `session/after.ts`(79줄, 새 파일) | `After`의 타입, 상수 `created` · `keep`, `touchedSelection` |
| 세션 | `session/session.ts` | `commit(result, after = {}, isAmend)`, 기본 규칙을 적용하는 `resolve`, 인라인 에디터를 열며 `joins`를 주는 `apply` |
| 텍스트 흐름 | `session/text-editing.ts`(411 → 212줄) | 확정의 흐름 하나(`commitText`), 닫은 뒤의 처리 하나(`closed`) |
| 삭제 뒤의 선택 | `commands/command-helpers.ts` | `afterDelete` |
| 명령의 합성 | `core`의 `commands/common.ts` | `andThen` |
| 상태 | `state/editor-state.ts` | `Editing.joinsLast?: true` → `Editing.joins?: Doc` |

`core`에 추가한 것은 `andThen`뿐이다. 모델, 편집 명령, 사유 코드는 바꾸지 않았다.

### 4.2 필드의 표와 접근자

```ts
export const fieldRules = {
  block: { created: 'end', placeholder: null },
  branchLabel: { created: 'selectAll', placeholder: null },
  missingDefault: { created: 'end', placeholder: null },
  head: { created: 'selectAll', placeholder: null },
  fold: { created: 'selectAll', placeholder: null },
  'call.args': { created: 'end', placeholder: 'field.callArgs' },
  'call.result': { created: 'end', placeholder: 'field.callResult' },
  'call.name': { created: 'selectAll', placeholder: 'field.callName' },
} as const satisfies Readonly<Record<FieldName, FieldRule>>;
```

`FieldName`은 `EditField`의 종류에서 파생한다(호출 블록의 필드는 `call.args`처럼 필드마다). 필드의 종류를 추가하면 표에 줄이 없어 컴파일되지 않는다.

| 접근자 | 표의 열 | 내용 |
| --- | --- | --- |
| `fieldOfSelection(index, selection)` · `blockField(index, id, part?)` | 요소 · 필드 | 선택이나 블록에서 필드를 구한다. 텍스트 편집 명령과 더블클릭이 쓴다. 호출 블록은 첫 필드(인자, 받는 것이 없는 Method면 결과) |
| `createdField(index, selection)` | 새로 만든 직후 | 방금 만든 것(다음 선택)의 필드와 커서 위치. 이름을 입력하는 호출 블록은 이름, 텍스트가 없는 종류와 라벨이 없는 분기는 `null`(선택만) |
| `fieldText(host, field)` | 편집 | 여는 텍스트, 또는 거절 사유 |
| `writeField(content, editing, text, ids)` | 비우면 | 필드를 닫을 때 실행할 `core` 명령 하나의 결과. 텍스트가 열 때와 같으면 `null`(명령 없음). 빈 default 칸은 `andThen(addDefaultBranch, editText)` |
| `fieldRules[fieldName(field)]` | 새로 만든 직후의 커서, 빈 필드의 문구 | 값 |

필드의 종류로 분기하는 코드는 이 모듈의 `switch` 넷(`fieldName` · `madeField` · `fieldText` · `writeField`)과 인라인 에디터가 놓일 상자를 구하는 `dom/overlay`의 하나, 그리고 호출 블록의 필드 사이를 `Tab`으로 옮기는 코드에 남는다.

### 4.3 commit의 기본 규칙

```ts
export type After = {
  readonly selection?: Selection | null | 'keep';
  readonly view?: View;
  readonly edit?: 'created' | Opening;
  readonly extracted?: Extracted;
};
export const keep: After = { selection: 'keep' };
export const created: After = { edit: 'created' };
```

`commit(result, after)`의 `after`는 생략할 수 있고, 속성마다 생략했을 때의 규칙이 있다.

| 명령이 전달하는 것 | 규칙 | 변환한 뒤의 호출(34곳) |
| --- | --- | --- |
| 없음 | `touched`를 선택한다. `touched`가 비어 있으면 선택을 유지한다 | 5: Case → If, 호출 블록에서 새 Method 만들기, 다이어그램 붙여넣기, 헤더 제거, 문서 설정 |
| `created` | `touched`를 선택하고, 그것의 필드를 연다(`createdField`). 필드가 없으면 선택만 한다. 입력한 텍스트는 이 명령의 단계에 합친다 | 7: If → Case, 감싸기, 새 블록의 드롭, 새 다이어그램, Method 헤더, 호출 대상을 이름 입력이나 새 Method로 바꾸기. 그리고 삽입 · 붙여넣기 · 드롭이 공유하는 `putAt`과 분기 삽입(`runInsertBranch`)이 전달받아 넘기는 4 |
| `keep` | 선택을 유지한다. 선택한 요소가 그 변경으로 없어졌으면 `touched`를 선택한다 | 5: 텍스트의 확정, 블록 · 분기의 이동 둘, 다이어그램의 이동, 호출 대상을 다른 Method로 바꾸기 |
| 조건식(`created` · `{}` · `keep` 가운데) | 명령의 대상이 선택한 요소인지, 새로 만들었는지에 따라 | 3: 풀기(`isSelected ? {} : keep`), 접기 영역 풀기, 헤더 명령(헤더를 새로 만들었으면 `created`) |
| 객체(`{ view }`, `{ edit, extracted }`) | 뷰 상태를 같은 단계로 바꾼다. 새 Method로 빼기는 닫은 뒤의 선택과 알림에 쓸 값을 함께 전달한다 | 2: 호출 블록 풀기, 새 Method로 빼기 |
| 함수 `(ok) => After` | 명령의 결과나 명령 전의 문서를 봐야 정할 수 있는 것 | 8: 삭제 뒤(`afterDelete`) 5, 접기 영역 만들기 2, Method 풀어 넣기 1 |

`touched`에서 선택을 구하는 규칙(`touchedSelection`)은 첫 id의 종류로 정한다.

| `touched`의 첫 id | 선택 |
| --- | --- |
| 블록 | `touched`의 블록이 한 줄에 있으면 그 범위, 아니면 첫 블록 |
| 분기 | 그 분기의 라벨 |
| 다이어그램 | 헤더. 헤더가 없으면 첫 블록 |
| 접기 영역 | 그 영역 |
| 없음 | 선택을 유지한다 |

기준선의 42곳을 이 규칙에 하나씩 대 보았다. "`touched`를 그대로 선택" 5곳과 "`touched`를 선택하고 인라인 에디터를 엶" 13곳은 `after`가 없거나 `created`다. "선택 유지" 10곳은 `keep`이다. 남는 것은 삭제 뒤 5곳(함수 하나를 공유), 뷰 상태 4곳, 명령마다의 규칙이다.

### 4.4 삭제 뒤의 선택

삭제 뒤에 선택할 요소는 명령 전의 문서에서만 알 수 있어(삭제된 요소의 다음 요소) 기본 규칙에 넣지 않고 명령이 전달한다. `afterDelete(index, deleted)`가 명령 전의 문서에서 다음 요소를 구해 두고, 결과를 받아 `After`를 반환하는 함수를 만든다. `deleted`는 블록의 범위 · 분기 · 다이어그램의 세 경우이고, C3의 괄호("블록은 다음 블록, 분기는 옆 분기의 라벨, 다이어그램은 다음 다이어그램의 헤더")와 대응한다. 기존에는 `selectionAfterDelete` · `afterBranchDelete`와 다이어그램 삭제의 그 자리 코드로 세 곳에 있었다.

### 4.5 실행 취소 묶음

```ts
// apply: 인라인 에디터를 열 때
const joins = isChanged ? this.current.undo.at(-1) : undefined;

// commitText: 닫을 때
const isAmend = editing.joins !== undefined && this.current.undo.at(-1) === editing.joins;
```

- **여는 쪽은 합칠지를 전달하지 않는다.** 명령이 `After.edit`으로 인라인 에디터를 열면 세션이 `joins`(그 명령이 만든 단계에 저장된 문서, 곧 명령 전의 문서)를 준다. 합치기 플래그를 전달하던 10줄이 없어졌다.
- **만들면서 바뀐 것이 없으면 합칠 단계가 없다.** 내용이 바뀌지 않았으면 `joins`를 주지 않는다. C4의 마지막 문장이 코드의 한 줄이다.
- **다시 열린 인라인 에디터는 `joins`를 유지한다.** `Tab`으로 호출 블록의 필드를 바꾸거나 헤더의 이름이 중복되어 다시 열린 인라인 에디터가 같은 단계에 합쳐진다([[ux-decisions#UN3. 만든 직후 입력한 텍스트는 만들기와 한 단계|UN3]]).
- **합칠 단계가 맨 위에 없으면 합치지 않는다.** 기존 구현은 플래그만 보고 언제나 맨 위의 단계에 합쳤다. 연 뒤에 다른 단계가 생기면 그 단계에 합쳐졌다(5.3의 D2).
- **`extracted`는 닫은 뒤의 처리만 담당한다.** 새 Method로 빼기의 이름 필드는 별도의 함수(`nameExtracted`)가 `apply`를 직접 호출해 합쳤다. 이제 다른 필드와 같은 경로로 합쳐지고, `extracted`는 닫은 뒤에 호출 블록을 선택하고 알리는 데만 쓴다.
- **명령 안의 합성은 `andThen`이다.** `andThen(first, next, touched)`는 `core` 명령의 결과에 다음 명령을 잇고, 어느 쪽의 `touched`를 반환할지 받는다. 순수 함수의 합성이라 불변식 검사와 렌더링이 한 번이다. 네 곳의 서로 다른 코드(중간 결과의 실패를 직접 거절, `touched`를 변수에 보관)가 같은 모양이 되었다.

### 4.6 두지 않은 것

- **`core`의 필드 기술자.** 표로 옮길 수 있는 열이 "새로 만든 직후"의 커서 위치 하나인데, 그것은 인라인 에디터의 개념이라 `editor`에 있어야 한다(3.3). `core`의 편집 명령 넷을 하나로 합치는 것도 하지 않았다. 헤더의 이름과 호출 블록의 필드는 그 요소의 고유 기능이라 명령으로 남는다.
- **세션의 트랜잭션.** 여러 `commit`을 한 단계로 묶는 API는 만들지 않았다. 필요한 묶음은 두 가지(명령 안의 합성, 만든 직후의 입력)뿐이고 각각 `andThen`과 `joins`로 충분하다.
- **명령의 표에 `after`를 두는 것.** 1단계의 명령의 표(`command-table`)의 행에 명령 뒤의 처리를 값으로 둘 수 있는지 검토했다. 한 명령 안에 `commit` 경로가 둘 이상인 명령이 있고(대상이 선택한 요소인지, 새로 만들었는지에 따라), 결과를 봐야 정할 수 있는 곳이 8곳이라 행의 값으로는 일부만 표현된다. `after`는 그것이 수식하는 `commit` 호출 곁에 두었다.
- **삭제 뒤의 선택을 기본 규칙으로.** "선택한 요소가 없어지면 다음 요소"를 `commit`이 스스로 구할 수도 있다. 명령의 대상이 선택한 요소가 아닐 수 있고(상위 컨테이너에 적용하는 명령) `keep`의 대체 규칙과 섞여, 명령이 전달하게 했다.

## 5. 확인한 것

### 5.1 차등 테스트

기존 구현의 사본(`editor`의 `legacy/`: `commands` · `session` · `state/editor-state`의 19개 파일 4,802줄, 변환 전의 커밋에서 복사하고 import만 수정)으로 만든 엔진과 실제 엔진에 같은 임의의 조작을 실행한다(T-2400 ~ T-2403). 조작은 선택, 명령, 키, 드롭, 인라인 에디터의 확정 · `Tab` · 취소, 뷰 상태의 변경, 실행 취소 · 다시 하기다. 걸음마다 문서, 뷰 상태, 선택, 열린 필드(필드 · 텍스트 · 커서 · 합치는지), 실행 취소 스택(길이와 맨 위), 알림, 클립보드, 상태 표시줄의 선택 설명을 견준다. 문서는 접기 영역, 분기 블록, default가 없는 Case, 호출 블록과 Method, 펴 보인 호출 블록, 헤더 없는 다이어그램을 가진다.

세션을 직접 호출하므로 화면에서는 생기지 않는 순서도 실행한다(인라인 에디터가 열린 채 선택이나 뷰 상태를 바꾸는 것). 화면에서는 캔버스의 포인터 입력, 명령의 실행, 포커스의 이동이 열린 인라인 에디터를 먼저 확정한다.

### 5.2 변환 전과 후

| 실행 | 결과 |
| --- | --- |
| 변환 전(기준 실행), 시드 16개 × 1,500걸음(약 40초)과 시드 24개 × 800걸음 | 차이 0건. 명령 약 8,600번, 앞 단계에 합쳐진 확정 약 1,750번. 드문 경로도 각각 50번 넘게 실행된다: 새 Method로 빼기의 이름 필드 601, 호출 대상 바꾸기 셋 73 · 91 · 80, Method 풀어 넣기 170, 펴 보인 곳의 접기 영역 만들기 184, 빈 default 칸의 입력 56, 중복되는 헤더 이름 477, 접기 영역의 드롭 235 |
| 변환 뒤, ⟦규모⟧ | ⟦결과⟧ |
| 기존 테스트 | `core` 563개, `editor` 1,582개 통과. 기대값을 바꾼 테스트는 없다(`apply`를 직접 호출하던 T-0550의 호출 방식만 수정) |
| 타입 검사와 lint | 두 패키지의 타입 검사, 바뀐 파일의 lint와 포맷 통과 |

### 5.3 의도한 차이 넷

변환 뒤에 기존 구현과 다른 결과는 네 종류이고, 하니스의 허용 목록에 조건과 함께 등록했다. 허용한 차이가 나오면 두 엔진을 같은 문서로 다시 시작해 그 시드의 다음 걸음을 이어 간다.

| | 무엇 | 기존 구현 | 변환 뒤 | 사용자가 만나는 경우 | 판단 |
| --- | --- | --- | --- | --- | --- |
| D1 | 있는 호출 블록의 대상을 "이름을 입력해 호출하기"로 바꾼 직후 입력한 이름 | 따로 한 단계. 실행 취소 한 번 뒤에 원래 Method의 이름을 가진 이름 호출이 남는다(Method와의 연결은 끊긴 상태) | 대상 바꾸기와 한 단계. 실행 취소 한 번에 원래의 호출로 복원된다 | 호출 대상을 이름 입력으로 바꿀 때마다 | 지금의 규칙([[02-interaction-rules]] 6장의 문장, [[ux-decisions#UN3. 만든 직후 입력한 텍스트는 만들기와 한 단계\|UN3]]을 구현하며 Claude가 정함)을 바꾸는 것이다. 메인테이너의 결정 |
| D2 | 명령이 인라인 에디터를 연 뒤 다른 실행 취소 단계가 생기고, 그 뒤에 확정한 텍스트 | 맨 위의 단계(연 명령과 무관한 단계)에 합쳐진다 | 따로 한 단계 | 새 헤더나 새 Method의 이름이 중복으로 거절되어 인라인 에디터가 열려 있는 동안 툴바나 메뉴로 다른 명령을 실행했을 때 | C4의 문장("그 생성과 한 단계")과 같다. 기존 구현이 합칠 단계를 확인하지 않던 것 |
| D3 | 빈 default 칸의 인라인 에디터가 열린 채 선택을 다른 곳으로 옮기고 확정 | 새 default 분기의 블록을 선택한다 | 옮긴 선택을 유지한다 | 없다. 화면에서는 선택을 옮기기 전에 인라인 에디터가 확정된다 | 텍스트의 확정을 필드마다의 규칙 여섯에서 규칙 하나(`keep`)로 바꾼 결과다. 선택이 그 칸에 있는 보통의 경우는 같다 |
| D4 | 본문이 빈 제어 블록을, 그 안의 빈 블록을 선택한 채 풀기 | 선택이 없어진다(선택했던 빈 블록이 제어 블록과 함께 없어지므로) | 풀고 남은 위치의 블록을 선택한다 | 빈 반복 블록 등을 안에서 풀 때 | 풀기의 규칙("라벨과 칸은 함께 없어지므로 안에서 나온 블록들이 선택된다")과 같은 방향이다. `keep`의 "없어졌으면 `touched`"가 적용된 것 |

⟦허용 차이의 발생 수⟧

D2 · D4 · D1은 직접 확인하는 테스트를 추가했다(T-2404 ~ T-2406). ⟦T-2404~6 결과⟧

### 5.4 한 곳을 바꾸는 실험 둘

⟦실험 1 · 2⟧

## 6. 전과 후

테스트를 제외하고 센 값이다. 전은 기준선(2장), 후는 변환한 코드(`5ef47b1`)다.

| 무엇 | 전 | 후 |
| --- | --- | --- |
| 새로 만든 직후 여는 필드와 커서 위치를 정하는 곳 | 함수 9개(`After.edit`을 만드는 곳) | `createdField` 하나. `edit: 'created'`를 쓰는 곳은 상수 `created`와 객체 둘 |
| 합치기 플래그를 전달하는 줄 | 10 | 0 |
| 앞 단계에 합치는 경로 | 2 | 1 |
| `after`로 전달하는 도우미 함수 | 공유 5 + 모듈 안 4 | 공유 2(`afterDelete` · `selectTouched`) + 모듈 안 2(`afterMade` · `afterFoldDrop`) |
| 그 자리에 기술한 `after` 함수 | 약 17 | 조건식 3, 객체 2, 함수 1 |
| `session.commit(` 호출 | 39 | 34(`andThen`으로 합성한 곳이 줄었다). `after`가 없는 호출 5 |
| 필드의 종류로 분기하는 곳 | 세 파일의 10곳 | 필드의 모듈 4, 텍스트 흐름 3, `inline-editor` 1, `overlay` 1 |
| 선택에서 필드를 만드는 곳 | 세 파일 | 필드의 모듈(더블클릭은 세션의 `blockField`를 호출) |
| 헤더 이름의 중복으로 인라인 에디터를 다시 여는 코드 | 2 | 1 |
| 명령 안의 합성 | 서로 다른 모양 넷 | `andThen` |
| 텍스트 흐름(`text-editing.ts`) | 411줄 | 212줄 |
| 제품 코드 | | 706줄 추가 · 715줄 제거(새 모듈 385줄 포함). 기존 파일만 보면 321줄 추가 · 715줄 제거 |

호출 블록의 삽입이 예다. 기존에는 삽입 뒤의 처리를 경우마다 기술하고 도우미 셋(`afterNamed` · `afterHead` · `afterCall`)을 호출했다.

```ts
// 전
const after = (ok): After => {
  const [first, second] = ok.touched;
  if (isNamed) {
    return first === undefined ? { selection: null } : afterNamed(first, ok.content, true);
  }
  if (method === null) {
    // A new Method: its name is written now, and the call block follows it (ADR-0022).
    return first === undefined ? { selection: null } : afterHead(first, true);
  }
  return first === undefined ? { selection: null } : afterCall(method, second ?? first, ok.content);
};
putAt(spot, side, op, after, method === null || isNamed ? after : undefined);

// 후
putAt(spot, side, op, created, method === null || isNamed ? 'filled' : 'label');
```

이름을 입력하는 호출 블록이면 이름, 새 Method면 헤더의 이름, 있는 Method면 인자(받는 것이 없으면 결과)가 열리는 것은 `createdField`가 정한다. 텍스트의 확정도 같다. 기존의 `commitText`는 필드의 종류마다 명령과 그 뒤의 선택을 따로 기술했고(`switch`의 여섯 갈래와 `nameExtracted`), 변환 뒤에는 `writeField`의 결과를 `commit(result, keep, isAmend)`로 반영하는 한 경로다.

## 7. 스파이크가 드러낸 것

- **결함 후보: 삭제 · 잘라내기 뒤의 선택이 접힌 접기 영역 안의 블록이 된다.** 본문 `[A, B, C, D]`에서 `B..C`가 접힌 접기 영역일 때 `A`를 삭제하면 접힌 칸이 아니라 그 안의 `B`가 선택된다. 이어서 삭제하면 보이지 않는 블록이 삭제된다. 삭제 뒤의 다음 요소를 모델의 줄에서 구하기 때문이다. T2와 C3대로면 접힌 칸이 선택되어야 한다. 변환한 뒤에는 그 계산이 `afterDelete` 한 곳이라, 보이는 구조(1단계의 컨테이너 트리)에서 구하게 한 곳만 고치면 된다 → [[backlog#조작 규칙과 설계의 추상화]]
- **규칙을 바꾸자고 제안하는 칸(D1).** 호출 대상을 이름 입력으로 바꾼 직후 입력한 이름이 따로 한 단계라, 실행 취소 한 번 뒤에 화면은 처음과 같아 보이지만 Method와의 연결이 끊긴 호출 블록이 남는다. "명령이 연 인라인 에디터의 입력은 그 명령과 한 단계"로 하면 예외가 없어진다 → [[backlog#조작 규칙과 설계의 추상화]]
- **기존 구현이 규칙의 문장과 달랐던 곳 둘(D2 · D4).** 합칠 단계를 확인하지 않아 다른 명령의 단계에 합쳐지는 것, 본문이 빈 제어 블록을 안에서 풀면 선택이 없어지는 것. 새 규칙이 문장대로 동작한다.
- **이미 알려진 결함을 하니스가 다시 검출했다.** 헤더 없는 다이어그램에 블록 하나와 빈 블록만 있을 때 그 블록을 삭제하면 "내부 오류"가 난다(backlog에 있음. 두 엔진이 같아 차이는 아니다).
- **같은 규칙의 사본이 서로 달랐다.** 삽입 뒤의 함수는 텍스트가 없는 종류를 구분하고 드롭 뒤의 함수는 구분하지 않았다(무한 반복을 드롭하면 인라인 에디터를 열려다 거절되고, 그 거절은 무시되었다). 결과는 같았고, `createdField` 하나가 되어 없어졌다.
- **문서와 코드가 다른 곳 둘(정리 대상).** 필드의 표의 "호출 블록 · 결과" 행의 "새로 만든 직후" 칸이 비어 있는데, 받는 것이 없는 Method를 호출하면 결과의 인라인 에디터가 열린다(블록 종류의 표에는 있다). [[03-editor]]의 6장에 결과 기호를 실행 취소 스택에 저장하지 않는다는 문장이 남아 있다(지금은 저장한다).
- **세션의 API는 화면보다 넓다.** 인라인 에디터가 열린 채 선택이나 뷰 상태를 바꾸는 순서는 화면에서는 생기지 않지만 세션은 받는다(D3과 D2의 일부). 규칙은 화면의 순서만 기술한다. 세션이 이런 호출을 받을 때의 동작(인라인 에디터를 먼저 확정할지)은 정해져 있지 않다.

## 8. 한계와 위험

| 무엇 | 정도 | 내용과 대응 |
| --- | --- | --- |
| 기본 규칙을 알아야 명령의 코드를 읽을 수 있다 | 낮음 | 인자가 없는 `commit(result)`가 무엇을 선택하는지는 `After`의 규칙이다. 이름(`created` · `keep`)과 `After`의 주석, [[03-editor]]의 표로 기술한다. 규칙과 다른 명령은 여전히 그 자리에 `After`를 전달한다 |
| 선택이 `touched`의 순서에 의존한다 | 중간 | `touchedSelection`은 `touched`의 첫 id로 선택을 정한다. `core` 명령이 `touched`의 순서를 바꾸면 선택이 바뀐다. 기존에도 명령들이 `touched[0]` · `touched[1]`의 위치에 의존했다. 명령마다 `touched`가 무엇을 어떤 순서로 가지는지를 [[01-model#4. 편집 명령]]에 기술하고, 표 대조 테스트(T-1708 · T-1709)와 명령의 테스트로 확인한다 |
| `keep`의 대체 규칙이 선택을 유지하는 모든 명령에 적용된다 | 낮음 | 선택한 요소가 그 명령으로 없어지면 선택 없음이 아니라 `touched`가 선택된다. 차등 테스트가 검출한 곳은 풀기(D4)뿐이다. 임의의 조작이 실행하지 못한 드문 조합에서 같은 변화가 있을 수 있다 |
| 합치기가 기본이다 | 낮음 | 명령이 인라인 에디터를 열면 입력한 텍스트가 그 명령의 단계에 합쳐진다. 합치지 않아야 하는 명령이 생기면 `After`에 값을 추가해야 한다(D1을 지금대로 두기로 정하면 필요하다) |
| 차등 테스트가 확인하지 않는 것 | 낮음 | DOM(인라인 에디터의 위치와 빈 필드의 문구)은 기존 테스트와 E2E가 확인한다. 임의의 조작은 모든 조합을 실행하지 않는다 |
| 다른 작업과의 충돌 | 낮음 | 2단계의 2-5(규칙 검사와 문서)와 아키텍처 문서의 현행화가 같은 문서([[02-interaction-rules]] · [[01-architecture]] · [[03-editor]])를 수정한다. 코드는 충돌하지 않는다. 3단계의 문서 묶음(3-4)을 그 뒤에 한다 |

## 9. 단계와 순서

1단계와 2단계의 2-1 ~ 2-4가 끝난 main을 전제로 한다. 묶음마다 차등 테스트로 기존 구현과 견준 뒤(허용하는 차이는 5.3의 넷) 기존 구현의 사본을 제거한다. 사본과 차등 테스트는 앞 단계처럼 커밋하지 않는다.

| 묶음 | 내용 | 크기 | 먼저 끝나야 하는 것 | 스파이크 |
| --- | --- | --- | --- | --- |
| 3-1 | 세션과 텍스트 흐름: 새 모듈 둘(`session/after` · `session/fields`)과 `core`의 `andThen`, `commit`의 기본 규칙(`resolve`), `Editing.joins`와 확정의 흐름 하나(`commitText` · `closed`), `fieldOfSelection`의 이전, 빈 필드의 문구를 표에서. 명령은 `After.edit`의 합치기 플래그만 제거한다(10줄). D1 · D2 · D3이 이 묶음에서 생긴다 | 중간 | D1의 결정 | 코드 있음(`25ba033`, `5ef47b1`의 `session/`) |
| 3-2 | 넣는 명령의 `after`: 삽입, 붙여넣기, 드롭, 분기 삽입, 호출 블록, 새 다이어그램과 헤더. `putAt` · `runInsertBranch` · `intoMissingDefault`를 `andThen`과 `created`로. 도우미 여섯(`afterInsert` · `afterHead` · `afterNamed` · `afterCall` · `afterDrop` · `toBranch`) 제거 | 중간(기계적) | 3-1 | 코드 있음(`5ef47b1`) |
| 3-3 | 나머지 명령의 `after`: 삭제 · 잘라내기 · 분기 삭제 · 다이어그램 삭제(`afterDelete`), 풀기 · 접기 · 이동 · Method(`keep` · `{ view }`). D4가 이 묶음에서 생긴다 | 작음 ~ 중간(기계적) | 3-2 | 코드 있음(`5ef47b1`) |
| 3-4 | 규칙의 테스트와 문서: T-2404 ~ T-2406을 규칙의 테스트로, `fieldRules`와 조작 규칙의 표("새로 만든 직후" 열)의 대조 테스트, 조작 규칙(C3 · C4의 문장, 6장의 문장, 필드의 표의 빈칸), [[01-architecture#4.6 조작 규칙과 구성 요소의 대응]]의 두 줄, [[03-editor]] 3.4 · 3.5 · 6장, [[01-model#4. 편집 명령]](`touched`의 순서, `andThen`), QA-22의 응답 측정, 영향받는 승인 ADR의 "이후 변경" | 작음 ~ 중간 | 3-3, 2단계의 2-5(같은 문서를 수정) | 테스트 셋 있음. 문서는 없음 |

- 3-1을 마치면 명령은 기존의 `After`(선택과 필드를 직접 기술)를 그대로 전달해도 동작한다. 3-2 · 3-3은 그 `After`를 기본 규칙으로 줄이는 변환이라 명령 묶음마다 따로 커밋할 수 있다.
- 접힌 접기 영역 곁의 삭제 뒤 선택(7장의 결함 후보)은 3-3 뒤에 `afterDelete` 한 곳을 고치는 별도의 수정이다. 기대하는 동작이 규칙(T2 · C3)에 있어 결정은 필요 없다.
- 구현은 정한 대로 하는 변환이므로 Gemini(agy)에 묶음 단위로 맡길 수 있다. 지시에는 이 문서의 4장, 스파이크 브랜치의 해당 파일, 허용하는 차이 넷의 조건(하니스의 `differential-run.ts`)을 준다.

## 10. 스파이크 코드

브랜치 `claude/spike-stage3-field-descriptor-69824f`. merge하지 않는다.

| 커밋 | 내용 |
| --- | --- |
| `6373fd6` | 2-5의 입력: 블록 종류의 비교를 검사하는 lint 규칙의 프로토타입([[block-kind-descriptor-spike#11.4 경계의 검사는 타입 정보를 쓰는 lint 규칙으로]]) |
| `25ba033` | 새 모듈: `session/after.ts`, `session/fields.ts`, `core`의 `andThen`(연결 전) |
| `d897644` | 차등 테스트의 하니스(`editor`의 `legacy/`, T-2400 ~ T-2403)와 기준 실행 |
| `5ef47b1` | 연결과 호출처의 변환 |
| ⟦하니스 커밋⟧ | 허용하는 차이 넷의 등록, 허용한 차이 뒤에 이어 가기 |
| ⟦테스트 커밋⟧ | 직접 확인하는 테스트(T-2404 ~ T-2406) |

실행: `cd src/packages/editor && SKIP_TIMING=1 npx vitest run src/legacy/differential`. 환경 변수 `DIFF_SEEDS`(기본 16) · `DIFF_STEPS`(기본 1500) · `DIFF_FIRST_SEED`로 규모를, `DIFF_COLLECT=1`로 차이를 멈추지 않고 모으기를, `DIFF_REPORT=1`로 경로마다의 실행 수를 정한다. 테스트 목록(`pnpm test-list`)과 설계 문서는 맞추지 않았다.
