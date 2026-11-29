---
title: 필드의 표와 commit의 기본 동작 스파이크
tags:
  - atelier
  - spike
  - architecture
status: 스파이크 진행 중(2026-11-29)
updated: 2026-11-29
---

# 필드의 표와 commit의 기본 동작 스파이크

> [!abstract] 이 문서는
> [[interaction-abstraction-review#5.2 단계]]의 3단계(필드의 기술자, 실행 취소 묶음의 메커니즘 하나, `commit`의 기본 `after`)를 실제 코드로 확인한 결과다. 방법은 앞의 두 스파이크([[container-tree-spike]], [[block-kind-descriptor-spike]])와 같다: 기존 구현의 사본을 기준으로 두고 임의의 조작으로 결과를 견준다.
> - 브랜치 `claude/spike-stage3-field-descriptor-69824f`. 코드는 이 브랜치에만 있다.
> - 시작하며 [[0055-block-kind-descriptor|ADR-0055]]의 미결정 넷을 정했다 → [[block-kind-descriptor-spike#11. 미결정 넷의 결정]]

> [!info] 미완성: 스파이크를 진행하고 있다. 기준선(2장)만 기록했고, 결론 · 설계 · 확인한 것 · 순서는 끝난 뒤에 기록한다.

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
| 합치기 플래그(`joinsLast: true`)를 전달하는 곳 | 8 | `After.edit`을 만드는 함수 가운데 `runExtract`를 뺀 여덟 |
| 명령 안에서 `core` 명령 둘을 이어 `commit` 한 번 | 4 | `intoMissingDefault`, `runInsertBranch`의 `fill`, 호출 대상 바꾸기의 새 Method, 빈 default 칸의 확정. 모양이 서로 다르다 |
| 내용과 뷰 상태를 한 단계로(`After.view`) | 3 | 접기 영역 만들기, 호출 블록 풀기, Method 풀어 넣고 지우기 |
